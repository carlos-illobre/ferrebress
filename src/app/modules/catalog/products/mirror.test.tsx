// Catálogo → Productos en los dos dispositivos (07 · R6.1, E21): lo buscado y los filtros que llegan
// del otro se ven acá, con los resultados pedidos por este, y también el producto elegido y cerrarlo; lo que llega pasado de los topes del
// contrato no entra (diseño de la aplicación de 07, § 8).
import { act, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { mirror } from '../../../platform/mirror/registry.ts';
import { bindRoute } from '../../../platform/mirror/route.ts';
import { navigate } from '../../../platform/router.ts';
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

const search = () => screen.getByRole('searchbox', { name: /Buscar/ }) as HTMLInputElement;

describe('Catálogo → Productos, desde el otro dispositivo', () => {
  afterEach(() => navigate('/', { replace: true }));

  it('catalog-E21: lo buscado y el filtro del otro se ven acá, pedidos por este', async () => {
    const server = openProducts({
      [`${productsPath}?q=torn&show=noPrice`]: {
        body: page([row(9, { description: 'Tornillo' })]),
      },
    });
    await screen.findByText('Arandela A12 plana');
    act(() =>
      mirror.receive([
        { k: 'catalog.q', v: 'torn', c: 900, l: true },
        { k: 'catalog.show', v: 'noPrice', c: 901, l: true },
      ]),
    );
    await waitFor(() => expect(names()).toEqual(['Tornillo']));
    expect(search().value).toBe('torn');
    expect(server.sent.map((one) => one.path)).toContain(`${productsPath}?q=torn&show=noPrice`);
  });

  it('catalog-E21: el producto que elige el otro se ve acá, y cerrarlo también, sin pasos de más', async () => {
    const stopRoute = bindRoute(mirror, () => true);
    openProducts({ [productPath(3)]: { body: detail(rows[2] as never) } });
    await screen.findByText('Arandela A12 plana');
    const steps = history.length;
    act(() =>
      mirror.receive([
        {
          k: 'frame.route',
          v: { path: `/catalog/products/${id(3)}`, search: '' },
          c: 960,
          l: true,
        },
      ]),
    );
    expect(await within(sheet()).findByText('Ferretería Norte')).toBeTruthy();
    act(() =>
      mirror.receive([{ k: 'frame.route', v: { path: '/catalog', search: '' }, c: 961, l: true }]),
    );
    expect(await within(sheet()).findByText('Elegí un producto')).toBeTruthy();
    // El elegido y el cerrado reemplazan el paso: «atrás» no recorre los productos de a uno.
    expect(history.length).toBe(steps + 1);
    stopRoute();
  });

  it('lo que llega pasado de los topes, o con un filtro que no existe, no entra', async () => {
    openProducts();
    await screen.findByText('Arandela A12 plana');
    act(() =>
      mirror.receive([
        { k: 'catalog.q', v: 'x'.repeat(81), c: 950, l: true },
        { k: 'catalog.show', v: 'todo', c: 951, l: true },
      ]),
    );
    expect(search().value).toBe('');
    expect(names()).toHaveLength(3);
  });
});
