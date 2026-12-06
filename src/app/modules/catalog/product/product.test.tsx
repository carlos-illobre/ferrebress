// La ficha de un producto (07 · pantalla 2): la ficha entera después de la espera, con «Ver costos» el
// proveedor, el costo, la lista y la cuenta; los márgenes rápidos con su precio (E32); cambiar el margen
// con el precio en el momento y «Deshacer» (R2.7), otro margen a mano (E09), la unidad y el IVA (R1.4,
// R1.5) y lo que contesta el servidor cuando no se guarda.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { navigate, route } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import {
  detail,
  id,
  only,
  openProducts,
  productPath,
  quickPrices,
  row,
  rows,
  salePrice,
  sheet,
} from '../../../views/basic/catalog/products-kit.tsx';
import type { Who } from '../../../views/basic/screen-kit.tsx';

const at = `/catalog/products/${id(3)}`;
const product = detail(rows[2] as never);
const open = (routes = {}, who?: Who) =>
  openProducts(
    { [productPath(3)]: { body: product }, ...routes },
    { path: at, ...(who && { who }) },
  );
const price = salePrice;
const button = (name: string | RegExp) => within(sheet()).getByRole('button', { name });
const changed = (more: object) => ({ body: { ...rows[2], stepCents: 100_000, ...more } });
const said = () => within(sheet()).findByRole('alert');

describe('La ficha de un producto', () => {
  afterEach(() => navigate('/', { replace: true }));

  it('catalog-E32: con «Ver costos», el proveedor, el costo, la lista, la cuenta y los márgenes rápidos con su precio', async () => {
    open();
    expect(await within(sheet()).findByText('Ferretería Norte')).toBeTruthy();
    // Costo $ 1.500, IVA 21 % y el paso de $ 1.000: 300 % da $ 7.260, que se cobra $ 8.000.
    expect(quickPrices()).toEqual(['$ 8.000', '$ 6.000', '$ 4.000', '$ 3.000', '$ 3.000']);
    const how = button(/Así se calcula/);
    const opened = how.getAttribute('aria-expanded');
    fireEvent.click(how);
    expect(how.getAttribute('aria-expanded')).not.toBe(opened);
    fireEvent.click(button('De la lista del 14/08/2026'));
    expect(route.get().path).toBe('/catalog/lists/0190e000-0000-7000-8000-000000000003');
  });

  it('el proveedor lleva a su pantalla', async () => {
    open();
    fireEvent.click(await within(sheet()).findByText('Ferretería Norte'));
    expect(route.get().path).toBe('/catalog/suppliers/0190d000-0000-7000-8000-000000000001');
  });

  it('catalog-R2.7: el margen rápido cambia el precio en el momento y «Deshacer» lo vuelve', async () => {
    const server = open({
      [`${productPath(3)}/margin`]: [changed({ margin: 200, sale: '900000' }), changed({})],
    });
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(button(/^200 %/));
    // En el momento, el de la cuenta; después, el que dice el servidor.
    expect(price()).toBe('$ 6.000');
    await waitFor(() => expect(price()).toBe('$ 9.000'));
    fireEvent.click(await screen.findByRole('button', { name: 'Deshacer' }));
    await waitFor(() => expect(price()).toBe('$ 4.000'));
    expect(server.bodies(`${productPath(3)}/margin`)).toEqual([
      { before: 100, value: 200 },
      { before: 200, value: 100 },
    ]);
  });

  it('catalog-E09: otro margen se valida antes de mandarlo; «Sacar el margen» lo deja sin precio', async () => {
    const server = open({
      [`${productPath(3)}/margin`]: [
        changed({ margin: 150 }),
        changed({ margin: null, sale: undefined, state: 'no-price' }),
      ],
    });
    await within(sheet()).findByText('Ferretería Norte');
    const box = within(sheet()).getByLabelText(/Otro margen/);
    for (const wrong of ['0', '10001', '12,5']) {
      fireEvent.input(box, { target: { value: wrong } });
      fireEvent.click(button('Guardar el margen'));
      expect((await said()).textContent).toBe('Un número entero de 1 a 10.000');
    }
    expect(server.bodies(`${productPath(3)}/margin`)).toEqual([]);
    fireEvent.input(box, { target: { value: '150' } });
    fireEvent.click(button('Guardar el margen'));
    await waitFor(() => expect(server.bodies(`${productPath(3)}/margin`)).toHaveLength(1));
    // Hasta que contesta, no se manda otro.
    await waitFor(() => expect(button('Sacar el margen')).toHaveProperty('disabled', false));
    fireEvent.click(button('Sacar el margen'));
    await waitFor(() => expect(price()).toBe('sin precio'));
    expect(server.bodies(`${productPath(3)}/margin`)).toEqual([
      { before: 100, value: 150 },
      { before: 150, value: null },
    ]);
  });

  it('catalog-R1.4, R1.5, E02, E23: la unidad y el IVA se guardan al elegir; «Deshacer» deja el IVA de la lista', async () => {
    const server = open({
      [`${productPath(3)}/unit`]: changed({ unit: 'kg' }),
      [`${productPath(3)}/vat`]: [changed({ vat: 105, vatManual: true }), changed({})],
    });
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(button('kg'));
    await waitFor(() => expect(button('kg').getAttribute('aria-pressed')).toBe('true'));
    fireEvent.click(button('10,5 %'));
    expect(await within(sheet()).findByText('puesto a mano')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Deshacer' }).at(-1) as HTMLElement);
    await waitFor(() => expect(within(sheet()).queryByText('puesto a mano')).toBeNull());
    expect(server.bodies(`${productPath(3)}/unit`)).toEqual([{ before: 'un.', value: 'kg' }]);
    expect(server.bodies(`${productPath(3)}/vat`)).toEqual([
      { before: 210, value: 105, manual: true },
      { before: 105, value: 210, manual: false },
    ]);
  });

  it('catalog-E04: lo que no se guardó se dice en la ficha', async () => {
    const margin = `${productPath(3)}/margin`;
    open({
      [margin]: [
        { status: 409, body: { error: 'product-changed', product: changed({ margin: 80 }).body } },
        { status: 409, body: { error: 'list-applying' } },
        { status: 403, body: { error: 'forbidden', permission: 'catalog.margins' } },
        { status: 429, body: { error: 'too-many-attempts' } },
        { status: 500, body: { error: 'unexpected' } },
      ],
    });
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(button(/^200 %/));
    // E04: lo dice, y el valor de ahora queda en la ficha.
    expect((await said()).textContent).toBe('Lo cambió otra persona recién: ahora dice 80 %');
    expect(within(sheet()).getByText('80 %', { selector: 'b' })).toBeTruthy();
    for (const text of [
      'Se está aplicando una lista de este proveedor: probá en un momento',
      /^Falta el permiso «/,
      'Muchos pedidos seguidos: esperá un momento.',
      'No se pudo guardar. Probá de nuevo.',
    ]) {
      fireEvent.click(button(/^300 %/));
      await waitFor(async () => expect((await said()).textContent).toMatch(text));
    }
  });

  it('catalog-E33: si ya no está al guardar, lo dice y la ficha se cierra', async () => {
    open({ [`${productPath(3)}/unit`]: { status: 404, body: { error: 'not-found' } } });
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(button('kg'));
    expect(await screen.findByText('Este producto ya no está.')).toBeTruthy();
    expect(route.get().path).toBe('/catalog');
  });

  it('la ficha que no llega se puede pedir de nuevo; la más nueva que su renglón lo cambia en la lista', async () => {
    open({
      [productPath(3)]: [
        { status: 500, body: { error: 'unexpected' } },
        {
          body: detail(
            row(3, {
              description: 'Martillo carpintero',
              margin: 120,
              sale: '700000',
              version: 2,
            }),
          ),
        },
      ],
    });
    fireEvent.click(await within(sheet()).findByRole('button', { name: 'Reintentar' }));
    await waitFor(() => expect(price()).toBe('$ 7.000'));
    expect(screen.getAllByText('$ 7.000')).toHaveLength(2);
  });

  it('sin «Cambiar márgenes», el margen se ve pero no los que lo cambian', async () => {
    open({}, only('price-lists.costs', 'catalog.products'));
    await within(sheet()).findByText('Ferretería Norte');
    expect(within(sheet()).queryByLabelText(/Otro margen/)).toBeNull();
    expect(within(sheet()).queryByRole('button', { name: /^300 %/ })).toBeNull();
  });

  it('catalog-R6.2, E22: sin conexión, todo se ve y nada se toca', async () => {
    open();
    await within(sheet()).findByText('Ferretería Norte');
    act(() => online.set(false));
    await waitFor(() => expect(button('kg')).toHaveProperty('disabled', true));
    expect(button(/^300 %/)).toHaveProperty('disabled', true);
    expect(within(sheet()).getByLabelText(/Otro margen/)).toHaveProperty('disabled', true);
    expect(button('Sacar el margen')).toHaveProperty('disabled', true);
    act(() => online.set(true));
    await waitFor(() => expect(button(/^300 %/)).toHaveProperty('disabled', false));
  });

  it('un margen en camino: no se manda otro hasta que conteste', async () => {
    const server = open({ [`${productPath(3)}/margin`]: { held: new Promise(() => {}) } });
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(button(/^300 %/));
    fireEvent.click(button(/^200 %/));
    await waitFor(() => expect(server.bodies(`${productPath(3)}/margin`)).toHaveLength(1));
    expect(button(/^200 %/)).toHaveProperty('disabled', true);
    expect(server.bodies(`${productPath(3)}/margin`)).toEqual([{ before: 100, value: 300 }]);
  });

  it('la lista sin fecha se nombra sin ella', async () => {
    const noDate = detail(rows[2] as never);
    open({ [productPath(3)]: { body: { ...noDate, basis: { ...noDate.basis, listDate: null } } } });
    expect(await within(sheet()).findByRole('button', { name: 'Ver la lista' })).toBeTruthy();
  });

  it('catalog-E17: sin «Ver costos», ni el margen ni el proveedor', async () => {
    open({}, only('catalog.products'));
    await within(sheet()).findByText('Precio de venta');
    expect(within(sheet()).queryByText('Margen')).toBeNull();
    expect(within(sheet()).queryByText('Ferretería Norte')).toBeNull();
  });
});
