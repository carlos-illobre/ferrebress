// El código de barras en la ficha (07 · R7.1 a R7.4): tipearlo o escanearlo lo guarda sin los signos
// (E39, E53), con «Deshacer» que vuelve al de la lista (E41); lo que no es un código se dice (E42);
// «Sacar el código» (E44); los otros productos que lo tienen, con su acceso (E43); sin el permiso, sin
// la caja; y Alt + K y Alt + E (diseño de 07b1, § 4).
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { navigate, route } from '../../../platform/router.ts';
import { scanner } from '../../../platform/scanner/scanner.ts';
import { online } from '../../../platform/server/api.ts';
import { keyboardForEachTest } from '../../../testing/keyboard/start.ts';
import {
  barcodeShown,
  detail,
  id,
  only,
  openProducts,
  productPath,
  rows,
  sheet,
  submitBox,
} from '../../../views/basic/catalog/products-kit.tsx';

const path = (n: number) => `${productPath(n)}/barcode`;
const open = (n: number, more: object = {}, routes = {}, who?: Parameters<typeof only>[0]) =>
  openProducts(
    { [productPath(n)]: { body: detail(rows[n - 1] as never, more) }, ...routes },
    { path: `/catalog/products/${id(n)}`, ...(who && { who: only(who) }) },
  );
const saved = (n: number, barcode: string | null, barcodeManual = true) => ({
  body: { ...rows[n - 1], barcode, barcodeManual, stepCents: 100_000 },
});
const box = () =>
  within(sheet()).getByRole('textbox', { name: /Código de barras, de 4 a 32/ }) as HTMLInputElement;
const button = (name: string) => within(sheet()).getByRole('button', { name });
const typeCode = (text: string) => {
  fireEvent.input(box(), { target: { value: text } });
  submitBox(box());
};
const shown = barcodeShown;
const ready = () => within(sheet()).findByText('Ferretería Norte');

describe('El código de barras en la ficha', () => {
  keyboardForEachTest();
  afterEach(() => {
    act(() => scanner.close());
    navigate('/', { replace: true });
  });

  it('catalog-E53, E41: lo tipeado se guarda sin los signos; «Deshacer» vuelve al de la lista', async () => {
    const server = open(2, {}, { [path(2)]: [saved(2, 'AB1234'), saved(2, null, false)] });
    await ready();
    expect(shown()).toBe('Código de barras Sin código de barras');
    typeCode('AB-123.4');
    await waitFor(() => expect(shown()).toBe('Código de barras AB1234 · cargado a mano'));
    expect(box().value).toBe('');
    fireEvent.click(await screen.findByRole('button', { name: 'Deshacer' }));
    await waitFor(() => expect(shown()).toBe('Código de barras Sin código de barras'));
    expect(server.bodies(path(2))).toEqual([
      { before: null, value: 'AB1234' },
      { before: 'AB1234', fromList: true },
    ]);
  });

  it('catalog-E42: «12 3» o 33 letras no se guardan y se dice; el mismo código a mano, tampoco', async () => {
    const server = open(3, { barcodeManual: true }, {});
    await ready();
    for (const text of ['12 3', 'A'.repeat(33)]) {
      typeCode(text);
      expect(await within(sheet()).findByText('Un código de 4 a 32 letras y números')).toBeTruthy();
    }
    typeCode('779-0001000017');
    expect(server.bodies(path(3))).toEqual([]);
  });

  it('catalog-E39: «Escanear el código» guarda lo leído', async () => {
    const server = open(2, {}, { [path(2)]: saved(2, '7790001000017') });
    await ready();
    fireEvent.click(button('Escanear el código'));
    act(() => {
      scanner.answer('7790001000017');
    });
    await waitFor(() => expect(shown()).toContain('7790001000017'));
    expect(server.bodies(path(2))).toEqual([{ before: null, value: '7790001000017' }]);
  });

  it('catalog-E44: «Sacar el código» lo deja sin código', async () => {
    const server = open(3, {}, { [path(3)]: saved(3, null) });
    await ready();
    fireEvent.click(button('Sacar el código'));
    await waitFor(() => expect(shown()).toContain('Sin código de barras'));
    expect(server.bodies(path(3))).toEqual([{ before: '7790001000017', value: null }]);
    expect(within(sheet()).queryByRole('button', { name: 'Sacar el código' })).toBeNull();
  });

  it('catalog-E43: dice qué otros productos lo tienen, con su acceso, y cuántos más', async () => {
    const same = [
      { id: id(1), description: 'Tarugo S8', discontinued: false },
      { id: id(4), description: 'Tarugo viejo', discontinued: true },
    ];
    open(3, { sameBarcode: same, sameBarcodeMore: 2 });
    await ready();
    expect(button('También lo tiene Tarugo viejo, dado de baja')).toBeTruthy();
    fireEvent.click(button('y 2 más'));
    const search = screen.getByRole('searchbox', { name: /Buscar/ }) as HTMLInputElement;
    await waitFor(() => expect(search.value).toBe('7790001000017'));
    fireEvent.click(button('También lo tiene Tarugo S8'));
    expect(route.get().path).toBe(`/catalog/products/${id(1)}`);
  });

  it('catalog-R7.4: con otro código, la ficha se pide de nuevo y dice quién más lo tiene', async () => {
    const same = [{ id: id(1), description: 'Arandela A12 plana', discontinued: false }];
    const server = open(
      2,
      {},
      {
        [productPath(2)]: [
          { body: detail(rows[1] as never) },
          {
            body: detail({ ...rows[1], barcode: '7790001000017' } as never, { sameBarcode: same }),
          },
        ],
        [path(2)]: saved(2, '7790001000017'),
      },
    );
    await ready();
    typeCode('7790001000017');
    expect(await within(sheet()).findByRole('button', { name: /Arandela/ })).toBeTruthy();
    expect(server.sent.filter((one) => one.path === productPath(2))).toHaveLength(2);
  });

  it('catalog-R7.2: sin «Cambiar los datos de un producto», el código sin la caja', async () => {
    open(3, {}, {}, 'users.view');
    await within(sheet()).findByText(/7790001000017/);
    expect(within(sheet()).queryByRole('textbox', { name: /Código de barras/ })).toBeNull();
  });

  it('Alt + K lleva a la caja; Alt + E ahí escanea para la caja, y Esc vuelve a la búsqueda', async () => {
    const server = open(2, {}, { [path(2)]: saved(2, '7790001000024') });
    await ready();
    const alt = (letter: string) =>
      fireEvent.keyDown(document.activeElement ?? window, {
        key: letter.toLowerCase(),
        code: `Key${letter}`,
        altKey: true,
      });
    alt('K');
    await waitFor(() => expect(document.activeElement).toBe(box()));
    alt('E');
    act(() => {
      scanner.answer('7790001000024');
    });
    await waitFor(() =>
      expect(server.bodies(path(2))).toEqual([{ before: null, value: '7790001000024' }]),
    );
    box().focus();
    fireEvent.keyDown(box(), { key: 'Escape', code: 'Escape' });
    const search = screen.getByRole('searchbox', { name: /Buscar/ });
    await waitFor(() => expect(document.activeElement).toBe(search));
    // En la búsqueda, Alt + E es para la búsqueda.
    alt('E');
    act(() => {
      scanner.answer('7790001000017');
    });
    expect((search as HTMLInputElement).value).toBe('7790001000017');
  });

  it('sin conexión, Alt + E en la caja no escanea para ella', async () => {
    open(2);
    await ready();
    box().focus();
    act(() => online.set(false));
    fireEvent.keyDown(box(), { key: 'e', code: 'KeyE', altKey: true });
    expect(scanner.state.get().own).toBeUndefined();
    act(() => online.set(true));
  });

  it('catalog-R1.5: si otra persona lo sacó recién, se dice con el de ahora', async () => {
    open(
      3,
      {},
      {
        [path(3)]: {
          status: 409,
          body: { error: 'product-changed', product: saved(3, null).body },
        },
      },
    );
    await ready();
    typeCode('7790001000024');
    expect(
      await within(sheet()).findByText(
        'Lo cambió otra persona recién: ahora dice Sin código de barras',
      ),
    ).toBeTruthy();
  });
});
