// La foto de un producto (07 · R8; diseño de 07b2a, § 3, § 8 y § 11): «Sin foto» con los otros filtros
// y sus cuentas, lo que cuida al servidor (una subida a la vez, el proceso lleno, la que se queda sin
// datos, no pisar lo guardado) y la limpieza de las que dejan de usarse.
import { readdir, utimes } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createPhotoScene,
  held,
  type Photo,
  type PhotoScene,
  parts,
} from '../../testing/catalog/photo-scene.ts';
import { plain } from '../../testing/images.ts';
import { catalogSettings } from './settings.ts';

describe('la foto de un producto: los filtros, los cuidados y la limpieza', () => {
  let kit: PhotoScene['kit'];
  let norte: string;
  let martillo: string;
  let pinza: string;
  let tarugo: string;
  let jpeg: Uint8Array;
  let photoOf: PhotoScene['photoOf'];
  beforeAll(async () => {
    ({ kit, norte, martillo, pinza, tarugo, jpeg, photoOf } = await createPhotoScene());
    // El martillo, con foto.
    await kit.photos.upload(martillo, jpeg);
  });
  afterAll(() => kit.server.close());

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
    const busy = await kit.photos
      .uploadStream(martillo, full.body, { before: ((await photoOf(martillo)) as Photo).sha })
      .finally(() => {
        full.release();
        images.waiting = waiting;
      });
    expect(busy).toMatchObject({ status: 503, body: { error: 'photos-busy' } });
  });

  it('una subida que se queda sin datos se corta, y la foto queda como estaba', async () => {
    kit.later(61_000);
    const before = await photoOf(martillo);
    const { receive } = catalogSettings.photos;
    const idle = receive.idleMs;
    receive.idleMs = 200;
    const slow = held(jpeg);
    const cut = await kit.photos
      .uploadStream(martillo, slow.body, { before: before?.sha ?? null })
      .finally(() => {
        slow.release();
        receive.idleMs = idle;
      });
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
