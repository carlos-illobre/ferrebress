// Los ajustes de un grupo en la 1.5 (maqueta desktop/administration): cada uno en su fila, con su «?», su
// rango corto y su control: la lista del redondeo, las opciones de los tiempos, la caja de un número o
// los cinco márgenes rápidos; en el celular, lo que se elige de una lista es «elegí» (`PickButton`). Lo que no vale, el cambio de otro o un error, debajo, en el lugar (R2.2);
// mientras se mira una opción, lo que haría, y el desplegable de los que lo llevan (Previews.tsx).
// Cada fila la recorren ↑ ↓ (data-mark). Lo escrito se manda al salir de la caja o con Enter, que
// sale de la caja (data-commit, la navegación del teclado).
import { useState } from 'preact/hooks';
import type {
  AdministrationGroups,
  SettingRow as Row,
} from '../../../modules/administration/model.ts';
import { groupTexts, texts } from '../../../modules/administration/model.ts';
import { isPhone } from '../../../platform/view/device.ts';
import { InputGroup } from '../ui/field/InputGroup.tsx';
import { Select } from '../ui/field/Select.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { PickButton } from '../ui/pick-button/PickButton.tsx';
import { Segmented } from '../ui/segmented/Segmented.tsx';
import { SettingRow } from '../ui/settings/SettingRow.tsx';
import { Choose } from '../ui/sheet/Choose.tsx';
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

// En el celular, lo que la maqueta elige de una lista (el redondeo y las horas sin conexión, con su
// unidad: «24 horas») es el botón «elegí», que abre la hoja con las opciones y la de ahora marcada.
function Pick({ model, row }: Props) {
  const [open, setOpen] = useState(false); // vista: la hoja para elegir, abierta en este celular
  const options = choicesOf(row, row.suffix);
  const now = nowOf(row);
  const choose =
    row.kind === 'select'
      ? model.chooseStep
      : (value: string) => void model.save(row.key, Number(value) as never);
  return (
    <>
      <PickButton className="grow" disabled={!model.editable} onPress={() => setOpen(true)}>
        {/* La de ahora; sin cargar, ninguna (vacío). */}
        {options
          .filter((option) => option.value === now)
          .map((option) => option.label)
          .join('')}
      </PickButton>
      {open && (
        <Choose
          title={row.name}
          options={options}
          current={now}
          currentLabel={texts.rounding.current}
          onPick={choose}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

const controls = { number: NumberBox, choice: Choice, select: Rounding, margins: Margins };
const picked = (row: Row) => row.pick || row.kind === 'select';
const controlOf = (row: Row) =>
  picked(row) && isPhone() ? Pick : controls[row.kind as keyof typeof controls];

export function SettingRows({ model, rows }: { model: AdministrationGroups; rows: Row[] }) {
  return (
    <>
      {rows.map((row) => {
        const Control = controlOf(row);
        return (
          <div class="admin-row" data-mark="" key={row.key}>
            <SettingRow
              name={row.name}
              help={<HelpQ label={row.name} body={row.help} ok={groupTexts.ok} />}
              range={row.range}
            >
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
