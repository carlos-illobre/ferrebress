// La foto en la ficha, en la computadora (07 · R8.2 a R8.8): elegir un archivo la sube con su avance y
// queda puesta, con «Deshacer»; «Quitar la foto»; lo que no es una foto que sirve no se sube; lo que
// contesta el servidor; sin el permiso o sin conexión, nada se toca.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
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
  sheetButton,
  shownPhoto,
  upload,
} from '../../../views/basic/catalog/photo-kit.tsx';
import { only, productPath, sheet } from '../../../views/basic/catalog/products-kit.tsx';

const choosePath = `${productPath(3)}/photo/choose`;
const ready = () => within(sheet()).findByText('Ferretería Norte');
const said = () => within(sheet()).findByRole('alert');
const undo = () => screen.getAllByRole('button', { name: 'Deshacer' }).at(-1) as HTMLElement;

describe('la foto en la ficha', () => {
  afterEach(resetPhotos);

  it('catalog-E56, E57: elegida, sube con su avance, queda puesta, y «Deshacer» la saca', async () => {
    const server = openPhoto(null, {
      [choosePath]: { body: changedTo(null) },
      [imagePath('a')]: image,
    });
    await ready();
    expect(within(sheet()).getByText('Sin foto')).toBeTruthy();
    choose(fileBoxes()[0] as HTMLInputElement, file('martillo.jpg'));
    await waitFor(() =>
      expect(upload()?.path).toBe(`${productPath(3)}/photo?before=none&type=jpeg`),
    );
    act(() => upload().upload.onprogress?.({ loaded: 400, total: 1000 }));
    expect(within(sheet()).getByRole('status').textContent).toBe('Subiendo la foto… 40 %');
    // Mientras sube, no se puede poner otra (R8.8).
    expect(sheetButton('Elegir un archivo')).toHaveProperty('disabled', true);
    act(() => upload().answer(200, changedTo(photo('a', 'b'))));
    // Se ve la que guardó el servidor (60 KB como mucho), no el archivo elegido.
    await waitFor(() => expect(shownPhoto()?.src).toMatch(/^blob:/));
    expect(server.sent.filter((one) => one.path === imagePath('a'))).toHaveLength(1);
    expect(screen.getByText('Foto puesta')).toBeTruthy();
    act(() => undo().click());
    await waitFor(() => expect(within(sheet()).getByText('Sin foto')).toBeTruthy());
    expect(server.bodies(choosePath)).toEqual([{ before: 'a'.repeat(64), value: null }]);
  });

  it('catalog-E58: «Quitar la foto» la deja sin foto, con «Deshacer», que la vuelve a poner', async () => {
    const before = photo('a', 'b');
    const server = openPhoto(before, {
      [choosePath]: [{ body: changedTo(null) }, { body: changedTo(before) }],
      [imagePath('a')]: image,
    });
    await ready();
    await waitFor(() => expect(shownPhoto()?.alt).toBe('Foto de Martillo carpintero'));
    act(() => sheetButton('Quitar la foto').click());
    await waitFor(() => expect(within(sheet()).getByText('Sin foto')).toBeTruthy());
    expect(screen.getByText('Foto quitada')).toBeTruthy();
    act(() => undo().click());
    await waitFor(() => expect(shownPhoto()).toBeTruthy());
    expect(server.bodies(choosePath)).toEqual([
      { before: 'a'.repeat(64), value: null },
      { before: null, value: 'a'.repeat(64) },
    ]);
  });

  it('catalog-E60: un PDF o una de 21 MB no se suben; un texto llamado .jpg lo rechaza el servidor', async () => {
    openPhoto(null, { '/api/administration': { status: 500, body: { error: 'unexpected' } } });
    await ready();
    const box = fileBoxes()[0] as HTMLInputElement;
    choose(box, file('lista.pdf', 'application/pdf'));
    expect((await said()).textContent).toBe('Una foto JPEG, PNG o WebP de hasta 20 MB');
    choose(box, file('grande.jpg', 'image/jpeg', 21 * 2 ** 20));
    await waitFor(() => expect(sheetButton('Elegir un archivo')).toHaveProperty('disabled', false));
    expect(upload()).toBeUndefined();
    choose(box, file('nota.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    act(() => upload().answer(400, { error: 'photo-unreadable' }));
    await waitFor(async () => expect((await said()).textContent).toBe('No se pudo leer la foto'));
    expect(within(sheet()).getByText('Sin foto')).toBeTruthy();
  });

  it('06 · R12.1: el tope de ahora, de Administración', async () => {
    const settings = { settings: { photoMaxMb: { value: 5, version: 0 } } };
    openPhoto(null, { '/api/administration': { body: settings } });
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('grande.jpg', 'image/jpeg', 6 * 2 ** 20));
    expect((await said()).textContent).toBe('Una foto JPEG, PNG o WebP de hasta 5 MB');
    expect(upload()).toBeUndefined();
  });

  it('catalog-E65: si se corta la conexión, lo dice y queda la de antes', async () => {
    openPhoto(photo('a', 'b'), { [imagePath('a')]: image });
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('otra.png', 'image/png'));
    await waitFor(() => expect(upload()?.path).toContain(`before=${'a'.repeat(64)}&type=png`));
    act(() => upload().onerror?.());
    expect((await said()).textContent).toBe('No se pudo guardar. Probá de nuevo.');
    await waitFor(() => expect(shownPhoto()?.alt).toBe('Foto de Martillo carpintero'));
  });

  it('catalog-E67: si otra persona le puso una recién, lo dice con la de ella a la vista', async () => {
    const server = openPhoto(null, { [imagePath('c')]: image });
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('mia.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    const now = changedTo(photo('c', 'd'));
    act(() => upload().answer(409, { error: 'product-changed', product: now }));
    expect((await said()).textContent).toBe('Lo cambió otra persona recién');
    await waitFor(() => expect(shownPhoto()?.src).toMatch(/^blob:/));
    expect(server.sent.some((one) => one.path === imagePath('c'))).toBe(true);
  });

  it('catalog-E63: sin «Cambiar los datos de un producto», la foto se ve y no hay cómo cambiarla', async () => {
    openPhoto(photo('a', 'b'), { [imagePath('a')]: image }, { who: only(), path: at });
    await ready().catch(() => undefined);
    await waitFor(() => expect(shownPhoto()).toBeTruthy());
    expect(fileBoxes()).toEqual([]);
    expect(within(sheet()).queryByRole('button', { name: 'Quitar la foto' })).toBeNull();
  });

  it('catalog-R8.9: sin conexión, las acciones de la foto se ven apagadas', async () => {
    openPhoto(photo('a', 'b'), { [imagePath('a')]: image });
    await ready();
    act(() => online.set(false));
    expect(sheetButton('Elegir un archivo')).toHaveProperty('disabled', true);
    expect(sheetButton('Quitar la foto')).toHaveProperty('disabled', true);
    act(() => online.set(true));
  });

  it('catalog-E67: al quitarla, si otra persona la cambió recién, lo dice con la de ella a la vista', async () => {
    const now = changedTo(photo('5', '6'));
    openPhoto(photo('a', 'b'), {
      [imagePath('a')]: image,
      [imagePath('5')]: image,
      [choosePath]: { status: 409, body: { error: 'product-changed', product: now } },
    });
    await ready();
    act(() => sheetButton('Quitar la foto').click());
    expect((await said()).textContent).toBe('Lo cambió otra persona recién');
    expect(sheetButton('Quitar la foto')).toBeTruthy();
  });

  it('catalog-R8.8: una subida cortada antes de terminar dice que no se pudo', async () => {
    openPhoto();
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('martillo.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    act(() => upload().abort());
    expect((await said()).textContent).toBe('No se pudo guardar. Probá de nuevo.');
  });

  it('catalog-E66: si ya no se ve Catálogo, el aviso nombra el producto', async () => {
    openPhoto();
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('martillo.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    act(() => navigate('/catalog/suppliers', { replace: true }));
    act(() => upload().answer(200, changedTo(photo('3', '4'))));
    expect(await screen.findByText('Le pusiste la foto a Martillo carpintero')).toBeTruthy();
  });

  it('elegir sin elegir nada (la caja cerrada) no sube nada; el botón abre la caja', async () => {
    openPhoto();
    await ready();
    const box = fileBoxes()[0] as HTMLInputElement;
    const opened = vi.spyOn(box, 'click').mockImplementation(() => undefined);
    act(() => sheetButton('Elegir un archivo').click());
    expect(opened).toHaveBeenCalledTimes(1);
    Object.defineProperty(box, 'files', { value: [], configurable: true });
    fireEvent.change(box);
    expect(upload()).toBeUndefined();
  });

  it('arrastrar algo que no son archivos no se recibe', async () => {
    openPhoto();
    await ready();
    const over = new Event('dragover', { bubbles: true, cancelable: true });
    Object.defineProperty(over, 'dataTransfer', { value: { types: ['text/plain'] } });
    sheet().dispatchEvent(over);
    expect(over.defaultPrevented).toBe(false);
    const drop = new Event('drop', { bubbles: true, cancelable: true });
    sheet().dispatchEvent(drop);
    expect(drop.defaultPrevented).toBe(false);
  });
});
