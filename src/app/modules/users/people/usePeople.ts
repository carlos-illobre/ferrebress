// El modelo de la pestaña Usuarios de la 1.5 (02 · R3 a R5; maqueta v15 desktop/users y phone/users), sobre
// el de Usuarios (state.ts): lo que dibuja la lista y la tarjeta, resuelto para el ancho, y lo que hace
// cada botón. Lo que se abre encima (autorizar, «Se perdió un celular», los roles, el nombre, el correo y
// las confirmaciones) lo pide con `open` y lo dibuja quien lo tiene.
import type { PersonRow, PhoneRow, SessionRow } from '@ferrebress/shared/contracts/users';
import { navigate } from '../../../platform/router.ts';
import { useNarrow } from '../../../platform/view/space/narrow.ts';
import { activate, closeSession, remove, removePhone } from '../actions.ts';
import { nowMs } from '../logic.ts';
import { useUsersContext } from '../state.ts';
import { type Act, cardOf, menuOf } from './card.ts';
import { listOf } from './list.ts';

// Configuración, donde cada uno maneja sus sesiones y sus celulares (02 · R5.1; 04 · R6 a R8).
const mine = '/device-settings';

type Users = ReturnType<typeof useUsersContext>;

// Lo que hace cada botón de la tarjeta: borrar y dar de alta, enseguida; lo demás se abre encima.
function runOn(users: Users, person: PersonRow, act: Act) {
  if (act === 'delete') return void remove(users, person);
  if (act === 'activate') return void activate(users, person);
  users.open({ kind: act, person });
}

// Lo buscado y los filtros: ponerlos y sacarlos, de a uno o todos.
function filtersOf(users: Users) {
  return {
    search: users.search,
    setSearch: users.setSearch,
    setFilter: users.setFilter,
    setRole: (id: string) => users.setRole(id || undefined),
    // Quienes no entraron todavía (lo plegado): prenderlo o volver a todas.
    toggleNever: () => users.setFilter(users.filter === 'never' ? 'all' : 'never'),
    clear: (what: 'search' | 'role' | 'never') => {
      if (what === 'search') users.setSearch('');
      else if (what === 'role') users.setRole(undefined);
      else users.setFilter('all');
    },
    clearAll: () => {
      users.setSearch('');
      users.setRole(undefined);
      users.setFilter('all');
    },
  };
}

export function usePeople() {
  const users = useUsersContext();
  const narrow = useNarrow();
  const now = nowMs();
  const { person } = users;
  const seen = { ...users, people: users.people ?? [], narrow, now };
  const card = person && cardOf({ ...seen, person });
  return {
    online: users.online,
    may: users.may,
    list: listOf({
      ...seen,
      selected: users.selected,
      byRole: users.may.roles,
    }),
    card,
    menu: person && menuOf({ person, may: users.may }),
    ...filtersOf(users),
    select: (id: string) => users.select(id),
    back: () => users.select(undefined),
    run: (act: Act) => person && runOn(users, person, act),
    goToMine: () => navigate(mine),
    lost: () => users.open({ kind: 'lost' }),
    authorize: () => users.open({ kind: 'authorize' }),
    find: () => users.open({ kind: 'search' }),
    finding: users.overlay?.kind === 'search',
    closeFind: users.close,
    closeAll: () => person && users.open({ kind: 'close-all', person }),
    closeSession: (session: SessionRow) => person && closeSession(users, person, session),
    removePhone: (phone: PhoneRow) => person && removePhone(users, person, phone),
  };
}

export type PeopleModel = ReturnType<typeof usePeople>;
