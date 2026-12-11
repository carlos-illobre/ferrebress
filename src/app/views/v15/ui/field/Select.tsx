// La lista desplegable de la 1.5 (maqueta «Campos»; v15-components.md § 4.6): `select.select` con la
// flecha de la maqueta. Las opciones y la elegida las da el modelo; `placeholder` es la primera, vacía,
// mientras no hay ninguna elegida; sin ninguna ni `placeholder`, la primera. Avisa la que se elige. En el celular casi siempre va un `PickButton`.
import { classes } from '../classes.ts';
import { controlAttributes, useFieldLink } from './link.ts';

export type SelectOption = { value: string; label: string };

export type SelectProps = {
  options: readonly SelectOption[];
  value: string | undefined;
  onChange: (value: string) => void;
  label?: string | undefined;
  placeholder?: string | undefined;
  disabled?: boolean;
  invalid?: boolean;
  className?: string | undefined;
};

export function Select(props: SelectProps) {
  const attributes = controlAttributes(useFieldLink(), props.label, props.invalid);
  return (
    <select
      class={classes('select', props.className)}
      {...attributes}
      value={props.value}
      disabled={props.disabled}
      onChange={(event) => props.onChange(event.currentTarget.value)}
    >
      {props.placeholder && !props.value && <option value="">{props.placeholder}</option>}
      {props.options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
