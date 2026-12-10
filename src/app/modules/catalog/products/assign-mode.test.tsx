// El modo de cargar un código a un producto (07 · R7.5; diseño de 07b1, § 4), lo que no es el camino
// principal: los accesos de la ficha abren y no cargan, dos clics mandan uno solo, sin conexión y sin
// el permiso se dice y el modo sigue; y elegir otro producto con el lector abierto lo cierra (R9.6).
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { mirror } from '../../../platform/mirror/registry.ts';
import { otherDevice } from '../../../platform/peer/other.ts';
import { navigate, route } from '../../../platform/router.ts';
import { scanner, watchScanner } from '../../../platform/scanner/scanner.ts';
import { held, type Reply } from '../../../testing/fake-server.ts';
import { keyboardForEachTest } from '../../../testing/keyboard/start.ts';
import {
  detail,
  id,
  names,
  openProducts,
  page,
  productPath,
  productsPath,
  rows,
  sheet,
} from '../../../views/basic/catalog/products-kit.tsx';

const none = '7790009999990';
const path = (n: number) => `${productPath(n)}/barcode`;
const option = (name: RegExp) => screen.getByRole('option', { name });
const same = [{ id: id(1), description: 'Arandela A12 plana', discontinued: false }];

// La ficha del 3 abierta, con quien más tiene su código, y lo que contesta el cambio de código.
function openThird(replies: Reply | Reply[] = [], third: object = rows[2] as object) {
  return openProducts(
    {
      [productPath(3)]: { body: detail(third as never, { sameBarcode: same }) },
      [productPath(1)]: { body: detail(rows[0] as never) },
      [`${productsPath}?q=${none}`]: { body: page([]) },
      [path(3)]: replies,
    },
    { path: `/catalog/products/${id(3)}` },
  );
}

// Se lee un código que nadie tiene y se toca «Cargarlo a un producto».
async function assigning() {
  await within(sheet()).findByText('Ferretería Norte');
  fireEvent.click(screen.getByRole('button', { name: /^Escanear(?! el)/ }));
  act(() => {
    scanner.answer(none);
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Cargarlo a un producto' }));
  await waitFor(() => expect(names()).toHaveLength(3));
}

const stillAssigning = () => expect(screen.getByText(/cargarle el código/)).toBeTruthy();

describe('El modo de cargar un código', () => {
  keyboardForEachTest();
  afterEach(() => {
    act(() => scanner.close());
    otherDevice.set({ kind: 'none' });
    navigate('/', { replace: true });
  });

  it('catalog-R7.5: los accesos de la ficha abren el producto y no le cargan el código', async () => {
    const server = openThird();
    await assigning();
    // Marcado con ↑ ↓: la ficha que se mira sigue siendo la del 3.
    fireEvent.click(option(/Martillo/));
    fireEvent.click(
      within(sheet()).getByRole('button', { name: 'También lo tiene Arandela A12 plana' }),
    );
    expect(route.get().path).toBe(`/catalog/products/${id(1)}`);
    expect(server.bodies(path(3))).toEqual([]);
    expect(server.bodies(path(1))).toEqual([]);
  });

  it('catalog-R7.5: dos clics seguidos mandan uno solo', async () => {
    const server = openThird({ status: 409, body: { error: 'list-applying' } });
    await assigning();
    fireEvent.click(option(/Martillo/), { detail: 1 });
    fireEvent.click(option(/Martillo/), { detail: 2 });
    expect(await screen.findAllByText(/Se está aplicando una lista/)).not.toEqual([]);
    expect(server.bodies(path(3))).toHaveLength(1);
    stillAssigning();
  });

  it('catalog-R7.5: sin conexión no se guarda, se dice y el modo sigue', async () => {
    openThird('offline');
    await assigning();
    fireEvent.click(option(/Martillo/), { detail: 1 });
    expect(await screen.findAllByText('No se pudo guardar. Probá de nuevo.')).not.toEqual([]);
    stillAssigning();
  });

  it('catalog-R7.5: sin el permiso (403), se dice cuál falta y el modo sigue', async () => {
    openThird({ status: 403, body: { error: 'forbidden', permission: 'catalog.products' } });
    await assigning();
    fireEvent.click(option(/Martillo/), { detail: 1 });
    expect(
      await screen.findAllByText('Falta el permiso «Cambiar los datos de un producto».'),
    ).not.toEqual([]);
    stillAssigning();
  });

  it('catalog-R1.5: si la ficha llega con otro código que su renglón, el renglón se pone al día', async () => {
    const newer = { ...rows[2], barcode: '7790001000024', barcodeManual: true, version: 2 };
    const server = openThird({ status: 409, body: { error: 'list-applying' } }, newer);
    await within(sheet()).findByText('Ferretería Norte');
    // El modo llega del otro dispositivo, conectado: la búsqueda sigue como estaba.
    otherDevice.set({ kind: 'connected' });
    act(() =>
      mirror.receive([{ k: 'catalog.assign', v: none, c: mirror.highestClock() + 1, l: true }]),
    );
    stillAssigning();
    fireEvent.click(option(/Martillo/), { detail: 1 });
    await waitFor(() => expect(server.bodies(path(3))).toHaveLength(1));
    expect(server.bodies(path(3))).toEqual([{ before: '7790001000024', value: none }]);
  });

  it.each([
    ['más nueva', '7790001000024'],
    ['igual', '7790001000017'],
  ])(
    'catalog-R1.5: si la ficha llega antes que la página (%s), el renglón queda con su código',
    async (_, barcode) => {
      const same = barcode === '7790001000017';
      const newer = { ...rows[2], barcode, barcodeManual: !same, version: same ? 1 : 2 };
      const list = held({ body: page(rows) });
      const server = openProducts(
        {
          [productsPath]: list.reply,
          [productPath(3)]: { body: detail(newer as never) },
          [path(3)]: { status: 409, body: { error: 'list-applying' } },
        },
        { path: `/catalog/products/${id(3)}` },
      );
      await within(sheet()).findByText('Ferretería Norte');
      await act(async () => list.release());
      await waitFor(() => expect(names()).toHaveLength(3));
      otherDevice.set({ kind: 'connected' });
      act(() =>
        mirror.receive([{ k: 'catalog.assign', v: none, c: mirror.highestClock() + 1, l: true }]),
      );
      fireEvent.click(option(/Martillo/), { detail: 1 });
      await waitFor(() => expect(server.bodies(path(3))).toHaveLength(1));
      expect(server.bodies(path(3))).toEqual([{ before: barcode, value: none }]);
    },
  );

  it('catalog-R7.5: con el aviso, no dice además que no hay ningún producto; Alt + E no escanea mientras se elige', async () => {
    openThird();
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(screen.getByRole('button', { name: /^Escanear(?! el)/ }));
    act(() => {
      scanner.answer(none);
    });
    await screen.findByText(`Ningún producto tiene el código ${none}`);
    expect(screen.queryByText('Ningún producto con eso.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Cargarlo a un producto' }));
    act(() => scanner.close());
    fireEvent.keyDown(document.body, { key: 'e', code: 'KeyE', altKey: true });
    expect(scanner.state.get().own).toBeUndefined();
  });

  it('catalog-R9.6: elegir otro producto con el lector abierto para la caja lo cierra', async () => {
    // Lo que hace la aplicación al arrancar.
    const stop = watchScanner();
    openThird();
    await within(sheet()).findByText('Ferretería Norte');
    fireEvent.click(within(sheet()).getByRole('button', { name: 'Escanear el código' }));
    expect(scanner.state.get().own).toBeDefined();
    fireEvent.click(option(/Arandela/), { detail: 1 });
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(1)}`));
    expect(scanner.state.get().own).toBeUndefined();
    stop();
  });
});
