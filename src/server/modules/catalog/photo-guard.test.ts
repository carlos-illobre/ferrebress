// Lo que cuida al servidor de quien sube fotos (revisión de seguridad del código de 07b2a, 3): con
// poco lugar en el disco no se acepta ninguna; quien hace caer el proceso de las fotos 3 veces en 10
// minutos espera 10 minutos (photo-crashes.test.ts); y lo que se achicó no se guarda si mientras tanto se quitó el permiso o
// se cerró la sesión.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPhotoScene, held, type PhotoScene } from '../../testing/catalog/photo-scene.ts';
import { catalogSettings } from './settings.ts';

const { photos } = catalogSettings;

describe('lo que cuida al servidor de quien sube fotos', () => {
  let kit: PhotoScene['kit'];
  let martillo: string;
  let jpeg: Uint8Array;
  let photoOf: PhotoScene['photoOf'];
  beforeAll(async () => {
    ({ kit, martillo, jpeg, photoOf } = await createPhotoScene());
  });
  afterAll(() => kit.server.close());

  it('con poco lugar en el disco no se acepta ninguna, sin leer el cuerpo', async () => {
    const free = photos.minFreeBytes;
    photos.minFreeBytes = Number.MAX_SAFE_INTEGER;
    try {
      const slow = held(jpeg);
      const full = await kit.photos.uploadStream(martillo, slow.body);
      slow.release();
      expect(full).toMatchObject({ status: 507, body: { error: 'photos-no-space' } });
    } finally {
      photos.minFreeBytes = free;
    }
    expect(await photoOf(martillo)).toBeNull();
  });

  it('lo achicado no se guarda si mientras tanto se quitó el permiso o se cerró la sesión', async () => {
    kit.later(61_000);
    const margins = await kit.role('Solo márgenes', ['catalog.margins']);
    const slow = held(jpeg);
    const going = kit.photos.uploadStream(martillo, slow.body);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect((await kit.setRoles(kit.editor.id, [margins])).status).toBe(200);
    slow.release();
    expect(await going).toMatchObject({
      status: 403,
      body: { error: 'forbidden', permission: 'catalog.products' },
    });
    expect(await photoOf(martillo)).toBeNull();
    // Otra persona cierra su sesión mientras se achica la suya.
    const other = await kit.person([await kit.role('Fotos', ['catalog.products'])]);
    const second = held(jpeg);
    const closing = kit.photos.uploadStream(martillo, second.body, {}, other.device);
    await new Promise((resolve) => setTimeout(resolve, 100));
    await other.device.request('/api/sign-out', {});
    second.release();
    expect(await closing).toMatchObject({ status: 401, body: { error: 'session-closed' } });
    expect(await photoOf(martillo)).toBeNull();
  });
});
