// El rendimiento de la foto del producto (diseño de 07b2a, § 4 y § 9): achicar una foto de celular de
// 12 MP en menos de 1 s, y la peor PNG permitida (50 MP de 16 bits con transparencia) en menos de 5 s
// sin pasar el tope de memoria del proceso. La memoria es el pico del proceso entero (libvips usa
// memoria fuera de JavaScript), leído del sistema. Imprime cada medida para anotarla.
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { afterAll, describe, expect, it } from 'vitest';
import { createImages } from '../../platform/images/images.ts';
import type { ImageFormat } from '../../platform/images/job.ts';
import { saved } from '../../testing/images.ts';
import { createTimer } from '../../testing/perf.ts';
import { catalogSettings } from './settings.ts';

const { photos } = catalogSettings;
const { measured, timed } = createTimer();

// El pico de memoria de un proceso, en MB (Linux).
const peakMb = (pid: number) => {
  const line = readFileSync(`/proc/${pid}/status`, 'utf8').match(/VmHWM:\s+(\d+) kB/);
  return Math.round(Number(line?.[1]) / 1024);
};

// La achica en un proceso nuevo, como la primera foto después de arrancar: lo que tarda y el pico.
async function shrunk(name: string, path: string, format: ImageFormat) {
  const images = createImages(photos.images);
  try {
    const { value, ms } = await timed(name, () =>
      images.shrink({
        path,
        format,
        maxPixels: photos.maxPixels,
        outputs: [photos.large, photos.thumb],
      }),
    );
    const peak = peakMb(images.processIds()[0] as number);
    measured[`${name}: memoria`] = `${peak} MB`;
    return { value, ms, peak };
  } finally {
    await images.close();
  }
}

describe('el rendimiento de la foto del producto', () => {
  afterAll(() => console.table(measured));

  it('una foto de celular de 12 MP, en menos de 1 s', async () => {
    const jpeg = await sharp({
      create: {
        width: 4000,
        height: 3000,
        channels: 3,
        background: { r: 0, g: 0, b: 0 },
        noise: { type: 'gaussian', mean: 128, sigma: 40 },
      },
    })
      .jpeg({ quality: 90 })
      .toBuffer();
    const { value, ms } = await shrunk('JPEG de 12 MP', saved(jpeg, 'celular.jpg'), 'jpeg');
    expect(Array.isArray(value)).toBe(true);
    expect(ms).toBeLessThan(1000);
  });

  it('la peor PNG permitida, en menos de 5 s y dentro del tope de memoria', async () => {
    // 7.071 × 7.071 son 49,99 millones de píxeles: lo más que se abre.
    const side = 7071;
    const png = await sharp({
      create: {
        width: side,
        height: side,
        channels: 4,
        background: { r: 200, g: 80, b: 30, alpha: 0.5 },
      },
    })
      .toColourspace('rgb16')
      .png()
      .toBuffer();
    const { value, ms, peak } = await shrunk(
      'PNG de 50 MP y 16 bits',
      saved(png, 'peor.png'),
      'png',
    );
    expect(Array.isArray(value)).toBe(true);
    expect(ms).toBeLessThan(5000);
    expect(peak).toBeLessThan(photos.images.memoryMb);
  });
});
