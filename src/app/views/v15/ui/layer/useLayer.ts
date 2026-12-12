// Lo que comparte cada capa al abrirse: dónde se dibuja, si ya entró (para `is-in`) y que lo de atrás
// quede inerte mientras está abierta, con el cursor en su caja o su botón principal (platform/view/page.ts).
import type { RefObject } from 'preact';
import { useEntered } from '../../../../platform/view/motion.ts';
import { useModal } from '../../../../platform/view/page.ts';
import { useLayers } from './LayerRoot.tsx';

export function useLayer(box: RefObject<HTMLElement | null>, modal = true) {
  const layers = useLayers();
  useModal(box, modal && layers.modal);
  return { top: layers.top, entered: useEntered() };
}

// Las clases de una capa (las que faltan no van) con su estado de entrada.
export const layerClass = (parts: readonly (string | false | undefined)[], entered: boolean) =>
  [...parts, entered && 'is-in'].filter(Boolean).join(' ');

// Cuando el mouse o el dedo entra a la capa y cuando sale, en la captura, para enterarse también de lo
// que entra o sale de una parte de adentro: pasar a otra parte de la misma capa no es salir.
export const pointerInside = (
  box: RefObject<HTMLElement | null>,
  report: ((inside: boolean) => void) | undefined,
) =>
  report && {
    onPointerEnterCapture: () => report(true),
    onPointerLeaveCapture: (event: PointerEvent) => {
      if (!(box.current as HTMLElement).contains(event.relatedTarget as Node | null)) report(false);
    },
  };
