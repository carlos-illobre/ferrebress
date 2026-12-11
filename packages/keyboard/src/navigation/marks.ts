// La marca (21 · R2.1, R2.4): lo que recorren las flechas, uno solo a la vez, con la clase «marked»
// para que la vista la dibuje igual en todas las pantallas. Cada vez que cambia, avisa con el evento
// «mark» en document, para el rótulo del menú. Aparte, así la usan la navegación y sus zonas.
import { visible } from '../layers.ts';

const markedClass = 'marked';

// Lo que se puede marcar en una capa o una región: lo que se ve y no está apagado.
export const marks = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>('[data-mark]:not([disabled])')].filter(visible);

export const marked = () => document.querySelector<HTMLElement>(`.${markedClass}`);

export function mark(element: HTMLElement | undefined): void {
  marked()?.classList.remove(markedClass);
  element?.classList.add(markedClass);
  element?.scrollIntoView?.({ block: 'nearest' });
  document.dispatchEvent(new CustomEvent('mark', { detail: element }));
}

export const unmark = () => {
  if (marked()) mark(undefined);
};
