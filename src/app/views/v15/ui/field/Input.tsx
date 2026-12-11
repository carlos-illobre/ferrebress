// La caja de texto de la 1.5 (maqueta «Campos»; v15-components.md § 4.6): `input.input`, a la derecha
// si es un número (`num`), grande (`lg`) y en rojo si lo escrito no vale. Dentro de un `Field` toma de él
// su id, lo que la explica y el error; suelta, se nombra con `label`. Avisa lo que se escribe y lo que
// quedó al salir; qué vale lo decide el modelo. `commit` le dice a la navegación del teclado que Enter
// manda lo escrito saliendo de la caja.
import { classes } from '../classes.ts';
import { controlAttributes, useFieldLink } from './link.ts';

export type InputProps = {
  value: string;
  onInput?: ((text: string) => void) | undefined;
  onBlur?: ((text: string) => void) | undefined;
  label?: string | undefined;
  placeholder?: string | undefined;
  numeric?: boolean;
  // El teclado del celular: solo números o con coma.
  inputMode?: 'numeric' | 'decimal' | undefined;
  type?: 'text' | 'date';
  max?: string | undefined;
  maxLength?: number | undefined;
  size?: 'lg';
  invalid?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  commit?: boolean;
  // Lo que la maqueta le suma en una pantalla.
  className?: string | undefined;
};

// Lo que una caja tiene igual adentro o afuera de un grupo: el valor, los avisos y cómo se escribe.
export function inputAttributes(props: InputProps) {
  return {
    // Los tipos de Preact separan cada clase de caja; las dos llevan lo mismo.
    type: (props.type ?? 'text') as 'text',
    value: props.value,
    placeholder: props.placeholder,
    inputMode: props.inputMode,
    max: props.max,
    maxLength: props.maxLength,
    readOnly: props.readOnly,
    disabled: props.disabled,
    'data-commit': props.commit ? '' : undefined,
    onInput: (event: { currentTarget: HTMLInputElement }) =>
      props.onInput?.(event.currentTarget.value),
    onBlur: (event: { currentTarget: HTMLInputElement }) =>
      props.onBlur?.(event.currentTarget.value),
  };
}

export function Input(props: InputProps) {
  const link = useFieldLink();
  const attributes = controlAttributes(link, props.label, props.invalid);
  return (
    <input
      class={classes(
        'input',
        props.numeric && 'num',
        props.size,
        attributes['aria-invalid'] && 'is-invalid',
        props.className,
      )}
      {...attributes}
      {...inputAttributes(props)}
    />
  );
}
