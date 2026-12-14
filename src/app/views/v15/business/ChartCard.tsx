// La tarjeta del único gráfico de Negocio (14 · R9.7 y R10.4; v15-components.md § 4.12): una `TableCard` con
// gráfico o tabla para elegir (`view`, un `Segmented`), «Bajar planilla» (`download`), la leyenda y el
// gráfico (o la tabla) debajo, que dibuja la pantalla. En la computadora la elección y la planilla van juntas
// en la cabecera (`div.chart-tools`) y la leyenda es `div.legend.chart-legend`; en el celular la planilla va
// en la cabecera, la elección debajo, a todo el ancho (`div.bz-tools`), y la leyenda es `div.bz-legend`. Los
// colores de las series son los de la hoja (`--series-sales`, `--series-prev`, `--series-profit`).
import type { ComponentChildren } from 'preact';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { TableCard, type TableCardProps } from './TableCard.tsx';

// Lo vendido (la barra llena), lo de antes (la barra vacía) y la ganancia (la línea).
export type Series = { kind: 'sales' | 'previous' | 'profit'; label: string };

// Cada dibujo, nuevo en cada leyenda (Preact no comparte un mismo nodo entre dos lugares).
const marks = {
  sales: () => <i style={{ background: 'var(--series-sales)' }} />,
  previous: () => <i class="ghost" />,
  profit: () => <i class="line" style={{ background: 'var(--series-profit)' }} />,
};

export type ChartCardProps = Omit<TableCardProps, 'tools' | 'chart'> & {
  view: ComponentChildren;
  download: ComponentChildren;
  series: readonly Series[];
};

export function ChartCard({ view, download, series, children, ...card }: ChartCardProps) {
  const phone = useNarrow();
  const legend = series.map((one) => (
    <span key={one.kind}>
      {marks[one.kind]()}
      {one.label}
    </span>
  ));
  if (phone)
    return (
      <TableCard {...card} tools={download}>
        <div class="bz-tools">{view}</div>
        <div class="bz-legend">{legend}</div>
        {children}
      </TableCard>
    );
  return (
    <TableCard
      {...card}
      chart
      tools={
        <div class="chart-tools">
          {view}
          {download}
        </div>
      }
    >
      <div class="legend chart-legend">{legend}</div>
      {children}
    </TableCard>
  );
}
