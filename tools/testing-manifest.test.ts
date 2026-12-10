import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../src/app/vite.config.ts';

type Manifest = { name: string; short_name: string; icons: unknown[] };
type Emitted = { fileName: string; source: string };
type Plugin = {
  name: string;
  generateBundle: (this: { emitFile: (file: Emitted) => void }) => void;
};

// El manifiesto del ambiente de pruebas lo arma el armado de la aplicación (src/app/vite.config.ts).
describe('la aplicación instalada en el ambiente de pruebas', () => {
  it('Zócalo 00 · E126: se instala como «Ferrebress pruebas», con los mismos íconos', () => {
    const emitted: Emitted[] = [];
    const plugin = (config.plugins as unknown as Plugin[]).find(
      (one) => one.name === 'ferrebress-testing-manifest',
    ) as Plugin;
    plugin.generateBundle.call({ emitFile: (file) => emitted.push(file) });
    const production = JSON.parse(
      readFileSync('src/app/public/manifest.webmanifest', 'utf8'),
    ) as Manifest;
    const testing = JSON.parse(emitted[0]?.source ?? '{}') as Manifest;
    expect(emitted[0]?.fileName).toBe('manifest-testing.webmanifest');
    expect([testing.name, testing.short_name]).toEqual([
      'Ferrebress pruebas',
      'Ferrebress pruebas',
    ]);
    expect(testing.icons).toEqual(production.icons);
  });
});
