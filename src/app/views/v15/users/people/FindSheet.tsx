// «Buscar usuario» en el celular (02 · R3.1, R8.1; maqueta phone/users `find`): una hoja con el buscador,
// Todas · Activas · De baja, quienes no entraron todavía (plegado), el filtro por rol con cuántas personas
// tiene cada uno (con «Administrar roles») y cuántas quedan. «Sacar los filtros» vuelve a todas; «Ver»
// cierra la hoja. La lista de atrás cambia mientras se escribe.
import { type PeopleModel, peopleTexts as t } from '../../../../modules/users/model.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Chip, Chips } from '../../ui/chip/Chip.tsx';
import { Search } from '../../ui/search/Search.tsx';
import { Segmented } from '../../ui/segmented/Segmented.tsx';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import { Never } from './Desk.tsx';

type Model = { people: PeopleModel };

function Roles({ people }: Model) {
  const select = people.list.roleSelect;
  if (!select) return null;
  return (
    <div>
      <div class="section-title" style="margin-top:0">
        {t.role}
      </div>
      <Chips>
        <Chip selected={select.value === ''} onPress={() => people.setRole('')}>
          {t.allRoles}
        </Chip>
        {select.chips.map((one) => (
          <Chip
            key={one.id}
            selected={one.selected}
            count={one.count}
            onPress={() => people.setRole(one.id)}
          >
            {one.name}
          </Chip>
        ))}
      </Chips>
    </div>
  );
}

export function FindSheet({ people }: Model) {
  const close = people.closeFind;
  return (
    <Sheet
      title={t.find}
      icon="search"
      size="tall"
      onClose={close}
      foot={
        <>
          <Button
            look="plain"
            doing={t.clearFilters}
            onPress={() => {
              people.clearAll();
              close();
            }}
          >
            {t.clearFilters}
          </Button>
          <Button look="primary" doing={t.see} onPress={close}>
            {t.see}
          </Button>
        </>
      }
    >
      <div class="find">
        <Search
          label={t.searchLabel}
          placeholder={t.searchNarrow}
          value={people.search}
          onInput={people.setSearch}
          clear={{ label: t.clearSearch, onPress: () => people.setSearch('') }}
          private
          keys={{ clear: true }}
        />
        <div>
          <div class="section-title" style="margin-top:0">
            {t.show}
          </div>
          <Segmented
            block
            options={people.list.filters.map((one) => ({
              value: one.id,
              label: one.label,
              selected: one.selected,
            }))}
            onChoose={people.setFilter}
          />
        </div>
        <Never people={people} />
        <Roles people={people} />
        <div class="t-detail">{people.list.found}</div>
      </div>
    </Sheet>
  );
}
