// Lo que hace el proceso de las fotos con cada una (ADR-023): abrirla con sus topes, mirar que sea del
// formato que dijeron sus primeros bytes, girarla según cómo se sacó y armar cada tamaño pedido en una
// WebP nueva, sin los datos del archivo (sharp no los copia si no se le pide). Corre en el proceso hijo
// (process.ts) y se prueba en el mismo proceso. Solo tres lectores de imágenes quedan habilitados: un
// archivo de otro formato no llega a su lector.
import sharp from 'sharp';

export type ImageFormat = 'jpeg' | 'png' | 'webp';
// Un tamaño: el lado más largo, sin agrandar (`inside`), o el cuadrado recortado al centro (`cover`).
export type Output = { side: number; fit: 'inside' | 'cover'; quality: number };
export type ImageJob = { path: string; format: ImageFormat; maxPixels: number; outputs: Output[] };
export type Made = { data: Uint8Array; width: number; height: number };
export type ImageMessage =
  | { type: 'done'; outputs: Made[] }
  | { type: 'failed'; reason: 'unreadable' | 'crashed' };

const loaders = ['VipsForeignLoadJpegFile', 'VipsForeignLoadPngFile', 'VipsForeignLoadWebpFile'];

// Deja habilitados solo los tres lectores; se puede llamar más de una vez.
export function lockLoaders() {
  sharp.block({ operation: ['VipsForeignLoad'] });
  sharp.unblock({ operation: loaders });
}

// `sequentialRead`: abierta de a partes, la peor PNG permitida (50 MP de 16 bits) usa unos 240 MB y
// no 540. `failOn` queda en el de omisión (`warning`): una imagen con algo raro no se abre.
const open = (job: ImageJob) =>
  sharp(job.path, { limitInputPixels: job.maxPixels, pages: 1, sequentialRead: true });

async function made(job: ImageJob, output: Output): Promise<Made> {
  const { data, info } = await open(job)
    .rotate()
    .resize(output.side, output.side, {
      fit: output.fit,
      withoutEnlargement: output.fit === 'inside',
    })
    .webp({ quality: output.quality })
    .toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width, height: info.height };
}

export async function runImageJob(job: ImageJob, send: (message: ImageMessage) => unknown) {
  lockLoaders();
  try {
    if ((await open(job).metadata()).format !== job.format) throw new Error('otro formato');
    const outputs: Made[] = [];
    for (const output of job.outputs) outputs.push(await made(job, output));
    await send({ type: 'done', outputs });
  } catch {
    await send({ type: 'failed', reason: 'unreadable' });
  }
}
