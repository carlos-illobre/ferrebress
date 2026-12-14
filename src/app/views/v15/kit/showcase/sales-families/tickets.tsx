// Las muestras de la familia de Mejoras y errores (C9b): la cabecera de un aviso, sus renglones (en la
// computadora la celda de la tabla, en el celular el renglón con lo nuevo, el sin mandar y el tildado), y
// las piezas de la biblioteca como las dibuja la hoja de esta familia (la barra de filtros con las
// píldoras que filtran y la cuenta al pie). Como la maqueta (`ticket`, `tickets`, `all-tickets`).
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { TicketHead } from '../../../tickets/TicketHead.tsx';
import { TicketRow, TicketSummary } from '../../../tickets/TicketRow.tsx';
import { TicketBlocks, TicketType } from '../../../tickets/TicketTags.tsx';
import { Button } from '../../../ui/button/Button.tsx';
import { Check } from '../../../ui/check/Check.tsx';
import { ListFoot } from '../../../ui/list-foot/ListFoot.tsx';
import { ListTopBar } from '../../../ui/list-top-bar/ListTopBar.tsx';
import { PhoneList } from '../../../ui/phone-list/PhoneList.tsx';
import { Pill } from '../../../ui/pill/Pill.tsx';
import { StatPill } from '../../../ui/stat/StatPill.tsx';
import { Table } from '../../../ui/table/Table.tsx';
import { none } from '../../sample.ts';

export function TicketHeadSample() {
  const phone = useNarrow();
  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      <TicketHead kind="bug" title="Aviso 124">
        <TicketType kind="bug" bare={phone}>
          Algo anda mal
        </TicketType>
        <TicketBlocks>Me frena el trabajo</TicketBlocks>
        {!phone && <Pill tone="pine">En el plan</Pill>}
      </TicketHead>
      <TicketHead kind="idea" title="Aviso 119">
        <TicketType kind="idea" bare={phone}>
          Quiero una mejora
        </TicketType>
        {!phone && <Pill tone="success">Resuelto en la 1.9.2</Pill>}
      </TicketHead>
    </div>
  );
}

const text =
  'Cuando busco por código de barras con el lector y el producto tiene dos códigos, a veces encuentra el viejo y no el nuevo.';
const unsentText =
  'Al imprimir el remito para el cliente se corta el último renglón, igual que el ticket.';

function DeskRows() {
  return (
    <Table
      label="Mis avisos"
      columns={[{ label: 'N.º' }, { label: 'Aviso' }, { label: 'Estado' }, { label: 'Cuándo' }]}
      className="tk"
      wrapClassName="tk"
      rows={[
        {
          id: 'u1',
          className: 'is-unsent',
          cells: [
            <span class="t-detail" key="n">
              —
            </span>,
            <TicketSummary
              key="text"
              text={unsentText}
              sub={
                <>
                  <TicketType kind="bug">Algo anda mal</TicketType>· desde Remito · 1 foto
                </>
              }
            />,
            <Pill tone="urgent" icon="cloud-off" key="state">
              Sin mandar
            </Pill>,
            'Escrito hoy 11:40',
          ],
        },
        {
          id: '124',
          className: 'has-news',
          onOpen: none,
          cells: [
            <span class="tk-n" key="n">
              124
            </span>,
            <TicketSummary
              key="text"
              text={text}
              sub={
                <>
                  <TicketType kind="bug">Algo anda mal</TicketType>
                  <TicketBlocks after>Me frena el trabajo</TicketBlocks>
                </>
              }
            />,
            <Pill tone="pine" key="state">
              En el plan
            </Pill>,
            'Ayer 16:02',
          ],
        },
      ]}
    />
  );
}

function PhoneRows() {
  // vista: el aviso tildado de la muestra.
  const [picked, setPicked] = useState(false);
  return (
    <PhoneList>
      <TicketRow
        unsent
        top={
          <>
            <Pill tone="urgent" size="sm" icon="cloud-off">
              Sin mandar
            </Pill>
            <span class="t-detail">Escrito hoy 11:40</span>
          </>
        }
        text={unsentText}
        sub={
          <>
            <TicketType kind="bug">Algo anda mal</TicketType>· Remito · 1 foto
          </>
        }
        extra="Sale solo cuando vuelva internet."
        side={
          <Button
            doing="Abriendo"
            onPress={none}
            look="plain"
            icon="ellipsis"
            label="Qué hacer con el aviso sin mandar"
          />
        }
      />
      <TicketRow
        news
        picked={picked}
        onOpen={() => setPicked(!picked)}
        top={
          <>
            <span class="tk-n">124</span>
            <Pill tone="pine" size="sm">
              En el plan
            </Pill>
          </>
        }
        text={text}
        sub={
          <>
            <TicketType kind="bug">Algo anda mal</TicketType>
            <TicketBlocks>Me frena el trabajo</TicketBlocks>
            <span>· Ayer 16:02</span>
          </>
        }
      />
    </PhoneList>
  );
}

export function TicketRowSample() {
  return useNarrow() ? <PhoneRows /> : <DeskRows />;
}

// Las piezas de la biblioteca con la hoja de esta familia: las píldoras que filtran (la de las listas,
// I2) en la barra de filtros, y la cuenta al pie.
export function TicketFiltersSample() {
  // vista: la píldora elegida de la muestra.
  const [top, setTop] = useState('new');
  const pick = (which: string) => () => setTop(top === which ? '' : which);
  return (
    <div class="tk">
      <div class="stats at-stats">
        <StatPill
          label="Nuevos"
          value="3"
          icon="sparkles"
          tone="urgent"
          selected={top === 'new'}
          onPress={pick('new')}
        />
        <StatPill
          label="Frenan el trabajo"
          value="3"
          icon="hand"
          tone="error"
          selected={top === 'blocks'}
          onPress={pick('blocks')}
        />
        <StatPill
          label="Con un mensaje nuevo"
          value="2"
          icon="message-circle"
          selected={top === 'unread'}
          onPress={pick('unread')}
        />
      </div>
      <ListTopBar look="filters" end={<ListFoot look="tk-count">8 avisos sin terminar</ListFoot>}>
        <Check checked={false} onChange={none} className="check-filter">
          Me frena
        </Check>
      </ListTopBar>
    </div>
  );
}
