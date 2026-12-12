// El bloqueo de versión (maqueta, common/frame.js «mustUpdate»; 00 · R5.5; v15-components.md § 4.4):
// `div.blocker` tapa toda la aplicación con una tarjeta que dice qué hay que hacer, su porqué en la «?» y
// el único botón. No se cierra: hasta actualizar, no se sigue. Es una capa: lo de atrás queda inerte y el
// cursor arranca en el botón. Qué dice y qué hace lo da el modelo.
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import type { IconName } from '../../../../platform/view/icon-name.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { useLayer } from '../../ui/layer/useLayer.ts';

// El cuadro del ícono, con las medidas que le pone la maqueta en línea.
const headIcon =
  'width:56px;height:56px;border-radius:16px;background:var(--action-soft);color:var(--action-text);display:grid;place-items:center';

export type BlockerProps = {
  title: string;
  icon: IconName;
  // La ayuda «?» del título (`HelpQ`) y el botón (`Button`).
  help?: ComponentChildren;
  children: ComponentChildren;
};

export function Blocker({ title, icon, help, children }: BlockerProps) {
  const box = useRef<HTMLDivElement>(null); // vista: la tarjeta, para dejar inerte lo de atrás
  const { top } = useLayer(box);
  return createPortal(
    <div class="blocker" data-layer="">
      <div class="card raised" role="alertdialog" aria-modal="true" aria-label={title} ref={box}>
        <div class="head-icon" style={headIcon}>
          <Icon name={icon} size="l" />
        </div>
        <div class="t-section" style="display:flex;gap:8px;align-items:center">
          {title} {help}
        </div>
        {children}
      </div>
    </div>,
    top,
  );
}
