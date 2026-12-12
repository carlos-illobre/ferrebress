// La barra de arriba de una lista de la 1.5 en la computadora (v15-components.md § 4.10 y § 5, I3): el
// buscador, los filtros y la ayuda a la izquierda y, después de `span.spacer`, lo demás a la derecha (una
// cuenta, la hora de lo último, un botón). La maqueta la dibuja con la clase de su familia (`look`):
// `toolbar` (Ventas y Clientes), `dp-top` (el depósito), `pl-top` (las listas) o `filters` (block.css), y
// la hoja de cada una la acomoda; lo de adentro lo arman los componentes de siempre.
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';

export type ListTopBarProps = {
  look: 'toolbar' | 'dp-top' | 'pl-top' | 'filters';
  children: ComponentChildren;
  // Lo de la derecha.
  end?: ComponentChildren;
  // Lo que la maqueta le suma en una pantalla (`cash-list-head`).
  className?: string | undefined;
};

export function ListTopBar({ look, children, end, className }: ListTopBarProps) {
  return (
    <div class={classes(look, className)}>
      {children}
      {end !== undefined && (
        <>
          <span class="spacer" />
          {end}
        </>
      )}
    </div>
  );
}
