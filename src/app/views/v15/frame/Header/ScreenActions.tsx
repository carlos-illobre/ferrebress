// Los botones que la pantalla abierta pone en la cabecera del marco (frame.md § 7.2, T184): el marco deja
// su lugar al lado del ojo y lo pasa por contexto; la pantalla los dibuja ahí con un portal, así siguen
// siendo suyos (su modelo, su espera, sus atajos) y se van con ella. En el celular, lo mismo con la barra
// de la acción principal, abajo (`ScreenBar`). Sin marco (las pruebas de una pantalla sola), se dibujan
// donde la pantalla los pone.
import { type ComponentChildren, createContext } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext } from 'preact/hooks';

export const HeaderSpot = createContext<HTMLElement | null | undefined>(undefined);
export const BarSpot = createContext<HTMLElement | null | undefined>(undefined);

function placed(spot: HTMLElement | null | undefined, children: ComponentChildren) {
  if (spot === undefined) return <>{children}</>;
  return spot && createPortal(children, spot);
}

export function ScreenActions({ children }: { children: ComponentChildren }) {
  return placed(useContext(HeaderSpot), children);
}

export function ScreenBar({ children }: { children: ComponentChildren }) {
  return placed(useContext(BarSpot), children);
}
