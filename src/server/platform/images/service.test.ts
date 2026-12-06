// Las imágenes en su contenedor (ADR-023): el servicio y el cliente del servidor, en el mismo proceso.
// Achica y devuelve las WebP; lo que no se puede leer lo dice; un pedido sin su trabajo, con más
// píxeles de los que acepta, más pesado que su tope o que no llega entero no se achica; con la cola
// llena, el siguiente no entra; lo que vuelve se mira antes de creerle, y sin el contenedor la imagen
// termina como `crashed`.
import { mkdtempSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { saved, sideways } from '../../testing/images.ts';
import { diskFiles } from '../storage/files.ts';
import { checkImages, createImages, type Shrinker } from './images.ts';
import type { ImageJob } from './job.ts';
import { createRemoteImages } from './remote.ts';
import { createImagesService, jobHeader } from './service.ts';

const images = createImages({ memoryMb: 400, heapMb: 128, timeMs: 10_000, waiting: 2 });
const scratch = diskFiles(mkdtempSync(join(tmpdir(), 'imagenes-')));
const options = {
  maxBytes: 200_000,
  receive: { idleMs: 500, totalMs: 5_000 },
  maxPixels: 1_000_000,
};

async function listening(shrinker: Shrinker = images) {
  const service = createImagesService(shrinker as typeof images, scratch, options);
  await new Promise<void>((resolve) => service.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${(service.address() as AddressInfo).port}`;
  return { service, url };
}
const { service, url } = await listening();
afterAll(async () => {
  service.close();
  await images.close();
});

const photo = saved(await sideways(), 'costado.jpg');
const job = (more: Partial<ImageJob> = {}): ImageJob => ({
  path: photo,
  format: 'jpeg',
  maxPixels: 1_000_000,
  outputs: [
    { side: 128, fit: 'inside', quality: 78 },
    { side: 32, fit: 'cover', quality: 70 },
  ],
  ...more,
});
const remote = createRemoteImages(url, { timeMs: 10_000, waiting: 2 });
const post = (headers: Record<string, string>, body: BodyInit) =>
  fetch(`${url}/shrink`, { method: 'POST', headers, body });
const header = (value: object) => ({
  [jobHeader]: Buffer.from(JSON.stringify(value)).toString('base64url'),
});

describe('las imágenes en su contenedor', () => {
  it('achica una foto por la red y la devuelve; una que no se puede leer lo dice', async () => {
    const shrunk = await remote.shrink(job());
    expect(Array.isArray(shrunk) && shrunk.map((made) => [made.width, made.height])).toEqual([
      [96, 128],
      [32, 32],
    ]);
    expect(await remote.shrink(job({ format: 'png' }))).toBe('unreadable');
    await checkImages(remote, scratch);
    expect(await remote.close()).toBeUndefined();
  });

  it('sin su trabajo, con más píxeles de los que acepta, más pesada o cortada, no se achica', async () => {
    const { path: _, ...rest } = job();
    expect((await post({}, 'x')).status).toBe(400);
    expect((await post({ [jobHeader]: 'no es json' }, 'x')).status).toBe(400);
    expect((await post(header({ ...rest, maxPixels: 2_000_000 }), 'x')).status).toBe(400);
    expect((await post(header(rest), new Uint8Array(300_000))).status).toBe(413);
    // Un cuerpo que no termina de llegar se corta.
    const slow = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(10));
      },
    });
    const cut = await fetch(`${url}/shrink`, {
      method: 'POST',
      headers: header(rest),
      body: slow,
      duplex: 'half',
    } as RequestInit);
    expect(cut.status).toBe(400);
    expect((await fetch(`${url}/health`)).status).toBe(200);
    expect((await fetch(`${url}/otra`)).status).toBe(404);
  });

  it('con la cola llena, el siguiente no entra: el servicio lo rechaza y el cliente no lo manda', async () => {
    const full = await listening({ ...images, busy: () => true });
    const { path: _, ...rest } = job();
    const answer = await fetch(`${full.url}/shrink`, {
      method: 'POST',
      headers: header(rest),
      body: 'x',
    });
    expect(answer.status).toBe(503);
    expect(await createRemoteImages(full.url, { timeMs: 1_000, waiting: 0 }).shrink(job())).toBe(
      'crashed',
    );
    full.service.close();
    // El cliente lleva su cuenta: con una en camino y nadie esperando, la siguiente no entra.
    const one = createRemoteImages(url, { timeMs: 10_000, waiting: 0 });
    const going = one.shrink(job());
    expect(one.busy()).toBe(true);
    await going;
    expect(one.busy()).toBe(false);
  });

  it('lo que vuelve se mira antes de creerle; sin el contenedor, termina como crashed', async () => {
    const lying = await listening({
      ...images,
      shrink: async () => [{ data: new Uint8Array(10), width: 5000, height: 5000 }],
    });
    expect(await createRemoteImages(lying.url, { timeMs: 1_000, waiting: 2 }).shrink(job())).toBe(
      'crashed',
    );
    const failing = await listening({ ...images, shrink: () => Promise.reject(new Error('cayó')) });
    expect(await createRemoteImages(failing.url, { timeMs: 1_000, waiting: 2 }).shrink(job())).toBe(
      'crashed',
    );
    lying.service.close();
    failing.service.close();
    expect(
      await createRemoteImages('http://127.0.0.1:9', { timeMs: 1_000, waiting: 2 }).shrink(job()),
    ).toBe('crashed');
  });
});
