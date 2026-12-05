// El código de barras de un producto (07 · R7; diseño de 07b1, § 3): cargarlo, sacarlo y deshacerlo,
// que ninguna lista pise uno a mano, los repetidos en la ficha, buscarlo entero con sus formas, los
// dados de baja, lo que no vale, los permisos y Quién hizo qué.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type CatalogKit, createCatalogKit } from '../../testing/catalog/catalog-kit.ts';

describe('el código de barras de un producto', () => {
  let kit: CatalogKit;
  let norte: string;
  let sur: string;
  let martillo: string;
  let tarugo: string;
  let pinza: string;
  beforeAll(async () => {
    kit = await createCatalogKit();
    norte = await kit.supplier('Ferretería Norte');
    sur = await kit.supplier('Distribuidora Sur');
    await kit.applyList(norte, [
      ['M1', 'Martillo', 1500, 21, 'Bremen'],
      ['T1', 'Tarugo S8', 100, 21, 'Fischer', '7790001000017'],
      ['P1', 'Pinza', 900, 21, 'Bremen', '036000291452'],
    ]);
    martillo = await kit.idOf(norte, 'M1');
    tarugo = await kit.idOf(norte, 'T1');
    pinza = await kit.idOf(norte, 'P1');
  });
  afterAll(() => kit.server.close());

  it('catalog-E39: cargado en la ficha queda guardado, y buscarlo lo encuentra', async () => {
    const sent = await kit.setBarcode(martillo, { before: null, value: '7790001000024' });
    expect(sent).toMatchObject({
      status: 200,
      body: { barcode: '7790001000024', barcodeManual: true },
    });
    expect(await kit.search({ q: '7790001000024' })).toMatchObject({
      products: [expect.objectContaining({ id: martillo })],
      byCode: 1,
      byCodeId: martillo,
    });
  });

  it('catalog-E40: una lista que trae otro código no toca el cargado a mano', async () => {
    await kit.applyList(norte, [
      ['M1', 'Martillo', 1500, 21, 'Bremen', '1111111111116'],
      ['T1', 'Tarugo S8', 100, 21, 'Fischer', '7790001000017'],
      ['P1', 'Pinza', 900, 21, 'Bremen', '036000291452'],
    ]);
    expect(await kit.product(martillo)).toMatchObject({
      barcode: '7790001000024',
      barcodeManual: true,
    });
  });

  it('catalog-E41: «Deshacer» hacia el de la lista pone el que guardó la lista, y la lista vuelve a mandar', async () => {
    const back = await kit.setBarcode(martillo, { before: '7790001000024', fromList: true });
    expect(back.body).toMatchObject({ barcode: '1111111111116', barcodeManual: false });
    await kit.applyList(norte, [
      ['M1', 'Martillo', 1500, 21, 'Bremen', '2222222222220'],
      ['T1', 'Tarugo S8', 100, 21, 'Fischer', '7790001000017'],
      ['P1', 'Pinza', 900, 21, 'Bremen', '036000291452'],
    ]);
    expect((await kit.product(martillo)).barcode).toBe('2222222222220');
  });

  it('catalog-R7.3: cargar el mismo que trae la lista lo deja a mano; otra vez lo mismo, nada', async () => {
    const before = kit.audited('products.barcode-changed').length;
    const same = await kit.setBarcode(martillo, {
      before: '2222222222220',
      value: '2222222222220',
    });
    expect(same.body).toMatchObject({ barcode: '2222222222220', barcodeManual: true });
    expect(
      (await kit.setBarcode(martillo, { before: '2222222222220', value: '2222-2222-22220' }))
        .status,
    ).toBe(200);
    expect(kit.audited('products.barcode-changed')).toHaveLength(before + 1);
  });

  it('catalog-E42, E53: lo que no es de 4 a 32 letras y números no se guarda; los signos se sacan', async () => {
    for (const value of ['12 3', 'A'.repeat(33), 'ÑANDU1'])
      expect(await kit.setBarcode(tarugo, { before: '7790001000017', value })).toMatchObject({
        status: 400,
        body: { error: 'invalid-barcode' },
      });
    // De más de 64 ni se mira: no tiene la forma del pedido.
    expect(
      await kit.setBarcode(tarugo, { before: '7790001000017', value: 'x'.repeat(65) }),
    ).toMatchObject({ status: 400, body: { error: 'bad-request' } });
    // «Deshacer» hacia la lista no lleva un valor, y uno a mano no se marca como de la lista.
    for (const body of [
      { before: '7790001000017', fromList: true, value: 'AB1234' },
      { before: '7790001000017', value: 'AB1234', manual: false },
    ])
      expect((await kit.setBarcode(tarugo, body as never)).status).toBe(400);
    expect((await kit.setBarcode(tarugo, { before: 'x'.repeat(65), value: null })).status).toBe(
      400,
    );
    const signs = await kit.setBarcode(tarugo, { before: '7790001000017', value: 'AB-123.4' });
    expect(signs.body).toMatchObject({ barcode: 'AB1234' });
    await kit.setBarcode(tarugo, { before: 'AB1234', fromList: true });
  });

  it('catalog-E43, R7.4: el mismo código en otro producto se guarda; la ficha dice cuáles y la búsqueda trae los dos', async () => {
    await kit.applyList(sur, [['S1', 'Tarugo 8 mm', 120, 21, 'Fischer']]);
    const otro = await kit.idOf(sur, 'S1');
    expect((await kit.setBarcode(otro, { before: null, value: '7790001000017' })).status).toBe(200);
    expect(await kit.product(otro)).toMatchObject({
      sameBarcode: [{ id: tarugo, description: 'Tarugo S8', discontinued: false }],
      sameBarcodeMore: 0,
    });
    const found = await kit.search({ q: '7790001000017' });
    expect(found.byCode).toBe(2);
    expect(found.byCodeId).toBeUndefined();
    expect(found.products.map((one: { id: string }) => one.id).sort()).toEqual(
      [otro, tarugo].sort(),
    );
    // Sin código, ningún repetido.
    expect(await kit.product(martillo)).toMatchObject({ sameBarcode: [] });
  });

  it('catalog-R7.4: la ficha nombra 3 y dice cuántos más', async () => {
    const rows = ['A', 'B', 'C', 'D', 'E'].map(
      (letter) => [`R${letter}`, `Remache ${letter}`, 50, 21, '', '5555555555557'] as const,
    );
    await kit.applyList(sur, [
      ['S1', 'Tarugo 8 mm', 120, 21, 'Fischer'],
      ...rows.map((row) => [...row] as [string, string, number, number, string, string]),
    ]);
    const first = await kit.idOf(sur, 'RA');
    expect(await kit.product(first)).toMatchObject({
      sameBarcode: [
        { description: 'Remache B' },
        { description: 'Remache C' },
        { description: 'Remache D' },
      ],
      sameBarcodeMore: 1,
    });
    expect((await kit.product(first)).sameBarcode).toHaveLength(3);
    // Sin «Ver costos», de los otros solo el identificador, la descripción y si está dado de baja.
    const same = (await kit.product(first, kit.editor.device)).sameBarcode;
    expect(Object.keys((same as object[])[0] as object).sort()).toEqual([
      'description',
      'discontinued',
      'id',
    ]);
  });

  it('catalog-E44: «Sacar el código» lo deja sin código, y la próxima lista no se lo pone', async () => {
    const out = await kit.setBarcode(pinza, { before: '036000291452', value: null });
    expect(out.body).toMatchObject({ barcode: null, barcodeManual: true });
    await kit.applyList(norte, [
      ['M1', 'Martillo', 1500, 21, 'Bremen', '2222222222220'],
      ['T1', 'Tarugo S8', 100, 21, 'Fischer', '7790001000017'],
      ['P1', 'Pinza', 900, 21, 'Bremen', '036000291452'],
    ]);
    expect((await kit.product(pinza)).barcode).toBeNull();
    // Deshacer vuelve al de la lista.
    await kit.setBarcode(pinza, { before: null, fromList: true });
    expect((await kit.product(pinza)).barcode).toBe('036000291452');
  });

  it('catalog-E51, E55: el UPC-A con un 0 adelante es el mismo, y los filtros no cuentan', async () => {
    expect(await kit.search({ q: '0036000291452' })).toMatchObject({ byCode: 1, byCodeId: pinza });
    expect(
      await kit.search({ q: '0036000291452', brand: 'Fischer', show: 'noPrice' }),
    ).toMatchObject({
      products: [],
      byCode: 1,
      byCodeId: pinza,
    });
  });

  it('catalog-E54: una lista sin la columna del código no lo toca; con la celda vacía, lo saca', async () => {
    await kit.applyList(
      norte,
      [
        ['M1', 'Martillo', 1500, 21, 'Bremen'],
        ['T1', 'Tarugo S8', 100, 21, 'Fischer'],
        ['P1', 'Pinza', 900, 21, 'Bremen'],
      ],
      'full',
      false,
    );
    expect((await kit.product(pinza)).barcode).toBe('036000291452');
    // Con la columna y la celda vacía (en la Sur, cuyo lector tiene la columna).
    const remache = await kit.idOf(sur, 'RA');
    await kit.applyList(sur, [['RA', 'Remache A', 50, 21, '', '']], 'partial');
    expect((await kit.product(remache)).barcode).toBeNull();
  });

  it('catalog-E52: el código de un dado de baja, si ningún activo lo tiene, dice cuál; y «Dados de baja» lo encuentra', async () => {
    await kit.applyList(norte, [
      ['M1', 'Martillo', 1500, 21, 'Bremen', '2222222222220'],
      ['P1', 'Pinza', 900, 21, 'Bremen'],
    ]);
    // El tarugo de la Sur tiene el mismo código: se lo saca, así lo tiene solo el dado de baja.
    const otro = await kit.idOf(sur, 'S1');
    await kit.setBarcode(otro, { before: '7790001000017', value: null });
    expect(await kit.search({ q: '7790001000017' })).toMatchObject({
      byCode: 0,
      byCodeGone: { id: tarugo, description: 'Tarugo S8', discontinued: true },
    });
    expect((await kit.search({ q: 'tarugo' })).byCodeGone).toBeUndefined();
    // Las páginas que siguen no lo buscan de nuevo.
    const after = `50:${martillo}`;
    expect((await kit.search({ q: '7790001000017', after })).byCodeGone).toBeUndefined();
    const gone = await kit.search({ q: '7790001000017', show: 'discontinued' });
    expect(gone.products.map((one: { id: string }) => one.id)).toEqual([tarugo]);
    // «Dados de baja» cuenta los activos con el código, y los números son de todo el catálogo.
    expect(gone).toMatchObject({ byCode: 0, total: (await kit.search()).total });
    const pinzaCode = await kit.search({ q: '036000291452', show: 'discontinued' });
    expect(pinzaCode).toMatchObject({ byCode: 1, byCodeId: pinza });
    expect((await kit.search({ q: 'Tarugo s8', show: 'discontinued' })).products).toHaveLength(1);
  });

  it('catalog-E49: sin «Cambiar los datos de un producto», no cambia nada y queda el rechazo', async () => {
    expect(
      await kit.setBarcode(
        martillo,
        { before: '2222222222220', value: '1234' },
        kit.margins.device,
      ),
    ).toMatchObject({
      status: 403,
      body: { error: 'forbidden', permission: 'catalog.products' },
    });
    expect((await kit.product(martillo)).barcode).toBe('2222222222220');
    expect(kit.audited('permission.denied').at(-1)).toMatchObject({
      data: { permission: 'catalog.products' },
    });
  });

  it('catalog-R1.5: dos personas a la vez, como los otros datos', async () => {
    expect(await kit.setBarcode(martillo, { before: '9999', value: '1234' })).toMatchObject({
      status: 409,
      body: { error: 'product-changed', product: { barcode: '2222222222220' } },
    });
  });

  it('catalog-E50: Quién hizo qué dice quién, el producto y los dos códigos', async () => {
    await kit.setBarcode(martillo, { before: '2222222222220', value: '7790001000024' });
    expect(kit.audited('products.barcode-changed').at(-1)).toMatchObject({
      targets: [{ kind: 'product', id: martillo, name: 'Martillo' }],
      changes: { barcode: { before: '2222222222220', after: '7790001000024' } },
    });
    expect(kit.audited('products.barcode-changed').at(-1)?.changes).not.toHaveProperty('price');
  });
});
