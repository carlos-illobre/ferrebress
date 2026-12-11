// La caja con algo pegado de la 1.5 (maqueta «Campos»; v15-components.md § 4.6): `div.input-group` con
// lo que va antes («$») o después («%», «un.») y la caja adentro, sin borde propio: el borde, el foco y el
// rojo de lo que no vale son del grupo. `wide` y `lg` son los de la maqueta. Lo que recibe y avisa es lo de
// `Input`.
import { classes } from '../classes.ts';
import { type InputProps, inputAttributes } from './Input.tsx';
import { controlAttributes, useFieldLink } from './link.ts';

export type InputGroupProps = Omit<InputProps, 'size' | 'className'> & {
  affix?: string | undefined;
  affixEnd?: string | undefined;
  size?: 'lg';
  wide?: boolean;
  className?: string | undefined;
};

export function InputGroup(props: InputGroupProps) {
  const link = useFieldLink();
  const attributes = controlAttributes(link, props.label, props.invalid);
  return (
    <div
      class={classes(
        'input-group',
        props.size,
        props.wide && 'wide',
        attributes['aria-invalid'] && 'is-invalid',
        props.className,
      )}
    >
      {props.affix && <span class="affix">{props.affix}</span>}
      <input
        class={props.numeric ? 'input num' : 'input'}
        {...attributes}
        {...inputAttributes(props)}
      />
      {props.affixEnd && <span class="affix end">{props.affixEnd}</span>}
    </div>
  );
}
