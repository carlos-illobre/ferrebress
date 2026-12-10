// Catálogo → Productos y la ficha con el teclado (07 · pantallas 1 y 2; diseño de la aplicación de 07,
// § 4): Alt + 1 a 5 los márgenes rápidos (con Alt: la comilla de Mayús + 2 se escribe, E37), Alt + M la
// caja del margen y Esc de vuelta a la búsqueda, Alt + U y Alt + I la unidad y el IVA, F1 la cuenta,
// «/» la búsqueda y Esc la vacía (E34), ↓ desde la búsqueda elige el primero (E35) o el siguiente
// (E31) y Alt + R reintenta.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { navigate, route } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { keyboardForEachTest } from '../../../testing/keyboard/start.ts';
import {
  detail,
  id,
  names,
  openProducts,
  page,
  productPath,
  productsPath,
  row,
  rows,
  sheet,
} from '../../../views/basic/catalog/products-kit.tsx';

const at = `/catalog/products/${id(3)}`;
const open = (routes = {}) =>
  openProducts({ [productPath(3)]: { body: detail(rows[2] as never) }, ...routes }, { path: at });
const key = (key: string, code: string, more: object = {}) =>
  fireEvent.keyDown(document.activeElement ?? window, { key, code, ...more });
const alt = (letter: string, code = `Key${letter}`) => key(letter, code, { altKey: true });
const search = () => screen.getByRole('searchbox', { name: /Buscar/ });

describe('Catálogo → Productos con el teclado', () => {
  keyboardForEachTest();
  afterEach(() => navigate('/', { replace: true }));

  it('catalog-E37: Alt + 2 elige el segundo margen rápido; Mayús + 2 no', async () => {
    const server = open({
      [`${productPath(3)}/margin`]: { body: { ...rows[2], stepCents: 100_000, margin: 200 } },
    });
    await within(sheet()).findByText('Ferretería Norte');
    key('"', 'Digit2', { shiftKey: true });
    expect(server.bodies(`${productPath(3)}/margin`)).toEqual([]);
    alt('2', 'Digit2');
    await waitFor(() =>
      expect(server.bodies(`${productPath(3)}/margin`)).toEqual([{ before: 100, value: 200 }]),
    );
  });

  it('Alt + M lleva a la caja del margen y Esc vuelve a la búsqueda', async () => {
    open();
    await within(sheet()).findByText('Ferretería Norte');
    alt('M');
    const box = within(sheet()).getByLabelText(/Otro margen/);
    await waitFor(() => expect(document.activeElement).toBe(box));
    key('Escape', 'Escape');
    await waitFor(() => expect(document.activeElement).toBe(search()));
  });

  it('Alt + U y Alt + I llevan a la unidad y al IVA elegidos; F1 pliega la cuenta', async () => {
    open();
    await within(sheet()).findByText('Ferretería Norte');
    alt('U');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('un.'));
    alt('I');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('21 %'));
    const how = within(sheet()).getByRole('button', { name: /Así se calcula/ });
    const opened = how.getAttribute('aria-expanded');
    key('F1', 'F1');
    await waitFor(() => expect(how.getAttribute('aria-expanded')).not.toBe(opened));
  });

  it('catalog-E35: «/» lleva a la búsqueda y ↓ desde ahí elige el primero', async () => {
    openProducts();
    await screen.findByText('Arandela A12 plana');
    (document.activeElement as HTMLElement | null)?.blur();
    key('/', 'Slash');
    expect(document.activeElement).toBe(search());
    key('ArrowDown', 'ArrowDown');
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(1)}`));
  });

  it('catalog-E34: Esc en la búsqueda la vacía', async () => {
    openProducts();
    await screen.findByText('Arandela A12 plana');
    fireEvent.input(search(), { target: { value: 'mart' } });
    search().focus();
    key('Escape', 'Escape');
    expect((search() as HTMLInputElement).value).toBe('');
  });

  it('catalog-E31: con «Sin precio», al que se le pone margen se queda en su lugar y ↓ lleva al siguiente', async () => {
    const noPrice = { sale: undefined, state: 'no-price', margin: null } as const;
    const first = row(2, { description: 'Clavo punta paris', ...noPrice });
    openProducts({
      [`${productsPath}?show=noPrice`]: {
        body: page([first, row(4, { description: 'Tuerca', ...noPrice })]),
      },
      [productPath(2)]: { body: detail(first) },
      [`${productPath(2)}/margin`]: {
        body: { ...first, stepCents: 100_000, margin: 100, sale: '400000', state: 'priced' },
      },
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Sin precio' }));
    fireEvent.click(await screen.findByText('Clavo punta paris'));
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(within(sheet()).getByRole('button', { name: /^100 %/ }));
    await waitFor(() => expect(names()).toEqual(['Clavo punta paris', 'Tuerca']));
    await waitFor(() => expect(screen.getAllByText('$ 4.000').length).toBeGreaterThan(0));
    search().focus();
    key('ArrowDown', 'ArrowDown');
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(4)}`));
  });

  it('Alt + R vuelve a pedir la lista que no llegó', async () => {
    const server = openProducts({
      [productsPath]: [{ status: 500, body: { error: 'unexpected' } }, { body: page([]) }],
    });
    await screen.findByRole('button', { name: /Reintentar/ });
    alt('R');
    await waitFor(() =>
      expect(server.sent.filter((one) => one.path === productsPath)).toHaveLength(2),
    );
  });

  it('Alt + R vuelve a pedir la ficha que no llegó', async () => {
    const server = open({
      [productPath(3)]: [
        { status: 500, body: { error: 'unexpected' } },
        { body: detail(rows[2] as never) },
      ],
    });
    await within(sheet()).findByRole('button', { name: /Reintentar/ });
    alt('R');
    expect(await within(sheet()).findByText('Ferretería Norte')).toBeTruthy();
    expect(server.sent.filter((one) => one.path === productPath(3))).toHaveLength(2);
  });

  it('Alt + R con la lista al día no pide nada; sin conexión, la vuelve a pedir', async () => {
    const server = openProducts();
    await screen.findByText('Arandela A12 plana');
    const asked = () => server.sent.filter((one) => one.path === productsPath).length;
    alt('R');
    expect(asked()).toBe(1);
    act(() => online.set(false));
    alt('R');
    act(() => online.set(true));
    await waitFor(() => expect(asked()).toBeGreaterThan(1));
  });
});
