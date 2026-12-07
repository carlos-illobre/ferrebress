// La foto de la ficha (07 · R8.2 a R8.8, R8.10; diseño de 07b2a, § 5): lo que se ofrece, elegir,
// arrastrar o pegar una (va a las subidas, fuera de la ficha), el avance del producto que se ve,
// «Quitar la foto» y lo que no se guardó. Sin conexión, sin el permiso o mientras otra sube, no se
// toca (R8.8, R8.9). Un producto dado de baja se fotografía igual (R8.10).
import { useEffect } from 'preact/hooks';
import { isPhone } from '../../../platform/device/device.ts';
import { otherDevice } from '../../../platform/peer/other.ts';
import { photoRequest } from '../../../platform/photo-request/photo-request.ts';
import { useStore } from '../../../platform/store.ts';
import type { Shown } from '../product/lines.ts';
import { photoActions, uploadingText } from './photo.ts';
import { photoFailures, removePhoto, said, sending, startUpload, targetOf } from './uploads.ts';
import { usePhonePhoto } from './use-phone-photo.ts';

export type PhotoDeps = {
  // El producto, si se puede tocar (con conexión, a la vista y con el permiso).
  dataOf: Shown | undefined;
  shown: Shown | undefined;
  may: boolean;
  narrow: boolean;
};

export function usePhoto({ dataOf, shown, may, narrow }: PhotoDeps) {
  const now = useStore(sending);
  const failures = useStore(photoFailures);
  const other = useStore(otherDevice);
  useStore(photoRequest.state);
  const mine = now && now.id === shown?.id ? now : undefined;
  // Lo que no se guardó se deja de decir al elegir otro producto, como los otros avisos de la ficha.
  const id = shown?.id;
  useEffect(() => () => id && said(id, undefined), [id]);
  // Se toca con conexión, con el permiso, sin otra subiendo y sin una llegando del celular (R8.12).
  const target = dataOf && !now && !photoRequest.traveling() ? dataOf : undefined;
  // Elegir, arrastrar o pegar con el pedido al celular abierto lo cierra: vale el archivo (R8.12).
  const put = (file: File | undefined) => {
    if (!target || !file) return;
    if (photoRequest.busy()) photoRequest.close();
    void startUpload(targetOf(target), file);
  };

  return {
    photo: shown?.photo ?? null,
    // Con el permiso, lo que se ofrece (sin conexión o mientras sube, apagado).
    photoActions:
      may && shown ? photoActions(narrow, shown.photo, isPhone(), other.kind) : undefined,
    canPhoto: !!target,
    ...usePhonePhoto(target, dataOf),
    // Lo arrastrado se recibe en la computadora; en el celular no se arrastra.
    acceptsDrop: !narrow,
    uploading: mine && uploadingText(mine.sent, mine.total),
    photoSaid: shown ? failures.get(shown.id) : undefined,
    // Lo elegido con la cámara, la galería o el archivo.
    pickPhoto: put,
    // Lo arrastrado o pegado: la primera imagen, si hay una; si no, nada (R8.11).
    takeImage: (files: Iterable<File>): boolean => {
      const image = [...files].find((file) => file.type.startsWith('image/'));
      if (!image || !target) return false;
      put(image);
      return true;
    },
    removePhoto: () => target?.photo && void removePhoto(targetOf(target), target.photo.sha),
  };
}
