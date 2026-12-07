// «Sacar con el celular» en la ficha de la computadora (07 · R8.12, E71 a E75; diseño de 07b2b, § 5):
// pide la foto al celular vinculado, la que llega se sube como un archivo elegido, otro producto
// cierra el pedido que espera y la que viaja queda en el que la pidió. El celular, de mentira: lo que
// llega por el vínculo se entrega a mano.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mirror } from '../../../platform/mirror/registry.ts';
import type { FilePart } from '../../../platform/peer/files.ts';
import { peerFiles } from '../../../platform/peer/files.ts';
import { otherDevice } from '../../../platform/peer/other.ts';
import { photoRequest, watchPhotoRequest } from '../../../platform/photo-request/photo-request.ts';
import { route } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { createStore } from '../../../platform/store.ts';
import { jpeg } from '../../../testing/photo-sides.ts';
import {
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
  upload,
} from '../../../views/basic/catalog/photo-kit.tsx';
import { id, only, productPath, sheet } from '../../../views/basic/catalog/products-kit.tsx';

const ready = () => waitFor(() => sheetButton('Sacar con el celular'));
const fromPhone = () => sheetButton('Sacar con el celular') as HTMLButtonElement;

// El vínculo de la computadora: a quién le da las partes del pedido que espera.
let waiting: { nonce: string; listener: (part: FilePart) => void } | undefined;
const arrive = (bytes = jpeg(500), part = 0, of = 1) =>
  act(() => waiting?.listener({ nonce: waiting.nonce, attempt: 1, part, of, bytes }));

let stop = () => undefined as void;
beforeEach(() => {
  peerFiles.set({
    side: 'computer',
    send: () => false,
    expect(nonce, listener) {
      waiting = nonce && listener ? { nonce, listener } : undefined;
    },
    vouch: () => ({ 'X-Pairing': 'p1' }),
  });
  otherDevice.set({ kind: 'connected' });
  stop = watchPhotoRequest(createStore('ana'), (who) => who);
});
afterEach(() => {
  act(() => photoRequest.close());
  stop();
  peerFiles.set(undefined);
  otherDevice.set({ kind: 'none' });
  resetPhotos();
});

describe('sacar la foto con el celular', () => {
  it('catalog-E71: pide la foto para Martillo; la que llega sube como un archivo elegido', async () => {
    openPhoto();
    await ready();
    act(() => fromPhone().click());
    expect(photoRequest.busy()).toBe(true);
    expect(fromPhone().disabled).toBe(true);
    arrive();
    await waitFor(() => expect(upload()?.path).toContain('type=jpeg'));
    expect(upload().path).toContain(id(3));
    expect(photoRequest.busy()).toBe(false);
  });

  it('seguridad: la subida lleva el vínculo por el que llegó la foto, aunque ya se haya cortado', async () => {
    openPhoto();
    await ready();
    act(() => fromPhone().click());
    arrive();
    // El vínculo termina mientras se revisa la foto: el servidor decide con el de la llegada (409).
    act(() => peerFiles.set(undefined));
    await waitFor(() => expect(upload()?.path).toContain('type=jpeg'));
    expect(upload().headers['X-Pairing']).toBe('p1');
  });

  it('catalog-E72: elegir otro producto con el pedido esperando lo cierra', async () => {
    openPhoto(null, { [productPath(1)]: { status: 500, body: { error: 'unexpected' } } });
    await ready();
    act(() => fromPhone().click());
    fireEvent.click(screen.getByRole('option', { name: /Arandela/ }), { detail: 1 });
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(1)}`));
    expect(photoRequest.busy()).toBe(false);
  });

  it('catalog-E73, R8.12: con la foto viajando, lo demás de la foto se apaga; otro producto y queda en Martillo', async () => {
    openPhoto(null, {
      [productPath(1)]: { status: 500, body: { error: 'unexpected' } },
      [imagePath('b')]: image,
    });
    await ready();
    act(() => fromPhone().click());
    const bytes = jpeg(70_000);
    arrive(bytes.subarray(0, 45_056), 0, 2);
    expect(photoRequest.traveling()).toBe(true);
    expect(sheetButton('Elegir un archivo')).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('option', { name: /Arandela/ }), { detail: 1 });
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(1)}`));
    arrive(bytes.subarray(45_056), 1, 2);
    await waitFor(() => expect(upload()?.path).toContain(id(3)));
    act(() => upload().answer(200, changedTo(photo('a', 'b'))));
    expect(await screen.findByText('Le pusiste la foto a Martillo carpintero')).toBeTruthy();
  });

  it('catalog-E71: si la foto del producto cambió en el otro, sube con la de ahora; «Deshacer» la saca', async () => {
    const server = openPhoto(null, {
      [imagePath('e')]: image,
      [imagePath('a')]: image,
      [`${productPath(3)}/photo/choose`]: { body: changedTo(photo('e', '9')) },
    });
    await ready();
    act(() => fromPhone().click());
    // Mientras espera, en el otro le ponen otra foto: la que llega no choca con ella.
    act(() =>
      mirror.receive([
        {
          k: 'catalog.changed',
          v: changedTo(photo('e', '9')) as never,
          c: mirror.highestClock() + 1,
          l: true,
        },
      ]),
    );
    await waitFor(() => expect(within(sheet()).queryByText('Sin foto')).toBeNull());
    arrive();
    await waitFor(() => expect(upload()?.path).toContain(`before=${'e'.repeat(64)}&type=jpeg`));
    act(() => upload().answer(200, changedTo(photo('a', 'b'))));
    expect(await screen.findByText('Foto puesta')).toBeTruthy();
    act(() => (screen.getAllByRole('button', { name: 'Deshacer' }).at(-1) as HTMLElement).click());
    // Vuelve a la que había puesto el otro, no a «sin foto».
    await waitFor(() =>
      expect(server.bodies(`${productPath(3)}/photo/choose`)).toEqual([
        { before: 'a'.repeat(64), value: 'e'.repeat(64) },
      ]),
    );
  });

  it('catalog-R8.12: arrastrar o pegar una foto con el pedido abierto lo cierra: vale la otra', async () => {
    openPhoto();
    await ready();
    act(() => fromPhone().click());
    fireEvent.drop(sheet(), { dataTransfer: { files: [file('arrastrada.png', 'image/png')] } });
    await waitFor(() => expect(upload()?.path).toContain('type=png'));
    expect(photoRequest.busy()).toBe(false);
  });

  it('catalog-R8.12: elegir un archivo con el pedido abierto lo cierra: vale el archivo', async () => {
    openPhoto();
    await ready();
    act(() => fromPhone().click());
    choose(fileBoxes()[0] as HTMLInputElement, file('martillo.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    expect(photoRequest.busy()).toBe(false);
  });

  it('catalog-E74: sin conexión con el servidor se ve apagado, aunque el celular esté conectado', async () => {
    openPhoto();
    await ready();
    act(() => online.set(false));
    expect(fromPhone().disabled).toBe(true);
    act(() => fromPhone().click());
    expect(photoRequest.busy()).toBe(false);
    act(() => online.set(true));
  });

  it('catalog-E75: sin «Cambiar los datos de un producto», no se ve', async () => {
    openPhoto(null, {}, { who: only() });
    await waitFor(() => expect(sheet().textContent).toContain('Martillo carpintero'));
    expect(screen.queryByRole('button', { name: 'Sacar con el celular' })).toBeNull();
  });

  it('catalog-R8.12: sin vínculo, no se ve', async () => {
    otherDevice.set({ kind: 'none' });
    openPhoto();
    await waitFor(() => sheetButton('Elegir un archivo'));
    expect(screen.queryByRole('button', { name: 'Sacar con el celular' })).toBeNull();
  });
});
