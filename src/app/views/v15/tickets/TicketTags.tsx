// Las marcas de un aviso de Mejoras y errores (maqueta, tickets.css «.tk-type» y «.blocks»;
// v15-components.md § 4.12, la familia de Mejoras): de qué tipo es, con su ícono y su color
// (`span.tk-type.bug`, «Algo anda mal», o `.idea`, «Quiero una mejora»), y si le frena el trabajo a quien lo
// mandó (`span.blocks` con la mano). La cabecera del aviso del celular dibuja el tipo sin ícono (`bare`); el
// renglón de la tabla de la computadora pone «·» antes de la mano (`after`). Los textos los da el modelo.
import type { IconName } from '../../../platform/view/icon-name.ts';
import { Icon } from '../ui/icon/Icon.tsx';

export type TicketKind = 'bug' | 'idea';

export const ticketIcons: Record<TicketKind, IconName> = { bug: 'bug', idea: 'lightbulb' };

export function TicketType(props: { kind: TicketKind; children: string; bare?: boolean }) {
  return (
    <span class={`tk-type ${props.kind}`}>
      {!props.bare && <Icon name={ticketIcons[props.kind]} size="s" />}
      {props.children}
    </span>
  );
}

export function TicketBlocks(props: { children: string; after?: boolean }) {
  return (
    <span class="blocks">
      {props.after && '· '}
      <Icon name="hand" size="s" />
      {props.children}
    </span>
  );
}
