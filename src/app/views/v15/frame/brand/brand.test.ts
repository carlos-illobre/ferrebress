import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const app = join(import.meta.dirname, '../../../..');
const read = (path: string) => readFileSync(join(app, path));

import { versions } from './Logo.tsx';
import { brandColors } from './shapes.ts';

type Manifest = { name: string; short_name: string; icons: { src: string }[] };
const manifest = JSON.parse(read('public/manifest.webmanifest').toString()) as Manifest;
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

describe('la marca', () => {
  it('00 · E125 (en parte): instalada, se llama «Ferrebress» y sus íconos son las imágenes de la F', () => {
    expect(manifest.name).toBe('Ferrebress');
    expect(manifest.short_name).toBe('Ferrebress');
    // Que la imagen sea la F de cintas se mira en la captura; acá, que cada ícono exista y sea una imagen.
    for (const icon of manifest.icons)
      expect(read(`public${icon.src}`).subarray(0, 4).equals(png)).toBe(true);
  });

  it('el favicon es la F simplificada, y con el navegador en oscuro, su versión para fondo oscuro (design-notes, «El logo»)', () => {
    const page = read('index.html').toString();
    expect([...page.matchAll(/<link rel="icon"[^>]*>/g)].map(([link]) => link)).toEqual([
      '<link rel="icon" type="image/svg+xml" href="/icons/favicon.svg" />',
    ]);
    const favicon = read('public/icons/favicon.svg').toString();
    const mockup = (file: string) =>
      readFileSync(join(app, '../../docs/design/mockups/v15/common/brand', file), 'utf8');
    const paths = (svg: string) => svg.match(/<path [^>]*>/g);
    expect(paths(favicon)).toEqual(paths(mockup('isotype-small.svg')));
    const ink = (svg: string) => svg.match(/<g fill="(#[0-9A-F]{6})">/)?.[1];
    expect(ink(favicon)).toBe(ink(mockup('isotype-small.svg')));
    expect(favicon).toContain(
      `@media (prefers-color-scheme: dark) { g { fill: ${ink(mockup('isotype-small-dark.svg'))}; } }`,
    );
  });

  it('00 · E127: en el modo oscuro va el logo para fondo oscuro, con sus colores fijos y no los de la paleta', () => {
    // Que se vea la versión oscura, y no otra, lo mira la captura (T176).
    const dark = versions.filter((one) => one.class.includes('-dark'));
    expect(dark.map((one) => one.ink)).toEqual([brandColors.cream, brandColors.cream]);
    for (const color of Object.values(brandColors)) expect(color).toMatch(/^#[0-9A-F]{6}$/);
  });
});
