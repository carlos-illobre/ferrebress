// Los renglones de una venta, un presupuesto o un pedido dentro de su detalle (maqueta,
// sales-customers.css y sc.css «.mini-lines»; v15-components.md § 4.12, la familia de Ventas y Clientes):
// `div.mini-lines` con un `div.mini-line` por renglón, el nombre (`span.nm`), el importe (`span.am.num`) y
// debajo lo demás (`span.sub`: la cantidad por el precio, una pastilla). El renglón que ya no está
// (devuelto, anulado) va tachado (`is-gone`). El mismo HTML en la computadora y en el celular; lo que
// cambia lo dice la hoja. Los renglones y sus textos los da el modelo.
import type { ComponentChildren } from 'preact';
import { classes } from '../ui/classes.ts';

export function MiniLines({ children }: { children: ComponentChildren }) {
  return <div class="mini-lines">{children}</div>;
}

export function MiniLine(props: {
  name: ComponentChildren;
  amount: ComponentChildren;
  // Lo de abajo, cada cosa en su `span`.
  sub?: ComponentChildren;
  gone?: boolean | undefined;
}) {
  return (
    <div class={classes('mini-line', props.gone && 'is-gone')}>
      <span class="nm">{props.name}</span>
      <span class="am num">{props.amount}</span>
      {props.sub !== undefined && <span class="sub">{props.sub}</span>}
    </div>
  );
}
