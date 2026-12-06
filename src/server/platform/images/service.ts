// Achicar imágenes en su propio contenedor (ADR-023): un servicio HTTP chico, en una red interna a la
// que solo llega el servidor, sin la configuración del servidor ni la red de la base. Recibe la imagen
// en el cuerpo y qué hacer con ella en `X-Image-Job`; la deja en su carpeta temporal, la achica con el
// grupo de un proceso (images.ts) y devuelve las WebP. No sabe de qué son las imágenes.
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import * as z from 'zod/mini';
import type { FileStore } from '../storage/files.ts';
import { type Head, incoming, type Limits } from '../storage/receive.ts';
import type { Images } from './images.ts';
import type { ImageJob } from './job.ts';

export type ServiceOptions = {
  // Lo que puede pesar una imagen recibida, y cuánto se espera que llegue.
  maxBytes: number;
  receive: Limits;
  // Una imagen de más píxeles que esto no se abre, pida lo que pida el servidor.
  maxPixels: number;
};

// Lo que viaja en `X-Image-Job`, en JSON: el formato que dijeron sus primeros bytes y los tamaños.
const output = z.object({
  side: z.int().check(z.minimum(1), z.maximum(4096)),
  fit: z.enum(['inside', 'cover']),
  quality: z.int().check(z.minimum(1), z.maximum(100)),
  maxBytes: z.optional(z.int().check(z.minimum(1))),
  minQuality: z.optional(z.int().check(z.minimum(1), z.maximum(100))),
});
const jobSchema = z.object({
  format: z.enum(['jpeg', 'png', 'webp']),
  maxPixels: z.int().check(z.minimum(1)),
  outputs: z.array(output).check(z.minLength(1), z.maxLength(4)),
});
export type JobHeader = z.infer<typeof jobSchema>;

export const jobHeader = 'x-image-job';

const answer = (res: ServerResponse, status: number, body: object) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

function jobOf(req: IncomingMessage, maxPixels: number): JobHeader | undefined {
  try {
    const raw = String(req.headers[jobHeader] ?? '');
    const job = jobSchema.safeParse(JSON.parse(Buffer.from(raw, 'base64url').toString()));
    return job.success && job.data.maxPixels <= maxPixels ? job.data : undefined;
  } catch {
    return undefined;
  }
}

async function shrink(
  images: Images,
  files: FileStore,
  req: IncomingMessage,
  job: JobHeader,
  options: ServiceOptions,
) {
  const body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
  const head: Head = { bytes: new Uint8Array() };
  const received = await files
    .receive(incoming(body, options.receive, head), options.maxBytes)
    .catch(() => 'cut' as const);
  if (received === 'cut') return { status: 400, body: { failed: 'cut' } };
  if (received === 'too-big') return { status: 413, body: { failed: 'too-big' } };
  try {
    const shrunk = await images.shrink({ ...job, path: received.path } as ImageJob);
    if (!Array.isArray(shrunk)) return { status: 200, body: { failed: shrunk } };
    const outputs = shrunk.map((made) => ({
      data: Buffer.from(made.data).toString('base64'),
      width: made.width,
      height: made.height,
    }));
    return { status: 200, body: { outputs } };
  } finally {
    await received.remove();
  }
}

export function createImagesService(images: Images, files: FileStore, options: ServiceOptions) {
  return createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/health') return answer(res, 200, { ok: true });
    if (req.method !== 'POST' || req.url !== '/shrink')
      return answer(res, 404, { failed: 'not-found' });
    const job = jobOf(req, options.maxPixels);
    if (!job) return answer(res, 400, { failed: 'bad-job' });
    // Con la cola llena, la imagen siguiente no entra, antes de recibirla.
    if (images.busy()) return answer(res, 503, { failed: 'busy' });
    shrink(images, files, req, job, options).then(
      (done) => answer(res, done.status, done.body),
      () => answer(res, 500, { failed: 'crashed' }),
    );
  });
}
