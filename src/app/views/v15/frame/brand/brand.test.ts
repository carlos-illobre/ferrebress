import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const app = join(import.meta.dirname, '../../../..');
const read = (path: string) => readFileSync(join(app, path));

import { versions } from './Logo.tsx';
import { brandColors } from './shapes.ts';

const brand = (file: string) => readFileSync(join(import.meta.dirname, file), 'utf8');

type Manifest = { name: string; short_name: string; icons: { src: string }[] };
const manifest = JSON.parse(read('public/manifest.webmanifest').toString()) as Manifest;
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

describe('la marca', () => {
  it('Zócalo 00 · E125 (en parte): instalada, se llama «Ferrebress» y sus íconos son las imágenes de la F', () => {
    expect(manifest.name).toBe('Ferrebress');
    expect(manifest.short_name).toBe('Ferrebress');
    // Que la imagen sea la F de cintas se mira en la captura; acá, que cada ícono exista y sea una imagen.
    for (const icon of manifest.icons)
      expect(read(`public${icon.src}`).subarray(0, 4).equals(png)).toBe(true);
  });

  it('Zócalo 00 · E127: en el modo oscuro va el logo para fondo oscuro, con sus colores fijos y no los de la paleta', () => {
    const css = brand('brand.css');
    expect(css).toContain('html[data-theme="dark"] .brand .logo-dark {\n  display: block;');
    expect(css).toContain(
      'html[data-theme="dark"] .app.is-collapsed .brand .iso-dark {\n  display: block;',
    );
    expect(css).not.toContain('data-palette');
    const dark = versions.filter((one) => one.class.includes('-dark'));
    expect(dark.map((one) => one.ink)).toEqual([brandColors.cream, brandColors.cream]);
    for (const color of Object.values(brandColors)) expect(color).toMatch(/^#[0-9A-F]{6}$/);
  });
});
