// La barra de la acción principal del celular (v15-components.md § 4.5; maqueta, phone.css
// «.ph-actionbar» y «.bar-row»), fija abajo y arriba del menú: lo que pone la pantalla (un botón
// `btn-primary lg block`, una fila o la barra de su familia). Vacía no se ve. `BarRow` es la fila: un
// buscador y un botón, o dos botones que se reparten el ancho (`grow`).
import type { ComponentChildren } from 'preact';

export function ActionBar({ children }: { children?: ComponentChildren }) {
  return <div class="ph-actionbar">{children}</div>;
}

export function BarRow({ children }: { children: ComponentChildren }) {
  return <div class="bar-row">{children}</div>;
}
