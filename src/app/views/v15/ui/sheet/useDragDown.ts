// Bajar la hoja con el dedo para cerrarla (maqueta, phone-frame.js `dragToClose`): desde la manija o la
// cabecera, sin empezar en un botón ni en una caja. La hoja sigue al dedo y, al soltarla, se cierra si
// bajó lo suficiente o si se la tiró rápido; si no, vuelve a su lugar. Sin `onClose`, no se baja.
import { useRef, useState } from 'preact/hooks';

// Cuánto hay que bajarla para que se cierre, y a qué velocidad cuenta como tirarla (la de la maqueta).
const closesAtPx = 110;
const flickPxPerMs = 0.6;

const startsOnControl = (event: PointerEvent) =>
  (event.target as Element).closest('button, input, textarea, select, a') !== null;

export function useDragDown(onClose: (() => void) | undefined) {
  const start = useRef<{ y: number; at: number }>(undefined); // vista: dónde y cuándo bajó el dedo
  const [drop, setDrop] = useState<number>(); // vista: cuánto la bajó el dedo, mientras la arrastra
  const below = (event: PointerEvent, from: { y: number }) => Math.max(0, event.clientY - from.y);
  const end = (event: PointerEvent) => {
    const from = start.current;
    if (!from) return;
    start.current = undefined;
    setDrop(undefined);
    const dy = below(event, from);
    if (dy > closesAtPx || dy / Math.max(1, event.timeStamp - from.at) > flickPxPerMs) onClose?.();
  };
  const handlers = onClose && {
    onPointerDown: (event: PointerEvent) => {
      if (startsOnControl(event)) return;
      start.current = { y: event.clientY, at: event.timeStamp };
      setDrop(0);
    },
    onPointerMove: (event: PointerEvent) => {
      if (start.current) setDrop(below(event, start.current));
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
  return { drop, handlers };
}
