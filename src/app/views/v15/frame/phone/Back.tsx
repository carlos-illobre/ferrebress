// Volver a la pantalla de donde se vino, en el celular (maqueta, phone-frame.js: `a.ph-back` en la cabecera
// y `a.back-mini` en la barra chica): un enlace a esa pantalla, que el marco abre deslizando.
import type { ComponentChildren } from 'preact';
import { addShapes, Icon } from '../../ui/icon/Icon.tsx';
import { peopleShapes } from '../../ui/icon/people-shapes.tsx';

addShapes({ 'chevron-left': peopleShapes['chevron-left'] });

// `label`: adónde vuelve («Caja»); `href`, su dirección, y `onBack`, cómo la abre el modelo.
export type Back = { label: string; href: string; onBack: () => void };

export function BackLink(props: { back: Back; className: string; children?: ComponentChildren }) {
  const { back } = props;
  return (
    <a
      href={back.href}
      class={props.className}
      aria-label={props.children ? undefined : back.label}
      onClick={(event) => {
        event.preventDefault();
        back.onBack();
      }}
    >
      <Icon name="chevron-left" size="l" />
      {props.children}
    </a>
  );
}
