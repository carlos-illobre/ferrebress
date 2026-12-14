// La cabecera de un aviso de Mejoras y errores (maqueta, tickets.css «.tkt-head»; desktop/ticket y
// phone/ticket; v15-components.md § 4.12, la familia de Mejoras): el ícono del tipo en su cuadrito (rojo un
// error, verde una mejora; más grande en la computadora), el título y, debajo, sus marcas (el tipo, si
// frena, el estado), que arma la pantalla. En la computadora `div.grow > div.tags.tk`; en el celular
// `div > div.tkt-tags`.
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { TypeIco } from '../ui/figure/TypeIco.tsx';
import { type TicketKind, ticketIcons } from './TicketTags.tsx';

export function TicketHead(props: {
  kind: TicketKind;
  title: ComponentChildren;
  children: ComponentChildren;
}) {
  const phone = useNarrow();
  const tone = props.kind === 'bug' ? 'red' : 'pine';
  return (
    <div class="tkt-head">
      <TypeIco icon={ticketIcons[props.kind]} tone={tone} large={!phone} />
      <div class={phone ? undefined : 'grow'}>
        <div class="t-section">{props.title}</div>
        <div class={phone ? 'tkt-tags' : 'tags tk'}>{props.children}</div>
      </div>
    </div>
  );
}
