// El botón de la 1.5 (maqueta, v15.css y phone.css «Botones»; v15-components.md § 4.1): `button.btn` con
// el ícono, el texto suelto y, al final, la letra con Alt o la tecla que se ve siempre. `primary` es la
// acción principal de la pantalla, la única que se destaca así (00 · R1.12), y lo que toca Enter en un
// diálogo. Maneja su espera (R7.1 a R7.3), como `FB.busy` de la maqueta: pasados 300 ms muestra la
// ruedita y no se puede volver a tocar hasta que termina; pasado un segundo, al lado, qué está haciendo,
// y al terminar «Listo» un instante. En el celular no lleva teclas (00 · R2) y el ícono es más grande,
// como en phone.css.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { useWaiting } from '../../../../platform/view/waiting.ts';
import { Icon, type IconSize } from '../icon/Icon.tsx';
import { Hint } from '../key/Hint.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';
import { useLayers } from '../layer/LayerRoot.tsx';
import { ProgressNote } from '../loading/ProgressNote.tsx';
import { Spinner } from '../loading/Spinner.tsx';

export type ButtonLook = 'primary' | 'dark' | 'soft' | 'plain' | 'danger' | 'danger-strong';

const looks: Record<ButtonLook, string> = {
  primary: 'btn-primary',
  dark: 'btn-dark',
  soft: 'btn-soft',
  plain: 'btn-plain',
  danger: 'btn-danger',
  'danger-strong': 'btn-danger strong',
};

export type ButtonProps = {
  // El texto; sin texto es un botón de solo el ícono (`btn-icon`) y `label` es su nombre.
  children?: ComponentChildren;
  label?: string;
  // Qué hace, en palabras, para la espera de más de un segundo.
  doing: string;
  onPress: () => unknown;
  // Sin aspecto, el de siempre: blanco con la letra violeta.
  look?: ButtonLook;
  size?: 'sm' | 'lg';
  // Todo el ancho.
  block?: boolean;
  icon?: IconName;
  // Si la maqueta lo pide de otro tamaño que el de siempre.
  iconSize?: IconSize;
  // Una línea chica debajo del texto, y el texto que baja de renglón (el celular).
  sub?: string;
  wrap?: boolean;
  // El atajo de su acción: la pantalla y el comando (platform/view/shortcut-hints.ts).
  shortcut?: Shortcut;
  // La tecla que se ve siempre (Enter, Esc), con su texto.
  hint?: string;
  // Lo que hace Esc en su capa.
  closes?: boolean;
  disabled?: boolean;
  // Lo que la maqueta le suma en una pantalla (`dots`, `grow`, `eye-btn`).
  className?: string;
};

// Como la maqueta: 16 adentro de un botón de la computadora; 20 si es solo el ícono o en el celular; 16
// en uno chico.
const iconSizeOf = (props: ButtonProps, phone: boolean): IconSize =>
  props.iconSize ?? (props.size === 'sm' || (!phone && props.children) ? 's' : 'm');

const classOf = (props: ButtonProps, waiting: boolean) =>
  [
    'btn',
    !props.children && 'btn-icon',
    props.look && looks[props.look],
    props.size,
    props.block && 'block',
    props.wrap && 'wrap',
    props.className,
    waiting && 'is-busy',
  ]
    .filter(Boolean)
    .join(' ');

export function Button(props: ButtonProps) {
  const { phase, busy, done, run } = useWaiting();
  const phone = useNarrow();
  const { doneLabel } = useLayers();
  const waiting = phase === 'mark' || phase === 'bar';
  return (
    <>
      <Pressable props={props} waiting={waiting} busy={busy} phone={phone} run={run} />
      {phase === 'bar' && <ProgressNote>{props.doing}</ProgressNote>}
      {done && <ProgressNote done>{doneLabel}</ProgressNote>}
    </>
  );
}

type PressableProps = {
  props: ButtonProps;
  waiting: boolean;
  busy: boolean;
  phone: boolean;
  run: ReturnType<typeof useWaiting>['run'];
};

function Pressable({ props, waiting, busy, phone, run }: PressableProps) {
  return (
    <button
      type="button"
      class={classOf(props, waiting)}
      disabled={props.disabled}
      aria-label={props.label}
      aria-busy={busy}
      data-primary={props.look === 'primary' ? '' : undefined}
      data-close={props.closes ? '' : undefined}
      onClick={() => run(props.doing, async () => props.onPress())}
    >
      {props.icon && <Icon name={props.icon} size={iconSizeOf(props, phone)} />}
      {props.children}
      {props.sub && <span class="sub">{props.sub}</span>}
      {!phone && props.shortcut && <ShortcutKey {...props.shortcut} />}
      {!phone && props.hint && <Hint>{props.hint}</Hint>}
      {waiting && <Spinner />}
    </button>
  );
}
