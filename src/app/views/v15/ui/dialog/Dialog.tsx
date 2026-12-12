// El diálogo de la computadora (v15-components.md § 4.3; maqueta, frame.js `FB.dialog`): otra pantalla
// encima, con su título y su acción principal (00 · R1.12), que el modelo anuncia con su nombre
// (platform/screens.ts). `div.dialog` al centro, con la cabecera, el cuerpo y el pie, sobre el fondo
// velado; lo de atrás queda inerte y el cursor arranca en su caja o su botón principal. Con `onClose` se
// cierra con la cruz, Esc o tocando el fondo; sin él, lo cierran sus botones. En el celular no hay
// diálogo: es una hoja, y los grandes ocupan la pantalla.
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Backdrop } from '../layer/Backdrop.tsx';
import { type HeadProps, LayerHead } from '../layer/LayerHead.tsx';
import { layerClass, pointerInside, useLayer } from '../layer/useLayer.ts';
import { Sheet } from '../sheet/Sheet.tsx';

export type DialogProps = HeadProps & {
  children: ComponentChildren;
  // Sin tamaño, el de siempre (520 px).
  size?: 'sm' | 'lg' | 'xl' | undefined;
  // El pie: casi siempre `span.spacer` y después los botones, con la acción principal.
  foot?: ComponentChildren;
  // Cuando el mouse o el dedo entra a la tarjeta (true) y cuando sale (false).
  onPointerInside?: ((inside: boolean) => void) | undefined;
};

function DeskDialog(props: DialogProps) {
  const { children, size, foot, onPointerInside, ...head } = props;
  const box = useRef<HTMLDivElement>(null); // vista: la tarjeta, para dejar inerte lo de atrás
  const { top, entered } = useLayer(box);
  return createPortal(
    <>
      <Backdrop shown={entered} onTap={head.onClose} />
      <div
        ref={box}
        class={layerClass(['dialog', size], entered)}
        role="dialog"
        aria-modal="true"
        aria-label={head.title}
        data-layer=""
        {...pointerInside(box, onPointerInside)}
      >
        <LayerHead kind="dialog" {...head} />
        <div class="dialog-body">{children}</div>
        {foot && <div class="dialog-foot">{foot}</div>}
      </div>
    </>,
    top,
  );
}

export function Dialog(props: DialogProps) {
  const { size, ...sheet } = props;
  if (!useNarrow()) return <DeskDialog {...props} />;
  return <Sheet {...sheet} size={size === 'lg' || size === 'xl' ? 'full' : undefined} />;
}
