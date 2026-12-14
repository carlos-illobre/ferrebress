// Lo que le pasó a algo, con quién y cuándo (maqueta, sales-customers.css y sc.css «.history»;
// v15-components.md § 4.12, la familia de Ventas y Clientes): `ul.history` con un `li` por cosa, el ícono
// en su círculo (`span.ic`, con el tono `success`, `urgent` o `error`) y el texto en un `span`, con el
// cuándo abajo (`span.t-detail`). En la computadora una raya une los círculos; en el celular, no: lo dice
// la hoja. Qué pasó lo dice el modelo.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../platform/view/icon-name.ts';
import { classes } from '../ui/classes.ts';
import { Icon } from '../ui/icon/Icon.tsx';

export type HistoryItem = {
  key: string;
  icon: IconName;
  tone?: 'success' | 'urgent' | 'error' | undefined;
  // Qué pasó: un `b` y el resto.
  text: ComponentChildren;
  when?: ComponentChildren;
};

export function History({ items }: { items: readonly HistoryItem[] }) {
  return (
    <ul class="history">
      {items.map((item) => (
        <li key={item.key}>
          <span class={classes('ic', item.tone)}>
            <Icon name={item.icon} size="s" />
          </span>
          <span>
            {item.text}
            {item.when !== undefined && <span class="t-detail">{item.when}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
