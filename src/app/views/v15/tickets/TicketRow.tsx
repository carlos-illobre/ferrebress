// Un aviso de Mejoras y errores en la lista del celular (maqueta, tickets.css «.tk-row»; phone/tickets,
// all-tickets y unreported-errors; v15-components.md § 4.12, la familia de Mejoras): un renglón del celular
// (`item`) con, en `div.main`, la fila de arriba (el número, el estado, lo nuevo), el texto cortado en dos
// líneas (`div.text`), sus marcas (`div.sub`) y, a veces, una línea más (`div.extra`); a la derecha, la
// flecha. El que tiene algo nuevo lleva `has-news`; el que no se mandó, `is-unsent`; el tildado,
// `is-picked`. El que no se mandó no se abre: en lugar de la flecha lleva su botón (`side`). En la
// computadora el aviso es un renglón de la tabla, con `TicketSummary`.
import type { ComponentChildren } from 'preact';
import { classes } from '../ui/classes.ts';
import { Icon } from '../ui/icon/Icon.tsx';

export type TicketRowProps = {
  top: ComponentChildren;
  text: ComponentChildren;
  sub: ComponentChildren;
  extra?: ComponentChildren;
  news?: boolean | undefined;
  unsent?: boolean | undefined;
  picked?: boolean | undefined;
  // Lo de adelante: la casilla de tildar.
  lead?: ComponentChildren;
  onOpen?: (() => void) | undefined;
  // El botón de la derecha, en lugar de abrirlo.
  side?: ComponentChildren;
};

function Main(props: TicketRowProps) {
  return (
    <div class="main">
      <div class="top">{props.top}</div>
      <div class="text">{props.text}</div>
      <div class="sub">{props.sub}</div>
      {props.extra !== undefined && <div class="extra">{props.extra}</div>}
    </div>
  );
}

export function TicketRow(props: TicketRowProps) {
  const look = classes(
    'item tk-row',
    props.news && 'has-news',
    props.unsent && 'is-unsent',
    props.picked && 'is-picked',
  );
  if (props.side !== undefined || !props.onOpen)
    return (
      <div class={look}>
        {props.lead}
        <Main {...props} />
        {props.side}
      </div>
    );
  return (
    <button type="button" class={look} onClick={props.onOpen}>
      {props.lead}
      <Main {...props} />
      <Icon name="chevron-right" className="chev" />
    </button>
  );
}

// El aviso en la celda de la tabla de la computadora: el texto cortado en una línea (`span.tk-text`) y sus
// marcas debajo (`span.tk-sub`).
export function TicketSummary({ text, sub }: { text: ComponentChildren; sub: ComponentChildren }) {
  return (
    <>
      <span class="tk-text">{text}</span>
      <span class="tk-sub">{sub}</span>
    </>
  );
}
