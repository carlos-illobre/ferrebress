// Los ajustes de un grupo en la 1.5 (maqueta desktop/administration): cada uno en su fila, con su «?», su
// rango corto y su control: la lista del redondeo, las opciones de los tiempos, la caja de un número o
// los cinco márgenes rápidos. Lo que no vale, el cambio de otro o un error, debajo, en el lugar (R2.2);
// mientras se mira una opción, lo que haría, y el desplegable de los que lo llevan (Previews.tsx).
// Cada fila la recorren ↑ ↓ (data-mark). Lo escrito se manda al salir de la caja o con Enter, que
// sale de la caja (data-commit, la navegación del teclado).
import type {
  AdministrationGroups,
  SettingRow as Row,
} from '../../../modules/administration/model.ts';
import { groupTexts } from '../../../modules/administration/model.ts';
import { isPhone } from '../../../platform/view/device.ts';
import { SettingRow } from '../ui/setting-row/SettingRow.tsx';
import { RowPreview } from './Previews.tsx';

type Props = { model: AdministrationGroups; row: Row };

function NumberBox({ model, row }: Props) {
  return (
    <span class="input-group">
      <input
        class="input num"
        aria-label={row.name}
        // Los que se escriben tienen valor de arranque: siempre hay uno.
        value={(row.value as string).replace(/[^\d.]/g, '')}
        readOnly={!model.editable}
        data-commit=""
        onBlur={(event) => model.typeNumber(row.key, event.currentTarget.value)}
      />
      <span class="affix end">{row.unit}</span>
    </span>
  );
}

function Choice({ model, row }: Props) {
  return (
    <>
      <span class="segmented">
        {row.options?.map((option) => (
          <button
            type="button"
            key={option.value}
            aria-pressed={option.now}
            class={option.now ? 'is-selected' : ''}
            disabled={!model.editable}
            // Mirar una opción muestra lo que haría, debajo de la fila (previews.ts).
            onMouseEnter={() => model.look(row.key, option.value)}
            onMouseLeave={() => model.look(row.key)}
            onFocus={() => model.look(row.key, option.value)}
            onBlur={() => model.look(row.key)}
            onClick={() => void model.save(row.key, option.value as never)}
          >
            {option.label}
          </button>
        ))}
      </span>
      {row.suffix && <span class="t-detail">{row.suffix}</span>}
    </>
  );
}

function Rounding({ model, row }: Props) {
  return (
    <select
      class="select"
      aria-label={row.name}
      disabled={!model.editable}
      onChange={(event) => model.chooseStep(event.currentTarget.value)}
    >
      {row.options?.map((option) => (
        <option key={option.value} value={option.value} selected={option.now}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function Margins({ model, row }: Props) {
  return (
    <span class="margins">
      {row.margins?.map((margin) => (
        <label class="m" key={`${margin.index}-${margin.value}`}>
          <span class="input-group">
            <input
              class="input num"
              aria-label={margin.label}
              value={margin.value}
              readOnly={!model.editable}
              data-commit=""
              onBlur={(event) => model.typeMargin(margin.index, event.currentTarget.value)}
            />
            <span class="affix end">%</span>
          </span>
          <small>{margin.key}</small>
        </label>
      ))}
    </span>
  );
}

// En el celular, las que la maqueta elige de una lista desplegable, con su unidad («24 horas»).
function Pick({ model, row }: Props) {
  const options = row.options as NonNullable<Row['options']>;
  return (
    <select
      class="select"
      aria-label={row.name}
      // Una de las opciones es la de ahora: el ajuste llegó.
      value={String((options.find((option) => option.now) as { value: number }).value)}
      disabled={!model.editable}
      onChange={(event) => void model.save(row.key, Number(event.currentTarget.value) as never)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {`${option.label} ${row.suffix}`}
        </option>
      ))}
    </select>
  );
}

const controls = { number: NumberBox, choice: Choice, select: Rounding, margins: Margins };
const controlOf = (row: Row) =>
  row.pick && isPhone() ? Pick : controls[row.kind as keyof typeof controls];

export function SettingRows({ model, rows }: { model: AdministrationGroups; rows: Row[] }) {
  return (
    <>
      {rows.map((row) => {
        const Control = controlOf(row);
        return (
          <div class="admin-row" data-mark="" key={row.key}>
            {/* El rango va al lado del control, como en la maqueta. */}
            <SettingRow name={row.name} help={row.help} ok={groupTexts.ok}>
              {row.range && <span class="s-range">{row.range}</span>}
              <Control model={model} row={row} />
            </SettingRow>
            {row.said && <p class="s-msg">{row.said}</p>}
            {row.effect && <p class="s-effect">{row.effect}</p>}
            <RowPreview model={model} row={row} />
          </div>
        );
      })}
    </>
  );
}
