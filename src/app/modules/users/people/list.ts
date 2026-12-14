// Lo que dibuja la pestaña Usuarios de la 1.5 (02 · R3.1, R3.2, R8.1; maqueta v15 desktop/users y
// phone/users), resuelto para la vista: los filtros con sus cuentas, el filtro por rol solo con
// «Administrar roles», y la lista en sus grupos (la propia sola arriba, las activas y las dadas de baja),
// cada persona con lo que dice su renglón. Sin pantallas: la tarjeta, en card.ts.
import type { RoleSummary } from '@ferrebress/shared/contracts/roles';
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { dateOf } from '../../../platform/time.ts';
import { counts, type Filter, initialsOf, sinceOf } from '../logic.ts';
import { texts } from '../texts.ts';
import { peopleTexts as t } from './texts.ts';

export type ListSeen = {
  people: PersonRow[];
  shown: PersonRow[];
  roles: RoleSummary[];
  filter: Filter;
  search: string;
  role: string | undefined;
  selected: string | undefined;
  // Con «Administrar roles» (02 · R8.1): el filtro por rol.
  byRole: boolean;
  narrow: boolean;
  now: number;
};

export const rolesOf = (person: PersonRow, roles: readonly RoleSummary[]) =>
  roles.filter((role) => person.roleIds.includes(role.id));

// Lo que dice el renglón de una persona (R3.1, R3.2): una dada de baja se ve tachada, sin leer la letra
// chica; sin nombre, se dice; cuándo entró por última vez, o que todavía no.
export function rowOf(person: PersonRow, seen: ListSeen) {
  const noName = person.displayName === person.email;
  return {
    id: person.id,
    initials: initialsOf(person),
    off: !person.active,
    name: person.displayName,
    self: person.self,
    email: noName ? undefined : person.email,
    noName: noName ? (seen.narrow ? t.noNameNarrow : t.noName) : undefined,
    roles: rolesOf(person, seen.roles).map((role) => ({ id: role.id, name: role.name })),
    last:
      person.lastSignInAt === null
        ? { never: true, text: texts.neverSignedIn }
        : { never: false, text: texts.signedIn(sinceOf(person.lastSignInAt, seen.now)) },
    offSince:
      person.deactivatedAt === null
        ? undefined
        : t.offSince(dateOf(person.deactivatedAt, seen.now)),
    // Solo si tiene alguna, y si vienen: con «Cortar sesiones y huellas» (R5.1).
    sessions: person.sessions || undefined,
    phones: person.phones || undefined,
    open: person.id === seen.selected,
  };
}

export type PersonRowView = ReturnType<typeof rowOf>;

// La propia, sola y sin título; después «Activas» y «Dadas de baja», sin los grupos vacíos.
function groupsOf(rows: PersonRowView[]) {
  return [
    { id: 'self', title: undefined, people: rows.filter((one) => one.self) },
    { id: 'active', title: t.groups.active, people: rows.filter((one) => !one.self && !one.off) },
    { id: 'off', title: t.groups.off, people: rows.filter((one) => !one.self && one.off) },
  ].filter((group) => group.people.length > 0);
}

const filterIds = ['all', 'active', 'off'] as const;

// Lo que está puesto, para verlo y sacarlo de un toque en el celular.
function activeOf(seen: ListSeen) {
  const role = seen.roles.find((one) => one.id === seen.role);
  const searched = seen.search.trim();
  return [
    ...(searched ? [{ id: 'search' as const, label: t.searched(searched) }] : []),
    ...(role ? [{ id: 'role' as const, label: role.name }] : []),
    ...(seen.filter === 'never' ? [{ id: 'never' as const, label: t.never }] : []),
  ];
}

export function listOf(seen: ListSeen) {
  const n = counts(seen.people);
  const rows = seen.shown.map((one) => rowOf(one, seen));
  return {
    filters: filterIds.map((id) => ({
      id,
      label: t.filters[id],
      count: n[id],
      selected: seen.filter === id,
    })),
    // Quienes no entraron todavía: la cuenta y su filtro, plegados (constitución XV).
    never: { count: n.never, on: seen.filter === 'never' },
    roleSelect: seen.byRole
      ? {
          value: seen.role ?? '',
          options: [
            { value: '', label: t.allRoles },
            ...seen.roles.map((one) => ({ value: one.id, label: one.name })),
          ],
          chips: seen.roles.map((one) => ({
            id: one.id,
            name: one.name,
            count: seen.people.filter((person) => person.roleIds.includes(one.id)).length,
            selected: seen.role === one.id,
          })),
        }
      : undefined,
    groups: groupsOf(rows),
    empty: rows.length === 0,
    found: t.found(rows.length),
    active: activeOf(seen),
  };
}

export type ListView = ReturnType<typeof listOf>;
