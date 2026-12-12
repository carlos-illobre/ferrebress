// El menú flotante de la computadora (v15-components.md § 4.3; maqueta, frame.js `FB.popover`): se abre
// al lado de lo que lo abrió (`anchor`), con un menú, un globo de ayuda, una cuenta o un formulario chico
// adentro. `div.popover[.up]`. Tocar afuera, cambiar el tamaño de la ventana o Esc lo cierran sin hacer
// nada. Es una capa para el teclado; con `letters`, sus opciones se eligen con su letra sola (21 · R2.9).
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { useOutside } from '../../../../platform/view/page.ts';
import { layerClass, useLayer } from '../layer/useLayer.ts';
import { type Placed, place, type Side } from './place.ts';

export type PopoverProps = {
  anchor: HTMLElement;
  // El nombre de lo que se abrió, y qué es: un menú, un globo que explica o un formulario chico.
  label?: string | undefined;
  role?: 'menu' | 'tooltip' | 'dialog';
  onClose: () => void;
  children: ComponentChildren;
  side?: Side;
  alignRight?: boolean;
  // El ancho, si no es el que da lo de adentro.
  width?: number | undefined;
  letters?: boolean;
};

// Dónde se mide: el lugar de las capas (`div.layer-root`), que en la aplicación es la ventana y en la
// página de muestra es su recuadro; sin él, la ventana.
function roomOf(top: HTMLElement) {
  if (!top.classList.contains('layer-root'))
    return { left: 0, top: 0, width: innerWidth, height: innerHeight };
  const { left, top: y, width, height } = top.getBoundingClientRect();
  return { left, top: y, width, height };
}

export function Popover(props: PopoverProps) {
  const { anchor, label, role = 'menu', onClose, children, width, letters } = props;
  const box = useRef<HTMLDivElement>(null); // vista: el menú, para medirlo y ponerlo al lado
  const [spot, setSpot] = useState<Placed>(); // vista: dónde quedó, una vez medido
  const { top, entered } = useLayer(box, false);
  const id = useId();
  useOutside(true, `[data-pop="${id}"]`, onClose);
  useLayoutEffect(() => {
    const own = box.current as HTMLDivElement;
    const room = roomOf(top);
    const at = anchor.getBoundingClientRect();
    const size = { width: own.offsetWidth, height: own.offsetHeight };
    const shifted = {
      left: at.left - room.left,
      right: at.right - room.left,
      top: at.top - room.top,
      bottom: at.bottom - room.top,
    };
    setSpot(place(shifted, size, room, props));
  }, [anchor]);
  return createPortal(
    <div
      ref={box}
      class={layerClass(['popover', spot?.up && 'up'], entered)}
      style={{ width, left: spot?.left, top: spot?.top }}
      {...{ role, 'aria-label': label }}
      data-pop={id}
      data-layer=""
      data-letters={letters ? '' : undefined}
    >
      <button type="button" hidden data-close="" onClick={onClose} />
      {children}
    </div>,
    top,
  );
}
