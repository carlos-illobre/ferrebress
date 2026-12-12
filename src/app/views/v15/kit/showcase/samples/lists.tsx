// Las muestras de las listas de la biblioteca (C6): la tabla de la computadora con sus estados, la lista del
// celular con sus renglones, cuántas hay al pie y el paginado, con cada variante de v15-components.md § 4.8,
// como los dibuja la maqueta (common/index.html, common/phone.html, desktop/customers y audit-log). La tabla
// es de la computadora y la lista, del celular: en el otro ancho la muestra lo dice. `list-foot` es de la
// hoja de Ventas y Clientes, que llega con su familia (C9b): acá se ve sin ella.
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { Thumb } from '../../../ui/figure/Thumb.tsx';
import { Tile } from '../../../ui/figure/Tile.tsx';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { Icon } from '../../../ui/icon/Icon.tsx';
import { ListFoot } from '../../../ui/list-foot/ListFoot.tsx';
import { Pager } from '../../../ui/list-foot/Pager.tsx';
import { PhoneItem, PhoneList } from '../../../ui/phone-list/PhoneList.tsx';
import { Pill } from '../../../ui/pill/Pill.tsx';
import { Table } from '../../../ui/table/Table.tsx';
import { none, ok } from '../../sample.ts';

const photo = (name: string) => `${import.meta.env.VITE_MOCKUP ?? '/'}common/photos/${name}.webp`;

const products = [
  { id: 'hammer', name: 'Martillo carpintero 27 mm', brand: 'Bahco · BAH-428', stock: '8 un.' },
  {
    id: 'plugs',
    name: 'Tarugos nylon S8 con tope × 100',
    brand: 'Fischer · FI-S8T',
    stock: '3 un.',
  },
  { id: 'tape', name: 'Cinta métrica 5 m', brand: 'Stanley · ST-305', stock: '0 un.' },
];
const prices = { hammer: '$ 24.000', plugs: '$ 6.000', tape: '$ 9.500' } as const;
const states = {
  hammer: <Pill tone="success">Hay</Pill>,
  plugs: <Pill tone="urgent">Bajo</Pill>,
  tape: <Pill tone="error">Sin stock</Pill>,
} as const;

const elsewhere = (where: string) => <p class="t-detail">{where}</p>;

export function TableSample() {
  // vista: el renglón abierto de la muestra.
  const [chosen, setChosen] = useState('plugs');
  if (useNarrow()) return elsewhere('En el celular no hay tablas: es una PhoneList.');
  const rows = products.map((one) => ({
    id: one.id,
    cells: [
      <>
        <b>{one.name}</b>
        <span class="t-detail">{one.brand}</span>
      </>,
      'Distribuidora Sur',
      one.stock,
      prices[one.id as keyof typeof prices],
      states[one.id as keyof typeof states],
    ],
    selected: one.id === chosen,
    onOpen: () => setChosen(one.id),
  }));
  const columns = [
    { label: 'Producto' },
    { label: 'Proveedor' },
    { label: 'Stock', end: true },
    { label: 'Precio', end: true },
    { label: '' },
  ];
  return (
    <div class="kit-showcase-rows">
      <Table label="Productos" columns={columns} rows={rows} />
      <Table
        label="Compacta, con un renglón marcado"
        look="compact"
        columns={columns}
        rows={rows.map((row, index) => ({
          ...row,
          selected: false,
          className: index === 1 ? 'is-marked' : undefined,
        }))}
        foot={
          <tr>
            <td colSpan={2}>
              <b>Total</b>
            </td>
            <td class="r">11 un.</td>
            <td class="r">$ 39.500</td>
            <td />
          </tr>
        }
      />
    </div>
  );
}

export function PhoneListSample() {
  // vista: cuántas veces se tocó, para ver que el renglón avisa.
  const [taps, setTaps] = useState(0);
  if (!useNarrow()) return elsewhere('En la computadora no hay listas de renglones: es una Table.');
  const tap = () => setTaps(taps + 1);
  return (
    <div class="kit-showcase-rows">
      <PhoneList>
        <PhoneItem
          leadKind="thumb"
          lead={<Thumb photo={photo('hammer')} />}
          title="Martillo carpintero 27 mm"
          detail="Bahco · BAH-428 · Hay 8 un."
          end={
            <>
              <b>$ 24.000</b>
              <span class="t-detail">margen 25 %</span>
            </>
          }
          onOpen={tap}
        />
        <PhoneItem
          leadKind="thumb"
          lead={<Thumb photo={photo('wall-plugs')} />}
          title="Tarugos nylon S8 con tope × 100"
          detail="Fischer · FI-S8T"
          pills={<Pill tone="error">Stock bajo</Pill>}
          end={<b>$ 6.000</b>}
          chevron
          onOpen={tap}
        />
        <PhoneItem
          lead={<Tile tone="action" icon="banknote" />}
          title="Retiro para el cambio"
          detail={`Tocado ${taps} veces`}
          end={<span class="num">$ 5.000</span>}
          onOpen={tap}
          secondary={
            <button type="button" class="btn btn-soft sm" onClick={tap}>
              Contar
            </button>
          }
        />
        <PhoneItem title="Sin tocar" detail="Un renglón que no abre nada" />
      </PhoneList>
    </div>
  );
}

export function ListFootSample() {
  // vista: la página de la muestra.
  const [page, setPage] = useState(1);
  const turn = (to: number) => () => setPage(to);
  return (
    <div class="kit-showcase-rows">
      <ListFoot
        help={<HelpQ label="Cuántos" body="De la A a la Z, sin los dados de baja." ok={ok} />}
      >
        <span>48 clientes</span>
      </ListFoot>
      <ListFoot look="pl-count">
        <Icon name="list" size="s" /> 1.284 productos
      </ListFoot>
      <Pager
        label="Las páginas"
        total={`47 acciones · página ${page} de 3`}
        page={`Página ${page} de 3`}
        count="47 acciones"
        previous={{
          label: 'Anterior',
          hint: 'RePág',
          disabled: page === 1,
          onPress: turn(page - 1),
        }}
        next={{ label: 'Siguiente', hint: 'AvPág', disabled: page === 3, onPress: turn(page + 1) }}
      />
      <Pager
        label="Una sola página"
        total="3 acciones · página 1 de 1"
        page="Página 1 de 1"
        count="3 acciones"
        previous={{ label: 'Anterior', disabled: true, onPress: none }}
        next={{ label: 'Siguiente', disabled: true, onPress: none }}
      />
    </div>
  );
}
