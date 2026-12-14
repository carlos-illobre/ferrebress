// Las muestras de la familia de Negocio (C9a, v15-components.md § 4.12): la barra del período y la hora de
// los números, los números con la tarjeta y el número separados (§ 4.9), la tarjeta con tabla, la del
// gráfico, los renglones de una cuenta, el resumen en palabras y la carga, como los dibuja la maqueta
// (`overview` y `business-sales`), con la hoja de la familia (I11). Angosta, la misma muestra es la del
// celular.
import { useState } from 'preact/hooks';
import { shortcutHints } from '../../../../../../platform/view/shortcut-hints.ts';
import { useNarrow } from '../../../../../../platform/view/space/narrow.ts';
import { BusinessBar } from '../../../../business/BusinessBar.tsx';
import { BusinessLoading } from '../../../../business/BusinessLoading.tsx';
import { Figures } from '../../../../business/Figures.tsx';
import { StampHead } from '../../../../business/StampHead.tsx';
import { Words } from '../../../../business/Words.tsx';
import { HelpQ } from '../../../../ui/help/HelpQ.tsx';
import { Kpi, Kpis } from '../../../../ui/kpi/Kpi.tsx';
import { none, ok } from '../../../sample.ts';
import '../../../../business/business.css';
import { key, note } from '../list-common.tsx';

// Las letras de la muestra se suman a las de las otras.
const hints = shortcutHints.get();
shortcutHints.set({ ...hints, showcase: { ...hints.showcase, next: 'P' } });

const before = '01/11 al 08/11';
const calc = (total: string) => ({
  title: 'Así se calcula',
  lines: [{ label: 'Ventas del mes', value: total }],
  total: { label: 'Total', value: total },
});
const against = (
  <>
    <b>Del 01/12 al 08/12</b>{' '}
    <HelpQ label="Contra qué se compara" body={`Se compara contra del ${before}.`} ok={ok} />
  </>
);

export function BusinessBarSample() {
  // vista: el período elegido de la muestra.
  const [period, setPeriod] = useState('month');
  const options = [
    ['today', 'Hoy'],
    ['week', 'Esta semana'],
    ['month', 'Este mes'],
    ['year', 'Este año'],
  ].map(([value, label]) => ({
    value: value as string,
    label: label as string,
    selected: value === period,
    shortcut: value === 'year' ? key('next') : undefined,
  }));
  if (useNarrow()) return note('En el celular la barra del período es PeriodBar, del kit.');
  return (
    <div class="kit-showcase-rows">
      <BusinessBar options={options} onChoose={setPeriod} against={against} />
      <BusinessBar fixed="Números de hoy: el período no cambia esta pestaña" />
      <span>
        <StampHead>Números de las 11:32</StampHead>
      </span>
    </div>
  );
}

export function BusinessKpiSample() {
  const go = { label: 'Ventas', onPress: none };
  const up = { text: '+13,6 %', trend: 'up', look: 'good' } as const;
  return (
    <div class="kit-showcase-rows">
      <Kpis columns={useNarrow() ? undefined : 4}>
        <Kpi
          label="Total vendido"
          value="$ 7.412.000"
          explain={calc('$ 7.412.000')}
          go={go}
          compare={[{ change: up, against: `$ 6.522.600 · ${before}` }]}
        />
        <Kpi
          label="Ventas"
          value="398"
          explain={calc('398')}
          go={go}
          compare={[{ change: up, against: `350 ventas · ${before}` }]}
        />
        <Kpi
          label="Promedio por venta"
          value="$ 18.623"
          go={go}
          compare={[{ change: { text: '−0,1 %', trend: 'down', look: 'bad' }, against: before }]}
        />
        <Kpi
          label="Lo invertido"
          value="$ 19.770.523"
          small="34 sin contar"
          apart
          help={<HelpQ label="Lo invertido" body="Lo que costó el stock de hoy." ok={ok} />}
        />
      </Kpis>
      {note('La flecha del título lleva a la pestaña y tapa la tarjeta; el número abre su cuenta.')}
    </div>
  );
}

export function FiguresSample() {
  return (
    <Figures
      figures={[
        {
          label: 'Ganancia bruta',
          value: '$ 2.158.210',
          sub: '36,3 % de lo vendido sin IVA',
          explain: calc('$ 2.158.210'),
        },
        {
          label: 'Gastos',
          value: '− $ 2.002.500',
          explain: calc('− $ 2.002.500'),
          go: { label: 'Ver los gastos', onPress: none },
        },
        {
          label: 'Resultado',
          value: '$ 155.710',
          explain: calc('$ 155.710'),
          tone: 'success',
          total: true,
          big: true,
        },
        { label: 'Retiros del dueño', value: '$ 350.000', sub: 'Aparte: no restan', muted: true },
      ]}
    />
  );
}

export function WordsSample() {
  return (
    <Words
      first="Este mes se vendieron $ 7.412.000, un 13,6 % más que en los mismos días del mes pasado."
      moreLabel="2 más"
      more={[
        'El medio más usado fue el efectivo: 45 % de lo vendido.',
        'Lo más vendido fue «Lámpara LED 12 W luz fría», 188 un.',
      ]}
    />
  );
}

export function BusinessLoadingSample() {
  return (
    <div class="biz">
      <BusinessLoading
        text="Calculando los números de este mes… tarda unos segundos la primera vez del día"
        part={0.46}
      />
    </div>
  );
}
