// El diálogo de la 1.5: otra pantalla encima, con su título y su acción principal (Zócalo 00 · R1.12); el
// modelo lo anuncia con su nombre (platform/screens.ts). Lo de atrás queda inerte mientras está abierto,
// y en la computadora el cursor arranca en su caja principal o en su botón principal. Tocar afuera no lo
// cierra: lo cierran sus botones, que el modelo da.
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useRef } from 'preact/hooks';
import { pageTop, useModal } from '../../../../platform/view/page.ts';
import './dialog.css';

export type DialogProps = {
  title: string;
  children: ComponentChildren;
  line?: string;
  // Los botones de abajo, con la acción principal.
  foot?: ComponentChildren;
  size?: 'small' | 'large';
};

export function Dialog({ title, children, line, foot, size }: DialogProps) {
  const box = useRef<HTMLElement>(null); // vista: la tarjeta, para dejar inerte lo de atrás
  useModal(box);
  return createPortal(
    <>
      <div class="dialog-backdrop" aria-hidden="true" />
      <section
        ref={box}
        class={size ? `dialog dialog-${size}` : 'dialog'}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-layer=""
      >
        <header class="dialog-head">
          <h2>{title}</h2>
          {line && <p>{line}</p>}
        </header>
        <div class="dialog-body">{children}</div>
        {foot && <footer class="dialog-foot">{foot}</footer>}
      </section>
    </>,
    pageTop(),
  );
}
