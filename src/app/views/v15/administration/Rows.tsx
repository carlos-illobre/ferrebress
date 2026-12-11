// Los ajustes de un grupo en la 1.5 (maqueta desktop/administration): cada uno en su fila, con su «?», su
// rango corto y su control: la lista del redondeo, las opciones de los tiempos, la caja de un número o
// los cinco márgenes rápidos. Lo que no vale, el cambio de otro o un error, debajo, en el lugar (R2.2).
// Cada fila la recorren ↑ ↓ (data-mark). Lo escrito se manda al salir de la caja o con Enter, que
// sale de la caja (data-commit, la navegación del teclado).
import type {
  AdministrationGroups,
  SettingRow as Row,
} from '../../../modules/administration/model.ts';
import { groupTexts } from '../../../modules/administration/model.ts';
import { SettingRow } from '../ui/setting-row/SettingRow.tsx';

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
    <span class="segmented">
      {row.options?.map((option) => (
        <button
          type="button"
          key={option.value}
          aria-pressed={option.now}
          class={option.now ? 'is-selected' : ''}
          disabled={!model.editable}
          onClick={() => void model.save(row.key, option.value as never)}
        >
          {option.label}
        </button>
      ))}
    </span>
  );
}

function Rounding({ model, row }: Props) {
  return (
    <select
      class="select"
      aria-label={row.name}
      disabled={!model.editable}
      onChange={(event) => model.chooseStep(Number(event.currentTarget.value))}
    >
      {row.options?.map((option) => (
        <option key={option.value} value={option.value} selected={option.now}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function Margins({ model }: Props) {
  const margins = (model.panelSettings as NonNullable<typeof model.panelSettings>).quickMargins;
  return (
    <span class="margins">
      {margins.map((margin, index) => (
        <label class="m" key={`${index}-${margin}`}>
          <span class="input-group">
            <input
              class="input num"
              aria-label={groupTexts.margin(index + 1)}
              value={String(margin)}
              readOnly={!model.editable}
              data-commit=""
              onBlur={(event) => model.typeMargin(index, event.currentTarget.value)}
            />
            <span class="affix end">%</span>
          </span>
          <small>{groupTexts.key(index + 1)}</small>
        </label>
      ))}
    </span>
  );
}

const controls = { number: NumberBox, choice: Choice, select: Rounding, margins: Margins };

export function SettingRows({ model, rows }: { model: AdministrationGroups; rows: Row[] }) {
  return (
    <>
      {rows
        .filter((row) => row.kind !== 'business')
        .map((row) => {
          const Control = controls[row.kind as keyof typeof controls];
          const said = model.said?.key === row.key ? model.said.text : undefined;
          return (
            <div class="admin-row" data-mark="" key={row.key}>
              <SettingRow
                name={row.name}
                help={row.help}
                ok={groupTexts.ok}
                {...(row.range && { range: row.range })}
              >
                <Control model={model} row={row} />
              </SettingRow>
              {said && <p class="s-msg">{said}</p>}
            </div>
          );
        })}
    </>
  );
}
