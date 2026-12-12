// El marco de la computadora (maqueta, common/frame.js «buildFrame»; v15-components.md § 4.4): `div.app`
// con el menú a la izquierda y `div.main` con la cabecera, las pestañas, lo que avisa arriba y la pantalla.
// Minimizado, `.is-collapsed`. Las capas, las tostadas y el globo van aparte, en `LayerRoot`. Es la capa de
// abajo para el teclado (`data-layer`).
import type { ComponentChildren } from 'preact';

export type AppFrameProps = {
  collapsed: boolean;
  sidebar: ComponentChildren;
  children: ComponentChildren;
};

export function AppFrame({ collapsed, sidebar, children }: AppFrameProps) {
  return (
    <div class={collapsed ? 'app is-collapsed' : 'app'} data-layer="">
      {sidebar}
      <div class="main">{children}</div>
    </div>
  );
}
