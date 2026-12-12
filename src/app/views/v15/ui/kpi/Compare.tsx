// Contra qué se compara un número de Negocio (14 · R10.2; v15-components.md § 4.9 y § 5, I6): un renglón
// por comparación, con cuánto subió o bajó y contra qué. Dos dibujos, el de cada hoja: en la computadora
// `div.cmp > div.cmp-line > span.delta + span.against-what` (business.css); en el celular
// `div.kpi-cmp > div.kpi-cmp-line > span.kpi-delta + span.vs` (phone.css). La flecha dice si subió o bajó;
// el texto («+13,7 %», «igual», «sin datos») y si es bueno o malo los da el modelo.
import { classes } from '../classes.ts';
import { addShapes, Icon } from '../icon/Icon.tsx';
import { permissionShapes } from '../icon/permission-shapes.tsx';

addShapes({ 'trending-up': permissionShapes['trending-up'] });

export type Change = {
  text: string;
  trend?: 'up' | 'down' | undefined;
  // `none` es «sin datos»; sin juicio, ni bueno ni malo («igual», o subir no es ni una cosa ni la otra).
  look?: 'good' | 'bad' | 'none' | undefined;
};

// Contra qué, ya escrito: «$ 6.520.000 · 01/11 al 08/11».
export type Comparison = { change: Change; against: string };

const forms = {
  desk: { box: 'cmp', line: 'cmp-line', delta: 'delta', against: 'against-what' },
  phone: { box: 'kpi-cmp', line: 'kpi-cmp-line', delta: 'kpi-delta', against: 'vs' },
} as const;

export function Compare({ lines, phone }: { lines: readonly Comparison[]; phone: boolean }) {
  const form = forms[phone ? 'phone' : 'desk'];
  return (
    <div class={form.box}>
      {lines.map(({ change, against }) => (
        <div class={form.line} key={against}>
          <span class={classes(form.delta, change.look)}>
            {change.trend && <Icon name={`trending-${change.trend}`} size="s" />}
            {change.text}
          </span>
          <span class={form.against}>{against}</span>
        </div>
      ))}
    </div>
  );
}
