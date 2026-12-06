// La foto en la ficha con el tiempo (07 · E57, R8.9; diseño de 07b2a, § 5): «Deshacer» dura 5 s; la
// grande se pide cuando la ficha se queda quieta; lo que no se guardó se deja de decir al elegir otro
// producto; sin conexión, la foto que ya se vio sigue a la vista.
import type { ProductRow } from '@ferrebress/shared/contracts/catalog';
import { act, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigate } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import {
  at,
  changedTo,
  choose,
  file,
  fileBoxes,
  image,
  imagePath,
  openPhoto,
  photo,
  resetPhotos,
  shownPhoto,
  upload,
} from '../../../views/basic/catalog/photo-kit.tsx';
import {
  detail,
  page,
  productPath,
  rows,
  sheet,
} from '../../../views/basic/catalog/products-kit.tsx';

const ready = () => within(sheet()).findByText('Ferretería Norte');
const said = () => within(sheet()).findByRole('alert');

describe('la foto en la ficha, con el tiempo', () => {
  afterEach(resetPhotos);

  it('catalog-E57: a los 5 segundos, «Deshacer» ya no está', async () => {
    openPhoto(null, { [imagePath('a')]: image });
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('martillo.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      act(() => upload().answer(200, changedTo(photo('a', 'b'))));
      await waitFor(() => expect(screen.getByText('Foto puesta')).toBeTruthy());
      act(() => {
        vi.advanceTimersByTime(4900);
      });
      expect(screen.queryAllByRole('button', { name: 'Deshacer' })).not.toEqual([]);
      act(() => {
        vi.advanceTimersByTime(200);
      });
      await waitFor(() =>
        expect(screen.queryAllByRole('button', { name: 'Deshacer' })).toEqual([]),
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('catalog-R8.9: sin conexión, la foto que ya se vio se sigue viendo', async () => {
    openPhoto(photo('a', 'b'), { [imagePath('a')]: image });
    await ready();
    await waitFor(() => expect(shownPhoto()?.src).toMatch(/^blob:/));
    act(() => online.set(false));
    expect(shownPhoto()?.src).toMatch(/^blob:/);
    act(() => online.set(true));
  });

  it('lo que no se guardó se deja de decir al elegir otro producto', async () => {
    openPhoto(null, { [productPath(1)]: { body: detail(rows[0] as ProductRow) } });
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('otra.png', 'image/png'));
    await waitFor(() => expect(upload()).toBeDefined());
    act(() => upload().onerror?.());
    await said();
    act(() => navigate(productPath(1).replace('/api', '')));
    await waitFor(() => expect(within(sheet()).getByText('Arandela A12 plana')).toBeTruthy());
    act(() => navigate(at));
    await waitFor(() => expect(within(sheet()).getByText('Martillo carpintero')).toBeTruthy());
    expect(within(sheet()).queryByRole('alert')).toBeNull();
  });

  it('la grande se pide cuando la ficha se queda quieta: pasar por un producto no la pide', async () => {
    const passing = { ...(rows[0] as ProductRow), photo: photo('c', 'd') };
    const withPhoto = { ...(rows[2] as ProductRow), photo: photo('a', 'b') };
    const server = openPhoto(photo('a', 'b'), {
      '/api/catalog/products': { body: page([passing, rows[1] as ProductRow, withPhoto]) },
      [imagePath('a')]: image,
      [imagePath('c')]: image,
    });
    await ready();
    act(() => navigate(productPath(1).replace('/api', '')));
    act(() => navigate(at));
    await waitFor(() => expect(shownPhoto()?.src).toMatch(/^blob:/));
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(server.sent.some((one) => one.path === imagePath('c'))).toBe(false);
  });
});
