// Una tecla de la 1.5: una tecla chiquita, lila. Se ve siempre (Enter, Esc, o la de una acción en
// Configuración → Atajos de teclado); la cambiada va violeta y la que espera que se apriete, latiendo.
import type { ComponentChildren } from 'preact';
import './key.css';

export function Key({
  children,
  state,
}: {
  children: ComponentChildren;
  state?: 'changed' | 'waiting' | undefined;
}) {
  return <kbd class={state ? `key key-${state}` : 'key'}>{children}</kbd>;
}
