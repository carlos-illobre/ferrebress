// La zona del negocio y los datos que lleva la factura, en «El negocio» (maqueta desktop/administration y
// phone/administration; 06 · R16.2, E67): la zona se ve y no se toca; los datos, con la condición frente al
// IVA de una lista (en el celular, de «elegí») y el logo, que se elige aparte. Sin cargar, el título dice
// «Falta cargarlo». En la computadora, un `div.panel` con la fila de la zona y la grilla de los datos; en el
// celular, dos tarjetas.
import { useState } from 'preact/hooks';
import type {
  AdministrationGroups,
  BusinessPanel,
  SettingRow as Row,
  ZoneRow,
} from '../../../modules/administration/model.ts';
import { groupTexts, texts } from '../../../modules/administration/model.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { Field } from '../ui/field/Field.tsx';
import { Input } from '../ui/field/Input.tsx';
import { Select } from '../ui/field/Select.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { PickButton } from '../ui/pick-button/PickButton.tsx';
import { SettingRow } from '../ui/settings/SettingRow.tsx';
import { Choose } from '../ui/sheet/Choose.tsx';

const words = groupTexts.business;

type Props = { model: AdministrationGroups; row: Row };
type Editing = { business: BusinessPanel; editable: boolean };

export function Zone({ zone }: { zone: ZoneRow }) {
  if (useNarrow())
    return (
      <div class="card">
        <div class="set">
          <div class="nm">{zone.name}</div>
          <div class="wh">
            {zone.place} · {groupTexts.zoneNow} <span class="num clock">{zone.clock}</span>.{' '}
            {zone.help}
          </div>
        </div>
      </div>
    );
  return (
    <div class="panel">
      <SettingRow
        name={
          <>
            <Icon name="clock" size="s" />
            {zone.name}
          </>
        }
        help={<HelpQ label={zone.name} body={zone.help} ok={groupTexts.ok} />}
      >
        <span class="static">
          {zone.place} · <span class="num">{zone.clock}</span>
        </span>
      </SettingRow>
    </div>
  );
}

function Fields({ business, editable }: Editing) {
  return (
    <>
      {business.fields.map((field) => (
        <Field label={field.label} key={field.id}>
          <Input
            value={field.value}
            placeholder={field.hint}
            readOnly={!editable}
            onBlur={(text) => text !== field.value && business.type(field.id, text)}
          />
        </Field>
      ))}
    </>
  );
}

// La condición frente al IVA: de la lista en la computadora, de «elegí» en el celular.
function Vat({ business, editable }: Editing) {
  const [open, setOpen] = useState(false); // vista: la hoja para elegir, abierta en este celular
  const { vat } = business;
  if (!useNarrow())
    return (
      <Field label={vat.label}>
        <Select
          options={vat.options}
          value={vat.value || undefined}
          placeholder={vat.hint}
          disabled={!editable}
          onChange={business.chooseVat}
        />
      </Field>
    );
  return (
    <Field label={vat.label} group>
      <PickButton disabled={!editable} onPress={() => setOpen(true)}>
        {vat.shown || vat.hint}
      </PickButton>
      {open && (
        <Choose
          title={vat.label}
          options={vat.options}
          current={vat.value || undefined}
          currentLabel={texts.rounding.current}
          onPick={business.chooseVat}
          onClose={() => setOpen(false)}
        />
      )}
    </Field>
  );
}

function Logo({ business, editable }: Editing) {
  const label = business.hasLogo ? words.changeLogo : words.chooseLogo;
  return (
    <Field label={words.logo} group>
      <div style="display:flex;gap:10px;align-items:center">
        <span class="logo-box">
          <Icon name="image" />
        </span>
        {editable && (
          <span class="btn sm logo-pick">
            <Icon name="image" size="s" />
            {label}
            <input
              type="file"
              accept="image/png,image/jpeg"
              aria-label={label}
              class="logo-file"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) void business.chooseLogo(file);
              }}
            />
          </span>
        )}
      </div>
    </Field>
  );
}

function Missing({ business, phone }: { business: BusinessPanel; phone: boolean }) {
  if (!business.missing) return null;
  return phone ? (
    <span class="pill urgent" style="text-transform:none;letter-spacing:0">
      {words.missing}
    </span>
  ) : (
    <span class="missing">{words.missing}</span>
  );
}

export function Business({ model, row: name }: Props) {
  const { business, editable } = model;
  const phone = useNarrow();
  const all = (
    <>
      <Fields business={business} editable={editable} />
      <Vat business={business} editable={editable} />
      <Logo business={business} editable={editable} />
    </>
  );
  if (phone)
    return (
      <div class="card">
        <div class="card-title">
          {name.name} <Missing business={business} phone />
        </div>
        <div class="biz">
          <p class="t-detail" style="margin:0">
            {name.help}
          </p>
          {all}
        </div>
      </div>
    );
  return (
    <div class="panel">
      <div class="panel-title">
        <Icon name="store" size="s" />
        {name.name} <Missing business={business} phone={false} />
        <HelpQ label={name.name} body={name.help} ok={groupTexts.ok} />
      </div>
      <div class="biz-grid">{all}</div>
    </div>
  );
}
