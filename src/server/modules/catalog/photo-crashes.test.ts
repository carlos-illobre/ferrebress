// Quien hace caer el proceso de las fotos 3 veces en 10 minutos espera 10 minutos para subir otra
// (revisión de seguridad del código de 07b2a, 3). Aparte: el proceso arranca con un tope de tiempo que
// ninguna foto alcanza.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createPhotoScene, type PhotoScene } from '../../testing/catalog/photo-scene.ts';
import { catalogSettings } from './settings.ts';

let kit: PhotoScene['kit'];
let martillo: string;
let jpeg: Uint8Array;
const { images } = catalogSettings.photos;
const time = images.timeMs;
beforeAll(async () => {
  ({ kit, martillo, jpeg } = await createPhotoScene());
  images.timeMs = 1;
});
afterAll(async () => {
  images.timeMs = time;
  await kit.server.close();
});

it('quien hace caer el proceso 3 veces en 10 minutos espera 10 minutos', async () => {
  const other = await kit.person([await kit.role('Fotos', ['catalog.products'])]);
  const upload = () => kit.photos.upload(martillo, jpeg, {}, other.device);
  // El proceso se pasa de tiempo con cualquier foto: termina como si se hubiera caído.
  for (let tries = 0; tries < 3; tries++)
    expect((await upload()).body.error).toBe('photo-unreadable');
  expect((await upload()).body.error).toBe('too-many-attempts');
  kit.later(10 * 60_000 + 1);
  expect((await upload()).body.error).toBe('photo-unreadable');
});
