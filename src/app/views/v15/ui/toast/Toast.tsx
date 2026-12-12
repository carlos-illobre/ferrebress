// La tostada (v15-components.md § 4.3; maqueta, frame.js y phone-frame.js `FB.toast`): el aviso corto al
// pie de lo que pasó, en su forma corta (00 · R3.2), con la tilde que se dibuja si salió bien (`ok`) o un
// ícono, y sus botones: «Deshacer» y otras acciones. `div.toast`, dentro de `div.toast-stack` de
// `LayerRoot`. Quien la dibuja le da el texto y qué hace cada botón; cuánto se ve lo decide la lógica
// (platform/view/notify.ts).

import type { IconName } from '../../../../platform/view/icon-name.ts';
import { useEntered } from '../../../../platform/view/motion.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Icon } from '../icon/Icon.tsx';

// Un botón de la tostada: su texto y qué hace.
export type ToastAction = { label: string; run: () => void };

export type ToastProps = {
  text: string;
  ok?: boolean | undefined;
  icon?: IconName | undefined;
  tone?: 'error' | undefined;
  undo?: ToastAction | undefined;
  actions?: readonly ToastAction[] | undefined;
};

// La tilde blanca que se dibuja sola, la de la maqueta; en el celular, con su clase.
function Done({ phone }: { phone: boolean }) {
  return (
    <span class="ok">
      <svg
        class={phone ? 'icon-s check-draw' : 'icon-s'}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

export function Toast({ text, ok, icon, tone, undo, actions = [] }: ToastProps) {
  const phone = useNarrow();
  const entered = useEntered();
  const classes = ['toast', tone, entered && 'is-in'].filter(Boolean).join(' ');
  return (
    // Puede decir un nombre o un correo: no va en la captura de «Algo salió mal».
    <div class={classes} role="status" {...privateProps()}>
      {ok ? <Done phone={phone} /> : icon && <Icon name={icon} />}
      <span>{text}</span>
      {undo && (
        <button type="button" class="btn sm" onClick={undo.run}>
          <Icon name="undo-2" size="s" />
          {undo.label}
        </button>
      )}
      {actions.map((action) => (
        <button key={action.label} type="button" class="btn sm" onClick={action.run}>
          {action.label}
        </button>
      ))}
    </div>
  );
}
