// Catálogo → Productos en el celular (07 · pantallas 1 y 2): la lista o la ficha, una a la vez; elegir
// agrega un paso y «‹ Productos» vuelve como atrás; llegada por la dirección, la cierra.
import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { navigate, route } from '../../../platform/router.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import {
  detail,
  id,
  listHidden,
  openProducts,
  productPath,
  rows,
  sheet,
} from '../../../views/basic/catalog/products-kit.tsx';

const back = () => within(sheet()).getByRole('button', { name: /Productos/ });

describe('Catálogo → Productos en el celular', () => {
  beforeEach(() => stubMedia(narrowOnly));
  afterEach(() => {
    navigate('/', { replace: true });
    vi.unstubAllGlobals();
  });

  it('elegir abre la ficha en lugar de la lista, y «‹ Productos» vuelve como atrás', async () => {
    openProducts({ [productPath(3)]: { body: detail(rows[2] as never) } });
    fireEvent.click(await screen.findByText('Martillo carpintero'));
    expect(route.get().path).toBe(`/catalog/products/${id(3)}`);
    await waitFor(() => expect(listHidden()).toBe(true));
    fireEvent.click(back());
    await waitFor(() => expect(route.get().path).toBe('/catalog'));
  });

  it('llegada por la dirección, «‹ Productos» cierra la ficha', async () => {
    openProducts({}, { path: `/catalog/products/${id(3)}` });
    fireEvent.click(await within(sheet()).findByRole('button', { name: /Productos/ }));
    expect(route.get().path).toBe('/catalog');
    expect(listHidden()).toBe(false);
  });
});
