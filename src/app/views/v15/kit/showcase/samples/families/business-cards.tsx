// Las muestras de las tarjetas de Negocio (C9a, v15-components.md § 4.12): la tarjeta con tabla, elegida y
// sin elegir, y la del gráfico con su leyenda, como las dibuja la maqueta (`business-sales` y `overview`), con
// la hoja de la familia (I11). En el celular, adentro van los renglones (`Figures`), como en la maqueta. El
// gráfico lo dibuja la pantalla: acá va un lugar vacío de su alto.
import { useState } from 'preact/hooks';
import { shortcutHints } from '../../../../../../platform/view/shortcut-hints.ts';
import { useNarrow } from '../../../../../../platform/view/space/narrow.ts';
import { ChartCard } from '../../../../business/ChartCard.tsx';
import { Figures } from '../../../../business/Figures.tsx';
import { TableCard } from '../../../../business/TableCard.tsx';
import { Button } from '../../../../ui/button/Button.tsx';
import { HelpQ } from '../../../../ui/help/HelpQ.tsx';
import { administrationShapes } from '../../../../ui/icon/administration-shapes.tsx';
import { deviceSettingsShapes } from '../../../../ui/icon/device-settings-shapes.tsx';
import { addShapes } from '../../../../ui/icon/Icon.tsx';
import { Segmented } from '../../../../ui/segmented/Segmented.tsx';
import { Table } from '../../../../ui/table/Table.tsx';
import { none, ok } from '../../../sample.ts';
import '../../../../business/business.css';
import { key } from '../list-common.tsx';

// Las letras de la muestra se suman a las de las otras.
const hints = shortcutHints.get();
shortcutHints.set({ ...hints, showcase: { ...hints.showcase, table: 'T' } });

addShapes({ download: deviceSettingsShapes.download, list: administrationShapes.list });

const media = [
  ['Efectivo', '218', '$ 3.335.500'],
  ['Débito', '80', '$ 1.556.500'],
];

function Download() {
  const phone = useNarrow();
  return (
    <Button size="sm" look="plain" icon="download" doing="Bajando la planilla" onPress={none}>
      {phone ? 'Planilla' : 'Bajar planilla'}
    </Button>
  );
}

export function TableCardSample() {
  // vista: la tarjeta elegida de la muestra.
  const [chosen, setChosen] = useState('media');
  const table = useNarrow() ? (
    <Figures
      figures={media.map(([name, count, amount]) => ({
        label: name as string,
        sub: `${count} ventas`,
        value: amount as string,
      }))}
    />
  ) : (
    <Table
      label="Por medio de pago"
      columns={[
        { label: 'Medio' },
        { label: 'Ventas', end: true },
        { label: 'Importe', end: true },
      ]}
      rows={media.map(([name, count, amount]) => ({
        id: name as string,
        cells: [name, count, amount],
        onOpen: () => setChosen('media'),
      }))}
    />
  );
  return (
    <div class="kit-showcase-rows">
      <TableCard
        title="Por medio de pago"
        help={<HelpQ label="Por medio de pago" body="Lo vendido con cada medio." ok={ok} />}
        tools={<Download />}
        chosen={chosen === 'media'}
      >
        {table}
      </TableCard>
      <TableCard
        title="Por vendedor"
        line="Las ventas de cada uno en el período"
        chosen={chosen === 'people'}
        tools={<Download />}
      >
        <div class="more">
          <Button size="sm" look="plain" doing="Eligiendo" onPress={() => setChosen('people')}>
            Elegir esta tarjeta
          </Button>
        </div>
      </TableCard>
    </div>
  );
}

export function ChartCardSample() {
  // vista: gráfico o tabla, en la muestra.
  const [view, setView] = useState('chart');
  const phone = useNarrow();
  const options = [
    { value: 'chart', label: 'Gráfico', icon: 'chart-column' as const, selected: view === 'chart' },
    {
      value: 'table',
      label: 'Tabla',
      icon: 'list' as const,
      selected: view === 'table',
      shortcut: key('table'),
    },
  ];
  return (
    <ChartCard
      title="Ventas por día"
      line={phone ? undefined : 'Del 01/12 al 08/12 contra del 01/11 al 08/11'}
      chosen
      view={<Segmented block={phone} options={options} onChoose={setView} />}
      download={<Download />}
      series={[
        { kind: 'sales', label: 'Ventas' },
        { kind: 'previous', label: phone ? 'Antes' : 'Período anterior' },
        { kind: 'profit', label: 'Ganancia bruta' },
      ]}
    >
      <div class={phone ? 'bz-chart' : 'chart'} style={{ height: phone ? '190px' : '236px' }} />
    </ChartCard>
  );
}
