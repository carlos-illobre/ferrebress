// La foto de un producto (07 · R8; diseño de 07b2a, § 3 y § 11), con el proceso de las fotos de verdad:
// ponerla, cambiarla, quitarla y deshacerlo; verla; lo que no se acepta; los choques; los permisos;
// la limpieza; y Quién hizo qué.
import { readdir, utimes } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPhotoKit, type PhotoKit } from '../../testing/catalog/photo-kit.ts';
import { plain, sideways } from '../../testing/images.ts';
import { catalogSettings } from './settings.ts';

type Photo = { sha: string; thumb: string; width: number; height: number };

const text = new TextEncoder().encode('Esto es un texto que se llama foto.jpg');
const pdf = new TextEncoder().encode('%PDF-1.7\n1 0 obj << >> endobj\n');
const heic = Uint8Array.from([0, 0, 0, 24, ...new TextEncoder().encode('ftypheic'), 0, 0, 0, 0]);

async function* parts(...chunks: Uint8Array[]) {
  for (const chunk of chunks) yield chunk;
}
// Manda una parte y se queda esperando hasta que se la suelte: si el servidor leyera el cuerpo, la
// respuesta no llegaría.
function held(first: Uint8Array) {
  let release!: () => void;
  const done = new Promise<void>((resolve) => {
    release = resolve;
  });
  async function* body() {
    yield first;
    await done;
  }
  return { body: body(), release };
}

describe('la foto de un producto', () => {
  let kit: PhotoKit;
  let norte: string;
  let martillo: string;
  let pinza: string;
  let tarugo: string;
  let jpeg: Uint8Array;
  let png: Uint8Array;
  beforeAll(async () => {
    kit = await createPhotoKit();
    norte = await kit.supplier('Ferretería Norte');
    await kit.applyList(norte, [
      ['M1', 'Martillo', 1500, 21, 'Bremen'],
      ['P1', 'Pinza', 900, 21, 'Bremen'],
      ['T1', 'Tarugo S8', 100, 21, 'Fischer'],
    ]);
    martillo = await kit.idOf(norte, 'M1');
    pinza = await kit.idOf(norte, 'P1');
    tarugo = await kit.idOf(norte, 'T1');
    jpeg = await sideways();
    png = await plain(800, 600).png().toBuffer();
  });
  afterAll(() => kit.server.close());

  const photoOf = async (id: string) => (await kit.product(id)).photo as Photo | null;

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

  it('06 · E60: con el tope en 1 MB, más grande no se lee si lo dice el pedido, y se corta si no', async () => {
    kit.later(61_000);
    const setting = await kit.setting('photoMaxMb', 1);
    expect(setting.status).toBe(200);
    const slow = held(jpeg);
    const told = await kit.photos.uploadStream(pinza, slow.body, { length: 2 * 2 ** 20 });
    slow.release();
    expect(told).toMatchObject({ status: 413, body: { error: 'file-too-large', maxMb: 1 } });
    const big = new Uint8Array(2 ** 20 + 1);
    big.set(jpeg);
    const streamed = await kit.photos.uploadStream(pinza, parts(big));
    expect(streamed).toMatchObject({ status: 413, body: { maxMb: 1 } });
    await kit.setting('photoMaxMb', 20);
    expect(await photoOf(pinza)).toBeNull();
  });

  it('catalog-E63: sin «Cambiar los datos de un producto», 403 sin leer el cuerpo y nada cambia', async () => {
    const now = await photoOf(martillo);
    expect(
      (await kit.photos.upload(martillo, jpeg, { before: now?.sha ?? null }, kit.margins.device))
        .status,
    ).toBe(403);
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

  it('catalog-E64, R8.10: «Sin foto» con la marca, con «Sin precio» y con «Dados de baja», y sus cuentas', async () => {
    const all = await kit.search({ noPhoto: '1' });
    expect(all.products.map((row: { id: string }) => row.id).sort()).toEqual(
      [pinza, tarugo].sort(),
    );
    expect([all.total, all.noPhoto]).toEqual([3, 2]);
    expect((await kit.search({ noPhoto: '1', brand: 'Fischer' })).products).toHaveLength(1);
    // Las tres vienen sin margen: con uno, «Sin foto» y «Sin precio» juntos dejan solo el otro.
    await kit.setMargin(pinza, null, 50);
    const both = await kit.search({ noPhoto: '1', show: 'noPrice' });
    expect(both.products.map((row: { id: string }) => row.id)).toEqual([tarugo]);
    expect([both.total, both.noPrice, both.noPhoto]).toEqual([3, 2, 2]);
    // El tarugo deja de venir: queda dado de baja, y se le puede poner foto igual.
    await kit.applyList(norte, [
      ['M1', 'Martillo', 1500, 21, 'Bremen'],
      ['P1', 'Pinza', 900, 21, 'Bremen'],
    ]);
    const gone = await kit.search({ show: 'discontinued', noPhoto: '1' });
    expect(gone).toMatchObject({ discontinuedTotal: 1, discontinuedNoPhoto: 1, noPhoto: 1 });
    expect(gone.products.map((row: { id: string }) => row.id)).toEqual([tarugo]);
    kit.later(61_000);
    expect((await kit.photos.upload(tarugo, jpeg)).status).toBe(200);
    expect(await kit.search({ show: 'discontinued', noPhoto: '1' })).toMatchObject({
      products: [],
      discontinuedTotal: 1,
      discontinuedNoPhoto: 0,
    });
  });

  it('subir como foto de otro los bytes exactos de la grande y la miniatura de uno no las toca', async () => {
    const theirs = (await photoOf(martillo)) as Photo;
    const large = (await kit.photos.image(theirs.sha)).bytes;
    const thumb = (await kit.photos.image(theirs.thumb)).bytes;
    kit.later(61_000);
    expect((await kit.photos.upload(pinza, large, { type: 'webp' })).status).toBe(200);
    kit.later(61_000);
    const mine = (await photoOf(pinza)) as Photo;
    expect((await kit.photos.upload(pinza, thumb, { before: mine.sha, type: 'webp' })).status).toBe(
      200,
    );
    expect((await kit.photos.image(theirs.sha)).bytes).toEqual(large);
    expect((await kit.photos.image(theirs.thumb)).bytes).toEqual(thumb);
    // El original recibido nunca queda en el disco.
    const store = kit.server.platform.files.under('photos');
    const tmp = join(dirname(store.pathOf(theirs.sha) as string), 'tmp');
    expect(await readdir(tmp)).toEqual([]);
  });

  it('una sola subida a la vez por persona; con el proceso lleno, 503; las dos sin leer el cuerpo', async () => {
    kit.later(61_000);
    const before = (await photoOf(pinza)) as Photo;
    const slow = held(jpeg);
    const first = kit.photos.uploadStream(pinza, slow.body, { before: before.sha });
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(await kit.photos.upload(tarugo, jpeg)).toMatchObject({
      status: 429,
      body: { error: 'photo-uploading' },
    });
    slow.release();
    expect((await first).status).toBe(200);
    const { images } = catalogSettings.photos;
    const waiting = images.waiting;
    images.waiting = 0;
    const full = held(jpeg);
    const busy = await kit.photos.uploadStream(martillo, full.body, {
      before: ((await photoOf(martillo)) as Photo).sha,
    });
    full.release();
    images.waiting = waiting;
    expect(busy).toMatchObject({ status: 503, body: { error: 'photos-busy' } });
  });

  it('una subida que se queda sin datos se corta, y la foto queda como estaba', async () => {
    kit.later(61_000);
    const before = await photoOf(martillo);
    const { receive } = catalogSettings.photos;
    const idle = receive.idleMs;
    receive.idleMs = 200;
    const slow = held(jpeg);
    const cut = await kit.photos.uploadStream(martillo, slow.body, { before: before?.sha ?? null });
    slow.release();
    receive.idleMs = idle;
    expect(cut).toMatchObject({ status: 400, body: { error: 'bad-request' } });
    expect(await photoOf(martillo)).toEqual(before);
    expect(kit.audited('products.photo-rejected').at(-1)?.data).toMatchObject({ reason: 'cut' });
  });

  it('catalog-E57: la de antes se borra pasada una hora desde que dejó de usarse, aunque sea vieja; la que se usa, nunca', async () => {
    // La de antes del martillo es también la del tarugo: esa no se borra.
    const shared = (await photoOf(martillo)) as Photo;
    expect((await photoOf(tarugo))?.sha).toBe(shared.sha);
    kit.later(61_000);
    const old = (
      await kit.photos.upload(martillo, await plain(450, 450).jpeg().toBuffer(), {
        before: shared.sha,
      })
    ).body.photo as Photo;
    await kit.pass(2 * 60 * 60_000);
    const replaced = await kit.photos.upload(martillo, await plain(500, 500).jpeg().toBuffer(), {
      before: old.sha,
    });
    const now = replaced.body.photo as Photo;
    // Recién cambiada: sigue para «Deshacer», aunque se guardó hace dos horas.
    await kit.server.runJobs();
    expect((await kit.photos.image(old.sha)).status).toBe(200);
    await kit.pass(61 * 60_000);
    await kit.server.runJobs();
    expect((await kit.photos.image(old.sha)).status).toBe(404);
    expect((await kit.photos.choose(martillo, now.sha, old.sha)).body.error).toBe('photo-gone');
    for (const sha of [now.sha, now.thumb]) expect((await kit.photos.image(sha)).status).toBe(200);
  });

  it('los archivos de las fotos que ninguna fila nombra se borran', async () => {
    const store = kit.server.platform.files.under('photos');
    const lost = await store.save(parts(new TextEncoder().encode('perdido')), 100);
    if (lost === 'too-big') throw new Error('no');
    const path = store.pathOf(lost.sha256) as string;
    const old = new Date(Date.now() - 2 * 60 * 60_000);
    await utimes(path, old, old);
    // Uno viejo que nombra una fila se queda.
    const used = (await photoOf(martillo)) as Photo;
    await utimes(store.pathOf(used.thumb) as string, old, old);
    await kit.server.runJobs();
    expect((await kit.photos.image(lost.sha256)).status).toBe(404);
    expect((await kit.photos.image(used.thumb)).status).toBe(200);
  });
});
