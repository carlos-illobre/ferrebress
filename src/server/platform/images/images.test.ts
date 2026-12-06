// Achicar en otro proceso (ADR-023): arranca sin el entorno del servidor; uno que tarda o se pasa de
// memoria se termina y el siguiente anda; con la cola llena, la siguiente no entra; lo que devuelve se
// mira antes de creerle; al arrancar el servidor, la imagen de prueba sale.
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { noise, plain, saved, sideways } from '../../testing/images.ts';
import { diskFiles } from '../storage/files.ts';
import { checkImages, createImages, type ImagesOptions } from './images.ts';
import type { ImageJob } from './job.ts';

const options: ImagesOptions = { memoryMb: 400, heapMb: 128, timeMs: 10_000, waiting: 2 };
const images = createImages(options);
afterAll(() => images.close());

const photo = saved(await sideways(), 'costado.jpg');
const job = (more: Partial<ImageJob> = {}): ImageJob => ({
  path: photo,
  format: 'jpeg',
  maxPixels: 50_000_000,
  outputs: [
    { side: 128, fit: 'inside', quality: 78 },
    { side: 32, fit: 'cover', quality: 70 },
  ],
  ...more,
});
const sizes = (shrunk: Awaited<ReturnType<typeof images.shrink>>) =>
  Array.isArray(shrunk) ? shrunk.map((made) => [made.width, made.height]) : shrunk;

describe('achicar en otro proceso', () => {
  it('achica una foto, y una que no se puede leer lo dice', async () => {
    expect(sizes(await images.shrink(job()))).toEqual([
      [96, 128],
      [32, 32],
    ]);
    expect(await images.shrink(job({ format: 'png' }))).toBe('unreadable');
  });

  it('el proceso arranca sin ninguna variable de entorno', () => {
    const [pid] = images.processIds();
    // Solo las dos que pone Node para hablar con el proceso.
    const names = readFileSync(`/proc/${pid}/environ`, 'utf8')
      .split('\0')
      .filter(Boolean)
      .map((pair) => pair.split('=')[0]);
    expect(names.sort()).toEqual(['NODE_CHANNEL_FD', 'NODE_CHANNEL_SERIALIZATION_MODE']);
  });

  it('con la cola llena, la siguiente no entra', async () => {
    const running = [images.shrink(job()), images.shrink(job()), images.shrink(job())];
    expect(images.busy()).toBe(true);
    await Promise.all(running);
    expect(images.busy()).toBe(false);
  });

  it('uno que tarda más del plazo o pasa su tope de memoria se termina, y el siguiente anda', async () => {
    // Una grande y entrelazada, que se abre entera en la memoria y tarda más que la mirada a la memoria
    // (cada 100 ms).
    const interlaced = plain(6000, 6000).png({ compressionLevel: 1, progressive: true });
    const big = saved(await interlaced.toBuffer(), 'grande.png');
    for (const tight of [{ timeMs: 1 }, { memoryMb: 1 }]) {
      const other = createImages({ ...options, ...tight });
      expect(await other.shrink(job({ path: big, format: 'png' }))).toBe('crashed');
      other.close();
    }
    expect(Array.isArray(await images.shrink(job()))).toBe(true);
  });

  it('lo que vuelve y no es una WebP de menos de 1 MB del tamaño pedido no se cree', async () => {
    const detailed = saved(await noise(1200).png().toBuffer(), 'ruido.png');
    const heavy = job({
      path: detailed,
      format: 'png',
      outputs: [{ side: 1200, fit: 'inside', quality: 100 }],
    });
    expect(await images.shrink(heavy)).toBe('crashed');
  });

  it('la imagen de prueba del arranque sale; si no sale, el servidor no arranca', async () => {
    const files = diskFiles(mkdtempSync(join(tmpdir(), 'arranque-')));
    await checkImages(images, files);
    const broken = createImages({ ...options, timeMs: 1 });
    await expect(checkImages(broken, files)).rejects.toThrow('Las imágenes no andan: crashed');
    await expect(checkImages(images, { receive: async () => 'too-big' })).rejects.toThrow(
      'no se pudo recibir',
    );
    broken.close();
  });
});
