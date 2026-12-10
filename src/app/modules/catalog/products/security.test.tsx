// Catálogo → Productos desde el lado de quien abusa (diseño de la aplicación de 07, § 8): quitar «Ver
// costos» con la pantalla abierta lo saca en el momento, descarta la ficha y la vuelve a pedir; ↓ apretada no pide una
// ficha por tecla; lo buscado sale con el tope del contrato.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { navigate } from '../../../platform/router.ts';
import { topScreen } from '../../../platform/screens.ts';
import { sessionClosed } from '../../../platform/server/api.ts';
import { keyboardForEachTest } from '../../../testing/keyboard/start.ts';
import {
  capturedText,
  detail,
  id,
  only,
  openProducts,
  productPath,
  productsPath,
  rows,
  sheet,
} from '../../../views/basic/catalog/products-kit.tsx';
import { person } from '../../sign-in/index.ts';
import type { Products } from '../model.ts';

const search = () => screen.getByRole('searchbox', { name: /Buscar/ });

describe('Catálogo → Productos, a prueba de abusos', () => {
  keyboardForEachTest();
  afterEach(() => navigate('/', { replace: true }));

  it('quitar «Ver costos» con la pantalla abierta descarta la ficha que había y la pide de nuevo', async () => {
    const server = openProducts(
      { [productPath(3)]: [{ body: detail(rows[2] as never) }, { held: new Promise(() => {}) }] },
      { path: `/catalog/products/${id(3)}` },
    );
    await within(sheet()).findByText('Ferretería Norte');
    const asked = () => server.sent.filter((one) => one.path === productsPath).length;
    const before = asked();
    act(() => person.set(only('catalog.products')));
    await waitFor(() => expect(within(sheet()).queryByText('Ferretería Norte')).toBeNull());
    expect(screen.queryByText('sin margen')).toBeNull();
    // Mientras llega la nueva, lo que se muestra es el renglón: el proveedor ya no está.
    expect((topScreen() as { model: () => Products }).model().product.shown).not.toHaveProperty(
      'supplier',
    );
    await waitFor(() => expect(asked()).toBeGreaterThan(before));
    await waitFor(() =>
      expect(server.sent.filter((one) => one.path === productPath(3))).toHaveLength(2),
    );
  });

  it('con ↓ apretada se pide solo la ficha del producto en el que se queda', async () => {
    const server = openProducts();
    await screen.findByText('Arandela A12 plana');
    search().focus();
    for (let n = 0; n < 3; n++)
      fireEvent.keyDown(search(), { key: 'ArrowDown', code: 'ArrowDown' });
    await waitFor(() => expect(server.sent.map((one) => one.path)).toContain(productPath(3)));
    expect(server.sent.filter((one) => one.path.startsWith(`${productsPath}/`))).toHaveLength(1);
  });

  it('lo buscado sale con el tope del contrato, aunque se escriba más', async () => {
    const server = openProducts();
    await screen.findByText('Arandela A12 plana');
    fireEvent.input(search(), { target: { value: `${'a'.repeat(100)}<>"'` } });
    await waitFor(() =>
      expect(server.sent.map((one) => one.path)).toContain(`${productsPath}?q=${'a'.repeat(80)}`),
    );
  });

  it('sign-in-R3.4: con la sesión cerrada, el costo, el margen y el proveedor dejan de estar', async () => {
    openProducts(
      { [productPath(3)]: { body: detail(rows[2] as never) } },
      { path: `/catalog/products/${id(3)}` },
    );
    await within(sheet()).findByText('Ferretería Norte');
    act(() => sessionClosed.set('expired'));
    await waitFor(() => expect(within(sheet()).queryByText('Ferretería Norte')).toBeNull());
    expect(screen.queryByText('100 %')).toBeNull();
    act(() => sessionClosed.set(undefined));
  });

  it('app-R9.4: la captura de «Algo salió mal» no muestra costos, márgenes ni el proveedor', async () => {
    openProducts(
      {
        [productPath(3)]: { body: detail(rows[2] as never) },
        [`${productPath(3)}/margin`]: {
          status: 409,
          body: {
            error: 'product-changed',
            product: { ...rows[2], stepCents: 100_000, margin: 45 },
          },
        },
      },
      { path: `/catalog/products/${id(3)}` },
    );
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.input(within(sheet()).getByLabelText(/Otro margen/), { target: { value: '345' } });
    fireEvent.click(within(sheet()).getByRole('button', { name: /^200 %/ }));
    await within(sheet()).findByText(/ahora dice 45 %/);
    const captured = capturedText();
    for (const hidden of ['Ferretería Norte', '1.500', '45 %', '100 %', '200 %', '345'])
      expect(captured).not.toContain(hidden);
    // El precio de venta sí se ve: no pide «Ver costos».
    expect(captured).toContain('$ 4.000');
  });
});
