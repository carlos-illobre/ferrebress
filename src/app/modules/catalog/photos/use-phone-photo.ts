// «Sacar con el celular» (07 · R8.12; diseño de 07b2b, § 5): la computadora le pide la foto al celular
// vinculado con el pedido de foto de la plataforma, y la que llega se sube como un archivo elegido.
import { useRef } from 'preact/hooks';
import { photoRequest } from '../../../platform/photo-request/photo-request.ts';
import type { Shown } from '../product/lines.ts';
import { catalogSettings } from '../settings.ts';
import { catalogTexts as texts } from '../texts.ts';
import { startUpload, targetOf } from './uploads.ts';

// `target`: el producto, si se le puede poner una foto ahora; `current`: el que se ve, con conexión.
export function usePhonePhoto(target: Shown | undefined, current: Shown | undefined) {
  // El producto de ahora, para la foto que llega después.
  const latest = useRef(current);
  latest.current = current;
  return {
    // Con un pedido abierto, no se pide otro.
    canAskPhone: !!target && !photoRequest.busy(),
    // Sin producto que se pueda tocar, nada.
    // La que llega va al producto de ahora si sigue a la vista, con su versión de ahora (así no choca
    // por un cambio de los últimos minutos); si no, al que la pidió, y el aviso lo nombra (E73).
    askPhone:
      target &&
      (() => {
        const asked = targetOf(target);
        photoRequest.open(
          {
            what: texts.fromPhoneWhat(asked.description),
            maxSide: catalogSettings.photoRequestSide,
          },
          (file, vouch) => {
            const now = latest.current;
            void startUpload(now?.id === asked.id ? targetOf(now) : asked, file, vouch);
          },
        );
      }),
  };
}
