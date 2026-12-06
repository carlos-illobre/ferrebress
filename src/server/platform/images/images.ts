// Achicar imágenes en otro proceso (ADR-023): un grupo de un proceso, de a una imagen, con pocas
// esperando; el siguiente pedido se rechaza antes de recibir nada (`busy`). Una imagen que tarda más
// del plazo, pasa el tope de memoria o hace caer el proceso termina como `crashed`, y otro proceso
// ocupa su lugar. Lo que devuelve el proceso se mira antes de creerle: tiene que ser una WebP chica y
// del tamaño pedido. No sabe de qué son las imágenes.
import type { FileStore } from '../storage/files.ts';
import { createWorkerPool } from '../workers/pool.ts';
import type { ImageJob, ImageMessage, Made, Output } from './job.ts';

export type { ImageFormat, Made, Output } from './job.ts';

export type ImagesOptions = {
  memoryMb: number;
  heapMb: number;
  // El plazo de una imagen: el proceso no dice nada hasta terminarla.
  timeMs: number;
  // Cuántas pueden esperar, además de la que se achica.
  waiting: number;
};

export type Shrunk = Made[] | 'unreadable' | 'crashed';

// Lo que pesa como mucho una WebP que devuelve el proceso.
const maxOutputBytes = 2 ** 20;
const ascii = (data: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...data.subarray(from, to));

export const fits = (made: Made, output: Output) =>
  ascii(made.data, 0, 4) === 'RIFF' &&
  ascii(made.data, 8, 12) === 'WEBP' &&
  made.data.byteLength <= maxOutputBytes &&
  made.width <= output.side &&
  made.height <= output.side;

export function createImages(options: ImagesOptions) {
  const pool = createWorkerPool<ImageJob, ImageMessage>({
    entry: new URL('./process.ts', import.meta.url),
    processes: 1,
    memoryMb: options.memoryMb,
    heapMb: options.heapMb,
    stallMs: options.timeMs,
    ends: () => true,
    crashed: { type: 'failed', reason: 'crashed' },
  });
  return {
    // Con la cola llena, la imagen siguiente no entra.
    busy: () => pool.waiting() >= options.waiting,
    async shrink(job: ImageJob): Promise<Shrunk> {
      const said: { last: ImageMessage } = { last: { type: 'failed', reason: 'crashed' } };
      await pool.run(job, (message) => {
        said.last = message;
      }).finished;
      if (said.last.type === 'failed') return said.last.reason;
      const outputs = said.last.outputs;
      const right =
        outputs.length === job.outputs.length &&
        outputs.every((made, at) => fits(made, job.outputs[at] as Output));
      return right ? outputs : 'crashed';
    },
    processIds: pool.processIds,
    close: pool.close,
  };
}

export type Images = ReturnType<typeof createImages>;
// Lo que usa quien achica, con el proceso en esta máquina o en su contenedor (remote.ts).
export type Shrinker = Pick<Images, 'busy' | 'shrink' | 'close'>;

// Una PNG de 4 × 4, para ver al arrancar que sharp anda en esta máquina (ADR-023).
const sample = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGM4EaAARwzEcQAF0hOBdaGyegAAAABJRU5ErkJggg==',
  'base64',
);

async function* sampleParts() {
  yield sample;
}

// Achica la imagen de prueba, recibida como cualquier otra en `files`; si no sale, el servidor no
// arranca.
export async function checkImages(images: Shrinker, files: Pick<FileStore, 'receive'>) {
  const received = await files.receive(sampleParts(), sample.byteLength);
  if (received === 'too-big') throw new Error('Las imágenes no andan: no se pudo recibir');
  try {
    const shrunk = await images.shrink({
      path: received.path,
      format: 'png',
      maxPixels: 16,
      outputs: [{ side: 2, fit: 'cover', quality: 70 }],
    });
    if (!Array.isArray(shrunk)) throw new Error(`Las imágenes no andan: ${shrunk}`);
  } finally {
    await received.remove();
  }
}
