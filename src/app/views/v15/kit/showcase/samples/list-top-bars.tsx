// Las muestras de la barra de arriba de una lista (C8, v15-components.md § 4.10 y § 5, I3): las cuatro
// familias como las dibuja la maqueta (desktop/customers, faulty, price-lists y all-tickets). En el celular,
// la de Anomalías. `toolbar` y `pl-top` son de hojas de familia que llegan con ella (C9b): acá se ven sin
// ellas; `dp-top`, con la del depósito (C9a).
import { useState } from 'preact/hooks';
import { useNarrow } from '../../../../../platform/view/space/narrow.ts';
import { Button } from '../../../ui/button/Button.tsx';
import { Chip, Chips } from '../../../ui/chip/Chip.tsx';
import { Select } from '../../../ui/field/Select.tsx';
import { ListTopBar } from '../../../ui/list-top-bar/ListTopBar.tsx';
import { Search } from '../../../ui/search/Search.tsx';
import { Segmented } from '../../../ui/segmented/Segmented.tsx';
import { StatPill } from '../../../ui/stat/StatPill.tsx';
import { none } from '../../sample.ts';
import { help, key, note } from './list-common.tsx';

function Toolbar() {
  // vista: el filtro elegido de la muestra.
  const [chip, setChip] = useState('debt');
  const pick = (which: string) => () => setChip(chip === which ? '' : which);
  return (
    <ListTopBar look="toolbar" end={<span class="asof">Saldos de las 12:40</span>}>
      <Search
        label="Nombre, teléfono o CUIT"
        value=""
        onInput={none}
        size="lg"
        hint="↑ ↓"
        shortcut={key('find')}
      />
      <Chips>
        <Chip onPress={pick('debt')} selected={chip === 'debt'}>
          Con deuda
        </Chip>
        <Chip onPress={pick('late')} selected={chip === 'late'}>
          Atrasados
        </Chip>
      </Chips>
    </ListTopBar>
  );
}

function DepotTop() {
  // vista: la vista elegida de la muestra.
  const [open, setOpen] = useState(true);
  return (
    <ListTopBar
      look="dp-top"
      end={
        <span class="quiet">
          <b>11</b> un. para reclamar
        </span>
      }
    >
      <Search label="Buscá un producto o proveedor" value="" onInput={none} size="lg" />
      <Segmented
        options={[
          { value: 'open', label: 'Abiertos', selected: open, count: 6 },
          { value: 'closed', label: 'Cerrados', selected: !open },
        ]}
        onChoose={(value) => setOpen(value === 'open')}
      />
      {help('Cómo funciona', 'Lo fallado se reclama al proveedor.')}
    </ListTopBar>
  );
}

function ListsTop() {
  return (
    <ListTopBar
      look="pl-top"
      end={
        <div class="stats">
          <StatPill label="En espera" value={2} tone="urgent" icon="clock" onPress={none} />
          <StatPill label="No se pudo leer" value={2} tone="error" icon="file-x" onPress={none} />
        </div>
      }
    >
      <Search label="Buscá un proveedor" value="" onInput={none} size="lg" hint="/" />
      {help('Cómo funciona', 'Cada proveedor manda su lista.')}
    </ListTopBar>
  );
}

function FiltersTop() {
  // vista: el tipo elegido de la muestra.
  const [type, setType] = useState('');
  return (
    <ListTopBar
      look="filters"
      end={
        <>
          <span class="quiet">8 avisos sin terminar</span>
          {help('Cómo se usa', 'Los filtros se suman.')}
          <Button look="plain" size="sm" icon="x" doing="Sacando" onPress={() => setType('')}>
            Sacar los filtros
          </Button>
        </>
      }
    >
      {/* El campo sin rótulo de la maqueta (all-tickets): la caja se nombra sola. */}
      <div class="field">
        <Select
          label="Tipo"
          options={[
            { value: '', label: 'Los dos tipos' },
            { value: 'bug', label: 'Algo anda mal' },
            { value: 'idea', label: 'Quiero una mejora' },
          ]}
          value={type}
          onChange={setType}
        />
      </div>
    </ListTopBar>
  );
}

export function ListTopBarSample() {
  if (useNarrow())
    return (
      <div class="kit-showcase-rows">
        <FiltersTop />
        {note('En el celular la barra es la de Anomalías, con `filters`.')}
      </div>
    );
  return (
    <div class="show-keys kit-showcase-rows">
      <Toolbar />
      <DepotTop />
      <ListsTop />
      <FiltersTop />
      {note(
        '«toolbar» y «pl-top» son de las hojas de sus familias (C9b): acá se ven sin ellas; «dp-top», con la del depósito (C9a).',
      )}
    </div>
  );
}
