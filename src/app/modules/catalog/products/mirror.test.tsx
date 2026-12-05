// Catálogo → Productos en los dos dispositivos (07 · R6.1, E21): lo buscado y los filtros que llegan
// del otro se ven acá, con los resultados pedidos por este; lo que llega pasado de los topes del
// contrato no entra (diseño de la aplicación de 07, § 8).
import { act, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { mirror } from '../../../platform/mirror/registry.ts';
import { navigate } from '../../../platform/router.ts';
import {
  names,
  openProducts,
  page,
  productsPath,
  row,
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
