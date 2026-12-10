// El desplegable de la 1.5: lo que se puede consultar pero no es la tarea, con un resumen de una línea
// que dice lo que hay adentro (Zócalo 00 · R3.2). Cerrado de entrada, salvo lo que pide algo, que el
// modelo marca `open`. Dentro de una tarjeta (`inCard`), abierto ocupa todo su ancho y el resumen lleva
// el valor a la vista.
import type { ComponentChildren } from 'preact';
import './disclosure.css';

export type DisclosureProps = {
  summary: string;
  children: ComponentChildren;
  // Lo que se ve con el desplegable cerrado, a la derecha del resumen.
  value?: ComponentChildren;
  open?: boolean;
  inCard?: boolean;
};

export function Disclosure({ summary, children, value, open, inCard }: DisclosureProps) {
  return (
    <details class={inCard ? 'disclosure in-card' : 'disclosure'} open={open}>
      <summary>
        {summary}
        {value !== undefined && <span class="sum-val">{value}</span>}
      </summary>
      <div class="disclosure-body">{children}</div>
    </details>
  );
}
