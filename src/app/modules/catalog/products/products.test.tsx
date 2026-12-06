// Catálogo → Productos (07 · pantalla 1): los productos con su precio o por qué no tienen, los números
// de arriba, buscar con la espera (E29), los filtros (E36, E38), la lista vacía, de a páginas (E30),
// lo cambiado que se queda en su lugar (E31), quién ve el margen (E17) y sin conexión (E22).
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigate, route } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import {
  id,
  listGray,
  names,
  only,
  openProducts,
  page,
  productsPath,
  row,
  rows,
} from '../../../views/basic/catalog/products-kit.tsx';

const typeIn = (label: string, text: string) =>
  fireEvent.input(screen.getByRole('searchbox', { name: label }), { target: { value: text } });
const search = 'Buscar por descripción, código o marca';

describe('Catálogo → Productos', () => {
  afterEach(() => {
    navigate('/', { replace: true });
    vi.useRealTimers();
  });

  it('catalog-E16: en orden, con el precio con los decimales del paso o «sin precio», y los números', async () => {
    openProducts();
    await screen.findByText('Arandela A12 plana');
    expect(names()).toEqual(['Arandela A12 plana', 'Clavo punta paris', 'Martillo carpintero']);
    expect(screen.getByText('3 productos · 1 sin precio · 3 sin foto')).toBeTruthy();
    expect(screen.getAllByText('$ 4.000')).toHaveLength(2);
    expect(screen.getByText('sin precio')).toBeTruthy();
    // Con «Ver costos», el margen.
    expect(screen.getAllByText('100 %')).toHaveLength(2);
    expect(screen.getByText('sin margen')).toBeTruthy();
    expect(screen.getByText('X9 · Fischer')).toBeTruthy();
  });

  it('catalog-E17: sin «Ver costos», el precio pero no el margen', async () => {
    openProducts({}, { who: only('users.view') });
    await screen.findByText('Arandela A12 plana');
    expect(screen.queryByText('100 %')).toBeNull();
    expect(screen.queryByText('sin margen')).toBeNull();
  });

  it('catalog-E29: lo escrito se pide una sola vez, después de la última letra', async () => {
    const server = openProducts({
      [`${productsPath}?q=torn`]: { body: page([row(9, { description: 'Tornillo' })]) },
    });
    await screen.findByText('Arandela A12 plana');
    for (const text of ['t', 'to', 'tor', 'torn']) typeIn(search, text);
    expect(await screen.findByText('Tornillo')).toBeTruthy();
    expect(
      server.sent.filter((one) => one.path.startsWith(productsPath)).map((one) => one.path),
    ).toEqual([productsPath, `${productsPath}?q=torn`]);
  });

  it('catalog-E36, E38: «Dados de baja» saca «Sin precio», deja la marca y dice cuántos hay', async () => {
    openProducts({
      [`${productsPath}?show=noPrice`]: { body: page([rows[1] as never]) },
      '/api/catalog/brands?q=fi': { body: { brands: ['Fischer'] } },
      [`${productsPath}?brand=Fischer&show=noPrice`]: { body: page([]) },
      [`${productsPath}?brand=Fischer&show=discontinued`]: {
        body: page([row(7, { description: 'Gancho', discontinued: true })], {
          discontinuedTotal: 12,
          discontinuedNoPhoto: 5,
        }),
      },
    });
    await screen.findByText('Arandela A12 plana');
    fireEvent.click(screen.getByRole('button', { name: 'Sin precio' }));
    await waitFor(() => expect(names()).toEqual(['Clavo punta paris']));
    const brand = screen.getByRole('searchbox', { name: 'Marca' }) as HTMLInputElement;
    fireEvent.input(brand, { target: { value: 'fi' } });
    fireEvent.click(await screen.findByRole('option', { name: 'Fischer' }));
    expect(await screen.findByText('Ningún producto con eso.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Dados de baja' }));
    expect(await screen.findByText('12 dados de baja · 5 sin foto')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sin precio' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    expect(brand.value).toBe('Fischer');
    // Tocarlo de nuevo lo saca.
    fireEvent.click(screen.getByRole('button', { name: 'Dados de baja' }));
    expect(screen.getByRole('button', { name: 'Dados de baja' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
  });

  it('sin resultados, «Sacar los filtros» saca lo buscado y los filtros', async () => {
    openProducts({ [`${productsPath}?q=nada`]: { body: page([], { total: 3, noPrice: 1 }) } });
    await screen.findByText('Arandela A12 plana');
    typeIn(search, 'nada');
    fireEvent.click(await screen.findByRole('button', { name: 'Sacar los filtros' }));
    await screen.findByText('Arandela A12 plana');
    expect((screen.getByRole('searchbox', { name: search }) as HTMLInputElement).value).toBe('');
  });

  it('el catálogo vacío dice de dónde salen los productos y lleva a Listas', async () => {
    openProducts({ [productsPath]: { body: page([]) } });
    fireEvent.click(await screen.findByRole('button', { name: 'Ir a Listas' }));
    expect(route.get().path).toBe('/catalog/suppliers');
  });

  it('elegir un producto lo pone en la dirección: en la computadora reemplaza el paso', async () => {
    openProducts();
    fireEvent.click(await screen.findByText('Martillo carpintero'));
    expect(route.get().path).toBe(`/catalog/products/${id(3)}`);
    await waitFor(() =>
      expect(screen.getByRole('option', { name: /Martillo/ }).getAttribute('aria-selected')).toBe(
        'true',
      ),
    );
  });

  it('catalog-E22: sin conexión, lo último que se vio, en gris, con «Reintentar»; también al volver a abrirlo', async () => {
    openProducts();
    await screen.findByText('Arandela A12 plana');
    act(() => online.set(false));
    expect(await screen.findByText(/Sin conexión: es lo último que se vio/)).toBeTruthy();
    expect(listGray()).toBe(true);
    expect(screen.getByRole('button', { name: /Reintentar/ })).toBeTruthy();
    cleanup();
    openProducts({ [productsPath]: 'offline' });
    expect(await screen.findByText('Arandela A12 plana')).toBeTruthy();
    expect(listGray()).toBe(true);
    act(() => online.set(true));
  });
});
