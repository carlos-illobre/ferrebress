// Cuántas hay, arriba de una lista del celular de Ventas y Clientes (maqueta, sc.css «.sc-count»;
// v15-components.md § 4.12): `div.sc-count` con la cuenta y, después de `span.spacer`, lo de la derecha (un
// botón chico). La cuenta la dice el modelo.
import type { ComponentChildren } from 'preact';

export function ScCount({
  children,
  end,
}: {
  children: ComponentChildren;
  end?: ComponentChildren;
}) {
  return (
    <div class="sc-count">
      {children}
      {end !== undefined && (
        <>
          <span class="spacer" />
          {end}
        </>
      )}
    </div>
  );
}
