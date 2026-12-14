// Lo tildado en una lista del depósito y qué se hace con eso (v15-components.md § 4.12): aparece cuando se
// tilda algo. Dos dibujos, el de cada hoja: en la computadora la barra turquesa de abajo de la lista
// (`div.dp-selbar`, con su ícono, que entra de abajo; depot.css); en el celular el renglón de la barra de
// abajo (`div.dp-ab-sel`, dentro de `DepotActionBar`; depot-phone.css). Qué dice y qué botones van lo da el
// modelo.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { Icon } from '../ui/icon/Icon.tsx';

export type SelectionBarProps = {
  // «Bulonera Centro · 5 renglones tildados».
  text: ComponentChildren;
  // El ícono de la computadora.
  icon: IconName;
  children: ComponentChildren;
};

export function SelectionBar({ text, icon, children }: SelectionBarProps) {
  if (useNarrow())
    return (
      <div class="dp-ab-sel">
        <span class="grow">{text}</span>
        {children}
      </div>
    );
  return (
    <div class="dp-selbar">
      <Icon name={icon} />
      <span class="grow">{text}</span>
      {children}
    </div>
  );
}
