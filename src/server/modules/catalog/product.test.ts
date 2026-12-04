// La ficha de un producto y lo que la aplicación necesita de ella (07 · R1.6, R4.1; diseño de la
// aplicación de 07, § 5): por qué está dado de baja, los márgenes rápidos, el paso del redondeo al
// cambiar, las marcas que empiezan con lo escrito y cuántos dados de baja hay.
import { sql } from 'kysely';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type CatalogKit, createCatalogKit } from '../../testing/catalog/catalog-kit.ts';

describe('la ficha de un producto', () => {
  let kit: CatalogKit;
  let supplierId: string;
  let byList: string;
  beforeAll(async () => {
    kit = await createCatalogKit();
    supplierId = await kit.supplier('Ferretería Norte');
    await kit.applyList(supplierId, [
      ['G1', 'Gancho', 100, 21, 'Bremen'],
      ['Q1', 'Queda', 100, 21, 'Bahco'],
    ]);
    await kit.applyList(supplierId, [['Q1', 'Queda', 100, 21, 'Bahco']]);
    byList = await kit.idOf(supplierId, 'G1');
  });
  afterAll(() => kit.server.close());

  it('catalog-E33: dado de baja por una lista, con su fecha, solo a quien ve los costos', async () => {
    const one = await kit.product(byList);
    expect(one).toMatchObject({ discontinued: true, basis: null, gone: { cause: 'list' } });
    expect((one.gone as { since: string }).since).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(await kit.product(byList, kit.seller.device)).not.toHaveProperty('gone');
  });

  it('catalog-E33: dado de baja porque se dio de baja su proveedor', async () => {
    const other = await kit.supplier('Bulonera Centro');
    await kit.applyList(other, [['B1', 'Bulón', 100]]);
    const id = await kit.idOf(other, 'B1');
    const path = `/api/price-lists/suppliers/${other}/deactivate`;
    await kit.admin.request(path, { confirmed: { costs: 1, discontinued: 1 } });
    await kit.server.catalog.indexed();
    expect(await kit.product(id)).toMatchObject({
      supplier: { id: other, name: 'Bulonera Centro' },
      gone: { cause: 'supplier' },
    });
  });

  it('uno que sigue no dice que está dado de baja', async () => {
    const id = await kit.idOf(supplierId, 'Q1');
    expect(await kit.product(id)).not.toHaveProperty('gone');
  });

  it('uno sin artículo de ningún proveedor: sin proveedor ni base', async () => {
    const other = await kit.supplier('Sin artículos');
    await kit.applyList(other, [['S1', 'Soga', 100]]);
    const id = await kit.idOf(other, 'S1');
    await sql`delete from price_lists.items where product_id = ${id}`.execute(
      kit.server.platform.db,
    );
    expect(await kit.product(id)).toMatchObject({ supplier: null, basis: null });
  });

  it('catalog-E32: los márgenes rápidos, solo a quien cambia márgenes', async () => {
    const id = await kit.idOf(supplierId, 'Q1');
    expect(await kit.product(id, kit.margins.device)).toMatchObject({
      quickMargins: [300, 200, 100, 50, 25],
      stepCents: 100_000,
    });
    expect(await kit.product(id, kit.viewer.device)).not.toHaveProperty('quickMargins');
  });

  it('el cambio y el choque traen el paso del redondeo, para la cuenta de la ficha', async () => {
    const id = await kit.idOf(supplierId, 'Q1');
    expect((await kit.setMargin(id, null, 50)).body).toMatchObject({ stepCents: 100_000 });
    const clash = await kit.setMargin(id, null, 60);
    expect(clash.body.product).toMatchObject({ margin: 50, stepCents: 100_000 });
  });

  it('catalog-R3.4: las marcas que empiezan con lo escrito; las de los dados de baja, aparte', async () => {
    const brands = async (query: string) =>
      (await kit.admin.request(`/api/catalog/brands?${query}`)).body.brands;
    expect(await brands('q=ba')).toEqual(['Bahco']);
    expect(await brands('q=BR')).toEqual([]);
    expect(await brands('show=discontinued')).toEqual(['Bremen']);
    expect(await brands('show=discontinued&q=b')).toEqual(['Bremen']);
    expect(await brands('show=discontinued&q=%25')).toEqual([]);
    expect((await kit.admin.request('/api/catalog/brands?show=todo')).status).toBe(400);
  });

  it('catalog-E38: los dados de baja dicen cuántos hay, de la marca elegida', async () => {
    expect(await kit.search({ show: 'discontinued' })).toMatchObject({ discontinuedTotal: 2 });
    expect(await kit.search({ show: 'discontinued', brand: 'bremen' })).toMatchObject({
      discontinuedTotal: 1,
    });
    expect(await kit.search()).not.toHaveProperty('discontinuedTotal');
  });

  it('catalog-E31: la página siguiente sigue desde el último que se vio, aunque ya no esté', async () => {
    const { catalogSettings } = await import('./settings.ts');
    const other = await kit.supplier('Corralón Sur');
    await kit.applyList(other, [
      ['A1', 'Alicate', 100],
      ['A2', 'Arco de sierra', 100],
      ['A3', 'Azada', 100],
    ]);
    const { page } = catalogSettings;
    catalogSettings.page = 1;
    try {
      const first = await kit.search({ show: 'noPrice' });
      expect(first.products.map((one: { description: string }) => one.description)).toEqual([
        'Alicate',
      ]);
      // Le pone precio al que vio y la búsqueda guardada se olvida: la nueva ya no lo tiene.
      await kit.setMargin(await kit.idOf(other, 'A1'), null, 100);
      kit.later(catalogSettings.searchKeepMs + 1);
      const second = await kit.search({ show: 'noPrice', after: first.next });
      expect(second.products.map((one: { description: string }) => one.description)).toEqual([
        'Arco de sierra',
      ]);
      // Si el último ya no existe, sigue desde la posición que decía.
      const nobody = '0190a000-0000-7000-8000-000000000000';
      const third = await kit.search({ show: 'noPrice', after: `1:${nobody}` });
      expect(third.products.map((one: { description: string }) => one.description)).toEqual([
        'Azada',
      ]);
    } finally {
      catalogSettings.page = page;
    }
  });
});
