// Achicar una foto en el celular (03 · R10.3, R10.4; diseño de 07b2b, § 4): qué acepta, el tope de
// píxeles antes de abrirla, el tamaño pedido sin agrandar y la calidad que baja hasta entrar. El dibujo
// es de mentira: el de verdad lo prueban las capturas.
import { describe, expect, it, vi } from 'vitest';
import { platformSettings } from '../settings.ts';
import { type Opened, shrinkPhoto, targetSize } from './shrink.ts';

const be16 = (n: number) => [n >> 8, n & 0xff];
const jpegOf = (width: number, height: number) =>
  new Blob([
    new Uint8Array([
      0xff,
      0xd8,
      0xff,
      0xc0,
      ...be16(17),
      8,
      ...be16(height),
      ...be16(width),
      3,
      0,
      0,
      0,
      0,
      0,
    ]),
  ]);
const heic = new Blob([
  new Uint8Array([0, 0, 0, 24, ...[...'ftypheic'].map((c) => c.charCodeAt(0))]),
]);

// Una foto abierta de mentira: devuelve un JPEG del tamaño que diga `sizes` para cada calidad.
function opener(width: number, height: number, sizeAt: (quality: number) => number | null) {
  const calls: { width: number; height: number; quality: number }[] = [];
  const close = vi.fn();
  const open = vi.fn(
    async (): Promise<Opened> => ({
      width,
      height,
      async encode(w, h, quality) {
        calls.push({ width: w, height: h, quality });
        const size = sizeAt(quality);
        return size === null
          ? null
          : new Blob([new Uint8Array([0xff, 0xd8, 0xff]), new Uint8Array(size)]);
      },
      close,
    }),
  );
  return { open, calls, close };
}

describe('achicar en el celular', () => {
  it('R10.3: el lado más largo al pedido, sin agrandar una más chica', () => {
    expect(targetSize({ width: 4000, height: 3000 }, 1200)).toEqual({ width: 1200, height: 900 });
    expect(targetSize({ width: 3000, height: 4000 }, 1200)).toEqual({ width: 900, height: 1200 });
    expect(targetSize({ width: 800, height: 600 }, 1200)).toEqual({ width: 800, height: 600 });
  });

  it('una foto de 12 MP sale en JPEG de 1.200 px con la primera calidad, y se suelta', async () => {
    const { open, calls, close } = opener(4000, 3000, () => 200_000);
    const shrunk = await shrinkPhoto(jpegOf(4000, 3000), 1200, open);
    expect('bytes' in shrunk && shrunk.bytes.length).toBe(200_003);
    expect(calls).toEqual([{ width: 1200, height: 900, quality: 0.85 }]);
    expect(close).toHaveBeenCalled();
  });

  it('si no entra, baja la calidad de a 0,1 hasta 0,5; después dice que no se pudo', async () => {
    const max = platformSettings.photoRequest.partBytes * platformSettings.photoRequest.maxParts;
    const fits = opener(4000, 3000, (q) => (q < 0.7 ? 1000 : max + 1));
    expect('bytes' in (await shrinkPhoto(jpegOf(4000, 3000), 1200, fits.open))).toBe(true);
    expect(fits.calls.map((call) => Math.round(call.quality * 100))).toEqual([85, 75, 65]);
    const never = opener(4000, 3000, () => max + 1);
    expect(await shrinkPhoto(jpegOf(4000, 3000), 1200, never.open)).toEqual({
      refused: 'too-heavy',
    });
    expect(never.calls.map((call) => Math.round(call.quality * 100))).toEqual([85, 75, 65, 55, 50]);
  });

  it('R10.4: una HEIC u otra cosa no se abre', async () => {
    const { open } = opener(1, 1, () => 1);
    expect(await shrinkPhoto(heic, 1200, open)).toEqual({ refused: 'heic' });
    expect(await shrinkPhoto(new Blob(['%PDF-1.4']), 1200, open)).toEqual({ refused: 'format' });
    expect(open).not.toHaveBeenCalled();
  });

  it('una de más de 50 MP no se abre; una sin medidas, o que el navegador no abre o no dibuja, no se lee', async () => {
    const { open } = opener(1, 1, () => 1);
    expect(await shrinkPhoto(jpegOf(10_000, 6000), 1200, open)).toEqual({ refused: 'too-big' });
    expect(open).not.toHaveBeenCalled();
    const broken = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0])]);
    expect(await shrinkPhoto(broken, 1200, open)).toEqual({ refused: 'unreadable' });
    expect(await shrinkPhoto(jpegOf(100, 100), 1200, async () => undefined)).toEqual({
      refused: 'unreadable',
    });
    const noDraw = opener(100, 100, () => null);
    expect(await shrinkPhoto(jpegOf(100, 100), 1200, noDraw.open)).toEqual({
      refused: 'unreadable',
    });
    expect(noDraw.close).toHaveBeenCalled();
  });
});
