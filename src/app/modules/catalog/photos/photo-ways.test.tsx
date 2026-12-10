// Las otras maneras de poner la foto y de verla (07 · R8.3, R8.6, R8.8, R8.11): pegarla con Ctrl + V,
// arrastrarla a la ficha, Alt + H, la foto a pantalla completa con Esc, y una subida que sigue en su
// producto aunque se elija otro.
import { act, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { route } from '../../../platform/router.ts';
import { keyboardForEachTest } from '../../../testing/keyboard/start.ts';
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
  rowOf,
  sheetButton,
  upload,
} from '../../../views/basic/catalog/photo-kit.tsx';
import { id, productPath, rows, sheet } from '../../../views/basic/catalog/products-kit.tsx';

const ready = () => within(sheet()).findByText('Ferretería Norte');
const search = () => screen.getByRole('searchbox', { name: /Buscar/ });
const enlarged = () => screen.queryByRole('dialog', { name: 'Foto de Martillo carpintero' });

// Un `paste` con lo copiado: archivos y texto.
function paste(target: HTMLElement, files: File[]) {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: { files } });
  act(() => void target.dispatchEvent(event));
  return event;
}

describe('pegar, arrastrar, el teclado y verla entera', () => {
  keyboardForEachTest();
  afterEach(resetPhotos);

  it('catalog-E59, R8.11: una imagen pegada, también con el cursor en la búsqueda, sube; un texto, no', async () => {
    openPhoto();
    await ready();
    const text = paste(search(), []);
    expect(text.defaultPrevented).toBe(false);
    const pasted = paste(search(), [file('copiada.png', 'image/png')]);
    expect(pasted.defaultPrevented).toBe(true);
    await waitFor(() => expect(upload()?.path).toContain('type=png'));
  });

  it('catalog-E59: un archivo JPEG arrastrado a la ficha sube; lo que no trae una imagen, no', async () => {
    openPhoto();
    await ready();
    fireEvent.drop(sheet(), { dataTransfer: { files: [file('notas.txt', 'text/plain')] } });
    expect(upload()).toBeUndefined();
    fireEvent.dragOver(sheet(), { dataTransfer: { types: ['Files'] } });
    fireEvent.drop(sheet(), { dataTransfer: { files: [file('martillo.jpg')] } });
    await waitFor(() => expect(upload()?.path).toContain('type=jpeg'));
  });

  it('catalog-R8.8: mientras sube una, pegar otra no hace nada', async () => {
    openPhoto();
    await ready();
    paste(search(), [file('una.png', 'image/png')]);
    await waitFor(() => expect(upload()).toBeDefined());
    const first = upload();
    expect(paste(search(), [file('otra.png', 'image/png')]).defaultPrevented).toBe(false);
    expect(upload()).toBe(first);
  });

  it('catalog-R8.8: dos pegadas seguidas, antes de que la ficha se entere, suben una sola', async () => {
    openPhoto();
    await ready();
    act(() => {
      for (const name of ['una.png', 'otra.png']) {
        const event = new Event('paste', { bubbles: true, cancelable: true });
        Object.defineProperty(event, 'clipboardData', {
          value: { files: [file(name, 'image/png')] },
        });
        search().dispatchEvent(event);
      }
    });
    await waitFor(() => expect(upload()).toBeDefined());
    const first = upload();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(upload()).toBe(first);
  });

  // Enter sobre la foto es apretar su botón: lo cubre tocarla.
  it('catalog-E70: Alt + H lleva al botón de la foto; tocar la foto la abre entera y Esc la cierra', async () => {
    openPhoto(photo('a', 'b'), { [imagePath('a')]: image });
    await ready();
    fireEvent.keyDown(search(), { key: 'h', code: 'KeyH', altKey: true });
    expect(document.activeElement).toBe(sheetButton(/Elegir un archivo/));
    act(() => sheetButton('Ver la foto de Martillo carpintero entera').click());
    expect(enlarged()).toBeTruthy();
    await waitFor(() => expect(imageIn(enlarged())?.src).toMatch(/^blob:/));
    fireEvent.keyDown(enlarged() as HTMLElement, { key: 'Escape', code: 'Escape' });
    await waitFor(() => expect(enlarged()).toBeNull());
  });

  it('catalog-E70: la cruz la cierra, y elegir otro producto también', async () => {
    openPhoto(photo('a', 'b'), {
      [imagePath('a')]: image,
      [productPath(1)]: { status: 500, body: { error: 'unexpected' } },
    });
    await ready();
    act(() => sheetButton('Ver la foto de Martillo carpintero entera').click());
    act(() =>
      within(enlarged() as HTMLElement)
        .getByRole('button', { name: 'Cerrar la foto' })
        .click(),
    );
    expect(enlarged()).toBeNull();
    act(() => sheetButton('Ver la foto de Martillo carpintero entera').click());
    fireEvent.click(screen.getByRole('option', { name: /Arandela/ }), { detail: 1 });
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(1)}`));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('catalog-E66: elegido otro producto mientras sube, la foto queda en Martillo y el aviso lo nombra', async () => {
    openPhoto(null, {
      [productPath(1)]: { status: 500, body: { error: 'unexpected' } },
      [imagePath('b')]: image,
    });
    await ready();
    choose(fileBoxes()[0] as HTMLInputElement, file('martillo.jpg'));
    await waitFor(() => expect(upload()).toBeDefined());
    fireEvent.click(screen.getByRole('option', { name: /Arandela/ }), { detail: 1 });
    await waitFor(() => expect(route.get().path).toBe(`/catalog/products/${id(1)}`));
    act(() => upload().answer(200, changedTo(photo('a', 'b'))));
    expect(await screen.findByText('Le pusiste la foto a Martillo carpintero')).toBeTruthy();
    expect(upload().path).toContain(id(3));
    // Su renglón ya tiene la miniatura; el elegido, no.
    const thumb = await screen.findByRole('img', { name: 'Foto de Martillo carpintero' });
    expect(rowOf(thumb)?.textContent).toContain('Martillo carpintero');
    expect(screen.queryByRole('img', { name: `Foto de ${rows[0]?.description}` })).toBeNull();
  });
});
