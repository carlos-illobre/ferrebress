// La hoja del pedido de foto (pantallas de 03, § 3), sin pantallas: qué muestra según
// `photoRequestView`, lo que dice cada estado y lo que se toca. Una sola, montada en el marco; la abre
// cualquier pantalla de la computadora que pida una foto (platform/photo-request/). En la computadora es
// una franja que deja usar la pantalla; en el celular, a pantalla completa, con la cámara y la galería.
import { isPhone } from '../../../platform/device/device.ts';
import { photoAccept } from '../../../platform/images/shrink.ts';
import { otherDevice } from '../../../platform/peer/other.ts';
import {
  photoRequest as appRequest,
  type PhotoRequest,
} from '../../../platform/photo-request/photo-request.ts';
import { type PhotoRequestView, photoRequestView } from '../../../platform/photo-request/view.ts';
import { useStore } from '../../../platform/store.ts';
import { photoRequestTexts } from './texts.ts';

const t = photoRequestTexts;

// Lo que dice el estado, en las palabras de este dispositivo; en `asked` no dice nada más que el título.
export function photoRequestSays(view: PhotoRequestView, phone: boolean): string | undefined {
  if (view.state === 'sending') return t.sending(view.percent ?? 0);
  if (view.state === 'refused') return view.refused && t.refused[view.refused];
  const words = t.says[view.state as keyof typeof t.says];
  return words && (phone ? words.short : words.long);
}

// Cuándo el celular ofrece sacar o elegir la foto: pedida, o después de una que no sirvió o no llegó.
const picking = new Set<PhotoRequestView['state']>(['asked', 'refused', 'failed']);

// Una forma de elegir la foto: con `camera`, la cámara del teléfono; si no, la galería.
export type PhotoRequestPick = { label: string; camera: boolean };
const bothPicks: PhotoRequestPick[] = [
  { label: t.camera, camera: true },
  { label: t.gallery, camera: false },
];

export function usePhotoRequest(request: PhotoRequest = appRequest, phone = isPhone()) {
  const local = useStore(request.state);
  const peer = useStore(otherDevice);
  const view = photoRequestView(local, peer.kind);
  return {
    view,
    open: view.state !== 'closed',
    phone,
    texts: t,
    // En el celular, para qué es, como lo dice la pantalla que la pidió (R10.1).
    title: phone ? [t.asked, view.what].filter(Boolean).join(' ') : t.title,
    says: photoRequestSays(view, phone),
    // Mientras se manda, lo que dice y cuánto va, aparte: el celular los muestra con la barra.
    sending:
      view.state === 'sending' ? { label: t.sendingNow, percent: view.percent ?? 0 } : undefined,
    // El que dice el estado es un aviso si algo salió mal.
    alert: view.state === 'refused' || view.state === 'failed',
    // Las formas de elegirla, en orden: las dos avisan antes de abrirse (`openingCamera`).
    picks: phone && picking.has(view.state) ? bothPicks : [],
    accept: photoAccept,
    resume: view.state === 'paused' ? () => peer.resume?.() : undefined,
    // Vincular abre el detalle del vínculo; el pedido se cierra, para no quedar debajo.
    link:
      view.state === 'unlinked'
        ? () => {
            request.close();
            peer.link?.();
          }
        : undefined,
    closeLabel: view.state === 'unlinked' ? t.close : t.cancel,
    close: () => request.close(),
    openingCamera: () => request.openingCamera(),
    picked(file: File | undefined) {
      if (file) void request.picked(file);
    },
  };
}

export type PhotoRequestModel = ReturnType<typeof usePhotoRequest>;
