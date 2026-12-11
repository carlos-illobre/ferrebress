// La tilde y la opción de la 1.5 (maqueta, v15.css y phone.css «.check»; v15-components.md § 4.6):
// `label.check` con su caja y el texto, o el texto con el detalle debajo (`t-row` y `t-detail`) en las
// listas que se tildan. `radio` es una de varias (`name`). Sin texto, se nombra con `label`. Avisa si
// quedó tildada; qué pasa lo decide el modelo.
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';

export type CheckProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children?: ComponentChildren;
  detail?: ComponentChildren;
  label?: string | undefined;
  radio?: boolean;
  name?: string | undefined;
  disabled?: boolean;
  // Lo que la maqueta le suma en una pantalla (`check-row`, `tb-chk`).
  className?: string | undefined;
};

function Text({ children, detail }: Pick<CheckProps, 'children' | 'detail'>) {
  if (detail === undefined) return <>{children}</>;
  return (
    <span style="flex:1">
      <span class="t-row">{children}</span>
      <span class="t-detail">{detail}</span>
    </span>
  );
}

export function Check(props: CheckProps) {
  return (
    <label class={classes('check', props.className)}>
      <input
        type={props.radio ? 'radio' : 'checkbox'}
        name={props.name}
        checked={props.checked}
        disabled={props.disabled}
        aria-label={props.label}
        onChange={(event) => props.onChange(event.currentTarget.checked)}
      />
      <Text detail={props.detail}>{props.children}</Text>
    </label>
  );
}
