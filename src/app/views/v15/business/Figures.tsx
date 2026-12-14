// Los renglones de rótulo y valor dentro de una tarjeta de Negocio: la ganancia, los gastos, el resultado
// (14; v15-components.md § 4.12). Dos dibujos, el de cada hoja: en la computadora `div.figs > div.fig
// [.total][.big] > span + span.v.num` (business.css); en el celular `div.bz-rows > div.bz-r[.big][.muted]
// [.total] > span.l (span.n + small) + span.v > b.num` (la hoja de Negocio del celular), con lo de abajo
// (`sub`) que la computadora no tiene. El valor puede decir de dónde sale (`Explain`). El renglón que lleva a
// otra pestaña lo hace desde su rótulo (computadora) o su flecha (celular), que lo tapan entero
// (`cover.css`): el número abre su cuenta, sin un botón dentro de otro.
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { classes } from '../ui/classes.ts';
import type { CalcProps } from '../ui/explain/Calc.tsx';
import { Explain } from '../ui/explain/Explain.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import '../ui/kpi/cover.css';

export type Figure = {
  label: string;
  value: string;
  sub?: string | undefined;
  explain?: CalcProps | undefined;
  // El color del número que dice si está bien o mal (el resultado).
  tone?: 'success' | 'error' | undefined;
  total?: boolean;
  big?: boolean;
  // Lo que va aparte, apagado (celular).
  muted?: boolean;
  // `label` nombra la flecha del celular («Ver los gastos»).
  go?: { label: string; onPress: () => void } | undefined;
};

const colorOf = (tone: Figure['tone']) => tone && { color: `var(--${tone}-text)` };

function DeskFigure({ figure }: { figure: Figure }) {
  const { label, value, explain, go } = figure;
  const color = colorOf(figure.tone);
  return (
    <div
      class={classes('fig', figure.total && 'total', figure.big && 'big', go && 'has-cover')}
      data-row={go ? '' : undefined}
    >
      <span>
        {go ? (
          <button type="button" class="cover" data-mark="" onClick={go.onPress}>
            {label}
          </button>
        ) : (
          label
        )}
      </span>
      {explain ? (
        <Explain {...explain} className="v num">
          {color ? <span style={color}>{value}</span> : value}
        </Explain>
      ) : (
        <span class="v num" style={color}>
          {value}
        </span>
      )}
    </div>
  );
}

function PhoneFigure({ figure }: { figure: Figure }) {
  const { label, value, explain, go } = figure;
  const look = classes(
    'bz-r',
    figure.big && 'big',
    figure.muted && 'muted',
    figure.total && 'total',
    go && 'has-cover',
  );
  return (
    <div class={look}>
      <span class="l">
        <span class="n">{label}</span>
        {figure.sub !== undefined && <small>{figure.sub}</small>}
      </span>
      <span class="v">
        <b class="num">
          {explain ? (
            <Explain {...explain}>
              <span style={colorOf(figure.tone)}>{value}</span>
            </Explain>
          ) : (
            value
          )}
        </b>
      </span>
      {go && (
        <button type="button" class="cover" aria-label={go.label} onClick={go.onPress}>
          <Icon name="chevron-right" className="chev" />
        </button>
      )}
    </div>
  );
}

export function Figures({ figures }: { figures: readonly Figure[] }) {
  const phone = useNarrow();
  return (
    <div class={phone ? 'bz-rows' : 'figs'}>
      {figures.map((figure) =>
        phone ? (
          <PhoneFigure figure={figure} key={figure.label} />
        ) : (
          <DeskFigure figure={figure} key={figure.label} />
        ),
      )}
    </div>
  );
}
