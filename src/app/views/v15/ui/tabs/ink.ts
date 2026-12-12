// La píldora de las pestañas, que comparten las segmentadas y las del marco: mide la pestaña elegida y
// pone la píldora en su lugar y su ancho, moviéndola solo con transform; sin elegida, se esconde.
import type { RefObject } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';

export type Ink<T extends HTMLElement> = {
  active: RefObject<T | null>;
  ink: RefObject<HTMLSpanElement | null>;
};

export function useInk<T extends HTMLElement>(
  selected: unknown,
  tabs: unknown,
  shown = true,
): Ink<T> {
  const active = useRef<T | null>(null); // vista: la pestaña elegida, para medirla
  const ink = useRef<HTMLSpanElement>(null); // vista: la píldora que se desliza
  useLayoutEffect(() => {
    const pill = ink.current as HTMLSpanElement;
    const tab = shown ? active.current : null;
    pill.hidden = !tab;
    if (!tab) return;
    pill.style.width = `${tab.offsetWidth}px`;
    pill.style.transform = `translateX(${tab.offsetLeft}px)`;
  }, [selected, tabs, shown]);
  return { active, ink };
}
