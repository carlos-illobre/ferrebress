// Lo que el marco del celular le da a cada página que entra de costado (v15-components.md § 4.5): el sol y
// la luna, a la derecha de su cabecera (00 · R11.2), y el aviso de que se abrió, para correr la pantalla de
// atrás (`ph-app.is-behind`). La página no conoce el marco: lo lee de acá. Sin marco, no lleva nada de eso.
import { type ComponentChildren, createContext } from 'preact';
import { useContext, useEffect } from 'preact/hooks';

// `opened` se llama al abrirse la página y devuelve lo que se llama al cerrarse.
export type PageCover = { right: ComponentChildren; opened: () => () => void };

export const PageCoverContext = createContext<PageCover | undefined>(undefined);

export function usePageCover(): ComponentChildren {
  const cover = useContext(PageCoverContext);
  useEffect(() => cover?.opened(), [cover]);
  return cover?.right;
}
