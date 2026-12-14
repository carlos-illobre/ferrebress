// El total de Cobrar (maqueta, charge.css «.charge-sum» y «.ch-total»; v15-components.md § 4.12, la
// familia de Cobrar): el rótulo, el total grande (el `Explain` que abre su cuenta, armado por la pantalla:
// `t-total` en la computadora, `big t-total` en el celular) y los renglones que lo forman. En la
// computadora, `div.charge-sum` con `div.acc-line > span + span.v.num` y la factura adentro, al final
// (`children`); en el celular, `div.ch-total` con `div.line > span + span.num`, y la factura va aparte. El
// renglón `sur` es un recargo; `tot`, el total de abajo. Cuánto es y qué renglones hay lo dice el modelo.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { classes } from '../ui/classes.ts';

export type ChargeLine = {
  label: ComponentChildren;
  value: ComponentChildren;
  tone?: 'sur' | 'tot' | undefined;
};

export type ChargeTotalProps = {
  label: ComponentChildren;
  total: ComponentChildren;
  lines: readonly ChargeLine[];
  // Lo de abajo, dentro del total en la computadora (la factura, `div.invoice-box`).
  children?: ComponentChildren;
};

export function ChargeTotal({ label, total, lines, children }: ChargeTotalProps) {
  const phone = useNarrow();
  return (
    <div class={phone ? 'ch-total' : 'charge-sum'}>
      <div class="t-label">{label}</div>
      {total}
      {lines.map((line, index) => (
        <div class={classes(phone ? 'line' : 'acc-line', line.tone)} key={index}>
          <span>{line.label}</span>
          <span class={phone ? 'num' : 'v num'}>{line.value}</span>
        </div>
      ))}
      {children}
    </div>
  );
}
