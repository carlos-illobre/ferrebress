// El texto largo de la 1.5 (maqueta «Campos»; v15-components.md § 4.6): `textarea.textarea`, en rojo si
// lo escrito no vale. Como `Input`: dentro de un `Field` toma su id y su error, y avisa lo que se escribe
// y lo que quedó al salir.
import { classes } from '../classes.ts';
import { controlAttributes, useFieldLink } from './link.ts';

export type TextareaProps = {
  value: string;
  onInput?: ((text: string) => void) | undefined;
  onBlur?: ((text: string) => void) | undefined;
  label?: string | undefined;
  placeholder?: string | undefined;
  maxLength?: number | undefined;
  invalid?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string | undefined;
};

export function Textarea(props: TextareaProps) {
  const attributes = controlAttributes(useFieldLink(), props.label, props.invalid);
  return (
    <textarea
      class={classes('textarea', attributes['aria-invalid'] && 'is-invalid', props.className)}
      {...attributes}
      value={props.value}
      placeholder={props.placeholder}
      maxLength={props.maxLength}
      readOnly={props.readOnly}
      disabled={props.disabled}
      onInput={(event) => props.onInput?.(event.currentTarget.value)}
      onBlur={(event) => props.onBlur?.(event.currentTarget.value)}
    />
  );
}
