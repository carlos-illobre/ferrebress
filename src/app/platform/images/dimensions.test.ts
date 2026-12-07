// Las medidas de una foto por su cabecera (diseño de 07b2b, § 4): JPEG (salteando lo que va antes, como
// el EXIF), PNG y las tres formas de WebP; lo que no se encuentra no tiene medidas.
import { describe, expect, it } from 'vitest';
import { dimensionsOf } from './dimensions.ts';

const be16 = (n: number) => [n >> 8, n & 0xff];
const le16 = (n: number) => [n & 0xff, n >> 8];
const le24 = (n: number) => [n & 0xff, (n >> 8) & 0xff, n >> 16];
const text = (s: string) => [...s].map((c) => c.charCodeAt(0));

describe('las medidas por la cabecera', () => {
  it('JPEG: saltea los segmentos de antes (EXIF) y lee el del cuadro', () => {
    const exif = [0xff, 0xe1, ...be16(10), ...Array(8).fill(0)];
    const sof = [0xff, 0xc2, ...be16(17), 8, ...be16(3000), ...be16(4000), 3, 0, 0, 0];
    const bytes = new Uint8Array([0xff, 0xd8, ...exif, 0xff, 0xff, 0xd0, ...sof, 0, 0, 0]);
    expect(dimensionsOf('jpeg', bytes)).toEqual({ width: 4000, height: 3000 });
  });

  it('JPEG sin cuadro, cortado o roto: no tiene medidas', () => {
    expect(dimensionsOf('jpeg', new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0]))).toBe(
      undefined,
    );
    expect(
      dimensionsOf('jpeg', new Uint8Array([0xff, 0xd8, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])),
    ).toBe(undefined);
  });

  it('PNG', () => {
    const bytes = new Uint8Array([
      0x89,
      0x50,
      0x4e,
      0x47,
      0x0d,
      0x0a,
      0x1a,
      0x0a,
      0,
      0,
      0,
      13,
      ...text('IHDR'),
      0,
      0,
      0x0f,
      0xa0,
      0,
      0,
      0x0b,
      0xb8,
    ]);
    expect(dimensionsOf('png', bytes)).toEqual({ width: 4000, height: 3000 });
  });

  it('WebP: con pérdida, sin pérdida y extendido', () => {
    const riff = [...text('RIFF'), 0, 0, 0, 0, ...text('WEBP')];
    const lossy = [
      ...riff,
      ...text('VP8 '),
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0x9d,
      0x01,
      0x2a,
      ...le16(640),
      ...le16(480),
    ];
    expect(dimensionsOf('webp', new Uint8Array(lossy))).toEqual({ width: 640, height: 480 });
    // Sin pérdida: 14 bits de ancho y de alto, menos uno.
    const w = 639;
    const h = 479;
    const bits = w | (h << 14);
    const lossless = [
      ...riff,
      ...text('VP8L'),
      0,
      0,
      0,
      0,
      0x2f,
      bits & 0xff,
      (bits >> 8) & 0xff,
      (bits >> 16) & 0xff,
      (bits >> 24) & 0xff,
    ];
    expect(dimensionsOf('webp', new Uint8Array(lossless))).toEqual({ width: 640, height: 480 });
    const extended = [
      ...riff,
      ...text('VP8X'),
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      ...le24(7999),
      ...le24(5999),
    ];
    expect(dimensionsOf('webp', new Uint8Array(extended))).toEqual({ width: 8000, height: 6000 });
    expect(dimensionsOf('webp', new Uint8Array([...riff, ...text('ALPH')]))).toBe(undefined);
  });
  it('una cabecera cortada no tiene medidas, o tiene las mínimas, sin leer fuera', () => {
    const riff = [...text('RIFF'), 0, 0, 0, 0, ...text('WEBP')];
    const cut = (chunk: string) => new Uint8Array([...riff, ...text(chunk)]);
    expect(dimensionsOf('webp', cut('VP8 '))).toBe(undefined);
    expect(dimensionsOf('webp', cut('VP8X'))).toEqual({ width: 1, height: 1 });
    expect(dimensionsOf('webp', cut('VP8L'))).toEqual({ width: 1, height: 1 });
    expect(dimensionsOf('png', new Uint8Array([0x89, 0x50]))).toBe(undefined);
  });
});
