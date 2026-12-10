// El encabezado de un grupo de la 1.5: chico y en mayúsculas, para separar lo que va junto en una lista
// sin competir con lo que encabeza.
import type { ComponentChildren } from 'preact';
import './group-head.css';

export function GroupHead({ children }: { children: ComponentChildren }) {
  return <h3 class="group-head">{children}</h3>;
}
