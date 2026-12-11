// La zona del negocio y los datos que lleva la factura, en «El negocio» (maqueta desktop/administration;
// 06 · R16.2, E67): la zona se ve y no se toca; los datos, con la condición frente al IVA de la lista y el
// logo, que se elige aparte. Sin cargar, el título dice «Falta cargarlo».
import type {
  AdministrationGroups,
  BusinessPanel,
  ZoneRow,
} from '../../../modules/administration/model.ts';
import { groupTexts } from '../../../modules/administration/model.ts';
import { Help } from '../ui/help/Help.tsx';
import { Icon } from '../ui/icon/Icon.tsx';
import { SettingRow } from '../ui/setting-row/SettingRow.tsx';

const words = groupTexts.business;

export function Zone({ zone }: { zone: ZoneRow }) {
  return (
    <div class="panel">
      <SettingRow name={zone.name} help={zone.help} ok={groupTexts.ok}>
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
        <label class="field" key={field.id}>
          <span class="label">{field.label}</span>
          <input
            class="input"
            value={field.value}
            placeholder={field.hint}
            readOnly={!editable}
            onBlur={(event) =>
              event.currentTarget.value !== field.value &&
              business.type(field.id, event.currentTarget.value)
            }
          />
        </label>
      ))}
    </>
  );
}

export function Business({ model }: { model: AdministrationGroups }) {
  const { business, editable } = model;
  const name = model.groups.flatMap((group) => group.rows).find((row) => row.key === 'business');
  if (!name) return null;
  return (
    <div class="panel">
      <div class="panel-title">
        <Icon name="store" size="small" />
        {name.name}
        {business.missing && <span class="missing">{words.missing}</span>}
        <Help label={name.name} text={name.help} ok={groupTexts.ok} />
      </div>
      <div class="biz-grid">
        <Fields business={business} editable={editable} />
        <label class="field">
          <span class="label">{business.vat.label}</span>
          <select
            class="select"
            disabled={!editable}
            onChange={(event) => business.chooseVat(event.currentTarget.value)}
          >
            {!business.vat.value && <option value="">{business.vat.hint}</option>}
            {business.vat.options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                selected={option.value === business.vat.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <div class="field">
          <span class="label">{words.logo}</span>
          <span class="logo-row">
            <span class="logo-box">
              <Icon name="image" />
            </span>
            {editable && (
              <span class="btn btn-small">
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
        </div>
      </div>
    </div>
  );
}
