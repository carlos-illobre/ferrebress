// La tarjeta de la 1.5 (maqueta, v15.css y phone.css «.card»; v15-components.md § 4.7): `div.card` (o
// `section`, o `aside` cuando es el detalle), levantada con `raised`. Con título, la cabecera
// `div.card-head` lleva el `h2.t-section` (o lo que la pantalla dibuja ahí, como un `span.tile` y dos
// renglones) y lo de la derecha; el contenido va en `div.card-body`, salvo en las pantallas que lo ponen
// directo adentro (`bare`).
import type { ComponentChildren } from 'preact';
import { classes } from '../classes.ts';

export type CardProps = {
  children: ComponentChildren;
  as?: 'div' | 'section' | 'aside';
  raised?: boolean;
  // El título de la cabecera, o lo que la pantalla pone en su lugar.
  head?: ComponentChildren;
  headEnd?: ComponentChildren;
  bare?: boolean;
  // El nombre para el lector de pantalla de una `section` o un `aside`.
  label?: string | undefined;
  // Lo que la maqueta le suma en una pantalla (`detail`, `no-permission`).
  className?: string | undefined;
};

function Head({ head, end }: { head: ComponentChildren; end: ComponentChildren }) {
  return (
    <div class="card-head">
      {typeof head === 'string' ? <h2 class="t-section">{head}</h2> : head}
      {end}
    </div>
  );
}

export function Card({ as: Tag = 'div', ...props }: CardProps) {
  return (
    <Tag
      class={classes('card', props.raised && 'raised', props.className)}
      aria-label={props.label}
    >
      {props.head !== undefined && <Head head={props.head} end={props.headEnd} />}
      {props.bare ? props.children : <div class="card-body">{props.children}</div>}
    </Tag>
  );
}
