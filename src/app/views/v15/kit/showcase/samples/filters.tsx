// Las muestras del buscador y los filtros de la biblioteca (C5): el buscador, los chips, el segmentado y el
// botón que abre «elegí», con cada variante y cada estado de v15-components.md § 4.6, como los dibujan la
// vitrina de la maqueta y sus pantallas (`sale`, `products`, `stock`, `administration`). Las letras con Alt
// se ven siempre (`show-keys`); angosta, la misma muestra es la del celular, sin teclas.
import { useState } from 'preact/hooks';
import { shortcutHints } from '../../../../../platform/view/shortcut-hints.ts';
import { Button } from '../../../ui/button/Button.tsx';
import { Chip, Chips } from '../../../ui/chip/Chip.tsx';
import { Field } from '../../../ui/field/Field.tsx';
import { PickButton } from '../../../ui/pick-button/PickButton.tsx';
import { Search } from '../../../ui/search/Search.tsx';
import { Segmented } from '../../../ui/segmented/Segmented.tsx';
import { none } from '../../sample.ts';

const screen = 'showcase';
// Las letras de la página se suman a las de las otras muestras.
const hints = shortcutHints.get();
shortcutHints.set({
  ...hints,
  [screen]: { ...hints[screen], search: 'B', brand: '7', low: 'J', table: 'T' },
});

export function SearchSample() {
  // vista: lo escrito en la muestra, para ver la cruz.
  const [query, setQuery] = useState('tornillo');
  return (
    <div class="show-keys kit-showcase-rows">
      <Search
        value=""
        label="Buscá o escaneá un producto"
        size="lg"
        hint="Enter"
        shortcut={{ screen, command: 'search' }}
        onInput={none}
      >
        <Button
          doing="Buscando con una foto"
          onPress={none}
          look="soft"
          icon="camera"
          label="Buscar con una foto"
          className="photo-search"
        />
      </Search>
      <Search value="" label="Buscá…" hint="↑ ↓" onInput={none} />
      <Search
        value={query}
        label="Marca"
        icon="tags"
        iconSize="s"
        shortcut={{ screen, command: 'brand' }}
        clear={{ label: 'Sacar la marca', onPress: () => setQuery('') }}
        onInput={setQuery}
      />
      <InButtonSearches />
    </div>
  );
}

// El botón de adentro del celular: buscar con una foto, y apagado sin conexión.
function InButtonSearches() {
  return (
    <>
      <Search
        value=""
        label="Buscá o escaneá"
        action={{ icon: 'camera', label: 'Buscar con una foto', onPress: none }}
        onInput={none}
      />
      <Search
        value=""
        label="Sin conexión"
        action={{
          icon: 'camera',
          label: 'Buscar con una foto: sin conexión',
          onPress: none,
          off: true,
        }}
        onInput={none}
      />
    </>
  );
}

export function ChipSample() {
  // vista: el filtro elegido de la muestra.
  const [chosen, setChosen] = useState('all');
  const chip = (id: string, label: string, count: number) => (
    <Chip selected={chosen === id} count={count} onPress={() => setChosen(id)}>
      {label}
    </Chip>
  );
  return (
    <div class="show-keys kit-showcase-rows">
      <Chips>
        {chip('all', 'Todo', 48)}
        {chip('none', 'Sin stock', 12)}
        {chip('low', 'Bajo', 5)}
      </Chips>
      <Chips>
        <Chip selected onPress={none}>
          Sin precio
        </Chip>
        <Chip icon="clock" shortcut={{ screen, command: 'low' }} onPress={none}>
          Con ícono y letra
        </Chip>
        <Chip disabled onPress={none}>
          Apagado
        </Chip>
      </Chips>
    </div>
  );
}

const periods = ['Hoy', 'Semana', 'Mes'];

export function SegmentedSample() {
  // vista: la opción elegida de la muestra.
  const [period, setPeriod] = useState('Hoy');
  const options = periods.map((label) => ({ value: label, label, selected: label === period }));
  return (
    <div class="show-keys kit-showcase-rows">
      <div>
        <Segmented options={options} onChoose={setPeriod} />
      </div>
      <Segmented
        block
        options={[
          { value: 'add', label: 'Sumar', selected: true, icon: 'plus' },
          { value: 'replace', label: 'Reemplazar', selected: false },
        ]}
        onChoose={none}
      />
      <div class="kit-showcase-row">
        <Segmented
          options={[
            { value: 'chart', label: 'Gráfico', selected: true, icon: 'chart-column' },
            {
              value: 'table',
              label: 'Tabla',
              selected: false,
              icon: 'list',
              shortcut: { screen, command: 'table' },
            },
          ]}
          onChoose={none}
        />
        <Segmented
          options={[
            { value: 'todo', label: 'Por revisar', selected: true, count: 4 },
            { value: 'done', label: 'Revisados', selected: false },
          ]}
          onChoose={none}
        />
        <Segmented options={options} disabled onChoose={none} />
      </div>
    </div>
  );
}

export function PickButtonSample() {
  return (
    <div class="kit-showcase-rows">
      <Field label="Redondeo" group>
        <PickButton onPress={none}>$ 1.000</PickButton>
      </Field>
      <div class="kit-showcase-row">
        <PickButton icon="clock" size="sm" onPress={none}>
          24 horas
        </PickButton>
        <PickButton disabled onPress={none}>
          No se puede cambiar
        </PickButton>
      </div>
    </div>
  );
}
