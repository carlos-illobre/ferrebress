// El pie de una página o una hoja del celular con sus botones parejos (maqueta, sc.css «.pf»;
// v15-components.md § 4.12, la familia de Ventas y Clientes): `div.pf` con los botones que arma la pantalla,
// y arriba, si hace falta, por qué uno no se puede (`div.pf-why`). Dos filas son dos `PageFoot`.
import type { ComponentChildren } from 'preact';

export function PageFoot({
  children,
  why,
}: {
  children: ComponentChildren;
  why?: ComponentChildren;
}) {
  return (
    <>
      {why !== undefined && <div class="pf-why">{why}</div>}
      <div class="pf">{children}</div>
    </>
  );
}
