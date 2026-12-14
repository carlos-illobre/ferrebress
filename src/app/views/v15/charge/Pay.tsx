// Un pago de Cobrar (maqueta, charge.css «.pay»; v15-components.md § 4.12, la familia de Cobrar): la raya
// del color del medio, el nombre con su ícono, el importe (la caja que arma la pantalla) y, si hay más de
// un pago, «Quitar»; abajo, lo de ese medio (las cuotas, el recargo, «Paga con» y el vuelto). En la
// computadora `div.pay > span.bar + div.in > div.row1 + div.row2`, con el color en línea (`--c`) y un hueco
// donde iría «Quitar»; en el celular `div.pay > div.r1 + div.r2`, con la raya de su hoja. El pago recién
// sumado entra (`enter-row`). Qué pagos hay y cuánto, lo dice el modelo.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { classes } from '../ui/classes.ts';
import { Icon } from '../ui/icon/Icon.tsx';
import { type PayKind, payLook } from './pay-kind.ts';

export type PayProps = {
  kind: PayKind;
  label: string;
  // La caja del importe (`InputGroup` con «$»).
  amount: ComponentChildren;
  // «Quitar», si hay más de un pago.
  remove?: ComponentChildren;
  // Lo de abajo: las cuotas, el recargo, «Paga con» y el vuelto.
  children?: ComponentChildren;
  // Recién sumado: entra.
  fresh?: boolean | undefined;
};

export function Pay(props: PayProps) {
  const phone = useNarrow();
  const look = payLook(props.kind);
  const shape = classes('pay', look.kind, props.fresh && 'enter-row');
  const name = (
    <span class="nm">
      <Icon name={look.icon} size="s" />
      {props.label}
    </span>
  );
  const more = props.children !== undefined;
  if (phone)
    return (
      <div class={shape}>
        <div class="r1">
          {name}
          {props.amount}
          {props.remove}
        </div>
        {more && <div class="r2">{props.children}</div>}
      </div>
    );
  return (
    <div class={shape} style={{ '--c': `var(--${look.color})` }}>
      <span class="bar" />
      <div class="in">
        <div class="row1">
          {name}
          {props.amount}
          {props.remove ?? <span style={{ width: '34px' }} />}
        </div>
        {more && <div class="row2">{props.children}</div>}
      </div>
    </div>
  );
}
