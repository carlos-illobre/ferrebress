// La hoja de la 1.5: sube desde abajo sobre un fondo velado y es otra pantalla, con su título y su
// acción principal (Zócalo 00 · R1.12); el modelo la anuncia con su nombre (platform/screens.ts). Es una
// capa nueva para el teclado: mientras está abierta solo vale lo de adentro. Tocar afuera, deslizarla
// hacia abajo o un botón con `closes` la cierran; trabada (`locked`) no se cierra de esas formas.
import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
import './sheet.css';

const swipeDownPx = 60;

export type SheetProps = {
  title: string;
  onClose: () => void;
  children: ComponentChildren;
  // La línea chica debajo del título.
  line?: string;
  // Los botones de abajo, con la acción principal.
  foot?: ComponentChildren;
  locked?: boolean;
};

export function Sheet({ title, onClose, children, line, foot, locked }: SheetProps) {
  const start = useRef(Number.POSITIVE_INFINITY); // vista: dónde empezó a deslizar el dedo
  const close = () => {
    if (!locked) onClose();
  };
  const slid = (y: number) => y - start.current > swipeDownPx;
  return (
    <>
      <div class="sheet-backdrop" onClick={close} aria-hidden="true" />
      <section
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-layer=""
        onPointerDown={({ clientY }) => {
          start.current = clientY;
        }}
        onPointerUp={({ clientY }) => {
          if (slid(clientY)) close();
          start.current = Number.POSITIVE_INFINITY;
        }}
      >
        <div class="sheet-grabber" aria-hidden="true" />
        <header class="sheet-head">
          <h2>{title}</h2>
          {line && <p>{line}</p>}
        </header>
        <div class="sheet-body">{children}</div>
        {foot && <footer class="sheet-foot">{foot}</footer>}
      </section>
    </>
  );
}
