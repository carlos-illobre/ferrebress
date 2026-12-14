// Lo que dibujan los roles de una persona en la 1.5 (02 · R3.3, R7.5, R7.14; maqueta desktop/users y
// phone/users), resuelto para cualquier vista: cada rol con su ícono, cuántos permisos da y, si no se
// puede tocar, por qué; lo que suma y lo que pierde con el cambio; y en el celular, cuánto puede de cada
// parte de la aplicación.
import {
  catalog,
  type PermissionId,
} from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { RoleRow, RoleSummary } from '@ferrebress/shared/contracts/roles';
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import type { IconName } from '../../../platform/view/icon-name.ts';
import { groupIcon } from '../../frame/index.ts';
import { iconOf } from '../roles/lines.ts';
import { sheetTexts as t } from './texts.ts';

// Lo que da cada rol; mientras no llegaron los roles, nada.
const permissionsOf = (roleRows: readonly RoleRow[] | undefined, ids: readonly string[]) =>
  new Set<PermissionId>(
    (roleRows ?? []).filter((role) => ids.includes(role.id)).flatMap((role) => role.permissions),
  );

// Los roles que no se tocan y por qué: los que tienen lo cerrado (R7.14; al autorizar, sin `person`,
// solo se dan) y, en la tarjeta propia, el Superadministrador, que se lo saca otra persona (R7.15).
export function locksOf(
  closed: ReadonlySet<string>,
  roleRows: readonly RoleRow[] | undefined,
  person?: PersonRow,
) {
  const why = person ? t.closedWhy : t.closedGive;
  const locks = new Map<string, string>([...closed].map((id) => [id, why]));
  const own = (roleRows ?? []).find((role) => role.superadmin);
  if (person?.self && own && person.roleIds.includes(own.id) && !closed.has(own.id))
    locks.set(own.id, t.selfWhy);
  return locks;
}

export type RoleOption = {
  id: string;
  name: string;
  description: string | null;
  icon: IconName;
  count: string;
  on: boolean;
  lock: string | undefined;
};

export function roleOptions(
  roles: readonly RoleSummary[],
  roleRows: readonly RoleRow[] | undefined,
  chosen: readonly string[],
  locks: ReadonlyMap<string, string>,
): RoleOption[] {
  return roles.map((role) => {
    const row = roleRows?.find((one) => one.id === role.id);
    return {
      id: role.id,
      name: role.name,
      description: role.description,
      icon: row ? iconOf(row) : 'user-round',
      count: t.permissions(row?.permissions.length ?? 0),
      on: chosen.includes(role.id),
      lock: locks.get(role.id),
    };
  });
}

// Los primeros `shown` nombres y cuántos más quedan.
const firstNames = (ids: PermissionId[], shown: number) => ({
  names: ids.slice(0, shown).map((id) => catalog.permissionOf(id).name),
  more: ids.length > shown ? t.more(ids.length - shown) : undefined,
});

const managing: string[] = ['roles.manage', 'users.manage'];
const ownLossOf = (lose: PermissionId[]) => {
  const lost = lose.find((id) => managing.includes(id));
  return lost && catalog.permissionOf(lost).name;
};

// «Con este cambio»: lo que suma, lo que pierde y con cuántos queda (`shown`: cuántos nombres entran).
export function changeOf(
  roleRows: readonly RoleRow[] | undefined,
  had: readonly string[],
  chosen: readonly string[],
  shown: number,
) {
  const before = permissionsOf(roleRows, had);
  const after = permissionsOf(roleRows, chosen);
  const gain = [...after].filter((id) => !before.has(id));
  const lose = [...before].filter((id) => !after.has(id));
  return {
    gain: { count: gain.length, ...firstNames(gain, shown) },
    lose: { count: lose.length, ...firstNames(lose, shown) },
    total: after.size,
    // Sacarse a sí misma lo que la deja administrar (R7.5): lo tiene que hacer otra persona.
    ownLoss: ownLossOf(lose),
  };
}

// En el celular, «Lo que puede»: de cada parte, cuántos de sus permisos le dan los roles elegidos.
export function groupsOf(roleRows: readonly RoleRow[] | undefined, chosen: readonly string[]) {
  const after = permissionsOf(roleRows, chosen);
  return catalog.groups.map((group) => {
    const all = catalog.permissions.filter((one) => one.group === group.id);
    const has = all.filter((one) => after.has(one.id)).length;
    return {
      id: group.id,
      name: group.name,
      icon: groupIcon(group.id),
      has,
      of: t.of(has, all.length),
      // Cada parte del catálogo tiene al menos un permiso.
      share: has / all.length,
    };
  });
}

// «Igual que alguien»: las otras activas que ya entraron (mientras no llegó la lista, nadie).
export const othersOf = (people: readonly PersonRow[] | undefined, except: string | null) =>
  (people ?? []).filter((one) => one.id !== except && one.active && !one.neverSignedIn);

// El correo que no se puede usar, junto al campo (R3.3): si ya está cargado, de quién es.
export function emailProblem(
  problem: string | undefined,
  email: string,
  people: readonly PersonRow[] | undefined,
  except?: string,
) {
  if (!problem) return undefined;
  if (problem !== 'email-taken') return t.badEmail;
  const plain = email.trim().toLowerCase();
  const owner = people?.find((one) => one.id !== except && one.email.toLowerCase() === plain);
  return owner ? t.taken(owner.displayName, !owner.active) : t.takenSomeone;
}
