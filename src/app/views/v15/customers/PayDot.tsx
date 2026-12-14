// El medio de pago con su punto de color, el mismo en toda la aplicación (00 · R11.10; maqueta,
// sales-customers.css y sc.css «.mp»; v15-components.md § 4.12, la familia de Ventas y Clientes):
// `span.mp` con el nombre y, a veces, el importe en `b.num`. La computadora lo pinta con `pay-cash`…
// (débito y crédito son la tarjeta) y el celular con `m-cash`…, como sus hojas. `ink` lo deja del color del
// texto, como en un renglón de una cuenta. `PayDots` es la fila de medios de un renglón del celular
// (`div.mps`). Qué medio y cuánto lo dice el modelo.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { type PayKind, payLook } from '../charge/pay-kind.ts';

export function PayDot(props: {
  kind: PayKind;
  children: ComponentChildren;
  amount?: ComponentChildren;
  ink?: boolean | undefined;
}) {
  const look = payLook(props.kind);
  return (
    <span
      class={`mp ${useNarrow() ? look.kind : look.dot}`}
      style={props.ink ? { color: 'var(--ink)' } : undefined}
    >
      {props.children}
      {props.amount !== undefined && (
        <>
          {' '}
          <b class="num">{props.amount}</b>
        </>
      )}
    </span>
  );
}

export function PayDots({ children }: { children: ComponentChildren }) {
  return <div class="mps">{children}</div>;
}
