// La foto en la lista (07 · R8.6, R8.7, E64): la miniatura de cada renglón o su lugar vacío; el filtro
// «Sin foto», que va con «Sin precio», «Dados de baja» y la marca, sin cambiar los números de arriba;
// «Sacar los filtros» también lo saca, y se espeja.
import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { mirror } from '../../../platform/mirror/registry.ts';
import { navigate } from '../../../platform/router.ts';
import { image, imagePath, photo, thumbPlace } from '../../../views/basic/catalog/photo-kit.tsx';
import {
  names,
  openProducts,
  page,
  productsPath,
  row,
} from '../../../views/basic/catalog/products-kit.tsx';

const chip = (name: string) => screen.getByRole('button', { name });
const pressed = (name: string) => chip(name).getAttribute('aria-pressed');
const thirty = { total: 30, noPrice: 4, noPhoto: 12 };
const withPhoto = row(5, { description: 'Pinza', photo: photo('7', '8') });
const without = row(6, { description: 'Tarugo', sale: undefined, state: 'no-price' });

describe('la foto en la lista', () => {
  afterEach(() => navigate('/', { replace: true }));

  it('catalog-R8.6: la miniatura del que tiene foto, y el lugar vacío del que no', async () => {
    openProducts({
      [productsPath]: { body: page([withPhoto, without]) },
      [imagePath('8')]: image,
    });
    const thumb = await screen.findByRole('img', { name: 'Foto de Pinza' });
    await waitFor(() => expect((thumb as HTMLImageElement).src).toMatch(/^blob:/));
    const empty = thumbPlace(screen.getByRole('option', { name: /Tarugo/ }));
    expect(empty?.tagName).toBe('SPAN');
    expect(empty?.getAttribute('aria-hidden')).toBe('true');
  });

  it('catalog-E64: «Sin foto» con «Sin precio» deja los 4, y arriba sigue diciendo los 30 y los 12', async () => {
    const server = openProducts({
      [productsPath]: { body: page([withPhoto, without], thirty) },
      [`${productsPath}?noPhoto=1`]: { body: page([without], thirty) },
      [`${productsPath}?show=noPrice&noPhoto=1`]: {
        body: page([without, row(7), row(8), row(9)], thirty),
      },
    });
    await screen.findByText('30 productos · 4 sin precio · 12 sin foto');
    fireEvent.click(chip('Sin foto'));
    await waitFor(() => expect(names()).toEqual(['Tarugo']));
    fireEvent.click(chip('Sin precio'));
    await waitFor(() => expect(names()).toHaveLength(4));
    expect(pressed('Sin foto')).toBe('true');
    expect(screen.getByText('30 productos · 4 sin precio · 12 sin foto')).toBeTruthy();
    expect(server.sent.map((one) => one.path)).toContain(`${productsPath}?show=noPrice&noPhoto=1`);
  });

  it('catalog-R8.7: tocarlo de nuevo lo saca; «Sacar los filtros» también', async () => {
    openProducts({
      [`${productsPath}?noPhoto=1`]: { body: page([], { total: 3 }) },
    });
    await screen.findByText('Arandela A12 plana');
    fireEvent.click(chip('Sin foto'));
    await screen.findByText('Ningún producto con eso.');
    fireEvent.click(chip('Sacar los filtros'));
    await screen.findByText('Arandela A12 plana');
    expect(pressed('Sin foto')).toBe('false');
    fireEvent.click(chip('Sin foto'));
    await waitFor(() => expect(pressed('Sin foto')).toBe('true'));
    fireEvent.click(chip('Sin foto'));
    await waitFor(() => expect(pressed('Sin foto')).toBe('false'));
  });

  it('catalog-R6.1: el filtro que pone el otro dispositivo se ve acá; uno sin su forma, no', async () => {
    openProducts({ [`${productsPath}?noPhoto=1`]: { body: page([without]) } });
    await screen.findByText('Arandela A12 plana');
    const receive = (v: unknown) =>
      act(() =>
        mirror.receive([
          { k: 'catalog.noPhoto', v: v as never, c: mirror.highestClock() + 1, l: true },
        ]),
      );
    receive('sí');
    expect(pressed('Sin foto')).toBe('false');
    receive(true);
    await waitFor(() => expect(names()).toEqual(['Tarugo']));
  });
});
