// Lo que haría cada opción, plegado debajo de su ajuste en la 1.5 (administration.md § 13.5; 06 · R3.7,
// R6, R7): cuántos precios cambian con cada paso del redondeo y cómo quedan unos ejemplos, un día en el
// mostrador con los tiempos de la sesión, y hasta cuándo dura el vínculo, con el deslizador y el
// calendario. La maqueta no lo dibuja: va en un desplegable cerrado, así la tarea del ajuste sigue a la
// vista (constitución, principio XV). Mirar una opción (el mouse, el dedo o el cursor) no la elige.
import {
  type AdministrationGroups,
  type PreviewLines,
  type SettingRow as Row,
  texts,
} from '../../../modules/administration/model.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { Disclosure } from '../ui/disclosure/Disclosure.tsx';
import './previews.css';

type Props = { model: AdministrationGroups; row: Row; lines: PreviewLines };

const typed = (event: Event) => Number((event.currentTarget as HTMLInputElement).value);

// Cada paso con cuántos precios cambian; mirar uno muestra cómo quedan los ejemplos con él.
function Rounding({ model, row, lines }: Props) {
  const rounding = model.rounding as NonNullable<AdministrationGroups['rounding']>;
  const { showcase } = rounding;
  // Con la confirmación abierta, los ejemplos están en ella (Confirm.tsx).
  if (model.asked) return null;
  const look = (value?: number) => () => model.look(row.key, value);
  return (
    <Disclosure summary={lines.titles.rounding} value={rounding.big.value}>
      <fieldset class="steps" aria-label={lines.titles.rounding}>
        {row.options?.map((option) => (
          <button
            type="button"
            key={option.value}
            class={option.now ? 'step is-now' : 'step'}
            onMouseEnter={look(option.value)}
            onMouseLeave={look()}
            onFocus={look(option.value)}
            onClick={look(option.value)}
          >
            <span>{option.label}</span> <b class="num">{rounding.optionEffect(option.value)}</b>
          </button>
        ))}
      </fieldset>
      <p class="preview-head">{showcase.title}</p>
      {showcase.noPrices && <p class="preview-note">{texts.rounding.noPrices}</p>}
      <ul class="showcase">
        {showcase.rows.map((one) => (
          <li key={one.name} class={one.changes ? 'is-changed' : ''}>
            <span class="grow">{one.name}</span>
            <small class="num">{one.calculated}</small>
            <b class="num">{one.price}</b>
          </li>
        ))}
      </ul>
    </Disclosure>
  );
}

// La tira de un día en el mostrador, de 8:00 a 8:00, con lo que pasaría con los tiempos que se miran.
function Day({ lines }: Props) {
  const { day } = lines;
  return (
    <Disclosure summary={lines.titles.day}>
      <div class="day-strip" aria-hidden="true">
        <span class="day-max" style={{ transform: `scaleX(${day.maxUntil})` }} />
        <span
          class="day-idle"
          style={{ left: `${day.lunch * 100}%`, transform: `scaleX(${day.idleUntil - day.lunch})` }}
        />
      </div>
      <ul class="day-says">
        <li>{day.idleLine}</li>
        <li>{day.maxLine}</li>
      </ul>
    </Disclosure>
  );
}

// Hasta cuándo dura, con el deslizador (se guarda al soltarlo) y el calendario de semanas.
function Pairing({ model, row, lines }: Props) {
  const pairing = lines.pairing;
  const weeks = useNarrow() ? pairing.weeks.narrow : pairing.weeks.wide;
  return (
    <Disclosure summary={lines.titles.pairing} value={pairing.expires}>
      <p class="preview-head">
        {pairing.label} <b class="num">{pairing.expires}</b>
      </p>
      <input
        type="range"
        class="pairing-slider"
        min={pairing.min}
        max={pairing.max}
        value={pairing.days}
        aria-label={row.name}
        disabled={!model.editable}
        onInput={(event) => model.look(row.key, typed(event))}
        onPointerUp={(event) => model.letGo(typed(event))}
        onKeyUp={(event) => model.letGo(typed(event))}
      />
      <div class="weeks" aria-hidden="true">
        {weeks.map((kind, i) => (
          <i key={i} class={kind && `week-${kind}`} />
        ))}
      </div>
      <p class="preview-note">{pairing.weeksNote}</p>
    </Disclosure>
  );
}

const previews = { rounding: Rounding, day: Day, pairing: Pairing };

export function RowPreview({ model, row }: { model: AdministrationGroups; row: Row }) {
  const lines = model.previews;
  if (!row.preview || !lines) return null;
  const Preview = previews[row.preview];
  return <Preview model={model} row={row} lines={lines} />;
}
