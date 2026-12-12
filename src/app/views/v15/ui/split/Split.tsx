// La lista con el detalle al lado de la 1.5, en la computadora (v15-components.md § 4.10 y § 5, I4):
// `div.split` con la lista, su pie o su paginado en `div.list-col` y, al costado, el detalle (`DetailPane`).
// El HTML es el mismo en las dos formas de la maqueta: el ancho del detalle (380 px en block.css, 452 px en
// la hoja de Ventas y Clientes) lo da la hoja que carga la pantalla (I11). En el celular el detalle no va
// al costado: la pantalla lo abre en una hoja.
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';

export type SplitProps = {
  list: ComponentChildren;
  // El detalle; sin él, la lista sola.
  children?: ComponentChildren;
  // Lo que la maqueta le suma en una pantalla (`audit-split`).
  className?: string | undefined;
};

export function Split({ list, children, className }: SplitProps) {
  return (
    <div class={classes('split', className)}>
      <div class="list-col">{list}</div>
      {children}
    </div>
  );
}
