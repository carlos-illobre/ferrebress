// La página que entra de costado, del celular (v15-components.md § 4.3; maqueta, phone-frame.js
// `FB.page`): la ficha de algo, a pantalla completa, con «‹ Atrás» que vuelve a donde se estaba (y Esc).
// `section.page` con la cabecera (atrás, el título y, a la derecha, lo que le pone quien la abre: el sol y
// la luna del marco, 00 · R11.2, y sus botones), el cuerpo y el pie, que sin nada no se ve.
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import { Icon } from '../icon/Icon.tsx';
import { layerClass, useLayer } from '../layer/useLayer.ts';

export type PageProps = {
  title: string;
  // El texto de «‹ Atrás» y qué hace.
  back: string;
  onBack: () => void;
  // Lo de la derecha de la cabecera.
  right?: ComponentChildren;
  children: ComponentChildren;
  foot?: ComponentChildren;
};

export function Page({ title, back, onBack, right, children, foot }: PageProps) {
  const box = useRef<HTMLElement>(null); // vista: la página, para dejar inerte lo de atrás
  const { top, entered } = useLayer(box);
  return createPortal(
    <section
      ref={box}
      class={layerClass(['page'], entered)}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-layer=""
    >
      <div class="page-head">
        <div class="side">
          <button type="button" class="ph-back" data-close="" onClick={onBack}>
            <Icon name="chevron-left" size="l" />
            <span>{back}</span>
          </button>
        </div>
        <div class="ttl">{title}</div>
        <div class="side r">{right}</div>
      </div>
      <div class="page-body">{children}</div>
      <div class="page-foot">{foot}</div>
    </section>,
    top,
  );
}
