// La pestaña Usuarios en la computadora (02 · R3.1, R5.7, R8.1; maqueta desktop/users): «Se perdió un
// celular» y «Autorizar a alguien» en la cabecera del marco; a la izquierda, el buscador, Todas · Activas
// · De baja, el filtro por rol (con «Administrar roles»), quienes no entraron todavía (plegado) y la lista
// por grupos; a la derecha, la tarjeta de la elegida.
import {
  type PeopleModel,
  type PersonRowView,
  peopleTexts as t,
  texts,
} from '../../../../modules/users/model.ts';
import { ScreenActions } from '../../frame/index.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Chip, Chips } from '../../ui/chip/Chip.tsx';
import { Disclosure } from '../../ui/disclosure/Disclosure.tsx';
import { Select } from '../../ui/field/Select.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Search } from '../../ui/search/Search.tsx';
import { DeskCard } from './DeskCard.tsx';
import { DeskRow } from './rows.tsx';

type Model = { people: PeopleModel };

function HeadButtons({ people }: Model) {
  return (
    <ScreenActions>
      {people.may.cut && (
        <Button
          look="plain"
          size="sm"
          icon="smartphone"
          doing={texts.lost}
          shortcut={{ screen: 'users', command: 'lost' }}
          onPress={people.lost}
          disabled={!people.online}
        >
          {texts.lost}
        </Button>
      )}
      {people.may.authorize && (
        <Button
          look="primary"
          icon="user-plus"
          doing={texts.authorize}
          shortcut={{ screen: 'users', command: 'authorize' }}
          onPress={people.authorize}
          disabled={!people.online}
        >
          {texts.authorize}
        </Button>
      )}
    </ScreenActions>
  );
}

// Lo que pide una regla y la maqueta no dibuja (constitución XV): cuántas no entraron todavía y verlas
// solas, plegado.
export function Never({ people }: Model) {
  const { never } = people.list;
  return (
    <Disclosure summary={t.never} value={never.count} open={never.on}>
      <Chip selected={never.on} count={never.count} onPress={people.toggleNever}>
        {t.neverFilter}
      </Chip>
    </Disclosure>
  );
}

function Filters({ people }: Model) {
  const { filters, roleSelect } = people.list;
  return (
    <div class="people-filters">
      <Chips>
        {filters.map((one) => (
          <Chip
            key={one.id}
            selected={one.selected}
            count={one.count}
            onPress={() => people.setFilter(one.id)}
          >
            {one.label}
          </Chip>
        ))}
      </Chips>
      {roleSelect && (
        <Select
          label={t.roleLabel}
          options={roleSelect.options}
          value={roleSelect.value}
          onChange={people.setRole}
        />
      )}
    </div>
  );
}

function List({ people }: Model) {
  const { list } = people;
  if (list.empty)
    return (
      <div class="people-empty">
        <Icon name="search" size="l" />
        <div class="t-row">{t.nobody}</div>
        <Button size="sm" doing={t.clearFilters} onPress={people.clearAll}>
          {t.clearFilters}
        </Button>
      </div>
    );
  return (
    <>
      {list.groups.map((group) => (
        <section key={group.id} aria-label={group.title ?? texts.you}>
          {group.title && <div class="people-group">{group.title}</div>}
          {group.people.map((one: PersonRowView) => (
            <DeskRow key={one.id} row={one} open={() => people.select(one.id)} />
          ))}
        </section>
      ))}
    </>
  );
}

export function Desk({ people }: Model) {
  return (
    <div class="users">
      <HeadButtons people={people} />
      <div class="people-col">
        <Search
          label={t.searchLabel}
          placeholder={t.search}
          value={people.search}
          onInput={people.setSearch}
          private
          keys={{ autofocus: true, slash: true, clear: true }}
        />
        <Filters people={people} />
        <Never people={people} />
        <section class="card people-list" aria-label={t.list}>
          <List people={people} />
        </section>
      </div>
      <DeskCard people={people} />
    </div>
  );
}
