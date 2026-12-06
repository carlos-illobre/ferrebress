// Lo que hace el proceso de las fotos con cada una (ADR-023): abrirla con sus topes, mirar que sea del
// formato que dijeron sus primeros bytes, girarla según cómo se sacó y armar cada tamaño pedido en una
// WebP nueva, sin los datos del archivo (sharp no los copia si no se le pide). Corre en el proceso hijo
// (process.ts) y se prueba en el mismo proceso. Solo tres lectores de imágenes quedan habilitados: un
// archivo de otro formato no llega a su lector.
import sharp from 'sharp';

export type ImageFormat = 'jpeg' | 'png' | 'webp';
// Un tamaño: el lado más largo, sin agrandar (`inside`), o el cuadrado recortado al centro (`cover`).
// Con `maxBytes`, la calidad baja de a pasos desde `quality` hasta que pese eso o menos, sin bajar de
// `minQuality`; si no alcanza, la imagen se achica más: el lugar en el disco lo decide el sistema.
export type Output = {
  side: number;
  fit: 'inside' | 'cover';
  quality: number;
  maxBytes?: number;
  minQuality?: number;
};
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

// Cuánto baja la calidad en cada intento, y cuántas veces se achica si ni la más baja alcanza.
const qualityStep = 8;
const shrinkTries = 4;

type Pixels = { data: Buffer; width: number; height: number; channels: 1 | 2 | 3 | 4 };

const encoded = async (pixels: Pixels, quality: number) => {
  const { data, ...raw } = pixels;
  return new Uint8Array(await sharp(data, { raw }).webp({ quality }).toBuffer());
};

// La calidad más alta, desde `quality` y de a pasos, que pesa `maxBytes` o menos; si ni el piso
// alcanza, la del piso.
async function lightest(pixels: Pixels, output: Output) {
  const floor = output.minQuality ?? output.quality;
  for (let quality = output.quality; ; quality -= qualityStep) {
    const data = await encoded(pixels, quality);
    const light = output.maxBytes === undefined || data.byteLength <= output.maxBytes;
    if (light || quality - qualityStep < floor) return { data, light };
  }
}

// Más chica, en la proporción que le falta para entrar en el peso, con algo de margen.
async function smaller(pixels: Pixels, weight: number, maxBytes: number): Promise<Pixels> {
  const scale = Math.sqrt(maxBytes / weight) * 0.9;
  const { data, ...raw } = pixels;
  const width = Math.max(1, Math.floor(pixels.width * scale));
  const out = await sharp(data, { raw }).resize(width).raw().toBuffer({ resolveWithObject: true });
  return { data: out.data, width: out.info.width, height: out.info.height, channels: raw.channels };
}

// Se abre y se achica una vez; cada calidad se prueba sobre los píxeles ya achicados. Si ni la calidad
// más baja entra en el peso, se achica más: el lugar en el disco manda.
async function made(job: ImageJob, output: Output): Promise<Made> {
  const { data, info } = await open(job)
    .rotate()
    .resize(output.side, output.side, {
      fit: output.fit,
      withoutEnlargement: output.fit === 'inside',
    })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let pixels: Pixels = { data, width: info.width, height: info.height, channels: info.channels };
  for (let tries = 0; ; tries++) {
    const tried = await lightest(pixels, output);
    if (tried.light || tries === shrinkTries || output.maxBytes === undefined)
      return { data: tried.data, width: pixels.width, height: pixels.height };
    pixels = await smaller(pixels, tried.data.byteLength, output.maxBytes);
  }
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
