// La barra de abajo del depósito en el celular (v15-components.md § 4.5 y § 4.12; depot-phone.css «.dp-ab»): va
// dentro del `ActionBar` del marco. Arriba, el buscador y lo que va a su lado (`div.dp-ab-find`: escanear);
// abajo, los botones (`div.dp-ab-acts`); o, con algo tildado, lo que manda la pantalla (`SelectionBar` y su
// botón grande).
import type { ComponentChildren } from 'preact';

export type DepotActionBarProps = {
  find?: ComponentChildren;
  actions?: ComponentChildren;
  children?: ComponentChildren;
};

export function DepotActionBar({ find, actions, children }: DepotActionBarProps) {
  return (
    <div class="dp-ab">
      {find !== undefined && <div class="dp-ab-find">{find}</div>}
      {actions !== undefined && <div class="dp-ab-acts">{actions}</div>}
      {children}
    </div>
  );
}
