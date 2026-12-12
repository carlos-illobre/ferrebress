// Las muestras de la lista con el detalle al lado (C8, v15-components.md § 4.10 y § 5, I4), en sus dos formas,
// como las dibuja la maqueta: `pane` en desktop/audit-log y readers, `card` en desktop/customer-orders. Son de
// la computadora: en el celular el detalle va en una hoja. La tarjeta y su ancho son de la hoja de Ventas y
// Clientes, que llega con su familia (C9b): acá se ve sin ella.
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { Button } from '../../../ui/button/Button.tsx';
import { TypeIco } from '../../../ui/figure/TypeIco.tsx';
import { Icon } from '../../../ui/icon/Icon.tsx';
import { Pill } from '../../../ui/pill/Pill.tsx';
import { type Detail, DetailPane } from '../../../ui/split/DetailPane.tsx';
import { Split } from '../../../ui/split/Split.tsx';
import { Table } from '../../../ui/table/Table.tsx';
import { none } from '../../sample.ts';
import { key, note } from './list-common.tsx';

const actions: Record<string, Detail> = {
  open: {
    id: 'open',
    lead: <TypeIco icon="history" large />,
    title: 'Abrió Quién hizo qué',
    line: 'Usuarios',
    body: <p class="t-body">Lucía Ferreyra, hoy a las 11:45</p>,
  },
  price: {
    id: 'price',
    lead: <TypeIco icon="tag" large tone="amber" />,
    title: 'Cambió un precio',
    line: 'Catálogo · sin confirmar',
    end: <Pill tone="urgent">Abierta</Pill>,
    body: <p class="t-body">Martillo carpintero: de $ 22.000 a $ 24.000</p>,
    foot: (
      <Button look="soft" icon="power" shortcut={key('off')} doing="Desactivando" onPress={none}>
        Desactivar
      </Button>
    ),
  },
};

function ActionTable({ chosen, onOpen }: { chosen: string; onOpen: (id: string) => void }) {
  return (
    <Table
      label="Acciones"
      look="compact"
      columns={[{ label: 'Hora' }, { label: 'Qué pasó' }]}
      rows={Object.values(actions).map((action) => ({
        id: action.id,
        cells: ['11:45', action.title],
        selected: action.id === chosen,
        onOpen: () => onOpen(action.id),
      }))}
    />
  );
}

export function SplitPaneSample() {
  // vista: la acción elegida de la muestra; vacía, sin ninguna.
  const [chosen, setChosen] = useState('open');
  if (useNarrow()) return note('En el celular el detalle se abre en una hoja.');
  return (
    <div class="show-keys kit-showcase-rows">
      <div style="height:360px">
        <Split list={<ActionTable chosen={chosen} onOpen={setChosen} />}>
          <DetailPane
            look="pane"
            label="La acción"
            empty={{ icon: 'mouse-pointer-2', text: 'Elegí una acción' }}
            shown={actions[chosen]}
          />
        </Split>
      </div>
      <Button look="plain" size="sm" doing="Soltando" onPress={() => setChosen('')}>
        Sin nada elegido
      </Button>
    </div>
  );
}

const orders: Record<string, Detail> = {
  '0088': {
    id: '0088',
    title: 'Pedido N.º 0088',
    line: 'Lo tomó Tomás Rivas el 25/11',
    end: <Pill icon="hourglass">Pendiente</Pill>,
    more: (
      <div style="display:flex;align-items:center;gap:8px">
        <Icon name="user-round" size="s" />
        <span>
          <b>Héctor Molina</b>{' '}
          <span class="t-detail" style="display:inline">
            · 11 5555-0104
          </span>
        </span>
      </div>
    ),
    body: <p class="t-body">Cartucho cerámico para canilla · 1 un.</p>,
    foot: (
      <Button look="plain" size="sm" icon="x" doing="Cancelando" onPress={none}>
        Cancelar el pedido
      </Button>
    ),
  },
  '0091': {
    id: '0091',
    title: 'Pedido N.º 0091',
    body: <p class="t-body">Látex interior 4 L · 2 un.</p>,
  },
};

export function SplitCardSample() {
  // vista: el pedido elegido de la muestra.
  const [chosen, setChosen] = useState('0088');
  if (useNarrow()) return note('En el celular el detalle se abre en una hoja.');
  const pick = (id: string) => () => setChosen(chosen === id ? '' : id);
  return (
    <div class="kit-showcase-rows">
      <div style="height:360px">
        <Split
          list={
            <Table
              label="Pedidos"
              columns={[{ label: 'Pedido' }]}
              rows={Object.values(orders).map((order) => ({
                id: order.id,
                cells: [order.title],
                selected: order.id === chosen,
                onOpen: pick(order.id),
              }))}
            />
          }
        >
          <DetailPane
            look="card"
            empty={{ icon: 'clipboard-list', text: 'Elegí un pedido para verlo.' }}
            shown={orders[chosen]}
          />
        </Split>
      </div>
      {note(
        'La tarjeta y su ancho son de la hoja de Ventas y Clientes (C9b): acá se ven sin ella.',
      )}
    </div>
  );
}
