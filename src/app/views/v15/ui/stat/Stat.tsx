// Los números de arriba que filtran una lista (v15-components.md § 4.9 y § 5, I2): `div.stats` con un
// `Stat` por número, `compact` el de Ventas y Clientes. Dos dibujos, cada uno el de su kit: en la
// computadora (v15.css «.stat») la tarjeta con el ícono en su círculo y `div > div.label + div.value.num`;
// en el celular (phone.css), el rótulo y el número solos, con lo de abajo en `small`. Con acción es un
// botón que se marca con el teclado (`data-mark`) y avisa el toque; qué filtra lo decide el modelo.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { classes } from '../classes.ts';
import { Icon } from '../icon/Icon.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';

// El tono de la maqueta: el fondo y el número de color.
export type StatTone = 'success' | 'urgent' | 'error';

export type StatProps = {
  label: ComponentChildren;
  value: ComponentChildren;
  tone?: StatTone | undefined;
  // El ícono de la computadora; el celular no lo dibuja.
  icon?: IconName | undefined;
  // Lo de abajo del número («4 op. · débito y crédito»).
  sub?: ComponentChildren;
  // Si filtra, si está elegido; sin acción es un número que no se toca.
  selected?: boolean | undefined;
  onPress?: (() => void) | undefined;
  shortcut?: Shortcut | undefined;
  // Lo que la maqueta le suma en una pantalla (`stat-total`, `apart`).
  className?: string | undefined;
};

export function Stats(props: {
  children: ComponentChildren;
  compact?: boolean;
  // La clase de la pantalla (`au-stats`, `sc-stats`, `pl-stats`).
  className?: string | undefined;
}) {
  return (
    <div class={classes('stats', props.compact && 'compact', props.className)}>
      {props.children}
    </div>
  );
}

function Content(props: StatProps & { phone: boolean }) {
  const sub = props.sub !== undefined && <small>{props.sub}</small>;
  if (props.phone)
    return (
      <>
        <span class="label">{props.label}</span>
        <span class="value num">{props.value}</span>
        {sub}
      </>
    );
  return (
    <>
      {props.icon && (
        <span class="ico">
          <Icon name={props.icon} />
        </span>
      )}
      <div>
        <div class="label">{props.label}</div>
        <div class="value num">{props.value}</div>
        {sub}
      </div>
      {props.shortcut && <ShortcutKey {...props.shortcut} />}
    </>
  );
}

export function Stat(props: StatProps) {
  const phone = useNarrow();
  const look = classes('stat', props.tone, props.selected && 'is-selected', props.className);
  const content = <Content {...props} phone={phone} />;
  if (!props.onPress) return <div class={look}>{content}</div>;
  return (
    <button
      type="button"
      class={look}
      aria-pressed={props.selected}
      data-mark=""
      onClick={props.onPress}
    >
      {content}
    </button>
  );
}
