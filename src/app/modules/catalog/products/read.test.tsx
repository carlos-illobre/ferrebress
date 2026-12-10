// Un código en la búsqueda de Catálogo → Productos (07 · R7.5 a R7.7): lo leído con el lector abre la
// ficha del único que lo tiene (E45), aunque haya filtros (E55); con ninguno, el aviso y el modo de
// cargarlo a un producto (E46); dado de baja, su acceso (E52); Enter como un lector por USB (E47) y,
// sin conexión, lo leído queda escrito y se busca al volver (E48).
import { act, fireEvent, screen, waitFor } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { mirror } from '../../../platform/mirror/registry.ts';
import { otherDevice } from '../../../platform/peer/other.ts';
import { navigate, route } from '../../../platform/router.ts';
import { scanner } from '../../../platform/scanner/scanner.ts';
import { online } from '../../../platform/server/api.ts';
import { keyboardForEachTest } from '../../../testing/keyboard/start.ts';
import {
  detail,
  id,
  listGray,
  names,
  only,
  openProducts,
  page,
  productPath,
  productsPath,
  row,
  rows,
} from '../../../views/basic/catalog/products-kit.tsx';

const code = '7790001000017';
const none = '7790009999990';
const search = () => screen.getByRole('searchbox', { name: /Buscar/ }) as HTMLInputElement;
const option = (name: RegExp) => screen.getByRole('option', { name });

// «Escanear» y el lector que lee el código.
function scan(text: string) {
  fireEvent.click(screen.getByRole('button', { name: /^Escanear/ }));
  act(() => {
    scanner.answer(text);
  });
}

const found = { body: page([rows[2] as never], { byCode: 1, byCodeId: id(3) }) };
const other = { ...rows[2], barcode: '7790001000024', barcodeManual: true, stepCents: 100_000 };
const sheetOf3 = { [productPath(3)]: { body: detail(rows[2] as never) } };
const assigned = (barcode: string) => ({
  body: { ...rows[2], barcode, barcodeManual: true, stepCents: 100_000 },
});

describe('Un código en la búsqueda', () => {
  keyboardForEachTest();
  afterEach(() => {
    act(() => scanner.close());
    online.set(true);
    otherDevice.set({ kind: 'none' });
    navigate('/', { replace: true });
  });

  it('catalog-E45: lo leído queda escrito y abre la ficha del único que lo tiene', async () => {
    openProducts({ [`${productsPath}?q=${code}`]: found, ...sheetOf3 });
    await screen.findByText('Arandela A12 plana');
    scan(code);
    expect(search().value).toBe(code);
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(3)}`));
  });

  it('catalog-E47: Enter con el código entero abre su ficha; con uno que nadie tiene, no avisa nada', async () => {
    openProducts({
      [`${productsPath}?q=${code}`]: found,
      [`${productsPath}?q=${none}`]: { body: page([]) },
      ...sheetOf3,
    });
    await screen.findByText('Arandela A12 plana');
    fireEvent.input(search(), { target: { value: none } });
    fireEvent.keyDown(search(), { key: 'Enter', code: 'Enter' });
    await waitFor(() => expect(names()).toEqual([]));
    expect(screen.queryByRole('status')?.textContent ?? '').not.toContain('Ningún producto');
    fireEvent.input(search(), { target: { value: code } });
    fireEvent.keyDown(search(), { key: 'Enter', code: 'Enter' });
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(3)}`));
  });

  it('catalog-E46: un código que nadie tiene se avisa y se carga al producto que se elige', async () => {
    const server = openProducts({
      [`${productsPath}?q=${none}`]: { body: page([]) },
      [`${productsPath}?q=martillo`]: { body: page([rows[2] as never]) },
      [`${productPath(3)}/barcode`]: assigned(none),
      ...sheetOf3,
    });
    await screen.findByText('Arandela A12 plana');
    scan(none);
    expect(await screen.findByText(`Ningún producto tiene el código ${none}`)).toBeTruthy();
    // El lector, abierto otra vez antes de elegir cargarlo.
    fireEvent.click(screen.getByRole('button', { name: /^Escanear/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Cargarlo a un producto' }));
    expect(screen.getByText(/cargarle el código/)).toBeTruthy();
    expect(search().value).toBe('');
    // Mientras se elige, «Escanear» no está, y lo leído no se escribe en la búsqueda.
    expect(screen.queryByRole('button', { name: /^Escanear/ })).toBeNull();
    act(() => {
      scanner.answer(code);
    });
    expect(search().value).toBe('');
    fireEvent.input(search(), { target: { value: 'martillo' } });
    await waitFor(() => expect(names()).toEqual(['Martillo carpintero']));
    fireEvent.click(option(/Martillo/), { detail: 1 });
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(3)}`));
    expect(server.bodies(`${productPath(3)}/barcode`)).toEqual([{ before: code, value: none }]);
    expect(screen.queryByText(/cargarle el código/)).toBeNull();
  });

  it('catalog-E46: con ↑ ↓ solo se marca y Enter lo carga; si no se guarda, se dice y el modo sigue', async () => {
    const server = openProducts({
      [`${productsPath}?q=${none}`]: { body: page([]) },
      [`${productsPath}?q=clavo`]: { body: page([rows[1] as never]) },
      [`${productPath(3)}/barcode`]: [
        { status: 409, body: { error: 'product-changed', product: other } },
        { status: 409, body: { error: 'list-applying' } },
      ],
    });
    await screen.findByText('Arandela A12 plana');
    scan(none);
    fireEvent.click(await screen.findByRole('button', { name: 'Cargarlo a un producto' }));
    await waitFor(() => expect(names()).toHaveLength(3));
    fireEvent.click(option(/Martillo/));
    expect(option(/Martillo/).getAttribute('aria-selected')).toBe('true');
    expect(server.bodies(`${productPath(3)}/barcode`)).toEqual([]);
    expect(route.get().path).toBe('/catalog');
    fireEvent.keyDown(search(), { key: 'Enter', code: 'Enter' });
    // Otra persona le cargó otro recién: se dice, y el modo sigue.
    expect(
      await screen.findAllByText('Lo cambió otra persona recién: ahora dice 7790001000024'),
    ).not.toEqual([]);
    expect(screen.getByText(/cargarle el código/)).toBeTruthy();
    fireEvent.keyDown(search(), { key: 'Enter', code: 'Enter' });
    expect(await screen.findAllByText(/Se está aplicando una lista/)).not.toEqual([]);
    expect(server.bodies(`${productPath(3)}/barcode`)).toEqual([
      { before: code, value: none },
      { before: '7790001000024', value: none },
    ]);
    // El marcado que ya no está en la lista no se carga.
    fireEvent.input(search(), { target: { value: 'clavo' } });
    await waitFor(() => expect(names()).toEqual(['Clavo punta paris']));
    fireEvent.keyDown(search(), { key: 'Enter', code: 'Enter' });
    expect(server.bodies(`${productPath(3)}/barcode`)).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByText(/cargarle el código/)).toBeNull();
  });

  it('catalog-E46: sin «Cambiar los datos de un producto», solo lo dice', async () => {
    openProducts(
      { [`${productsPath}?q=${none}`]: { body: page([]) } },
      { who: only('users.view') },
    );
    await screen.findByText('Arandela A12 plana');
    scan(none);
    expect(await screen.findByText(`Ningún producto tiene el código ${none}`)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cargarlo a un producto' })).toBeNull();
    // Escribir otra cosa saca el aviso.
    fireEvent.input(search(), { target: { value: 'otra' } });
    expect(screen.queryByText(/Ningún producto/)).toBeNull();
  });

  it('catalog-E52: lo tiene uno dado de baja: lo dice, con su acceso, y no ofrece cargarlo', async () => {
    const gone = { id: id(8), description: 'Tarugo viejo', discontinued: true };
    openProducts({
      [`${productsPath}?q=${code}`]: { body: page([], { byCodeGone: gone }) },
      [productPath(8)]: {
        body: detail(row(8, { description: 'Tarugo viejo', discontinued: true })),
      },
    });
    await screen.findByText('Arandela A12 plana');
    scan(code);
    expect(await screen.findByText('Lo tiene Tarugo viejo, dado de baja')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cargarlo a un producto' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ver su ficha' }));
    expect(route.get().path).toBe(`/catalog/products/${id(8)}`);
  });

  it('catalog-E48: sin conexión, lo leído queda escrito, en gris, y se busca solo cuando vuelve', async () => {
    const server = openProducts({
      [`${productsPath}?q=${code}`]: ['offline', found],
      ...sheetOf3,
    });
    await screen.findByText('Arandela A12 plana');
    scan(code);
    expect(search().value).toBe(code);
    await waitFor(() => expect(listGray()).toBe(true));
    // Vuelve: la lista se pide sola (al rato, como cualquier pedido que no llegó) y abre la ficha.
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(3)}`), {
      timeout: 5000,
    });
    expect(server.sent.filter((one) => one.path === `${productsPath}?q=${code}`)).toHaveLength(2);
  });

  it('catalog-R7.1: el modo de cargarlo que llega del otro con un código fuera de la regla no entra', async () => {
    otherDevice.set({ kind: 'connected' });
    openProducts();
    await screen.findByText('Arandela A12 plana');
    act(() => mirror.receive([{ k: 'catalog.assign', v: 'AB 12', c: 950, l: true }]));
    expect(screen.queryByText(/cargarle el código/)).toBeNull();
    act(() => mirror.receive([{ k: 'catalog.assign', v: 'AB1234', c: 951, l: true }]));
    expect(screen.getByText(/cargarle el código AB1234/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  });

  it('catalog-R9.5: el modo de cargarlo que dejó el otro sin estar conectado no se usa', async () => {
    otherDevice.set({ kind: 'away' });
    openProducts();
    await screen.findByText('Arandela A12 plana');
    act(() => mirror.receive([{ k: 'catalog.assign', v: 'AB1234', c: 960, l: true }]));
    expect(screen.queryByText(/cargarle el código/)).toBeNull();
    // Cuando se conecta, sí.
    act(() => otherDevice.set({ kind: 'connected' }));
    expect(screen.getByText(/cargarle el código AB1234/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  });
});
