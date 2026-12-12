// Las muestras de los ajustes (C8, v15-components.md § 4.10): la lista de los grupos con su letra y el cuerpo,
// y la fila de un ajuste en sus dos formas, como las dibuja la maqueta (desktop/administration y
// ai-settings), con el error en el lugar, recién guardada y sin el permiso. En el celular, la fila de la
// vitrina (common/phone.html).
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { Button } from '../../../ui/button/Button.tsx';
import { InputGroup } from '../../../ui/field/InputGroup.tsx';
import { Select } from '../../../ui/field/Select.tsx';
import { SettingRow } from '../../../ui/settings/SettingRow.tsx';
import { Settings, SettingsGroup } from '../../../ui/settings/Settings.tsx';
import { none } from '../../sample.ts';
import { help, key, note } from './list-common.tsx';

const groups = [
  { id: 'prices', name: 'Precios', icon: 'tag', letter: 'R' },
  { id: 'lists', name: 'Listas de precios', icon: 'file-spreadsheet', letter: 'L' },
  { id: 'ai', name: 'IA', icon: 'sparkles', letter: 'A' },
] as const;

function Rows({ readOnly }: { readOnly: boolean }) {
  // vista: lo escrito en la muestra, para ver el error en el lugar.
  const [days, setDays] = useState('90');
  const wrong = Number(days) < 7 || Number(days) > 730;
  return (
    <div class="panel">
      <SettingRow
        name="Redondeo"
        help={help('Qué cambia', 'A qué múltiplo se lleva el precio.')}
        readOnly={readOnly}
      >
        <Select
          label="Redondeo"
          options={[
            { value: '100', label: '$ 100' },
            { value: '1000', label: '$ 1.000' },
          ]}
          value="1000"
          onChange={none}
          disabled={readOnly}
        />
      </SettingRow>
      <SettingRow
        name="Días de un costo viejo"
        help={help('Qué cambia', 'Desde cuántos días un costo ya no cuenta.')}
        range="7 a 730 días"
        error={wrong ? 'Tiene que ser de 7 a 730 días.' : undefined}
        saved={days === '120'}
        readOnly={readOnly}
      >
        <InputGroup
          label="Días de un costo viejo"
          numeric
          value={days}
          affixEnd="días"
          readOnly={readOnly}
          onInput={setDays}
        />
      </SettingRow>
    </div>
  );
}

function Desktop() {
  // vista: el grupo elegido y si se puede cambiar, en la muestra.
  const [shown, setShown] = useState('prices');
  const [readOnly, setReadOnly] = useState(false);
  // Lo elige la lista, que solo tiene estos.
  const group = groups.find((one) => one.id === shown) as (typeof groups)[number];
  return (
    <div class="show-keys kit-showcase-rows">
      <div style="height:420px">
        <Settings
          label="Temas"
          head={{ label: 'Grupos', icon: 'list', shortcut: key('groups'), onPress: none }}
          groups={groups.map((one) => ({ ...one, current: one.id === shown }))}
          onChoose={setShown}
        >
          <SettingsGroup name={group.name} icon={group.icon}>
            <Rows readOnly={readOnly} />
            <div class="panel">
              <SettingRow
                name="Tope por mes"
                help={help('Más', 'Para las cinco juntas.')}
                range="Entero de 1 a 500"
                stacked
              >
                <InputGroup label="Tope por mes en dólares" numeric value="20" affix="US$" />
              </SettingRow>
            </div>
          </SettingsGroup>
        </Settings>
      </div>
      <Button look="plain" size="sm" doing="Cambiando" onPress={() => setReadOnly(!readOnly)}>
        {readOnly ? 'Con el permiso' : 'Sin el permiso'}
      </Button>
      {note('Escribí 3 para ver el error y 120 para ver la fila recién guardada.')}
    </div>
  );
}

export function SettingsSample() {
  if (!useNarrow()) return <Desktop />;
  return (
    <div class="kit-showcase-rows">
      <div class="list">
        <SettingRow
          name="Días para recordar"
          help={help('Días para recordar', 'Desde cuántos días de atraso.')}
          range="7 a 730 días"
        >
          <InputGroup label="Días para recordar" numeric value="30" />
        </SettingRow>
      </div>
      {note('En el celular la lista de los grupos es una PhoneList y cada grupo, una página.')}
    </div>
  );
}
