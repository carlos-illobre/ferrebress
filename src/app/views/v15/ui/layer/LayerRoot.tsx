// Donde van las capas de la 1.5 (v15-components.md § 4.3): `div.layer-root`, al final de la página, con
// lo que se abre encima (diálogos, hojas, menús, globos), y `div.toast-stack` con las tostadas; en la
// computadora, también el globo con el nombre de un botón del menú minimizado (`div.tip`). Las capas se
// dibujan ahí desde donde se abren, sin que quien las abre sepa dónde queda. Sin `LayerRoot`, van al final
// de la página. `inPlace` las dibuja en su lugar y quietas, sin tapar la página: es para la de muestra.
// Lleva también las palabras del marco que dicen las piezas: el nombre de la cruz y el «Listo» de una espera.
import { type ComponentChildren, createContext } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext, useState } from 'preact/hooks';
import { pageTop } from '../../../../platform/view/page.ts';

// Dónde se dibuja una capa, si deja inerte lo de atrás, el nombre de su cruz y el «Listo» de una espera.
export type Layers = { top: HTMLElement; modal: boolean; closeLabel: string; doneLabel: string };

// Las palabras, si el marco no da otras: son parte del dibujo, no un texto de la pantalla.
const close = 'Cerrar';
const done = 'Listo';

const Here = createContext<Layers | undefined>(undefined);

export function useLayers(): Layers {
  return useContext(Here) ?? { top: pageTop(), modal: true, closeLabel: close, doneLabel: done };
}

export type LayerRootProps = {
  children?: ComponentChildren;
  // Las tostadas a la vista.
  toasts?: ComponentChildren;
  // En el celular, con la barra de abajo a la vista: las tostadas van encima de ella.
  overBar?: boolean;
  // El globo con el nombre (`Tip`), en la computadora.
  tip?: ComponentChildren;
  inPlace?: boolean;
  // El nombre de la cruz que cierra cada capa y lo que dice una espera al terminar (00 · R7.3).
  closeLabel?: string;
  doneLabel?: string;
};

export function LayerRoot(props: LayerRootProps) {
  const { children, toasts, overBar, tip, inPlace, closeLabel = close, doneLabel = done } = props;
  // vista: el `div.layer-root` ya dibujado, donde van las capas.
  const [top, setTop] = useState<HTMLElement | null>(null);
  const parts = (
    <>
      <div class="layer-root" ref={setTop} />
      <div class={overBar ? 'toast-stack over-bar' : 'toast-stack'}>{toasts}</div>
      {tip}
    </>
  );
  return (
    <Here.Provider value={top ? { top, modal: !inPlace, closeLabel, doneLabel } : undefined}>
      {(top || !inPlace) && children}
      {inPlace ? parts : createPortal(parts, pageTop())}
    </Here.Provider>
  );
}
