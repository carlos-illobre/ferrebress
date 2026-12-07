// La foto en la ficha (07 · R8.2 a R8.8; diseño de 07b2a, § 5), sin tecnología: qué se ofrece según el
// permiso, el dispositivo y si tiene foto; el control antes de subir (el tipo y el tamaño de 06 · R12.1,
// con los textos de R8.4) y el tipo que se manda; el texto de cada error; y el avance.

import { initialSettings, megabyte as mb } from '@ferrebress/shared/contracts/administration';
import type { PhotoType, ProductPhoto } from '@ferrebress/shared/contracts/catalog';
import type { Refusal } from '../../../platform/view/save-choice.ts';
import { missing } from '../product/changes.ts';
import { catalogTexts as texts } from '../texts.ts';

const startMb = initialSettings().photoMaxMb;
const typeOf: Record<string, PhotoType> = {
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// Un botón que abre la elección de una foto: con `camera`, la cámara del teléfono (R8.3); con `keyed`,
// el primero, al que lleva Alt + O.
export type PhotoPick = { label: string; camera: boolean; keyed: boolean };

// Lo que se ofrece: en el celular, la cámara («Sacar otra foto» con una puesta) y la galería; en la
// computadora, elegir un archivo, arrastrarlo o pegarlo. «Quitar la foto», si tiene una.
export function photoActions(narrow: boolean, photo: ProductPhoto | null) {
  const picks: PhotoPick[] = narrow
    ? [
        { label: photo ? texts.takeAnother : texts.takePhoto, camera: true, keyed: true },
        { label: texts.gallery, camera: false, keyed: false },
      ]
    : [{ label: texts.chooseFile, camera: false, keyed: true }];
  return { picks, hint: narrow ? undefined : texts.dropOrPaste, remove: photo !== null };
}

export type PhotoActions = ReturnType<typeof photoActions>;

// Antes de subir (R8.4): el tipo que se manda, o por qué no. Una HEIC lo dice aparte; un archivo que
// dice ser una imagen y no lo es lo rechaza el servidor («No se pudo leer la foto»). Sin el tope de
// Administración (no se pudo traer), el de arranque: el servidor mira el de verdad.
export function photoChecked(
  file: Pick<File, 'type' | 'name' | 'size'>,
  maxMb = startMb,
): { type: PhotoType } | { refused: string } {
  if (/^image\/hei[cf]/.test(file.type) || /\.hei[cf]$/i.test(file.name))
    return { refused: texts.photoHeic };
  const type = typeOf[file.type];
  if (!type || file.size > maxMb * mb) return { refused: texts.photoFormat(maxMb) };
  return { type };
}

// Lo que contesta el servidor, en palabras (R8.4, R8.8, R1.5): sin valor que decir, porque la foto
// nueva ya se ve.
const saidOf: Record<string, string> = {
  'photo-heic': texts.photoHeic,
  'photo-unreadable': texts.photoUnreadable,
  'photos-no-space': texts.photosNoSpace,
  'product-changed': texts.changedNow,
  'list-applying': texts.listApplying,
  'too-many-attempts': texts.tooMany,
  'not-found': texts.notFound,
};

export function photoRefusal(refusal: Refusal): string {
  const code = String(refusal.error);
  if (code === 'file-too-large')
    return texts.photoFormat((refusal as { maxMb?: number }).maxMb ?? startMb);
  if (code === 'forbidden') return missing(refusal);
  return saidOf[code] ?? texts.failed;
}

// El avance mientras sube (R8.8): «Subiendo la foto… 40 %».
export const uploadingText = (sent: number, total: number) =>
  texts.uploading(total > 0 ? Math.min(100, Math.floor((sent / total) * 100)) : 0);

// Lo que ofrece elegir: una foto JPEG, PNG o WebP (R8.4).
export { photoAccept } from '../../../platform/images/shrink.ts';
