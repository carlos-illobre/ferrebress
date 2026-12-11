import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const read = (file: string) =>
  readFileSync(join(here, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

type Rule = { selector: string; declarations: Map<string, string> };

// Las reglas planas de una hoja (sin @font-face ni @media): selector y sus declaraciones.
function rules(css: string): Rule[] {
  return [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map((match) => ({
    selector: (match[1] as string).trim(),
    declarations: new Map(
      [...(match[2] as string).matchAll(/([a-z-]+)\s*:\s*([^;]+);?/g)].map(
        (d) => [d[1] as string, (d[2] as string).trim()] as const,
      ),
    ),
  }));
}

// Los tokens que define una hoja: sus variables (`--…`) de la raíz o del modo, sin las de una pieza (los
// colores fijos de la muestra de paletas).
const isRoot = (selector: string) => /^(:root|html\[data-theme="dark"\])$/.test(selector);
const names = (file: string) =>
  rules(read(file))
    .filter((r) => isRoot(r.selector))
    .flatMap((r) => [...r.declarations.keys()].filter((n) => n.startsWith('--')));
// La base copiada de la maqueta (ADR-034): la paleta con la letra, el modo oscuro y los dos kits, que suman
// los tokens de lo apagado y del vidrio.
const common = '../mockup/common';
const sheets = ['palette.css', 'theme-dark.css', 'v15.css', 'phone.css'].map(
  (f) => `${common}/${f}`,
);
const known = new Set(sheets.flatMap(names));
const palettes = readdirSync(join(here, common, 'palettes')).filter((f) => f.endsWith('.css'));
const colorValue = /#[0-9a-fA-F]{3,8}|rgba?\(|gradient/;

describe('los estilos de la 1.5', () => {
  it('hay una hoja por cada paleta que no es Lavanda', () => {
    expect(palettes.sort()).toEqual(['clay.css', 'forest.css', 'steel.css']);
  });

  it.each(palettes)(
    'la hoja %s solo redefine variables de color con los nombres de los tokens',
    (file) => {
      const id = file.replace('.css', '');
      const found = rules(read(`${common}/palettes/${file}`));
      expect(found.map((r) => r.selector)).toEqual([
        `html[data-palette="${id}"]`,
        `html[data-palette="${id}"][data-theme="dark"]`,
      ]);
      for (const { declarations } of found) {
        for (const [name, value] of declarations) {
          expect(known.has(name), `${file}: ${name} no es un token`).toBe(true);
          expect(value, `${file}: ${name} no es un color`).toMatch(colorValue);
        }
      }
    },
  );

  it('00 · E83, E86: lo impreso pone neutros todos los colores, sea cual sea el modo y la paleta', () => {
    const css = read('print.css');
    expect(css).toContain('@media print');
    const printed = new Map(rules(css.replace('@media print', ''))[0]?.declarations);
    const colors = [...known].filter((name) =>
      sheets.some((f) =>
        rules(read(f)).some((r) => colorValue.test(r.declarations.get(name) ?? '')),
      ),
    );
    for (const name of colors) expect(printed.has(name), `print.css sin ${name}`).toBe(true);
    for (const [name, value] of printed) {
      if (name === 'color-scheme') continue;
      expect(known.has(name), name).toBe(true);
      // Gris sobre blanco, o nada: sin tono.
      const hex = value.match(/^#([0-9A-F]{2})\1\1$/i);
      expect(
        hex !== null || value === 'none' || value.startsWith('rgba(0, 0, 0'),
        `${name}: ${value}`,
      ).toBe(true);
    }
  });

  it('la letra es local: Kanit y Manrope salen de fonts/, sin pedir nada afuera', () => {
    const css = read(`${common}/palette.css`);
    const urls = [...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1] as string);
    expect(urls.length).toBe(5);
    for (const url of urls) {
      expect(url.startsWith('fonts/')).toBe(true);
      expect(readFileSync(join(here, common, url)).length).toBeGreaterThan(1000);
    }
  });

  // La hoja de arranque carga la base de la maqueta: la paleta y el modo oscuro en todos los anchos, el kit
  // de la computadora desde 900 px y el del celular por debajo (ADR-034), y lo impreso al final.
  it('la hoja de arranque carga la base copiada de la maqueta y lo impreso', () => {
    const all = readFileSync(join(here, 'index.css'), 'utf8');
    const imported = [...all.matchAll(/@import "([^"]+)"([^;]*);/g)].map((m) =>
      `${m[1]}${m[2]}`.replace(`${common}/`, ''),
    );
    expect(imported).toEqual([
      'palette.css',
      'theme-dark.css',
      'v15.css (min-width: 900px)',
      'phone.css (max-width: 899px)',
      'palettes/clay.css',
      'palettes/steel.css',
      'palettes/forest.css',
      './print.css',
    ]);
  });

  // Un control rápido: la medición de verdad la hace `pnpm boot`, con la página y la 1.5 con esta hoja.
  it('el arranque con las hojas de estilo bajo los 256 KB de pnpm boot, con mucho margen', () => {
    const files = [...sheets, 'print.css'];
    const bytes = gzipSync(files.map((f) => readFileSync(join(here, f), 'utf8')).join('\n')).length;
    expect(bytes).toBeLessThan(48 * 1024);
  });
});
