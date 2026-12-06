// La foto de un producto (07 · R8; diseño de 07b2a, § 3 y § 11), con el proceso de las fotos de verdad:
// ponerla, cambiarla, quitarla y deshacerlo; verla; lo que no se acepta; los choques; los permisos; y
// Quién hizo qué.
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createPhotoScene,
  heic,
  held,
  type Photo,
  type PhotoScene,
  parts,
  pdf,
  text,
} from '../../testing/catalog/photo-scene.ts';

describe('la foto de un producto', () => {
  let kit: PhotoScene['kit'];
  let martillo: string;
  let pinza: string;
  let norte: string;
  let jpeg: Uint8Array;
  let png: Uint8Array;
  let photoOf: PhotoScene['photoOf'];
  beforeAll(async () => {
    ({ kit, martillo, pinza, norte, jpeg, png, photoOf } = await createPhotoScene());
  });
  afterAll(() => kit.server.close());

  it('catalog-E56, E62: subida, queda puesta, derecha, en dos WebP sin lo que traía el archivo', async () => {
    const sent = await kit.photos.upload(martillo, jpeg);
    expect(sent.status).toBe(200);
    // La JPEG es de 400 × 300 sacada de costado: queda derecha, de 300 × 400, sin agrandarse.
    expect(sent.body.photo).toMatchObject({ width: 300, height: 400 });
    const photo = sent.body.photo as Photo;
    expect(await photoOf(martillo)).toEqual(photo);
    const found = await kit.search({ q: 'martillo' });
    expect(found.products[0].photo).toEqual(photo);
    const large = await kit.photos.image(photo.sha);
    expect(large.status).toBe(200);
    expect(large.headers.get('Content-Type')).toBe('image/webp');
    expect(large.headers.get('Content-Disposition')).toBe('inline');
    expect(large.headers.get('Cross-Origin-Resource-Policy')).toBe('same-origin');
    expect(large.headers.get('X-Content-Type-Options')).toBe('nosniff');
    const thumb = await kit.photos.image(photo.thumb);
    for (const [image, size] of [
      [large.bytes, [300, 400]],
      [thumb.bytes, [192, 192]],
    ] as const) {
      const meta = await sharp(image).metadata();
      expect([meta.format, meta.width, meta.height]).toEqual(['webp', ...size]);
      expect([meta.exif, meta.xmp, meta.iptc, meta.icc]).toEqual([
        undefined,
        undefined,
        undefined,
        undefined,
      ]);
    }
  });

  it('catalog-E57, E69: otra foto y «Deshacer» vuelve a la de antes; Quién hizo qué, con las huellas', async () => {
    const first = (await photoOf(martillo)) as Photo;
    const second = (await kit.photos.upload(martillo, png, { before: first.sha, type: 'png' })).body
      .photo as Photo;
    expect(second.sha).not.toBe(first.sha);
    expect(second).toMatchObject({ width: 800, height: 600 });
    const back = await kit.photos.choose(martillo, second.sha, first.sha);
    expect(back).toMatchObject({ status: 200, body: { photo: first } });
    const changes = kit.audited('products.photo-changed').map((event) => event.data);
    expect(changes.slice(-3)).toEqual([
      { change: 'added', before: null, after: first.sha },
      { change: 'replaced', before: first.sha, after: second.sha },
      { change: 'replaced', before: second.sha, after: first.sha },
    ]);
  });

  it('catalog-E58: «Quitar la foto» la deja sin foto, con «Deshacer»; lo mismo otra vez no anota nada', async () => {
    const photo = (await photoOf(martillo)) as Photo;
    expect((await kit.photos.choose(martillo, photo.sha, null)).body.photo).toBeNull();
    expect(kit.audited('products.photo-changed').at(-1)?.data).toMatchObject({ change: 'removed' });
    const count = kit.audited('products.photo-changed').length;
    expect((await kit.photos.choose(martillo, null, null)).status).toBe(200);
    expect(kit.audited('products.photo-changed')).toHaveLength(count);
    expect((await kit.photos.choose(martillo, null, photo.sha)).body.photo).toEqual(photo);
  });

  it('catalog-E67: con una foto vieja, 409 con la de ahora, sin leer el cuerpo; y al elegir', async () => {
    const now = (await photoOf(martillo)) as Photo;
    const slow = held(jpeg);
    const sent = await kit.photos.uploadStream(martillo, slow.body, { before: null });
    slow.release();
    expect(sent).toMatchObject({
      status: 409,
      body: { error: 'product-changed', product: { id: martillo, photo: now } },
    });
    expect(await kit.photos.choose(martillo, null, null)).toMatchObject({
      status: 409,
      body: { product: { photo: now } },
    });
  });

  it('catalog-E67: si otro la cambia mientras se achica, 409 con la de ahora y nada anotado', async () => {
    kit.later(61_000);
    const now = (await photoOf(martillo)) as Photo;
    const slow = held(jpeg);
    const sending = kit.photos.uploadStream(martillo, slow.body, { before: now.sha });
    await new Promise((resolve) => setTimeout(resolve, 100));
    // Otro la quita: la de antes de leer el cuerpo coincidía; la que vale es la de la transacción.
    expect((await kit.photos.choose(martillo, now.sha, null)).status).toBe(200);
    const count = kit.audited('products.photo-changed').length;
    slow.release();
    expect(await sending).toMatchObject({
      status: 409,
      body: { error: 'product-changed', product: { id: martillo, photo: null } },
    });
    expect(kit.audited('products.photo-changed')).toHaveLength(count);
    expect((await kit.photos.choose(martillo, null, now.sha)).body.photo).toEqual(now);
  });

  it('catalog-R8.1: una lista que cambia el producto no le toca la foto; la versión sube con cada cambio', async () => {
    const now = (await photoOf(martillo)) as Photo;
    const version = async () => (await kit.product(martillo)).version as number;
    const before = await version();
    await kit.applyList(norte, [
      ['M1', 'Martillo carpintero', 1800, 21, 'Bremen'],
      ['P1', 'Pinza', 900, 21, 'Bremen'],
      ['T1', 'Tarugo S8', 100, 21, 'Fischer'],
    ]);
    expect(await photoOf(martillo)).toEqual(now);
    const listed = await version();
    expect(listed).toBeGreaterThan(before);
    await kit.photos.choose(martillo, now.sha, null);
    expect(await version()).toBe(listed + 1);
    await kit.photos.choose(martillo, null, now.sha);
  });

  it('elegir una que no está, una miniatura o algo que no es una huella no cambia nada', async () => {
    const now = (await photoOf(martillo)) as Photo;
    for (const value of ['a'.repeat(64), now.thumb])
      expect(await kit.photos.choose(martillo, now.sha, value)).toMatchObject({
        status: 400,
        body: { error: 'photo-gone' },
      });
    expect((await kit.photos.choose(martillo, now.sha, 'no-es-una-huella')).status).toBe(400);
    expect((await kit.photos.choose('no-es-un-id', null, null)).status).toBe(404);
    expect((await kit.photos.upload('no-es-un-id', jpeg)).status).toBe(404);
    expect((await kit.photos.upload('0190f000-0000-7000-8000-000000000000', jpeg)).status).toBe(
      404,
    );
    expect((await kit.photos.upload(martillo, jpeg, { type: 'gif' })).status).toBe(400);
    expect(await photoOf(martillo)).toEqual(now);
  });

  it('catalog-E60, E61: un texto o un PDF llamados .jpg, una PNG que dice ser JPEG, una JPEG cortada y una HEIC no se guardan', async () => {
    kit.later(61_000);
    const cases = [
      [text, 'jpeg', 'photo-unreadable'],
      [pdf, 'jpeg', 'photo-unreadable'],
      [png, 'jpeg', 'photo-unreadable'],
      [heic, 'jpeg', 'photo-heic'],
      // Empieza como una JPEG, pero el proceso de las fotos no la puede abrir.
      [jpeg.subarray(0, 64), 'jpeg', 'photo-unreadable'],
    ] as const;
    for (const [data, type, error] of cases)
      expect(await kit.photos.upload(pinza, data, { type })).toMatchObject({
        status: 400,
        body: { error },
      });
    expect(await photoOf(pinza)).toBeNull();
    // Una vez por ventana por persona, con la huella del original.
    const rejected = kit.audited('products.photo-rejected');
    expect(rejected).toHaveLength(1);
    expect(rejected[0]).toMatchObject({
      targets: [{ kind: 'product', id: pinza, name: 'Pinza' }],
      data: { reason: 'unreadable', original: expect.stringMatching(/^[0-9a-f]{64}$/) },
    });
  });

  it('06 · E60: con el tope en 10 MB, una de 12 MB no se lee si lo dice el pedido, y se corta si no', async () => {
    kit.later(61_000);
    const setting = await kit.setting('photoMaxMb', 10);
    expect(setting.status).toBe(200);
    const slow = held(jpeg);
    const told = await kit.photos.uploadStream(pinza, slow.body, { length: 12 * 2 ** 20 });
    slow.release();
    expect(told).toMatchObject({ status: 413, body: { error: 'file-too-large', maxMb: 10 } });
    const big = new Uint8Array(12 * 2 ** 20);
    big.set(jpeg);
    const streamed = await kit.photos.uploadStream(pinza, parts(big));
    expect(streamed).toMatchObject({ status: 413, body: { maxMb: 10 } });
    await kit.setting('photoMaxMb', 20);
    expect(await photoOf(pinza)).toBeNull();
  });

  it('catalog-E63: sin «Cambiar los datos de un producto», 403 sin leer el cuerpo, anotado, y nada cambia', async () => {
    const now = await photoOf(martillo);
    const slow = held(jpeg);
    const sent = await kit.photos.uploadStream(
      martillo,
      slow.body,
      { before: now?.sha ?? null },
      kit.margins.device,
    );
    slow.release();
    expect(sent).toMatchObject({ status: 403, body: { permission: 'catalog.products' } });
    expect(kit.audited('permission.denied').at(-1)?.data).toMatchObject({
      permission: 'catalog.products',
    });
    expect(
      (await kit.photos.choose(martillo, now?.sha ?? null, null, kit.margins.device)).status,
    ).toBe(403);
    expect(await photoOf(martillo)).toEqual(now);
    // Verla, en cambio, pide solo la sesión.
    expect((await kit.photos.image((now as Photo).thumb, kit.margins.device)).status).toBe(200);
  });

  it('las imágenes: una huella que no es o que no está da 404, sin consultar la base', async () => {
    const queries = await kit.server.countQueries(async () => {
      expect((await kit.photos.image('b'.repeat(64))).status).toBe(404);
    });
    expect(queries).toBe(0);
    expect((await kit.photos.image('no-es-una-huella')).status).toBe(404);
    // Un archivo vacío no es una imagen.
    const empty = await kit.server.platform.files.under('photos').save(parts(), 10);
    expect((await kit.photos.image((empty as { sha256: string }).sha256)).status).toBe(404);
  });
});
