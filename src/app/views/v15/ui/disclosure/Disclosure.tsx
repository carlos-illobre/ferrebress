// El desplegable de la 1.5 (maqueta, v15.css y phone.css «1.5 · El desplegable»; v15-components.md
// § 4.2): lo que se puede consultar pero no es la tarea, con un resumen de una línea que dice lo que hay
// adentro (00 · R3.2). Cerrado de entrada, salvo lo que pide algo, que el modelo marca `open`. Dentro de
// una tarjeta (`inCard`), abierto ocupa todo su ancho y el resumen lleva el valor a la vista.
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';
import './disclosure.css';

export type DisclosureProps = {
  summary: string;
  children: ComponentChildren;
  // Lo que se ve con el desplegable cerrado, a la derecha del resumen.
  value?: ComponentChildren;
  open?: boolean;
  inCard?: boolean;
  // Lo que la maqueta le suma en una pantalla (`np-who`, `fc-disc`, `f-sec`, `f-more`, `rg-tot`).
  className?: string | undefined;
};

export function Disclosure({ summary, children, value, open, inCard, className }: DisclosureProps) {
  return (
    <details class={classes('disclosure', inCard && 'in-card', className)} open={open}>
      <summary>
        {summary}
        {value !== undefined && (
          <>
            {' '}
            <span class="sum-val">{value}</span>
          </>
        )}
      </summary>
      <div class="disclosure-body">{children}</div>
    </details>
  );
}
