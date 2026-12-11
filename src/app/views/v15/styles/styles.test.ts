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

const names = (file: string) => rules(read(file)).flatMap((r) => [...r.declarations.keys()]);
const sheets = ['tokens.css', 'dark.css', 'payment-methods.css'];
const known = new Set(sheets.flatMap(names));
const palettes = readdirSync(join(here, 'palettes')).filter((f) => f.endsWith('.css'));
const colorValue = /#[0-9a-fA-F]{3,8}|rgba?\(|gradient/;

describe('los estilos de la 1.5', () => {
  it('hay una hoja por cada paleta que no es Lavanda', () => {
    expect(palettes.sort()).toEqual(['clay.css', 'forest.css', 'steel.css']);
  });

  it.each(palettes)(
    'la hoja %s solo redefine variables de color con los nombres de los tokens',
    (file) => {
      const id = file.replace('.css', '');
      const found = rules(read(`palettes/${file}`));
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

  it('cada paleta redefine todos los colores del modo claro que redefine Arcilla', () => {
    const of = (file: string) => rules(read(`palettes/${file}`))[0]?.declarations.keys() ?? [];
    const clay = [...of('clay.css')].sort();
    expect([...of('steel.css')].sort()).toEqual(clay);
    expect([...of('forest.css')].sort()).toEqual(clay);
  });

  // El bloque claro de una paleta pesa lo mismo que el oscuro de `dark.css` y `payment-methods.css`, y
  // se carga después: lo que el modo oscuro cambia, el bloque oscuro de la paleta lo tiene que repetir.
  it.each(palettes)('en oscuro, %s no deja ningún color del modo claro', (file) => {
    const [light, dark] = rules(read(`palettes/${file}`));
    const darkened = new Set(
      ['dark.css', 'payment-methods.css'].flatMap((f) =>
        rules(read(f))
          .filter((r) => r.selector.includes('data-theme="dark"'))
          .flatMap((r) => [...r.declarations.keys()]),
      ),
    );
    const missing = [...(light?.declarations.keys() ?? [])].filter(
      (name) => darkened.has(name) && !dark?.declarations.has(name),
    );
    expect(missing).toEqual([]);
  });

  it('el modo oscuro solo redefine tokens que existen en claro', () => {
    const light = new Set(names('tokens.css'));
    for (const name of names('dark.css').filter((n) => n !== 'color-scheme')) {
      expect(light.has(name), name).toBe(true);
    }
  });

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
    const css = read('tokens.css');
    const urls = [...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1] as string);
    expect(urls.length).toBe(5);
    for (const url of urls) {
      expect(url.startsWith('fonts/')).toBe(true);
      expect(readFileSync(join(here, url)).length).toBeGreaterThan(1000);
    }
  });

  // La letra de la maqueta (common/v15.css): Manrope en todo lo que no dice otra cosa, también en los
  // rótulos, los botones y los campos, que el navegador dibuja con su letra si no la heredan.
  it('la letra arranca en la raíz: Manrope en body, y los controles la heredan', () => {
    const base = rules(read('base.css'));
    const body = base.find((r) => r.selector === 'body')?.declarations;
    expect(body?.get('font')).toBe('500 15px / 1.47 var(--font)');
    const controls = base.find((r) => r.selector === 'button,\ninput,\nselect,\ntextarea');
    expect(controls?.declarations.get('font')).toBe('inherit');
  });

  // Una letra escrita a mano en una pieza se sale de Kanit y Manrope: solo los dos tokens o heredar.
  it('ninguna hoja de la 1.5 nombra otra letra que los tokens', () => {
    const v15 = join(here, '..');
    const files = readdirSync(v15, { recursive: true, encoding: 'utf8' }).filter(
      (f) => f.endsWith('.css') && !f.startsWith('kit'),
    );
    const fonts = files.flatMap((file) =>
      rules(readFileSync(join(v15, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))
        .filter((r) => !r.selector.endsWith('font-face'))
        .flatMap((r) =>
          ['font', 'font-family'].flatMap((name) => {
            const value = r.declarations.get(name);
            return value === undefined ? [] : [`${file}: ${name}: ${value}`];
          }),
        ),
    );
    expect(fonts.length).toBeGreaterThan(0);
    const stray = fonts.filter(
      (line) => !/: (inherit|.*var\(--font(-display)?\))$/.test(line) || /["']/.test(line),
    );
    expect(stray).toEqual([]);
  });

  it('el movimiento de las hojas respeta el tope: solo transform y opacity', () => {
    for (const file of ['tokens.css', 'dark.css', 'payment-methods.css', 'print.css']) {
      expect(read(file)).not.toMatch(/transition-property|@keyframes/);
    }
  });

  // Un control rápido: la medición de verdad la hace `pnpm boot`, con la página y la 1.5 con esta hoja.
  it('el arranque con las hojas de estilo bajo los 256 KB de pnpm boot, con mucho margen', () => {
    const all = readFileSync(join(here, 'index.css'), 'utf8');
    const imported = [...all.matchAll(/@import "\.\/([^"]+)"/g)].map((m) => m[1] as string);
    expect(imported).toEqual([
      'tokens.css',
      'base.css',
      'dark.css',
      'payment-methods.css',
      'palettes/clay.css',
      'palettes/steel.css',
      'palettes/forest.css',
      'print.css',
    ]);
    const bytes = gzipSync(
      imported.map((f) => readFileSync(join(here, f), 'utf8')).join('\n'),
    ).length;
    expect(bytes).toBeLessThan(16 * 1024);
  });
});
