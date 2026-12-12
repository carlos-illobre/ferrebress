// La hoja que sube, del celular (v15-components.md § 4.3; maqueta, phone-frame.js `FB.sheet`): otra
// pantalla encima, con su título y su acción principal (00 · R1.12), que el modelo anuncia con su nombre
// (platform/screens.ts). `section.sheet` con la manija, la cabecera, el cuerpo y el pie; detrás, el fondo
// velado. Lo de atrás queda inerte. Con `onClose` se cierra con la cruz, Esc, tocando el fondo o bajándola
// de la manija o la cabecera; sin él, la cierran sus botones. Nunca pone el cursor en una caja (00 · R2.12).
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import { Backdrop } from '../layer/Backdrop.tsx';
import { type HeadProps, LayerHead } from '../layer/LayerHead.tsx';
import { layerClass, pointerInside, useLayer } from '../layer/useLayer.ts';
import { useDragDown } from './useDragDown.ts';

export type SheetProps = HeadProps & {
  children: ComponentChildren;
  // `tall` y `full`, más alta; sin tamaño, lo que ocupa lo de adentro.
  size?: 'tall' | 'full' | undefined;
  // Los botones de abajo, con la acción principal; `stack`, uno debajo del otro.
  foot?: ComponentChildren;
  stackFoot?: boolean;
  // Por qué la acción de abajo está apagada, debajo del botón.
  footWhy?: string | undefined;
  // Cuando el dedo entra a la hoja (true) y cuando sale (false).
  onPointerInside?: ((inside: boolean) => void) | undefined;
};

export function Sheet(props: SheetProps) {
  const { children, size, foot, stackFoot, footWhy, onClose, onPointerInside, ...head } = props;
  const box = useRef<HTMLElement>(null); // vista: la hoja, para dejar inerte lo de atrás
  const { top, entered } = useLayer(box);
  const drag = useDragDown(onClose);
  const classes = layerClass(['sheet', size, drag.drop !== undefined && 'is-dragging'], entered);
  return createPortal(
    <>
      <Backdrop shown={entered} onTap={onClose} />
      <section
        ref={box}
        class={classes}
        style={drag.drop ? { transform: `translateY(${drag.drop}px)` } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={head.title}
        data-layer=""
        {...pointerInside(box, onPointerInside)}
      >
        <div class="grabber" aria-hidden="true" {...drag.handlers} />
        <LayerHead kind="sheet" {...head} onClose={onClose} grab={drag.handlers} />
        <div class="sheet-body">{children}</div>
        {foot && (
          <div class={stackFoot ? 'sheet-foot stack-foot' : 'sheet-foot'}>
            {foot}
            {footWhy && <div class="foot-why">{footWhy}</div>}
          </div>
        )}
      </section>
    </>,
    top,
  );
}
