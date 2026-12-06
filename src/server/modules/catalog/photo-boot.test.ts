// Al arrancar (07 · R8.5; diseño de 07b2a, § 2, y ADR-023): el servidor achica una imagen de prueba con
// el proceso de las fotos, o con su contenedor si lo tiene, y vacía lo que quedó a medio recibir, que
// puede tener la ubicación.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { createImages } from '../../platform/images/images.ts';
import { createImagesService } from '../../platform/images/service.ts';
import { diskFiles } from '../../platform/storage/files.ts';
import { createSignInServer } from '../../testing/sign-in/sign-in-server.ts';

it('al arrancar achica la imagen de prueba y vacía lo que quedó a medio recibir', async () => {
  const filesPath = mkdtempSync(join(tmpdir(), 'archivos-'));
  const tmp = join(filesPath, 'photos', 'tmp');
  mkdirSync(tmp, { recursive: true });
  writeFileSync(join(tmp, 'cortado'), 'una foto a medias, con su ubicación');
  const server = await createSignInServer(undefined, { filesPath, checkImages: true });
  try {
    expect(await readdir(tmp).catch(() => [])).toEqual([]);
  } finally {
    await server.close();
  }
});

it('con el contenedor de las fotos, achica por él la imagen de prueba', async () => {
  const images = createImages({ memoryMb: 400, heapMb: 128, timeMs: 10_000, waiting: 2 });
  const scratch = diskFiles(mkdtempSync(join(tmpdir(), 'imagenes-')));
  const service = createImagesService(images, scratch, {
    maxBytes: 1_000_000,
    receive: { idleMs: 1_000, totalMs: 5_000 },
    maxPixels: 1_000_000,
  });
  await new Promise<void>((resolve) => service.listen(0, '127.0.0.1', resolve));
  const imagesUrl = `http://127.0.0.1:${(service.address() as AddressInfo).port}`;
  let shrunk = 0;
  service.on('request', () => void shrunk++);
  const filesPath = mkdtempSync(join(tmpdir(), 'archivos-'));
  const server = await createSignInServer(undefined, { filesPath, imagesUrl, checkImages: true });
  try {
    expect(shrunk).toBe(1);
  } finally {
    await server.close();
    service.close();
    await images.close();
  }
});
