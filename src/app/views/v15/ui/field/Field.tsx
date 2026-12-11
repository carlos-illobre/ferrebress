// Un campo de la 1.5 (maqueta, v15.css y phone.css «Campos»; v15-components.md § 4.6): el rótulo arriba,
// con «(opcional)» y la letra con Alt; el control; la ayuda corta y el error en el lugar (00 · R5), con el
// círculo de alerta. El rótulo nombra al control (`label[for]`); `group` lo deja como `span.label`, para lo
// que no es una caja (unos botones, el botón que abre «elegí»). Los textos los da el modelo. En el celular
// no hay teclas (00 · R2).
import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { Icon } from '../icon/Icon.tsx';
import { type Shortcut, ShortcutKey } from '../key/ShortcutKey.tsx';
import { FieldContext, type FieldLink } from './link.ts';

export type FieldProps = {
  label: string;
  // Lo que sigue al rótulo en gris («(opcional)», «si querés, hasta 3»).
  optional?: string | undefined;
  shortcut?: Shortcut | undefined;
  help?: string | undefined;
  error?: string | undefined;
  group?: boolean;
  children: ComponentChildren;
};

function Label(props: FieldProps & { link: FieldLink }) {
  const phone = useNarrow();
  const inside = (
    <>
      {props.label}
      {props.optional && (
        <>
          {' '}
          <span class="optional">{props.optional}</span>
        </>
      )}
      {!phone && props.shortcut && <ShortcutKey {...props.shortcut} />}
    </>
  );
  if (props.group)
    return (
      <span class="label" id={props.link.labelId}>
        {inside}
      </span>
    );
  return (
    <label for={props.link.id} id={props.link.labelId}>
      {inside}
    </label>
  );
}

export function Field(props: FieldProps) {
  const id = useId();
  const said = [props.help && `${id}-help`, props.error && `${id}-error`].filter(Boolean);
  const link: FieldLink = {
    id,
    labelId: `${id}-label`,
    describedBy: said.length ? said.join(' ') : undefined,
    invalid: Boolean(props.error),
  };
  return (
    <div class="field">
      <Label {...props} link={link} />
      <FieldContext.Provider value={link}>{props.children}</FieldContext.Provider>
      {props.help && (
        <div class="help" id={`${id}-help`}>
          {props.help}
        </div>
      )}
      {props.error && (
        <div class="error-text" id={`${id}-error`}>
          <Icon name="circle-alert" size="s" />
          {props.error}
        </div>
      )}
    </div>
  );
}
