// Lo que se toca, medido sobre la página: dónde cayó un toque sobre un elemento, arrastrar a lo largo de
// uno y deslizar. Piezas genéricas: el modelo de cada pantalla decide qué hacer con el lugar, de 0 a 1, o
// con cuánto se movió el dedo (ADR-019: el modelo no toca la página).
import { useRef } from 'preact/hooks';

type At = { clientX: number; clientY: number };

const along = (event: At, element: Element, vertical: boolean) => {
  const box = element.getBoundingClientRect();
  return vertical ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;
};

// Dónde cayó un toque sobre `element`, de 0 a 1 a lo ancho (o a lo alto); con el teclado, que no tiene
// lugar, ninguno.
export const placeOn = (event: MouseEvent, element: Element, vertical = false) =>
  event.detail ? along(event, element, vertical) : undefined;

// Arrastrar a lo largo del elemento que recibe estos manejadores: avisa el lugar al tocar y mientras se
// mueve con el dedo o el mouse apretado (lo captura, así sigue aunque salga del elemento).
export function dragAlong(vertical: boolean, report: (at: number) => void) {
  const follow = (event: PointerEvent) =>
    report(along(event, event.currentTarget as Element, vertical));
  return {
    onPointerDown(event: PointerEvent) {
      (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
      follow(event);
    },
    onPointerMove(event: PointerEvent) {
      if ((event.currentTarget as HTMLElement).hasPointerCapture?.(event.pointerId)) follow(event);
    },
  };
}

// Deslizar: al soltar, avisa cuánto se movió el dedo desde que tocó, de lado y hacia abajo.
export function useSwipe(report: (dx: number, dy: number) => void) {
  const start = useRef<At>(undefined);
  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = { clientX: event.clientX, clientY: event.clientY };
    },
    onPointerUp: (event: PointerEvent) => {
      const from = start.current;
      if (!from) return;
      start.current = undefined;
      report(event.clientX - from.clientX, event.clientY - from.clientY);
    },
  };
}
