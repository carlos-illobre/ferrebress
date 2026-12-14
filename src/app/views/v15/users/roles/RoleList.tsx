// La lista de roles de la 1.5 (02 · R7.12; maqueta desktop/roles y phone/roles): el buscador y cuántos
// hay; en la computadora, «Nuevo rol» en la cabecera del marco y la tabla; en el celular, el buscador y
// «Nuevo rol» en una fila y una tarjeta por rol. Se filtra mientras se escribe; sin coincidencias, lo
// dice y ofrece crear el rol con lo escrito como nombre.
import {
  type RoleListModel,
  rolesTexts as t,
  useRoleList,
} from '../../../../modules/users/model.ts';
import { privateProps } from '../../../../platform/view/private.ts';
import { useNarrow } from '../../../../platform/view/space/narrow.ts';
import { ScreenActions } from '../../frame/index.ts';
import { Button } from '../../ui/button/Button.tsx';
import { Card } from '../../ui/card/Card.tsx';
import { Empty } from '../../ui/empty/Empty.tsx';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Search } from '../../ui/search/Search.tsx';
import { RoleCard } from './RoleCard.tsx';
import { RoleRow } from './RoleRow.tsx';

type List = { list: RoleListModel };

function NewRole({ list }: List) {
  return (
    <Button
      look="primary"
      icon="plus"
      iconSize="s"
      doing={t.newRole}
      shortcut={{ screen: 'users-roles', command: 'newRole' }}
      onPress={() => list.openNew()}
      disabled={!list.online}
    >
      {t.newRole}
    </Button>
  );
}

function CreateNamed({ list }: List) {
  return (
    <Button
      look="dark"
      icon="plus"
      iconSize="s"
      doing={t.createNamed(list.wanted)}
      onPress={() => list.openNew({ name: list.wanted })}
      disabled={!list.online}
    >
      <span {...privateProps()}>{t.createNamed(list.wanted)}</span>
    </Button>
  );
}

// Sin coincidencias, en la computadora: el vacío propio de Roles (`roles-empty`).
function Nothing({ list }: List) {
  return (
    <div class="roles-empty">
      <div
        class="badge"
        style="width:56px;height:56px;border-radius:16px;background:var(--sunken);display:grid;place-items:center"
      >
        <Icon name="search" size="l" />
      </div>
      <div class="t-section" style="color:var(--ink)" {...privateProps()}>
        {t.noneMatch(list.wanted)}
      </div>
      <p style="margin:0">{t.searchedIn}</p>
      <CreateNamed list={list} />
    </div>
  );
}

function Desk({ list }: List) {
  return (
    <div class="roles-list fade-in">
      <ScreenActions>
        <NewRole list={list} />
      </ScreenActions>
      <div class="roles-top">
        <Search
          size="lg"
          label={t.searchWide}
          value={list.query}
          onInput={list.setQuery}
          private
          keys={{ autofocus: true, slash: true, clear: true }}
        />
        <span class="t-detail">{list.total}</span>
      </div>
      <Card bare className="roles-table">
        <div class="roles-head" aria-hidden="true">
          <span />
          <span>{t.columns.role}</span>
          <span>{t.columns.permissions}</span>
          <span>{t.columns.people}</span>
          <span>{t.columns.who}</span>
          <span />
        </div>
        <div class="roles-rows">
          {list.rows.length === 0 ? (
            <Nothing list={list} />
          ) : (
            list.rows.map((row, index) => (
              <RoleRow
                key={row.role.id}
                row={row}
                first={index === 0}
                open={() => list.openRole(row.role.id)}
              />
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

function Phone({ list }: List) {
  return (
    <>
      <div class="ro-bar">
        <Search
          label={t.searchWide}
          placeholder={t.searchNarrow}
          value={list.query}
          onInput={list.setQuery}
          clear={{ label: t.clearSearch, onPress: () => list.setQuery('') }}
          private
          keys={{ slash: true, clear: true }}
        />
        <NewRole list={list} />
      </div>
      <div class="ro-total">{list.total}</div>
      <div>
        {list.rows.length === 0 ? (
          <Card bare>
            <Empty
              icon="search-x"
              title={t.noneMatch(list.wanted)}
              action={<CreateNamed list={list} />}
            />
          </Card>
        ) : (
          list.rows.map((row) => (
            <RoleCard key={row.role.id} row={row} open={() => list.openRole(row.role.id)} />
          ))
        )}
      </div>
    </>
  );
}

export function RoleList() {
  const list = useRoleList();
  return useNarrow() ? <Phone list={list} /> : <Desk list={list} />;
}
