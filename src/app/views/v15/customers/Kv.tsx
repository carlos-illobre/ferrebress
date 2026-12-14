// Los renglones de una cuenta, el rótulo a la izquierda y el número a la derecha (maqueta,
// sales-customers.css y sc.css «.kv»; v15-components.md § 4.12, la familia de Ventas y Clientes):
// `div.kv` con un `div.ln` por renglón, `span` y `span.v.num`. `tot` es el total, con su raya; en el
// celular, `neg` y `pos` pintan el número de lo que resta y de lo que suma. El valor puede ser otra pieza
// (una pastilla) y el rótulo, un medio de pago (`PayDot`). El mismo HTML en los dos; los renglones, del
// modelo.
import type { ComponentChildren } from 'preact';
import { classes } from '../ui/classes.ts';

export type KvTone = 'tot' | 'neg' | 'pos';

export function Kv({ children }: { children: ComponentChildren }) {
  return <div class="kv">{children}</div>;
}

export function KvLine(props: {
  label: ComponentChildren;
  value: ComponentChildren;
  tone?: KvTone | undefined;
  // El valor sin la forma de un número (`span.v.num`), como lo pone la maqueta para una pastilla.
  bare?: boolean | undefined;
}) {
  return (
    <div class={classes('ln', props.tone)}>
      <span>{props.label}</span>
      {props.bare ? <span>{props.value}</span> : <span class="v num">{props.value}</span>}
    </div>
  );
}
