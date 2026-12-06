// La foto en el celular y entre los dos dispositivos (07 · R8.3, R8.9, E56, E61, E68): la cámara del
// teléfono y la galería; una HEIC de la galería no se sube; lo que cambia en uno se ve en el otro, que
// pide la imagen; la foto abierta entera también se ve en los dos.
import { act, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mirror } from '../../../platform/mirror/registry.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import {
  changedTo,
  choose,
  file,
  fileBoxes,
  image,
  imageIn,
  imagePath,
  openPhoto,
  photo,
  resetPhotos,
  sheetButton,
  shownPhoto,
  upload,
} from '../../../views/basic/catalog/photo-kit.tsx';
import { id, sheet } from '../../../views/basic/catalog/products-kit.tsx';

const ready = () => within(sheet()).findByText('Ferretería Norte');
// Del otro dispositivo, con un reloj apenas más alto que el de acá.
const receive = (k: string, v: unknown) =>
  act(() => mirror.receive([{ k, v: v as never, c: mirror.highestClock() + 1, l: true }]));

describe('la foto en el celular', () => {
  beforeEach(() => stubMedia(narrowOnly));
  afterEach(resetPhotos);

  it('catalog-E56, R8.3: «Sacar la foto» abre la cámara del teléfono; la galería, sin cámara', async () => {
    openPhoto();
    await ready();
    expect(sheetButton('Sacar la foto')).toBeTruthy();
    expect(sheetButton('Elegir de la galería')).toBeTruthy();
    const [camera, gallery] = fileBoxes() as [HTMLInputElement, HTMLInputElement];
    expect(camera.getAttribute('capture')).toBe('environment');
    expect(gallery.hasAttribute('capture')).toBe(false);
    expect(camera.accept).toBe('image/jpeg,image/png,image/webp');
    choose(camera, file('IMG_1.jpg'));
    await waitFor(() => expect(upload()?.path).toContain('type=jpeg'));
  });

  it('catalog-R8.3: con una foto puesta, la cámara dice «Sacar otra foto»', async () => {
    openPhoto(photo('a', 'b'), { [imagePath('a')]: image });
    await ready();
    expect(sheetButton('Sacar otra foto')).toBeTruthy();
    expect(within(sheet()).queryByText(/arrastrarla/)).toBeNull();
  });

  it('catalog-E61: una HEIC de la galería no se sube y dice que se saque con la cámara', async () => {
    openPhoto();
    await ready();
    choose(fileBoxes()[1] as HTMLInputElement, file('IMG_2.HEIC', 'image/heic'));
    expect((await within(sheet()).findByRole('alert')).textContent).toBe(
      'Ese formato no se puede usar: sacala con la cámara',
    );
    expect(upload()).toBeUndefined();
  });
});

describe('la foto en los dos dispositivos', () => {
  // Acá, la computadora: la ficha y la lista a la vista.
  beforeEach(() => stubMedia(() => false));
  afterEach(resetPhotos);

  it('catalog-E68: la foto que puso el otro se ve acá sin hacer nada, pedida por este', async () => {
    const server = openPhoto(null, { [imagePath('e')]: image, [imagePath('9')]: image });
    await ready();
    receive('catalog.changed', changedTo(photo('e', '9')));
    await waitFor(() => expect(shownPhoto()?.src).toMatch(/^blob:/));
    expect(server.sent.some((one) => one.path === imagePath('e'))).toBe(true);
    // Y su miniatura, en la lista.
    const inList = screen
      .getAllByRole('option')
      .find((one) => one.textContent?.includes('Martillo'));
    await waitFor(() => expect(imageIn(inList ?? null)?.alt).toBe('Foto de Martillo carpintero'));
  });

  it('catalog-E68: lo que llega viejo (el espejo lo repite al reconectarse) no pisa lo que se ve', async () => {
    const shown = photo('a', 'b');
    openPhoto(shown, { [imagePath('a')]: image });
    await ready();
    await waitFor(() => expect(shownPhoto()?.src).toMatch(/^blob:/));
    // Una versión que no es más nueva que la de la ficha: se queda la de ahora.
    receive('catalog.changed', { ...changedTo(null), version: 0 });
    expect(within(sheet()).queryByText('Sin foto')).toBeNull();
    expect(shownPhoto()).toBeTruthy();
  });

  it('catalog-E68: lo que cambia acá va al otro; lo que llega sin su forma no entra', async () => {
    const sent: { k: string; v: unknown }[] = [];
    mirror.attach({ send: (patches) => sent.push(...patches), leader: true, over: 'direct' });
    openPhoto(null, { [imagePath('a')]: image });
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('martillo.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    act(() => upload().answer(200, changedTo(photo('a', 'b'))));
    await waitFor(() =>
      expect(sent.filter((one) => one.k === 'catalog.changed').at(-1)?.v).toMatchObject({
        id: id(3),
        photo: { sha: 'a'.repeat(64) },
      }),
    );
    await waitFor(() => expect(shownPhoto()?.src).toMatch(/^blob:/));
    mirror.detach();
    receive('catalog.changed', { ...changedTo(photo('c', 'd')), photo: { sha: 'no' } });
    expect(shownPhoto()?.src).toMatch(/^blob:/);
    expect(within(sheet()).queryByText('Sin foto')).toBeNull();
  });

  it('catalog-R8.6, E70: la foto abierta entera en el otro se abre acá; elegir otro la cierra', async () => {
    openPhoto(photo('a', 'b'), { [imagePath('a')]: image });
    await ready();
    receive('catalog.enlarged', id(3));
    expect(await screen.findByRole('dialog', { name: 'Foto de Martillo carpintero' })).toBeTruthy();
    receive('catalog.enlarged', null);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    receive('catalog.enlarged', id(1));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
