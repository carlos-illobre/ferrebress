// La página que entra de costado, del celular (v15-components.md § 4.3; maqueta, phone-frame.js
// `FB.page`): la ficha de algo, a pantalla completa, con «‹ Atrás» que vuelve a donde se estaba (y Esc).
// `section.page` con la cabecera (atrás, el título y, a la derecha, el sol y la luna que pone el marco del
// celular, 00 · R11.2, y los botones de quien la abre), el cuerpo y el pie, que sin nada no se ve. Al
// abrirse se lo avisa al marco, que corre la pantalla de atrás (`page-cover.ts`).
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import { addShapes, Icon } from '../icon/Icon.tsx';
import { peopleShapes } from '../icon/people-shapes.tsx';
import { layerClass, useLayer } from '../layer/useLayer.ts';
import { usePageCover } from './page-cover.ts';

addShapes({ 'chevron-left': peopleShapes['chevron-left'] });

export type PageProps = {
  title: string;
  // El nombre para el lector de pantalla, si la cabecera va sin título porque la página lo dice adentro
  // (la de un grupo de Administración).
  label?: string | undefined;
  // El texto de «‹ Atrás» y qué hace.
  back: string;
  onBack: () => void;
  // Lo de la derecha de la cabecera.
  right?: ComponentChildren;
  children: ComponentChildren;
  foot?: ComponentChildren;
};

export function Page({ title, label, back, onBack, right, children, foot }: PageProps) {
  const box = useRef<HTMLElement>(null); // vista: la página, para dejar inerte lo de atrás
  const { top, entered } = useLayer(box);
  const frameRight = usePageCover();
  return createPortal(
    <section
      ref={box}
      class={layerClass(['page'], entered)}
      role="dialog"
      aria-modal="true"
      aria-label={label ?? title}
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
        <div class="side r">
          {frameRight}
          {right}
        </div>
      </div>
      <div class="page-body">{children}</div>
      <div class="page-foot">{foot}</div>
    </section>,
    top,
  );
}
