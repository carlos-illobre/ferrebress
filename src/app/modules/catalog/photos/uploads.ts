// Las fotos que se suben y se eligen (07 · R8.2, R8.8; diseño de 07b2a, § 5), fuera de la ficha: una
// subida sigue aunque la ficha se cierre (en el celular, volver a la lista la desmonta) y queda en el
// producto para el que se eligió (E66). Una a la vez. Lo que vuelve (el renglón del producto) se avisa
// a quien lo muestre; el aviso con «Deshacer» o el error dicen el nombre del producto si ya no es el que
// se ve. Lo que no se guardó queda dicho para ese producto hasta que se elige otro o la próxima foto.
import type { ProductChangeResponse, ProductPhoto } from '@ferrebress/shared/contracts/catalog';
import { route } from '../../../platform/router.ts';
import { createStore } from '../../../platform/store.ts';
import { notify } from '../../../platform/view/notify.ts';
import { type Choice, type Refusal, saveChoice } from '../../../platform/view/save-choice.ts';
import { photoMaxMb } from '../../administration/index.ts';
import { catalogApi } from '../api.ts';
import { pageOf } from '../pages.ts';
import { catalogSettings } from '../settings.ts';
import { catalogTexts as texts } from '../texts.ts';
import { headOf, photoChecked, photoRefusal } from './photo.ts';

// El producto como se vio al elegir la foto.
export type PhotoTarget = { id: string; description: string; photo: ProductPhoto | null };

// El producto al que va una foto, de lo que muestra la ficha.
export const targetOf = (shown: PhotoTarget): PhotoTarget => ({
  id: shown.id,
  description: shown.description,
  photo: shown.photo,
});
export type Sending = { id: string; sent: number; total: number };

// La que se está subiendo.
export const sending = createStore<Sending | undefined>(undefined);
// Lo que no se guardó, por producto.
export const photoFailures = createStore<ReadonlyMap<string, string>>(new Map());

const listeners = new Set<(row: ProductChangeResponse) => void>();

// Quien muestra productos se entera de cada renglón que vuelve.
export function onPhotoRow(listener: (row: ProductChangeResponse) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const landed = (row: ProductChangeResponse) => {
  for (const listener of listeners) listener(row);
};

export function said(id: string, text: string | undefined) {
  const next = new Map(photoFailures.get());
  if (text === undefined) next.delete(id);
  else next.set(id, text);
  photoFailures.set(next);
}

// Lo que no se guardó: con choque, la foto de ahora ya en el producto (R1.5, E67).
function refused(id: string, refusal: Refusal) {
  if (String(refusal.error) === 'product-changed')
    landed((refusal as unknown as { product: ProductChangeResponse }).product);
  said(id, photoRefusal(refusal));
}

const shownNow = () => {
  const page = pageOf(route.get().path);
  return page.page === 'products' ? page.productId : undefined;
};

// Elegir una ya guardada (o ninguna) por su huella: «Quitar la foto» y «Deshacer».
const choiceOf = (
  target: PhotoTarget,
  words: string,
): Choice<string | null, ProductChangeResponse> => ({
  send: (before, value) => catalogApi.choosePhoto(target.id, { before, value }),
  saved: landed,
  refused: (refusal) => refused(target.id, refusal),
  words,
  undo: { label: texts.undo, ms: catalogSettings.undoMs },
});

// «Quitar la foto», con «Deshacer» (R8.2, E58).
export function removePhoto(target: PhotoTarget, sha: string) {
  said(target.id, undefined);
  return saveChoice(choiceOf(target, texts.photoRemoved), sha, null);
}

// Subida: su aviso, con «Deshacer», que vuelve a la de antes (R8.2, E57).
// La grande se baja como la de cualquier otra: la que guardó el servidor pesa 60 KB como mucho, y el
// archivo elegido, hasta el tope de Administración.
function uploaded(target: PhotoTarget, row: ProductChangeResponse) {
  const after = (row.photo as ProductPhoto).sha;
  landed(row);
  const words = shownNow() === target.id ? texts.photoPut : texts.photoPutOn(target.description);
  const choice = choiceOf(target, words);
  notify(words, 'check', {
    label: texts.undo,
    ms: catalogSettings.undoMs,
    run: () => void saveChoice(choice, after, target.photo?.sha ?? null, true),
  });
}

// Sube la foto elegida para ese producto, si no hay otra subiendo (R8.8). Lo que no es una foto que
// sirve se dice sin subir nada (R8.4).
// `vouch`: las cabeceras del vínculo por el que llegó, si vino del celular.
export async function startUpload(
  target: PhotoTarget,
  file: File,
  vouch: Record<string, string> = {},
): Promise<void> {
  if (sending.get()) return;
  sending.set({ id: target.id, sent: 0, total: file.size });
  said(target.id, undefined);
  const checked = photoChecked(file, await headOf(file), await photoMaxMb());
  if ('refused' in checked) {
    sending.set(undefined);
    return said(target.id, checked.refused);
  }
  const result = await catalogApi.photo(
    target.id,
    file,
    target.photo?.sha ?? null,
    checked.type,
    (sent, total) => sending.set({ id: target.id, sent, total }),
    vouch,
  );
  sending.set(undefined);
  // Cortada antes de terminar: como sin conexión (R8.8).
  if (result === 'cancelled') return said(target.id, texts.failed);
  if (!result.ok) return refused(target.id, result);
  uploaded(target, result.data);
}
