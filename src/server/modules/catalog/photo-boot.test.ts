// Al arrancar (07 · R8.5; diseño de 07b2a, § 2, y ADR-023): el servidor achica una imagen de prueba con
// el proceso de las fotos y vacía lo que quedó a medio recibir, que puede tener la ubicación.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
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
