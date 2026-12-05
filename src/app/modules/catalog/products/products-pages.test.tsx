// Catálogo → Productos de a páginas y con la marca (07 · pantalla 1): al ver el último renglón llega
// la siguiente sola hasta el tope y después «Ver más» (E30; acá el tope es 2 para no armar 500); lo
// cambiado desde la ficha se queda en su lugar (E31); la caja de la marca sugiere las del catálogo y
// elegir una filtra (R3.4).
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { navigate } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { held } from '../../../testing/fake-server.ts';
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

vi.mock('../settings.ts', () => ({
  catalogSettings: { settleMs: 150, autoRows: 2, undoMs: 5000, marginLetters: 6 },
}));

// Un IntersectionObserver de mentira: la prueba dice cuándo se ve lo observado.
let seen: ((isIntersecting?: boolean) => void) | undefined;
class Observer {
  readonly call: (entries: { isIntersecting: boolean }[]) => void;
  constructor(call: (entries: { isIntersecting: boolean }[]) => void) {
    this.call = call;
  }
  observe() {
    seen = (isIntersecting = true) => this.call([{ isIntersecting }]);
  }
  disconnect() {}
}

describe('Catálogo → Productos de a páginas y con la marca', () => {
  beforeEach(() => vi.stubGlobal('IntersectionObserver', Observer));
  afterEach(() => {
    navigate('/', { replace: true });
    vi.unstubAllGlobals();
    seen = undefined;
  });

  it('catalog-E30: la siguiente llega sola al ver el último; pasado el tope, con «Ver más»', async () => {
    const two = rows.slice(0, 2);
    const server = openProducts({
      [productsPath]: { body: page(two, { next: 'p2', total: 5 }) },
      [`${productsPath}?after=p2`]: { body: page([rows[2] as never], { next: 'p3' }) },
      [`${productsPath}?after=p3`]: [
        { status: 500, body: { error: 'unexpected' } },
        { body: page([row(4), row(5)]) },
      ],
    });
    const sentAfter = (from: string) =>
      server.sent.filter((one) => one.path === `${productsPath}?after=${from}`).length;
    await screen.findByText('Clavo punta paris');
    // Con 2 ya está en el tope: no llega sola.
    act(() => seen?.());
    fireEvent.click(await screen.findByRole('button', { name: 'Ver más' }));
    await screen.findByText('Martillo carpintero');
    // Que no se vea no trae nada; mientras se pide una, no se pide otra; la que no llegó no se vuelve
    // a pedir sola: lo dice y se pide con «Reintentar».
    act(() => seen?.(false));
    act(() => {
      seen?.();
      seen?.();
    });
    expect(await screen.findByText('No se pudieron traer más productos.')).toBeTruthy();
    act(() => seen?.());
    expect(sentAfter('p3')).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    await waitFor(() => expect(names()).toHaveLength(5));
    expect(sentAfter('p3')).toBe(2);
    expect(screen.queryByText('No se pudieron traer más productos.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ver más' })).toBeNull();
  });

  it('sin conexión, la siguiente no se pide sola', async () => {
    const server = openProducts({
      [productsPath]: { body: page([rows[0] as never], { next: 'p2', total: 2 }) },
    });
    await screen.findByText('Arandela A12 plana');
    act(() => online.set(false));
    act(() => seen?.());
    act(() => online.set(true));
    expect(server.sent.filter((one) => one.path.includes('after='))).toEqual([]);
  });

  it('catalog-E31: el producto cambiado desde la ficha se queda en su lugar', async () => {
    openProducts(
      {
        [productPath(1)]: { body: detail(rows[0] as never) },
        [`${productPath(1)}/margin`]: {
          body: { ...rows[0], stepCents: 100_000, description: 'Zapa', margin: 300 },
        },
      },
      { path: `/catalog/products/${id(1)}` },
    );
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(within(sheet()).getByRole('button', { name: /^300 %/ }));
    await waitFor(() => expect(names()[0]).toBe('Zapa'));
  });

  it('catalog-R3.4: la marca sugiere las del catálogo; elegir filtra, vaciar la saca', async () => {
    const server = openProducts({
      '/api/catalog/brands?q=fi': { body: { brands: ['Fischer', 'Fiat'] } },
      [`${productsPath}?brand=Fischer`]: { body: page([rows[0] as never]) },
    });
    await screen.findByText('Arandela A12 plana');
    const box = screen.getByRole('searchbox', { name: 'Marca' });
    fireEvent.input(box, { target: { value: 'fi' } });
    const list = await screen.findByRole('listbox', { name: 'Marca' });
    fireEvent.click(within(list).getByRole('option', { name: 'Fischer' }));
    await waitFor(() => expect(names()).toEqual(['Arandela A12 plana']));
    expect(screen.queryByRole('listbox', { name: 'Marca' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Sacar la marca' }));
    await waitFor(() => expect(names()).toHaveLength(3));
    fireEvent.input(box, { target: { value: 'fi' } });
    await screen.findByRole('listbox', { name: 'Marca' });
    fireEvent.input(box, { target: { value: '' } });
    expect(screen.queryByRole('listbox', { name: 'Marca' })).toBeNull();
    // Con «Dados de baja», las de los dados de baja; si no llegan, ninguna.
    fireEvent.click(screen.getByRole('button', { name: 'Dados de baja' }));
    fireEvent.input(box, { target: { value: 'zz' } });
    await waitFor(() =>
      expect(server.sent.map((one) => one.path)).toContain(
        '/api/catalog/brands?q=zz&show=discontinued',
      ),
    );
    expect(screen.queryByRole('listbox', { name: 'Marca' })).toBeNull();
  });

  it('un producto de la dirección que no está en la lista: «Cargando» y, si no llega, lo dice', async () => {
    openProducts(
      { [productPath(9)]: { status: 500, body: { error: 'unexpected' } } },
      { path: `/catalog/products/${id(9)}` },
    );
    expect(await within(sheet()).findByText('No se pudo traer el producto.')).toBeTruthy();
  });

  it('catalog-R3.4: la sugerencia de lo escrito antes, que llega tarde, no se muestra', async () => {
    const late = held({ body: { brands: ['Fiat'] } });
    openProducts({
      '/api/catalog/brands?q=f': late.reply,
      '/api/catalog/brands?q=fi': { body: { brands: ['Fischer'] } },
    });
    await screen.findByText('Arandela A12 plana');
    const box = screen.getByRole('searchbox', { name: 'Marca' });
    fireEvent.input(box, { target: { value: 'f' } });
    await new Promise((done) => setTimeout(done, 200));
    fireEvent.input(box, { target: { value: 'fi' } });
    expect(await screen.findByRole('option', { name: 'Fischer' })).toBeTruthy();
    late.release();
    await new Promise((done) => setTimeout(done, 0));
    expect(screen.queryByRole('option', { name: 'Fiat' })).toBeNull();
  });
});
