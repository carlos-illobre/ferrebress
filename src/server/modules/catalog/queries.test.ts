// Cuántas consultas hace cada pedido del catálogo (constitución, paso 6; diseños de 07 y de la foto,
// § 3): buscar sale del índice y la página, de una consulta por clave; un pedido que empieza a hacer
// más falla acá.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPhotoKit, type PhotoKit } from '../../testing/catalog/photo-kit.ts';
import { sideways } from '../../testing/images.ts';

describe('las consultas de cada pedido del catálogo', () => {
  let kit: PhotoKit;
  let id: string;
  beforeAll(async () => {
    kit = await createPhotoKit();
    const supplierId = await kit.supplier('Ferretería Norte');
    await kit.applyList(supplierId, [
      ['C1', 'Clavo', 100],
      ['C2', 'Cuerda', 100],
    ]);
    id = await kit.idOf(supplierId, 'C1');
    // La primera de cada sesión después de un rato también anota su uso: no se cuenta.
    for (const device of [kit.admin, kit.seller.device, kit.margins.device])
      await device.request('/api/catalog/brands');
  });
  afterAll(() => kit.server.close());

  const count = (run: () => Promise<unknown>) =>
    kit.server.countQueries(async () => {
      await run();
    });

  it('buscar: 1 (la página); las marcas: 0; los dados de baja: 2 (la página y cuántos hay)', async () => {
    expect(await count(() => kit.search({ q: 'clavo' }))).toBe(1);
    // Un código que ningún activo tiene: sin página, y 1 por si lo tiene un dado de baja (07 · E52).
    expect(await count(() => kit.search({ q: '7790009999990' }))).toBe(1);
    expect(await count(() => kit.search())).toBe(1);
    expect(await count(() => kit.admin.request('/api/catalog/brands'))).toBe(0);
    expect(await count(() => kit.search({ show: 'discontinued' }))).toBe(2);
    expect(await count(() => kit.admin.request('/api/catalog/brands?show=discontinued&q=b'))).toBe(
      1,
    );
  });

  it('un producto: 1, o 2 con «Ver costos» (de dónde sale su costo)', async () => {
    expect(await count(() => kit.product(id, kit.seller.device))).toBe(1);
    expect(await count(() => kit.product(id))).toBe(2);
  });

  it('un cambio de margen: 4 dentro de la transacción (el paso, la espera, el producto y guardar)', async () => {
    // Abrir y confirmar la transacción son 2 más, y la búsqueda lo lee al confirmar, 1 más.
    expect(await count(() => kit.setMargin(id, null, 50))).toBe(7);
  });

  it('un cambio de código de barras: 3 dentro de la transacción (la espera, el producto y guardar)', async () => {
    // Sin el paso del redondeo: el código no cambia el precio (diseño de 07b1, § 3). La sesión de
    // quien cambia, ya leída.
    await kit.product(id, kit.editor.device);
    expect(await count(() => kit.setBarcode(id, { before: null, value: '7790001000017' }))).toBe(6);
  });

  it('la foto: subirla, 10 (el producto y su fila antes, 5 en la transacción); quitarla, 7', async () => {
    // Antes del cambio, el producto con su foto y la fila de la nueva. En la transacción: el tope de
    // espera, el producto, trabar la foto elegida, guardar y marcar la de antes sin uso. Abrir y
    // confirmar son 2 más, y la búsqueda lo lee al confirmar, 1 más.
    const jpeg = await sideways();
    await kit.product(id, kit.editor.device);
    let sha = '';
    const upload = async () => {
      sha = (await kit.photos.upload(id, jpeg)).body.photo.sha;
    };
    expect(await count(upload)).toBe(10);
    // Quitarla: lo mismo, sin el producto antes, sin fila nueva y sin foto que trabar.
    expect(await count(() => kit.photos.choose(id, sha, null))).toBe(7);
  });
});
