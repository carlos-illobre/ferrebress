// Lo que hace el proceso de las fotos con cada una (ADR-023), probado en el mismo proceso: sale
// derecha, en WebP y sin los datos del archivo; solo se abren JPEG, PNG y WebP, y del formato que se
// dijo; una imagen que dice ser enorme no se abre.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { claimsHuge, noise, plain, saved, sideways } from '../../testing/images.ts';
import { type ImageJob, type ImageMessage, lockLoaders, runImageJob } from './job.ts';

const large = { side: 128, fit: 'inside', quality: 78 } as const;
const thumb = { side: 32, fit: 'cover', quality: 70 } as const;

const run = async (path: string, more: Partial<ImageJob> = {}) => {
  const sent: ImageMessage[] = [];
  const job: ImageJob = {
    path,
    format: 'jpeg',
    maxPixels: 50_000_000,
    outputs: [large, thumb],
    ...more,
  };
  await runImageJob(job, (message) => sent.push(message));
  expect(sent).toHaveLength(1);
  return sent[0] as ImageMessage;
};

// Lo que dice libvips de una salida: se mira desde un archivo, con el lector de WebP habilitado.
const described = (data: Uint8Array) => {
  const path = saved(data, 'salida.webp');
  return sharp(path).metadata();
};

describe('achicar una foto', () => {
  it('catalog-E62: una JPEG de costado sale derecha, en WebP, y sin la ubicación ni el modelo', async () => {
    const sent = await run(saved(await sideways(), 'costado.jpg'));
    if (sent.type !== 'done') throw new Error(sent.reason);
    const [big, small] = sent.outputs;
    expect([big?.width, big?.height, small?.width, small?.height]).toEqual([96, 128, 32, 32]);
    for (const made of sent.outputs) {
      const info = await described(made.data);
      expect(info.format).toBe('webp');
      expect([info.exif, info.xmp, info.iptc, info.icc, info.orientation]).toEqual([
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      ]);
      expect(Buffer.from(made.data).includes('Ubicacion')).toBe(false);
    }
  });

  it('una PNG y una WebP se abren; una chica no se agranda', async () => {
    const png = saved(await plain(60, 40).png().toBuffer());
    const webp = saved(await plain(60, 40).webp().toBuffer());
    for (const [path, format] of [
      [png, 'png'],
      [webp, 'webp'],
    ] as const) {
      const sent = await run(path, { format });
      expect(sent.type === 'done' && sent.outputs.map((made) => [made.width, made.height])).toEqual(
        [
          [60, 40],
          [32, 32],
        ],
      );
    }
  });

  it('una imagen que no es del formato que se dijo no se abre', async () => {
    const png = saved(await plain(60, 40).png().toBuffer());
    expect(await run(png, { format: 'jpeg' })).toEqual({ type: 'failed', reason: 'unreadable' });
  });

  it('SVG, TIFF, GIF y AVIF no llegan a su lector, aunque digan ser PNG', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>');
    const others = [
      svg,
      await plain(20, 20).tiff().toBuffer(),
      await plain(20, 20).gif().toBuffer(),
      await plain(20, 20).avif().toBuffer(),
    ];
    for (const data of others) {
      const path = saved(data);
      // Con todos los lectores, se abre: es el bloqueo lo que lo frena.
      sharp.unblock({ operation: ['VipsForeignLoad'] });
      expect((await sharp(path).metadata()).width).toBeGreaterThan(0);
      lockLoaders();
      await expect(sharp(path).metadata()).rejects.toThrow('unsupported image format');
      expect(await run(path, { format: 'png' })).toEqual({ type: 'failed', reason: 'unreadable' });
    }
  });

  it('una imagen que dice medir 60.000 × 60.000 no se abre', async () => {
    const path = saved(claimsHuge(60_000), 'enorme.png');
    expect(await run(path, { format: 'png' })).toEqual({ type: 'failed', reason: 'unreadable' });
  });

  it('un archivo cortado no se puede leer', async () => {
    const path = saved((await sideways()).subarray(0, 300), 'cortada.jpg');
    expect(await run(path)).toEqual({ type: 'failed', reason: 'unreadable' });
  });

  it('una con mucho detalle sale igual, aunque pese más', async () => {
    const path = saved(await noise(64).png().toBuffer());
    writeFileSync(`${path}.copia`, readFileSync(path));
    const sent = await run(`${path}.copia`, {
      format: 'png',
      outputs: [{ ...large, quality: 100 }],
    });
    expect(sent.type).toBe('done');
  });

  it('catalog-R8.5: con un peso tope, la calidad baja hasta que entra, y si no alcanza se achica', async () => {
    const photo = saved(await plain(800, 600).jpeg().toBuffer(), 'lisa.jpg');
    const rough = saved(await noise(800).jpeg().toBuffer(), 'ruido.jpg');
    const out = async (path: string, cap: object) => {
      const message = await run(path, {
        outputs: [{ side: 800, fit: 'inside', quality: 80, ...cap }],
      });
      if (message.type !== 'done') throw new Error('no salió');
      return message.outputs[0] as { data: Uint8Array; width: number; height: number };
    };
    // Una que ya entra queda de 800 px.
    const easy = await out(photo, { minQuality: 40, maxBytes: 60 * 1024 });
    expect(easy.width).toBe(800);
    // El ruido no entra ni con la calidad más baja: sale más chica, y pesa 60 KB o menos.
    const free = await out(rough, {});
    expect(free.data.byteLength).toBeGreaterThan(60 * 1024);
    const capped = await out(rough, { minQuality: 40, maxBytes: 60 * 1024 });
    expect(capped.data.byteLength).toBeLessThanOrEqual(60 * 1024);
    expect(capped.width).toBeLessThan(800);
    // Un tope imposible no la achica sin fin: tras unos intentos, queda la última.
    const tiny = await out(rough, { minQuality: 40, maxBytes: 1 });
    expect(tiny.width).toBeGreaterThan(0);
  });
});
