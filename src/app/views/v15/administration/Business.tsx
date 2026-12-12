// La zona del negocio y los datos que lleva la factura, en «El negocio» (maqueta desktop/administration;
// 06 · R16.2, E67): la zona se ve y no se toca; los datos, con la condición frente al IVA de la lista y el
// logo, que se elige aparte. Sin cargar, el título dice «Falta cargarlo».
import type {
  AdministrationGroups,
  BusinessPanel,
  SettingRow as Row,
  ZoneRow,
} from '../../../modules/administration/model.ts';
import { groupTexts } from '../../../modules/administration/model.ts';
import { Field } from '../ui/field/Field.tsx';
import { Input } from '../ui/field/Input.tsx';
import { Select } from '../ui/field/Select.tsx';
import { HelpQ } from '../ui/help/HelpQ.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { SettingRow } from '../ui/settings/SettingRow.tsx';

const words = groupTexts.business;

export function Zone({ zone }: { zone: ZoneRow }) {
  return (
    <div class="panel">
      <SettingRow
        name={zone.name}
        help={<HelpQ label={zone.name} body={zone.help} ok={groupTexts.ok} />}
      >
        <span class="static">
          {zone.place} · <span class="num">{zone.clock}</span>
        </span>
      </SettingRow>
    </div>
  );
}

function Fields({ business, editable }: { business: BusinessPanel; editable: boolean }) {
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

export function Business({ model, row: name }: { model: AdministrationGroups; row: Row }) {
  const { business, editable } = model;
  return (
    <div class="panel">
      <div class="panel-title">
        <Icon name="store" size="s" />
        {name.name}
        {business.missing && <span class="missing">{words.missing}</span>}
        <HelpQ label={name.name} body={name.help} ok={groupTexts.ok} />
      </div>
      <div class="biz-grid">
        <Fields business={business} editable={editable} />
        <Field label={business.vat.label}>
          <Select
            options={business.vat.options}
            value={business.vat.value || undefined}
            placeholder={business.vat.hint}
            disabled={!editable}
            onChange={business.chooseVat}
          />
        </Field>
        <Field label={words.logo} group>
          <span class="logo-row">
            <span class="logo-box">
              <Icon name="image" />
            </span>
            {editable && (
              <span class="btn sm">
                {business.hasLogo ? words.changeLogo : words.chooseLogo}
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  aria-label={business.hasLogo ? words.changeLogo : words.chooseLogo}
                  class="logo-file"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    if (file) void business.chooseLogo(file);
                  }}
                />
              </span>
            )}
          </span>
        </Field>
      </div>
    </div>
  );
}
