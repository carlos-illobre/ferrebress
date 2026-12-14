// Los importes de una compra del depósito, el número con su rótulo y alineados (v15-components.md § 4.12;
// «.acc» de depot.css y depot-phone.css, el mismo HTML en los dos): `div.acc > div.acc-line[.tot] > span +
// span.v.num`. El total va con su raya (`tot`). Un importe que se escribe (el descuento al pie) llega como
// campo (`field`) y va sin `num`; uno que dice de dónde sale llega como `Explain`.
import type { ComponentChildren } from 'preact';
import { classes } from '../ui/classes.ts';

export type AccountLine = {
  label: string;
  value: ComponentChildren;
  total?: boolean;
  field?: boolean;
};

export function AccountLines({ lines }: { lines: readonly AccountLine[] }) {
  return (
    <div class="acc">
      {lines.map((line) => (
        <div class={classes('acc-line', line.total && 'tot')} key={line.label}>
          <span>{line.label}</span>
          <span class={classes('v', !line.field && 'num')}>{line.value}</span>
        </div>
      ))}
    </div>
  );
}
