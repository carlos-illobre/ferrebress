// Los ajustes de un grupo en la 1.5, cada uno en su fila con su «?», su rango corto y su control: la lista
// del redondeo, las opciones de los tiempos, la caja de un número o los cinco márgenes rápidos. En la
// computadora es la fila de la biblioteca (`SettingRow`, maqueta desktop/administration), que recorren ↑ ↓;
// en el celular, la `div.set` de phone/administration, con el rango debajo y lo que se elige de una lista
// con «elegí» (`PickButton`). Lo que no vale, el cambio de otro o un error, debajo, en el lugar (R2.2);
// mientras se mira una opción, lo que haría, y el desplegable de los que lo llevan (Previews.tsx). Lo
// escrito se manda al salir de la caja o con Enter, que sale de la caja (la navegación del teclado).
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type {
  AdministrationGroups,
  SettingRow as Row,
} from '../../../modules/administration/model.ts';
import { groupTexts, texts } from '../../../modules/administration/model.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { InputGroup } from '../ui/field/InputGroup.tsx';
import { Select } from '../ui/field/Select.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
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

type Margin = NonNullable<Row['margins']>[number];

// La caja de un margen.
const marginBox = (model: AdministrationGroups, margin: Margin) => ({
  label: margin.label,
  numeric: true,
  value: margin.value,
  affixEnd: '%',
  readOnly: !model.editable,
  commit: true,
  onBlur: (text: string) => model.typeMargin(margin.index, text),
});

// Los cinco, cada uno con su tecla debajo; en el celular, solas las cajas.
function Margins({ model, row, phone }: Props & { phone?: boolean }) {
  return (
    <div class="margins">
      {row.margins?.map((margin) =>
        phone ? (
          <InputGroup key={`${margin.index}-${margin.value}`} {...marginBox(model, margin)} />
        ) : (
          <label class="m" key={`${margin.index}-${margin.value}`}>
            <InputGroup {...marginBox(model, margin)} />
            <small>{margin.key}</small>
          </label>
        ),
      )}
    </div>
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
const controlOf = (row: Row, phone: boolean) =>
  picked(row) && phone ? Pick : controls[row.kind as keyof typeof controls];

const help = (row: Row) => <HelpQ label={row.name} body={row.help} ok={groupTexts.ok} />;

// Lo de debajo de la fila: lo que haría la opción que se mira y el desplegable.
function Below({ model, row }: Props) {
  return (
    <>
      {row.effect && <p class="s-effect">{row.effect}</p>}
      <RowPreview model={model} row={row} />
    </>
  );
}

function DesktopRow({ model, row }: Props) {
  const Control = controlOf(row, false);
  return (
    <SettingRow
      name={row.name}
      help={help(row)}
      range={row.range}
      error={row.said}
      readOnly={!model.editable}
      mark
      {...((row.effect || row.preview) && {
        below: (
          <div class="s-below">
            <Below model={model} row={row} />
          </div>
        ),
      })}
    >
      <Control model={model} row={row} />
    </SettingRow>
  );
}

function PhoneSet({ model, row, children }: Props & { children: ComponentChildren }) {
  return (
    <div class={model.editable ? 'set' : 'set is-readonly'}>
      <div class="nm">
        {row.name} {help(row)}
      </div>
      {children}
      <div class="msg">
        {row.said && (
          <div class="error-text">
            <Icon name="circle-alert" size="s" />
            {row.said}
          </div>
        )}
      </div>
      <Below model={model} row={row} />
    </div>
  );
}

function PhoneRow({ model, row }: Props) {
  const range = row.range && <span class="rng">{row.range}</span>;
  if (row.kind === 'margins')
    return (
      <PhoneSet model={model} row={row}>
        <Margins model={model} row={row} phone />
        {range}
      </PhoneSet>
    );
  const Control = controlOf(row, true);
  return (
    <PhoneSet model={model} row={row}>
      <div class="ctl">
        <Control model={model} row={row} />
        {range}
      </div>
    </PhoneSet>
  );
}

export function SettingRows({ model, rows }: { model: AdministrationGroups; rows: Row[] }) {
  const Row = useNarrow() ? PhoneRow : DesktopRow;
  return (
    <>
      {rows.map((row) => (
        <Row key={row.key} model={model} row={row} />
      ))}
    </>
  );
}
