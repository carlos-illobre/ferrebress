// La píldora chica que filtra una lista por un número (v15-components.md § 5, I2): `button.pl-stat` de las
// listas de precios, que también es la de Mejoras (`tk-stat`) y la de `all-tickets` y `price-list-review`
// del celular. El ícono chico, el rótulo y cuántas hay (`b.value`); con su tono y elegida con
// `is-selected` (y `aria-pressed`). Sus reglas son de la hoja de su familia (`lists.css`). Avisa el toque;
// qué filtra, y si lleva tono cuando no hay ninguna, lo decide el modelo. En el celular no hay teclas.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { classes } from '../classes.ts';
import { Icon } from '../icon/Icon.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';

export type StatPillProps = {
  label: ComponentChildren;
  value: ComponentChildren;
  icon: IconName;
  onPress: () => void;
  tone?: 'urgent' | 'error' | undefined;
  selected?: boolean;
  shortcut?: Shortcut | undefined;
};

export function StatPill(props: StatPillProps) {
  const phone = useNarrow();
  return (
    <button
      type="button"
      class={classes('pl-stat', props.tone, props.selected && 'is-selected')}
      aria-pressed={props.selected ?? false}
      data-mark=""
      onClick={props.onPress}
    >
      <Icon name={props.icon} size="s" />
      <span class="label">{props.label}</span>
      <b class="value">{props.value}</b>
      {!phone && props.shortcut && <ShortcutKey {...props.shortcut} />}
    </button>
  );
}
