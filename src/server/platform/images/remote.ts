// El servidor achica las imágenes en su propio contenedor (ADR-023, service.ts): le manda la imagen
// recibida por la red interna y mira lo que vuelve antes de creerle, como con el proceso local
// (images.ts). Lleva la cuenta de las que mandó, para rechazar la siguiente antes de recibirla si ya
// hay demasiadas. Si el contenedor no contesta o contesta otra cosa, la imagen termina como `crashed`.
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { fits, type Shrinker, type Shrunk } from './images.ts';
import type { ImageJob, Made, Output } from './job.ts';
import { jobHeader } from './service.ts';

export type RemoteOptions = {
  // El plazo de una imagen, y cuántas pueden esperar además de la que se achica.
  timeMs: number;
  waiting: number;
};

type Answer = { outputs?: { data: string; width: number; height: number }[]; failed?: string };

const madeOf = (answer: Answer): Made[] | undefined =>
  answer.outputs?.map((one) => ({
    data: new Uint8Array(Buffer.from(String(one.data), 'base64')),
    width: Number(one.width),
    height: Number(one.height),
  }));

function shrunkOf(answer: Answer, job: ImageJob): Shrunk {
  if (answer.failed === 'unreadable') return 'unreadable';
  const made = madeOf(answer);
  const right =
    made !== undefined &&
    made.length === job.outputs.length &&
    made.every((one, at) => fits(one, job.outputs[at] as Output));
  return right ? made : 'crashed';
}

export function createRemoteImages(url: string, options: RemoteOptions): Shrinker {
  let sent = 0;
  return {
    busy: () => sent > options.waiting,
    async shrink(job: ImageJob): Promise<Shrunk> {
      sent++;
      const { path, ...rest } = job;
      try {
        const response = await fetch(new URL('/shrink', url), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            [jobHeader]: Buffer.from(JSON.stringify(rest)).toString('base64url'),
          },
          body: Readable.toWeb(createReadStream(path)) as ReadableStream,
          duplex: 'half',
          // Lo que esperan las de adelante, más la propia.
          signal: AbortSignal.timeout(options.timeMs * (options.waiting + 1)),
        } as RequestInit);
        if (!response.ok) return 'crashed';
        return shrunkOf((await response.json()) as Answer, job);
      } catch {
        return 'crashed';
      } finally {
        sent--;
      }
    },
    close: async () => undefined,
  };
}
