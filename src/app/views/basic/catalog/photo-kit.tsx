// Lo que comparten las pruebas de la foto en Catálogo (07 · R8): fotos como las elige el navegador,
// la subida de mentira (con su avance), las imágenes que contesta el servidor y la ficha de Martillo
// abierta, con o sin foto. Después de cada prueba, las subidas quedan vacías.
import type { ProductRow } from '@ferrebress/shared/contracts/catalog';
import { fireEvent, within } from '@testing-library/preact';
import { vi } from 'vitest';
import { photoFailures, sending } from '../../../modules/catalog/photos/uploads.ts';
import { navigate } from '../../../platform/router.ts';
import { FakeRequest } from '../../../testing/fake-request.ts';
import type { Reply } from '../../../testing/fake-server.ts';
import type { Who } from '../screen-kit.tsx';
import { detail, id, openProducts, page, productPath, row, rows, sheet } from './products-kit.tsx';

export const sha = (letter: string) => letter.repeat(64);
// Una foto guardada: la grande y la miniatura, por la letra de su huella.
export const photo = (large: string, thumb: string) => ({
  sha: sha(large),
  thumb: sha(thumb),
  width: 300,
  height: 400,
});

// Los primeros bytes de cada tipo, que es lo que se mira antes de subir.
const heads: Record<string, number[]> = {
  'image/jpeg': [0xff, 0xd8, 0xff, 0xe0],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  'image/heic': [...'\0\0\0\x18ftypheic'].map((c) => c.charCodeAt(0)),
};

// Una foto con su nombre, su tipo (y sus primeros bytes) y su tamaño.
export const file = (name: string, type = 'image/jpeg', size = 1000) => {
  const made = new File([new Uint8Array(heads[type] ?? [0x78])], name, { type });
  Object.defineProperty(made, 'size', { value: size });
  return made;
};

// Una imagen como la sirve el servidor.
export const image: Reply = { stream: 'webp', headers: { 'Content-Disposition': 'inline' } };
export const imagePath = (letter: string) => `/api/catalog/photos/${sha(letter)}`;

export const martillo = rows[2] as ProductRow;
export const at = `/catalog/products/${id(3)}`;

// La ficha de Martillo, con esa foto (o sin ninguna), y las subidas de mentira.
export function openPhoto(
  shown: ProductRow['photo'] = null,
  routes: Record<string, Reply | Reply[]> = {},
  { who, path = at }: { who?: Who; path?: string } = {},
) {
  vi.stubGlobal('XMLHttpRequest', FakeRequest);
  const withPhoto = { ...martillo, photo: shown };
  return openProducts(
    {
      '/api/catalog/products': {
        body: page([rows[0] as ProductRow, rows[1] as ProductRow, withPhoto]),
      },
      [productPath(3)]: { body: detail(withPhoto) },
      ...routes,
    },
    { path, ...(who && { who }) },
  );
}

// Lo que contesta el servidor al cambiar la foto: el renglón con la de ahora.
// Cada cambio sube la versión del producto, como en el servidor.
let versions = martillo.version;
export const changedTo = (shown: ProductRow['photo'], base: ProductRow = martillo) => ({
  ...base,
  photo: shown,
  stepCents: 100_000,
  version: ++versions,
});

export const fileBoxes = () => [...sheet().querySelectorAll<HTMLInputElement>('input[type=file]')];

// Elige ese archivo en la caja, como el navegador.
export function choose(box: HTMLInputElement, chosen: File) {
  Object.defineProperty(box, 'files', { value: [chosen], configurable: true });
  fireEvent.change(box);
}

export const sheetButton = (name: string | RegExp) => within(sheet()).getByRole('button', { name });
export const upload = () => FakeRequest.last;
// La foto grande de la ficha, si ya llegó: la imagen del botón que la abre entera.
export function shownPhoto() {
  const open = within(sheet()).queryByRole('button', { name: /^Ver la foto de .* entera$/ });
  return open && (within(open).queryByRole('img') as HTMLImageElement | null);
}
// La imagen que hay en ese lugar (la foto entera, un renglón), si hay una.
export const imageIn = (place: HTMLElement | null) =>
  place && (within(place).queryByRole('img') as HTMLImageElement | null);
export const rowOf = (inside: HTMLElement) => inside.closest<HTMLElement>('[role=option]');

export function resetPhotos() {
  sending.set(undefined);
  photoFailures.set(new Map());
  navigate('/', { replace: true });
  FakeRequest.last = undefined as unknown as FakeRequest;
}

export { row };
