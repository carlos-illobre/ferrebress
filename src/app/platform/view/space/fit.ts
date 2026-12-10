// Cuánto entra en una fila (Zócalo 00 · R1.11): mide el lugar de un elemento y el ancho de cada uno de sus
// hijos, para que el modelo decida qué se ve y qué va a «Más» (la tira de pestañas, con `fitTabs`). Vuelve
// a medir cuando cambia el ancho, con el observador del navegador y sin temporizador, y cuando cambia
// lo que dibuja (`changes`), no en cada dibujo. Parte del contrato de las vistas (ADR-019).
import type { RefObject } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

export type Fit = { room: number; widths: number[] };

const measure = (element: HTMLElement): Fit => ({
  room: element.clientWidth,
  widths: [...element.children].map((child) => (child as HTMLElement).offsetWidth),
});

const same = (one: Fit, other: Fit) =>
  one.room === other.room && one.widths.join() === other.widths.join();

export function useFit<T extends HTMLElement>(
  changes: readonly unknown[] = [],
): Fit & { ref: RefObject<T | null> } {
  const ref = useRef<T>(null);
  const [fit, setFit] = useState<Fit>({ room: 0, widths: [] });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const next = measure(element);
      setFit((last) => (same(last, next) ? last : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, changes);
  return { ref, ...fit };
}
