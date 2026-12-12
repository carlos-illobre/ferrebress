// Los botones que la pantalla abierta pone en la cabecera del marco (frame.md § 7.2, T184): el marco deja
// su lugar al lado del ojo y lo pasa por contexto; la pantalla los dibuja ahí con un portal, así siguen
// siendo suyos (su modelo, su espera, sus atajos) y se van con ella. Sin marco (las pruebas de una
// pantalla sola), se dibujan donde la pantalla los pone.
import { type ComponentChildren, createContext } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext } from 'preact/hooks';

export const HeaderSpot = createContext<HTMLElement | null | undefined>(undefined);

export function ScreenActions({ children }: { children: ComponentChildren }) {
  const spot = useContext(HeaderSpot);
  if (spot === undefined) return <>{children}</>;
  return spot && createPortal(children, spot);
}
