// El recuadro donde la página de muestra abre las capas (diseño de los componentes, § 8): un `LayerRoot`
// en su lugar y quieto, así cada diálogo, hoja o menú se ve abierto dentro de su sección, sin tapar la
// página. Lo del celular solo se ve con la ventana angosta, donde valen sus hojas (phone.css).
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { LayerRoot } from '../../../ui/layer/LayerRoot.tsx';

export function Stage(props: {
  children: ComponentChildren;
  toasts?: ComponentChildren;
  overBar?: boolean;
  // El alto del recuadro: lo que necesita la capa más alta.
  height: number;
}) {
  return (
    <div class="kit-showcase-stage" style={{ height: `${props.height}px` }}>
      <LayerRoot inPlace toasts={props.toasts} overBar={props.overBar === true}>
        {props.children}
      </LayerRoot>
    </div>
  );
}

// Lo del celular, o por qué no se ve.
export function PhoneOnly({ children }: { children: ComponentChildren }) {
  if (useNarrow()) return <>{children}</>;
  return <p class="t-detail">Es del celular: achicá la ventana por debajo de 900 px para verlo.</p>;
}

// Un botón y lo que abre al lado, ya abierto: el menú flotante necesita el botón dibujado.
export function Opened(props: {
  label: string;
  children: (anchor: HTMLElement) => ComponentChildren;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null); // vista: el botón ya dibujado
  return (
    <>
      <button type="button" class="btn" ref={setAnchor}>
        {props.label}
      </button>
      {anchor && props.children(anchor)}
    </>
  );
}
