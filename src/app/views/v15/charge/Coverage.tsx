// Si los pagos cubren el total, y el vuelto (maqueta, charge.css «.coverage» y «.change»; v15-components.md
// § 4.12, la familia de Cobrar). `Coverage` es `div.coverage` con su tono y el ícono de la maqueta para
// cada uno: `urgent` falta, `error` se pasó, `success` está cubierto; el texto, y a la derecha lo de cada
// medio, si hay más de uno (`span.num`). `Change` es el vuelto del efectivo: en la computadora
// `span.change` con el importe en `b.num`; en el celular el importe es el `span.change.num`. Cuánto falta y
// cuánto es el vuelto lo dice el modelo.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { Icon } from '../ui/icon/Icon.tsx';

export type CoverageTone = 'urgent' | 'error' | 'success';

const icons: Record<CoverageTone, IconName> = {
  urgent: 'circle-alert',
  error: 'circle-x',
  success: 'circle-check',
};

export function Coverage(props: {
  tone: CoverageTone;
  children: ComponentChildren;
  // Lo de cada medio, con más de uno.
  split?: ComponentChildren;
}) {
  return (
    <div class={`coverage ${props.tone}`} role="status">
      <Icon name={icons[props.tone]} />
      <span class="grow">{props.children}</span>
      {props.split !== undefined && <span class="num">{props.split}</span>}
    </div>
  );
}

export function Change({ label, amount }: { label: string; amount: ComponentChildren }) {
  if (useNarrow())
    return (
      <span>
        {label} <span class="change num">{amount}</span>
      </span>
    );
  return (
    <span class="change">
      {label} <b class="num">{amount}</b>
    </span>
  );
}
