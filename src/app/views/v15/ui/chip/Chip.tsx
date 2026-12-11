// El filtro de un toque de la 1.5 (maqueta, v15.css y phone.css «.chip»; v15-components.md § 4.6):
// `button.chip`, elegido con `is-selected` (y `aria-pressed`, para el lector de pantalla), con el ícono
// chico adelante y cuántos hay al final (`span.n`) si los lleva. `Chips` es la fila que baja de renglón.
// Avisa que se tocó; qué filtra lo decide el modelo. En el celular no hay teclas (00 · R2).
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { classes } from '../classes.ts';
import { Icon } from '../icon/Icon.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';

export type ChipProps = {
  children: ComponentChildren;
  onPress: () => void;
  selected?: boolean;
  count?: number | string | undefined;
  icon?: IconName | undefined;
  shortcut?: Shortcut | undefined;
  disabled?: boolean;
  // Lo que la maqueta le suma en una pantalla (`st-chip`).
  className?: string | undefined;
};

export function Chip(props: ChipProps) {
  const phone = useNarrow();
  return (
    <button
      type="button"
      class={classes('chip', props.selected && 'is-selected', props.className)}
      aria-pressed={props.selected ?? false}
      disabled={props.disabled}
      onClick={props.onPress}
    >
      {props.icon && <Icon name={props.icon} size="s" />}
      {props.children}
      {props.count !== undefined && (
        <>
          {' '}
          <span class="n">{props.count}</span>
        </>
      )}
      {!phone && props.shortcut && <ShortcutKey {...props.shortcut} />}
    </button>
  );
}

// La fila de filtros.
export function Chips({ children }: { children: ComponentChildren }) {
  return <div class="chips">{children}</div>;
}
