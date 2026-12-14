// Lo que se dice de cada rol en la lista (02 · R7.12), resuelto para cualquier vista: cuántos permisos
// da de cuántos hay, quiénes lo tienen (y cuántas dadas de baja, que no cuentan: E60) y las iniciales
// que entran (con más, las primeras y «+N»).
import { catalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { RoleRow } from '@ferrebress/shared/contracts/roles';
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import type { IconName } from '../../../platform/view/icon-name.ts';
import { initialsOf } from '../logic.ts';
import { activeHolders } from './paths.ts';
import { rolesTexts as t } from './texts.ts';

const face = (one: PersonRow, index: number) => ({ id: one.id, initials: initialsOf(one), index });

// Las iniciales que entran en `max` lugares: las primeras y, si sobran, cuántas más.
export function facesOf(people: readonly PersonRow[], max: number) {
  const room = people.length > max ? max - 1 : max;
  return {
    faces: people.slice(0, room).map(face),
    more: people.length > room ? people.length - room : undefined,
  };
}

// Las primeras `shown` y, aparte, cuántas más (la 1.5: cuatro en la computadora y cinco en el celular).
export function firstFaces(people: readonly PersonRow[], shown: number) {
  return {
    faces: people.slice(0, shown).map(face),
    more: people.length > shown ? people.length - shown : undefined,
  };
}

// El ícono propio de cada rol no está en el modelo (T195): hasta que se decida, el escudo es del
// Superadministrador y la persona, de los demás (lo de un rol nuevo en la maqueta).
export const iconOf = (role: RoleRow): IconName =>
  role.superadmin ? 'shield-check' : 'user-round';

// Cuántas personas lo tienen y, si hay, cuántas dadas de baja lo conservan: «personas · 1 de baja».
function peopleOf(people: PersonRow[], role: RoleRow, active: number) {
  const off = people.filter((one) => !one.active && one.roleIds.includes(role.id)).length;
  const word = t.peopleWord(active);
  return { count: active, line: off > 0 ? `${word} · ${t.offHolders(off)}` : word };
}

export function roleRowLines(role: RoleRow, people: PersonRow[]) {
  const holders = activeHolders(people, role.id);
  const count = role.permissions.length;
  return {
    role,
    permissions: {
      count,
      word: t.permissionsWord(count),
      ofAll: t.ofAll(catalog.permissions.length),
    },
    // Quiénes lo tienen: en la computadora, hasta cuatro círculos; en el celular, dos y el número.
    holders:
      holders.length > 0
        ? {
            count: holders.length,
            text: t.holders(holders.length),
            word: t.peopleWord(holders.length),
            wide: facesOf(holders, 4),
            narrow: facesOf(holders, 2),
          }
        : undefined,
    // La 1.5 (maqueta desktop/roles y phone/roles).
    icon: iconOf(role),
    // Los fijos no se borran (R7.4, R7.15); el Superadministrador, con el candado.
    kept: role.system ? { superadmin: role.superadmin } : undefined,
    people: peopleOf(people, role, holders.length),
    faces: { wide: firstFaces(holders, 4), narrow: firstFaces(holders, 5) },
  };
}

export type RoleRowLines = ReturnType<typeof roleRowLines>;
