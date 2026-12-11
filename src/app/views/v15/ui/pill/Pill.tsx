// La pastilla y la fila de pastillas (maqueta, v15.css y phone.css «Pastillas, contadores, puntos»;
// v15-components.md § 4.1): un estado o una marca corta, con un ícono chico adelante si lo lleva. El tono
// es el nombre de la maqueta; el texto lo da el modelo. Las de lo hecho sin conexión (15 · R10.5) son
// `outline` con `unsent` («Sin mandar», la nube tachada) y `urgent` con `in-review` («En revisión», el
// reloj de arena).
import type { ComponentChildren } from 'preact';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../icon/Icon.tsx';

export type PillTone = 'success' | 'urgent' | 'error' | 'pine' | 'action' | 'outline';

export type PillProps = {
  children: ComponentChildren;
  tone?: PillTone;
  size?: 'sm' | 'lg';
  icon?: IconName;
  // Lo que la maqueta le suma (`unsent`, `in-review`).
  className?: string;
};

export function Pill({ children, tone, size, icon, className }: PillProps) {
  const classes = ['pill', tone, size, className].filter(Boolean).join(' ');
  return (
    <span class={classes}>
      {icon && <Icon name={icon} size="s" />}
      {children}
    </span>
  );
}

// Varias juntas; `inline` dentro de un renglón del celular (`span`).
export function Pills({ children, inline }: { children: ComponentChildren; inline?: boolean }) {
  return inline ? <span class="pills">{children}</span> : <div class="pills">{children}</div>;
}
