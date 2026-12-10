// Los bordes de la ficha (07 · pantalla 2): sin ninguno elegido, el dado de baja (E33), lo que ya
// estaba elegido, sin conexión y lo que cambió otra persona, y sin costo.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { navigate } from '../../../platform/router.ts';
import { topScreen } from '../../../platform/screens.ts';
import { online } from '../../../platform/server/api.ts';
import { keyboardForEachTest } from '../../../testing/keyboard/start.ts';
import {
  detail,
  id,
  only,
  openProducts,
  productPath,
  rows,
  salePrice,
  sheet,
} from '../../../views/basic/catalog/products-kit.tsx';
import type { Products } from '../model.ts';

const model = () => topScreen()?.model() as Products;
const changed = (product: object) => ({
  status: 409,
  body: { error: 'product-changed', product: { ...rows[2], stepCents: 100_000, ...product } },
});

describe('los bordes de la ficha', () => {
  keyboardForEachTest();
  afterEach(() => navigate('/', { replace: true }));

  it('sin ninguno elegido, Alt + 1 y F1 no hacen nada', async () => {
    const server = openProducts();
    await screen.findByText('Arandela A12 plana');
    fireEvent.keyDown(window, { key: '1', code: 'Digit1', altKey: true });
    fireEvent.keyDown(window, { key: 'F1', code: 'F1' });
    expect(server.sent.filter((one) => one.path.includes('/margin'))).toEqual([]);
    expect(screen.getByText('Elegí un producto')).toBeTruthy();
  });

  it('catalog-E33: el dado de baja lo dice en la ficha, y se le puede cambiar el margen', async () => {
    const server = openProducts(
      {
        [productPath(3)]: {
          body: detail(rows[2] as never, { discontinued: true, gone: { cause: 'supplier' } }),
        },
        [`${productPath(3)}/margin`]: { held: new Promise(() => {}) },
      },
      { path: `/catalog/products/${id(3)}` },
    );
    expect(
      await within(sheet()).findByText('Dado de baja: su proveedor se dio de baja'),
    ).toBeTruthy();
    fireEvent.click(within(sheet()).getByRole('button', { name: /^300 %/ }));
    await waitFor(() =>
      expect(server.bodies(`${productPath(3)}/margin`)).toEqual([{ before: 100, value: 300 }]),
    );
  });

  it('catalog-E33: sin «Ver costos», solo «Dado de baja»', async () => {
    const { cost: _, margin: __, ...seen } = rows[2] as never as Record<string, unknown>;
    openProducts(
      { [productPath(3)]: { body: { ...seen, discontinued: true, stepCents: 100_000 } } },
      { path: `/catalog/products/${id(3)}`, who: only('catalog.products') },
    );
    expect(await within(sheet()).findByText('Dado de baja')).toBeTruthy();
  });

  it('lo que ya estaba elegido no se manda; sin conexión, nada', async () => {
    const server = openProducts(
      {
        [productPath(3)]: { body: detail(rows[2] as never) },
        [`${productPath(3)}/unit`]: changed({ unit: 'm' }),
        [`${productPath(3)}/vat`]: changed({ vat: 270 }),
      },
      { path: `/catalog/products/${id(3)}` },
    );
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(within(sheet()).getByRole('button', { name: /^100 %/ }));
    fireEvent.click(within(sheet()).getByRole('button', { name: 'un.' }));
    fireEvent.click(within(sheet()).getByRole('button', { name: '21 %' }));
    expect(server.sent.filter((one) => one.path.startsWith(`${productPath(3)}/`))).toEqual([]);
    act(() => online.set(false));
    act(() => model().product.setUnit('kg'));
    fireEvent.keyDown(window, { key: '1', code: 'Digit1', altKey: true });
    expect(server.sent.filter((one) => one.path.startsWith(`${productPath(3)}/`))).toEqual([]);
    act(() => online.set(true));
    // Lo que cambió otra persona se dice con el valor de ahora.
    fireEvent.click(within(sheet()).getByRole('button', { name: 'kg' }));
    expect(await within(sheet()).findByText(/ahora dice m$/)).toBeTruthy();
    fireEvent.click(within(sheet()).getByRole('button', { name: '10,5 %' }));
    expect(await within(sheet()).findByText(/ahora dice 27 %$/)).toBeTruthy();
  });

  it('sin costo, el margen se guarda pero el producto sigue sin precio', async () => {
    const noCost = { ...rows[2], cost: null, sale: undefined, state: 'no-cost' } as never;
    const server = openProducts(
      {
        [productPath(3)]: { body: detail(noCost) },
        [`${productPath(3)}/margin`]: { held: new Promise(() => {}) },
      },
      { path: `/catalog/products/${id(3)}` },
    );
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(within(sheet()).getByRole('button', { name: /^300 %/ }));
    await waitFor(() =>
      expect(server.bodies(`${productPath(3)}/margin`)).toEqual([{ before: 100, value: 300 }]),
    );
    expect(salePrice()).toBe('sin costo');
  });
});
