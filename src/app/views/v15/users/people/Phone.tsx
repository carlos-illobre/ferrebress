// La pestaña Usuarios en el celular (02 · R3.1, R5.7; maqueta phone/users): «Buscar usuario» en la
// cabecera, que abre la hoja con el buscador y los filtros; Todas · Activas · De baja con sus cuentas; «Se
// perdió un celular», una fila de una línea arriba de la lista; lo buscado y el rol puestos, para sacarlos
// de un toque; la lista por grupos; y «Autorizar a alguien» en la barra de abajo. Tocar a alguien abre su
// tarjeta en una página que entra de costado.
import { type PeopleModel, peopleTexts as t, texts } from '../../../../modules/users/model.ts';
import { ScreenActions, ScreenBar } from '../../frame/index.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Card } from '../../ui/card/Card.tsx';
import { Chip } from '../../ui/chip/Chip.tsx';
import { Empty } from '../../ui/empty/Empty.tsx';
import { Tile } from '../../ui/figure/Tile.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Stat } from '../../ui/stat/Stat.tsx';
import { FindSheet } from './FindSheet.tsx';
import { PhoneCard } from './PhoneCard.tsx';
import { PhoneRow } from './rows.tsx';

type Model = { people: PeopleModel };

function Counts({ people }: Model) {
  return (
    <div class="us-counts">
      {people.list.filters.map((one) => (
        <Stat
          key={one.id}
          label={one.label}
          value={one.count}
          selected={one.selected}
          onPress={() => people.setFilter(one.id)}
        />
      ))}
    </div>
  );
}

function Lost({ people }: Model) {
  if (!people.may.cut) return null;
  return (
    <button type="button" class="us-lost" onClick={people.lost} disabled={!people.online}>
      <Tile icon="smartphone" />
      <span>
        <b>{texts.lost}</b>
      </span>
      <Icon name="chevron-right" className="chev" />
    </button>
  );
}

// Lo buscado, el rol y quienes no entraron, si están puestos: cada uno se saca de un toque.
function Active({ people }: Model) {
  const { active } = people.list;
  if (active.length === 0) return null;
  return (
    <div class="us-active-filters">
      {active.map((one) => (
        <Chip key={one.id} selected onPress={() => people.clear(one.id)}>
          {one.label}
          <Icon name="x" size="s" />
        </Chip>
      ))}
    </div>
  );
}

function List({ people }: Model) {
  const { list } = people;
  if (list.empty)
    return (
      <Card bare>
        <Empty
          icon="search-x"
          title={t.nobody}
          action={
            <Button doing={t.clearFilters} onPress={people.clearAll}>
              {t.clearFilters}
            </Button>
          }
        />
      </Card>
    );
  return (
    <>
      {list.groups.map((group) => (
        <section key={group.id} aria-label={group.title ?? texts.you}>
          {group.title && (
            <div class="section-title">
              {group.title} <span class="t-detail">{group.people.length}</span>
            </div>
          )}
          <div class="list" style={group.title ? undefined : 'margin-top:12px'}>
            {group.people.map((one) => (
              <PhoneRow key={one.id} row={one} open={() => people.select(one.id)} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

export function Phone({ people }: Model) {
  return (
    <>
      <ScreenActions>
        <Button
          look="soft"
          size="sm"
          icon="search"
          label={t.find}
          doing={t.find}
          onPress={people.find}
        />
      </ScreenActions>
      <Counts people={people} />
      <Lost people={people} />
      <Active people={people} />
      <List people={people} />
      <ScreenBar>
        {people.may.authorize && (
          <Button
            look="primary"
            size="lg"
            block
            icon="user-plus"
            doing={texts.authorize}
            onPress={people.authorize}
            disabled={!people.online}
          >
            {texts.authorize}
          </Button>
        )}
      </ScreenBar>
      {people.card && <PhoneCard people={people} card={people.card} />}
      {people.finding && <FindSheet people={people} />}
    </>
  );
}
