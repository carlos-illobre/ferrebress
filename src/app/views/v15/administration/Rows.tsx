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
import { InputGroup } from '../ui/field/InputGroup.tsx';
import { Select } from '../ui/field/Select.tsx';
import { Segmented } from '../ui/segmented/Segmented.tsx';
import { SettingRow } from '../ui/setting-row/SettingRow.tsx';
import { RowPreview } from './Previews.tsx';

type Props = { model: AdministrationGroups; row: Row };

// Las que eligen de unas opciones las traen siempre.
const optionsOf = (row: Row) => row.options as NonNullable<Row['options']>;

function NumberBox({ model, row }: Props) {
  return (
    <InputGroup
      label={row.name}
      numeric
      // Los que se escriben tienen valor de arranque: siempre hay uno.
      value={(row.value as string).replace(/[^\d.]/g, '')}
      affixEnd={row.unit}
      readOnly={!model.editable}
      commit
      onBlur={(text) => model.typeNumber(row.key, text)}
    />
  );
}

function Choice({ model, row }: Props) {
  return (
    <>
      <Segmented
        options={optionsOf(row).map((option) => ({ ...option, selected: option.now }))}
        disabled={!model.editable}
        // Mirar una opción muestra lo que haría, debajo de la fila (previews.ts).
        onLook={(value) => model.look(row.key, value)}
        onChoose={(value) => void model.save(row.key, value as never)}
      />
      {row.suffix && <span class="t-detail">{row.suffix}</span>}
    </>
  );
}

// Las opciones de la lista; en el celular, con su unidad («24 horas»).
const choicesOf = (row: Row, unit?: string) =>
  optionsOf(row).map((option) => ({
    value: String(option.value),
    label: unit ? `${option.label} ${unit}` : option.label,
  }));
// La de ahora; sin cargar, ninguna.
const nowOf = (row: Row) => {
  const now = optionsOf(row).find((option) => option.now);
  return now && String(now.value);
};

function Rounding({ model, row }: Props) {
  return (
    <Select
      label={row.name}
      options={choicesOf(row)}
      value={nowOf(row)}
      disabled={!model.editable}
      onChange={model.chooseStep}
    />
  );
}

function Margins({ model, row }: Props) {
  return (
    <span class="margins">
      {row.margins?.map((margin) => (
        <label class="m" key={`${margin.index}-${margin.value}`}>
          <InputGroup
            label={margin.label}
            numeric
            value={margin.value}
            affixEnd="%"
            readOnly={!model.editable}
            commit
            onBlur={(text) => model.typeMargin(margin.index, text)}
          />
          <small>{margin.key}</small>
        </label>
      ))}
    </span>
  );
}

// En el celular, las que la maqueta elige de una lista desplegable, con su unidad («24 horas»).
function Pick({ model, row }: Props) {
  return (
    <Select
      label={row.name}
      options={choicesOf(row, row.suffix)}
      value={nowOf(row)}
      disabled={!model.editable}
      onChange={(value) => void model.save(row.key, Number(value) as never)}
    />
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
