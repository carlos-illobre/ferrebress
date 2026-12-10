// El botón de la 1.5. `primary` es la acción principal de la pantalla, la única que se destaca así
// (Zócalo 00 · R1.12), y lo que toca Enter en un diálogo. Maneja su espera (R7.1, R7.2): pasados 300 ms
// muestra la marca y no se puede volver a tocar hasta que termina; lo que dice a partir del segundo es de
// `ui/progress-wait/`. Si su acción tiene atajo, la tecla aparece encima mientras se aprieta Alt.
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useWaiting } from '../../../../platform/view/waiting.ts';
import { Icon } from '../icon/Icon.tsx';
import { KeyHint } from '../key-hint/KeyHint.tsx';
import './button.css';

export type ButtonLook = 'secondary' | 'outline' | 'soft' | 'plain' | 'danger' | 'strong-danger';

export type ButtonProps = {
  children: ComponentChildren;
  // Qué hace, en palabras, para la espera de más de un segundo.
  doing: string;
  onPress: () => unknown;
  primary?: boolean;
  look?: ButtonLook;
  size?: 'small' | 'large';
  icon?: IconName;
  // El atajo de su acción: la pantalla y el comando (platform/view/shortcut-hints.ts).
  shortcut?: { screen: string; command: string };
  // Lo que hace Esc en su capa.
  closes?: boolean;
  disabled?: boolean;
};

const classOf = ({ primary, look = 'secondary', size }: ButtonProps, waiting: boolean) =>
  [
    'btn',
    primary ? 'btn-primary' : `btn-${look}`,
    size && `btn-${size}`,
    // La marca de espera gira aunque se apaguen las animaciones.
    waiting && 'is-busy keeps-moving',
  ]
    .filter(Boolean)
    .join(' ');

export function Button(props: ButtonProps) {
  const { phase, busy, run } = useWaiting();
  const waiting = phase === 'mark' || phase === 'bar';
  return (
    <button
      type="button"
      class={classOf(props, waiting)}
      disabled={props.disabled}
      aria-busy={busy}
      data-primary={props.primary ? '' : undefined}
      data-close={props.closes ? '' : undefined}
      onClick={() => run(props.doing, async () => props.onPress())}
    >
      {props.icon && (
        <Icon name={props.icon} {...(props.size === 'small' && { size: 'small' as const })} />
      )}
      <span>{props.children}</span>
      {waiting && <span class="btn-spinner" aria-hidden="true" />}
      {props.shortcut && <KeyHint {...props.shortcut} />}
    </button>
  );
}
