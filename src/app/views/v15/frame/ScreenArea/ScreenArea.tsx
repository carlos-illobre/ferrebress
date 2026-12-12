// El lugar de la pantalla abierta (maqueta, common/frame.js «buildFrame»; v15-components.md § 4.4):
// `section.screen.screen-enter`, que entra con su animación cada vez que cambia la pantalla; `.scroll` si
// la pantalla corre entera. Es el área principal de la página, con su nombre. Sin conexión, si la
// pantalla no anda, se pone gris, se lee y no se toca (00 · R4.4, R4.5).
import type { ComponentChildren } from 'preact';

export type ScreenAreaProps = {
  label: string;
  children: ComponentChildren;
  scroll?: boolean;
  // Gris y quieta: sin conexión no anda.
  dim?: boolean;
};

export function ScreenArea({ label, children, scroll, dim }: ScreenAreaProps) {
  const classes = ['screen screen-enter', scroll && 'scroll', dim && 'is-offline-dim'];
  return (
    <main class={classes.filter(Boolean).join(' ')} aria-label={label} inert={dim}>
      {children}
    </main>
  );
}
