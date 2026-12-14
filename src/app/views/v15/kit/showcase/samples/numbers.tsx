// Las muestras de los números de la biblioteca (C7): los números de arriba que filtran, la píldora chica,
// los números de Negocio con la barra del período, y los pasos, con cada variante de v15-components.md
// § 4.9, como los dibuja la maqueta (common/index.html, common/phone.html, `customers`, `cash-register`,
// `price-lists`, `overview` y `manual`). Angosta, la misma muestra es la del celular. Lo que dibujan las
// hojas de familia (`compact`, `pl-stat`, los pasos numerados de la computadora) llega con su familia o su
// pantalla: acá se ve sin ellas; el `Kpi` de la computadora, con la hoja de Negocio (C9a).
import { useState } from 'preact/hooks';
import { shortcutHints } from '../../../../../platform/view/shortcut-hints.ts';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { HelpQ } from '../../../ui/help/HelpQ.tsx';
import { Kpi, Kpis } from '../../../ui/kpi/Kpi.tsx';
import { PeriodBar } from '../../../ui/kpi/PeriodBar.tsx';
import { Stat, Stats } from '../../../ui/stat/Stat.tsx';
import { StatPill } from '../../../ui/stat/StatPill.tsx';
import { Steps } from '../../../ui/steps/Steps.tsx';
import { Track } from '../../../ui/steps/Track.tsx';
import { none, ok } from '../../sample.ts';

const screen = 'showcase';
// Las letras de la página se suman a las de las otras muestras.
const hints = shortcutHints.get();
shortcutHints.set({
  ...hints,
  [screen]: { ...hints[screen], debt: '1', credit: '2', review: 'R' },
});
const key = (command: string) => ({ screen, command });

const note = (text: string) => <p class="t-detail">{text}</p>;

export function StatSample() {
  // vista: el número elegido de la muestra.
  const [top, setTop] = useState<string>('debt');
  const pick = (which: string) => () => setTop(top === which ? '' : which);
  return (
    <div class="show-keys kit-showcase-rows">
      <Stats>
        <Stat label="Vendido hoy" value="$ 845.300" icon="banknote" />
        <Stat label="Para reponer" value="12" tone="urgent" icon="package" />
        <Stat label="Facturas rechazadas" value="1" tone="error" icon="circle-alert" />
      </Stats>
      <Stats compact>
        <Stat
          label="Deben todos · 14 clientes"
          value="$ 1.284.600"
          tone="error"
          icon="hand-coins"
          selected={top === 'debt'}
          shortcut={key('debt')}
          onPress={pick('debt')}
        />
        <Stat
          label="A favor de los clientes · 3"
          value="$ 46.200"
          tone="success"
          icon="wallet"
          selected={top === 'credit'}
          shortcut={key('credit')}
          onPress={pick('credit')}
        />
      </Stats>
      <Stats>
        <Stat label="Tarjetas" value="$ 214.500" sub="12 op. · débito y crédito" onPress={none} />
        <Stat label="Cuenta DNI" value="$ 38.000" sub="No entra en la caja" className="apart" />
      </Stats>
      {note('«compact» es de la hoja de Ventas y Clientes (C9b): acá se ve sin ella.')}
    </div>
  );
}

export function StatPillSample() {
  // vista: la píldora elegida de la muestra.
  const [chosen, setChosen] = useState('review');
  return (
    <div class="show-keys kit-showcase-rows">
      <div class="pl-top">
        <StatPill
          label="Para revisar"
          value={4}
          tone="urgent"
          icon="clock"
          selected={chosen === 'review'}
          shortcut={key('review')}
          onPress={() => setChosen('review')}
        />
        <StatPill
          label="Con errores"
          value={2}
          tone="error"
          icon="triangle-alert"
          selected={chosen === 'errors'}
          onPress={() => setChosen('errors')}
        />
        <StatPill
          label="Al día"
          value={0}
          icon="check"
          selected={chosen === 'ok'}
          onPress={() => setChosen('ok')}
        />
      </div>
      {note('«pl-stat» es de la hoja de las listas (C9b): acá se ve sin ella.')}
    </div>
  );
}

const sold = {
  title: 'Así se calcula',
  lines: [
    { label: 'Ventas del mes', value: '$ 7.536.400' },
    { label: 'Devoluciones', value: '− $ 124.400' },
  ],
  total: { label: 'Total vendido', value: '$ 7.412.000' },
};

const before = '01/11 al 08/11';

function BusinessKpis() {
  return (
    <Kpis columns={useNarrow() ? undefined : 3}>
      <Kpi
        wide
        label="Total vendido"
        icon="receipt"
        value="$ 7.412.000"
        explain={sold}
        go={{ label: 'Ventas', onPress: none }}
        compare={[
          {
            change: { text: '+13,7 %', trend: 'up', look: 'good' },
            against: `$ 6.520.000 · ${before}`,
          },
        ]}
      />
      <Kpi
        label="Promedio"
        icon="calculator"
        value="$ 18.623"
        compare={[{ change: { text: '−0,1 %', trend: 'down', look: 'bad' }, against: before }]}
      />
      <Kpi
        label="Lo invertido"
        icon="package"
        value="$ 19.770.523"
        small="34 sin contar"
        tone="urgent"
        apart
        wide
        help={<HelpQ label="Lo invertido" body="Lo que costó el stock de hoy." ok={ok} />}
        compare={[
          { change: { text: 'igual' }, against: 'la semana pasada' },
          { change: { text: 'sin datos', look: 'none' }, against: 'el año pasado' },
        ]}
      />
      <Kpi label="Ventas" icon="shopping-cart" value="398" sub="En el mes" tone="success" />
    </Kpis>
  );
}

function Periods() {
  // vista: el período elegido de la muestra.
  const [period, setPeriod] = useState('week');
  const options = [
    ['today', 'Hoy'],
    ['week', 'Semana'],
    ['month', 'Mes'],
    ['year', 'Año'],
  ].map(([value, label]) => ({
    value: value as string,
    label: label as string,
    selected: value === period,
  }));
  return (
    <>
      <PeriodBar
        options={options}
        onChoose={setPeriod}
        against={
          <>
            <b>01/12 al 08/12</b> · contra {before}
          </>
        }
        stamp="Números de las 11:32 · no se actualizan solos"
      />
      <PeriodBar fixed="Diciembre de 2026" stamp="Números de las 11:32" />
    </>
  );
}

export function KpiSample() {
  const phone = useNarrow();
  return (
    <div class="kit-showcase-rows">
      {phone ? <Periods /> : note('En la computadora la barra del período es de Negocio (C9a).')}
      <BusinessKpis />
      {!phone &&
        note(
          'El Kpi de la computadora es de la hoja de Negocio, que la página carga con su familia (C9a).',
        )}
    </div>
  );
}

export function StepsSample() {
  // vista: el paso de la muestra, que avanza al tocar los segmentos.
  const [at, setAt] = useState(2);
  return (
    <div class="kit-showcase-rows">
      <Steps steps={['El otro', 'Cuál queda', 'Cómo queda']} at={1} />
      <Track
        count={5}
        at={at}
        label="Pasos"
        stepLabel={(index) => `Paso ${index + 1}`}
        onStep={setAt}
      />
      {note(
        'En la computadora los pasos numerados son de las hojas de sus pantallas: acá se ven sin ellas. Los segmentos, un botón por paso, son los de «manual» en todas las pantallas.',
      )}
    </div>
  );
}
