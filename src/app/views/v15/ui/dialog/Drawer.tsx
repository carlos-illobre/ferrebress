// La hoja lateral de la computadora (v15-components.md § 4.3; maqueta, frame.js `FB.drawer`): el detalle
// al costado derecho, sin tapar la lista ni dejarla inerte. `aside.drawer` con la misma cabecera, cuerpo y
// pie que el diálogo; la cruz y Esc la cierran. En el celular es una página que entra de costado, con
// «‹ Atrás» (`back`).
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { LayerHead } from '../layer/LayerHead.tsx';
import { layerClass, useLayer } from '../layer/useLayer.ts';
import { Page } from '../sheet/Page.tsx';

export type DrawerProps = {
  title: string;
  subtitle?: string | undefined;
  onClose: () => void;
  // El texto de «‹ Atrás» de la página del celular.
  back: string;
  children: ComponentChildren;
  // Más ancha: 620 o 780 px.
  size?: 'lg' | 'xl' | undefined;
  foot?: ComponentChildren;
};

// Es una capa encima, aunque la maqueta la dibuje como `aside`.
const dialogRole: Record<string, string> = { role: 'dialog' };

function DeskDrawer({ title, subtitle, onClose, children, size, foot }: DrawerProps) {
  const box = useRef<HTMLElement>(null); // vista: la hoja lateral, que no deja inerte lo de atrás
  const { top, entered } = useLayer(box, false);
  return createPortal(
    <aside
      ref={box}
      class={layerClass(['drawer', size], entered)}
      {...dialogRole}
      aria-label={title}
      data-layer=""
    >
      <LayerHead kind="dialog" title={title} subtitle={subtitle} onClose={onClose} />
      <div class="dialog-body">{children}</div>
      {foot && <div class="dialog-foot">{foot}</div>}
    </aside>,
    top,
  );
}

export function Drawer(props: DrawerProps) {
  if (!useNarrow()) return <DeskDrawer {...props} />;
  const { title, back, onClose, children, foot } = props;
  return (
    <Page title={title} back={back} onBack={onClose} foot={foot}>
      {children}
    </Page>
  );
}
