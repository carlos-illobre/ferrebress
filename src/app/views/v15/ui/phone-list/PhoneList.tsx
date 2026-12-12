// La lista del celular de la 1.5 (maqueta, phone.css «La lista: renglones de 56 como mínimo»;
// v15-components.md § 4.8): `div.list` con un renglón por cosa. El renglón que se toca es
// `button.item`; el que no, `div.item`. Lleva lo de adelante (una foto, un cuadrito, el ícono del tipo
// o `div.lead`, que le dan `has-thumb` o `has-lead` para correr la raya), `div.main` con el renglón, el
// detalle y las pastillas, `div.end` con lo de la derecha y la flecha `svg.icon.chev` (I10). Cuando el
// renglón tiene otra acción, lo que abre es `button.item-tap` dentro de `div.item`, y la otra va al lado
// (I10: la misma pieza que `cr-tap` de Caja y `cn-tap` de Conteo). En la computadora es una `Table`.
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';
import { Icon } from '../icon/Icon.tsx';

export function PhoneList({
  children,
  className,
}: {
  children: ComponentChildren;
  // Lo que la maqueta le suma en una pantalla.
  className?: string | undefined;
}) {
  return <div class={classes('list', className)}>{children}</div>;
}

export type PhoneItemProps = {
  title: ComponentChildren;
  detail?: ComponentChildren;
  pills?: ComponentChildren;
  lead?: ComponentChildren;
  leadKind?: 'thumb' | 'lead';
  end?: ComponentChildren;
  chevron?: boolean;
  onOpen?: (() => void) | undefined;
  // La otra acción del renglón (`button.go`, un `btn-soft sm`).
  secondary?: ComponentChildren;
  // Lo que la maqueta le suma en una pantalla (`sc-row`, `tk-row`, `mv`, `cn-row`).
  className?: string | undefined;
};

function Inside(props: PhoneItemProps) {
  return (
    <>
      {props.lead}
      <div class="main">
        <div class="t-row">{props.title}</div>
        {props.detail !== undefined && <div class="t-detail">{props.detail}</div>}
        {props.pills !== undefined && <div class="pills">{props.pills}</div>}
      </div>
      {props.end !== undefined && <div class="end">{props.end}</div>}
      {props.chevron && <Icon name="chevron-right" className="chev" />}
    </>
  );
}

export function PhoneItem(props: PhoneItemProps) {
  const look = classes('item', props.leadKind && `has-${props.leadKind}`, props.className);
  if (props.secondary !== undefined)
    return (
      <div class={look}>
        <button type="button" class="item-tap" onClick={props.onOpen}>
          <Inside {...props} />
        </button>
        {props.secondary}
      </div>
    );
  if (props.onOpen)
    return (
      <button type="button" class={look} onClick={props.onOpen}>
        <Inside {...props} />
      </button>
    );
  return (
    <div class={look}>
      <Inside {...props} />
    </div>
  );
}
