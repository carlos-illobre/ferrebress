// Una opción con su radio, en tarjeta (maqueta, sales-customers.css «.choice»; v15-components.md § 4.12, la
// familia de Ventas y Clientes): cómo se arregla un cambio (reintegro o saldo a favor), con quién se une
// un cliente. `label.choice` con el radio y, en `span.grow`, el nombre en `b` y lo que hace debajo; la
// elegida lleva `is-on`, y la que no se puede, `aria-disabled` con el radio apagado. Las opciones de un
// grupo comparten `name`. Avisa la elegida; cuál vale lo decide el modelo.
import type { ComponentChildren } from 'preact';
import { classes } from '../ui/classes.ts';

export function Choice(props: {
  name: string;
  value: string;
  title: ComponentChildren;
  detail?: ComponentChildren;
  on: boolean;
  off?: boolean | undefined;
  onPick: () => void;
}) {
  return (
    <label
      class={classes('choice', props.on && 'is-on')}
      aria-disabled={props.off ? 'true' : undefined}
    >
      <input
        type="radio"
        name={props.name}
        value={props.value}
        checked={props.on}
        disabled={props.off}
        onChange={props.onPick}
      />
      <span class="grow">
        <b>{props.title}</b>
        {props.detail !== undefined && (
          <span class="t-detail" style={{ display: 'block' }}>
            {props.detail}
          </span>
        )}
      </span>
    </label>
  );
}
