// El peso del arranque de la aplicación (diseño de 01, § 10): lo que la página carga de entrada (sus
// scripts, estilos y lo que precarga) más lo que baja la vista que monta (ADR-026: cada vista se baja
// aparte, con su hoja), comprimido con gzip, tiene que quedar por debajo del máximo con cualquiera de
// las vistas. Lo demás (las pantallas, la cámara, Google) se baja recién cuando se usa. Las vistas las
// encuentra en el manifiesto del armado (`vite build --manifest`).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

export const maxBootBytes = 256 * 1024;

// Los archivos de /assets que nombra la página armada.
export const bootFiles = (page: string): string[] => [
  ...new Set(
    [...page.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1] as string),
  ),
];

type Chunk = { file: string; css?: string[]; imports?: string[]; dynamicImports?: string[] };
type Manifest = Record<string, Chunk>;

// La entrada de una vista: `views/index.ts` (la de hoy) o `views/<vista>/index.tsx`.
const isView = (key: string) => /(^|\/)views\/([^/]+\/)?index\.tsx?$/.test(key);

// Lo que baja un pedazo con lo que importa de entrada, sin lo que se baja después.
function closure(manifest: Manifest, key: string, seen = new Set<string>()): Set<string> {
  const chunk = manifest[key];
  if (!chunk || seen.has(key)) return new Set();
  seen.add(key);
  return new Set([
    chunk.file,
    ...(chunk.css ?? []),
    ...(chunk.imports ?? []).flatMap((one) => [...closure(manifest, one, seen)]),
  ]);
}

// Cada vista con lo que baja; sin manifiesto, la página sola.
function views(dist: string): [string, string[]][] {
  const path = join(dist, '.vite/manifest.json');
  if (!existsSync(path)) return [['la página', []]];
  const manifest = JSON.parse(readFileSync(path, 'utf8')) as Manifest;
  const entries = Object.values(manifest).flatMap((chunk) => chunk.dynamicImports ?? []);
  return [...new Set(entries)].filter(isView).map((key) => [key, [...closure(manifest, key)]]);
}

const kb = (value: number) => `${(value / 1024).toFixed(1)} KB`;

export function findHeavyBoot(dist: string): string[] {
  const page = readFileSync(join(dist, 'index.html'), 'utf8');
  return views(dist).flatMap(([view, files]) => {
    const all = [...new Set([...bootFiles(page), ...files])];
    const bytes = [page, ...all.map((file) => readFileSync(join(dist, file)))].reduce(
      (total, content) => total + gzipSync(content).length,
      0,
    );
    return bytes <= maxBootBytes
      ? []
      : [`El arranque con ${view} pesa ${kb(bytes)} con gzip (máximo ${kb(maxBootBytes)})`];
  });
}
