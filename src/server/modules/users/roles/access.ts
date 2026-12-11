// Lo que users sabe de los permisos de cada persona (diseño de 02, §§ 16 y 17): los de una persona
// activa (la unión de sus roles), guardados en memoria hasta que cambian; si una persona tiene más
// que otra (R7.11); los roles de cada una para las pastillas (R3.1); quiénes tienen un permiso y
// quiénes lo dan («Sin permiso», R7.7; lo cerrado, 02 · R7.14). Lo que cambia los roles al arrancar está en boot.ts.
import {
  catalog,
  type PermissionId,
} from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { HoldersResponse, RoleSummary } from '@ferrebress/shared/contracts/roles';
import type { Kysely } from 'kysely';
import { createGuardedMemory } from '../../../platform/memory.ts';
import type { Platform } from '../../../platform/modules.ts';
import { displayName } from '../rules.ts';
import { type RolesTables, rolesData } from './data.ts';
import { outranks } from './rules.ts';

export function createAccess(platform: Platform) {
  const data = () => rolesData(platform.db as Kysely<RolesTables>);
  const memory = createGuardedMemory<string, PermissionId[]>();
  const permissionsOf = (userId: string): Promise<PermissionId[]> =>
    memory.load(userId, async () =>
      (await data().permissionsOf(userId, true)).filter(catalog.isPermission),
    );

  platform.events.on(
    'users.permissions-changed',
    async ({ userIds }) =>
      () =>
        memory.forget(userIds),
  );

  return {
    permissionsOf,

    // R7.11: la persona `target` tiene algún permiso que `asking` no tiene. Con los roles que tiene,
    // también si está dada de baja (dar de alta).
    async outranks(asking: string, target: string): Promise<boolean> {
      return outranks(
        (await data().permissionsOf(target, false)).filter(catalog.isPermission),
        await permissionsOf(asking),
      );
    },

    outranking: async (asking: string, userIds: readonly string[]) =>
      outranking(await permissionsOf(asking), await data().permissionsOfMany(userIds)),

    rolesForList: () => rolesForList(data()),
    holders: (permission: string, names: Names) => holdersOf(data(), permission, names),
    // Solo los nombres de los roles que tienen el permiso, sin personas (06 · R1.2).
    roleNamesWith: async (permission: PermissionId): Promise<string[]> => {
      const [roles, granting] = await Promise.all([data().roles(), data().rolePermissions()]);
      const having = new Set(
        granting.filter((row) => row.permission === permission).map((row) => row.roleId),
      );
      return roles.filter((role) => having.has(role.id)).map((role) => role.name);
    },
  };
}

type Data = ReturnType<typeof rolesData>;
type Names = Map<string, Parameters<typeof displayName>[0]>;

// De esas personas, las que tienen algún permiso que no está en `mine` (R7.11).
function outranking(mine: readonly string[], rows: { userId: string; permission: string }[]) {
  return new Set(rows.filter((row) => !mine.includes(row.permission)).map((row) => row.userId));
}

// Los roles para las pastillas y el filtro (R3.1).
async function rolesForList(data: Data): Promise<RoleSummary[]> {
  return (await data.roles()).map(({ id, name, description }) => ({ id, name, description }));
}

// «Sin permiso» (R7.7): solo nombres de personas activas, nunca correos.
async function holdersOf(data: Data, permission: string, names: Names): Promise<HoldersResponse> {
  const [roles, granting, holders] = await Promise.all([
    data.roles(),
    data.rolePermissions(),
    data.userRoles(true),
  ]);
  const nameOf = (userId: string) => {
    const user = names.get(userId);
    return user && (user.name ?? user.googleName) ? displayName(user) : 'Sin nombre';
  };
  // Cada persona una vez, aunque dos tengan el mismo nombre.
  const peopleWith = (allowed: (roleId: string) => boolean) =>
    [...new Set(holders.filter((row) => allowed(row.roleId)).map((row) => row.userId))].map(nameOf);
  const rolesWith = (wanted: string) =>
    new Set(granting.filter((row) => row.permission === wanted).map((row) => row.roleId));
  const having = rolesWith(permission);
  return {
    roles: roles
      .filter((role) => having.has(role.id))
      .map((role) => ({
        id: role.id,
        name: role.name,
        people: peopleWith((id) => id === role.id),
      })),
    grantedBy: grantorsOf(
      holders,
      rolesWith('roles.manage'),
      closed(permission) ? having : undefined,
    ).map(nameOf),
  };
}

const closed = (permission: string) =>
  catalog.permissions.some((one) => one.id === permission && one.superadmin);

// Quiénes lo pueden dar: quien tiene «Administrar roles» y, si es del Superadministrador, también ese
// permiso, aunque le venga de otro rol (02 · R7.14). Cada persona una vez.
function grantorsOf(
  holders: readonly { userId: string; roleId: string }[],
  managing: ReadonlySet<string>,
  closedBy: ReadonlySet<string> | undefined,
): string[] {
  const rolesOf = (userId: string) =>
    holders.filter((row) => row.userId === userId).map((row) => row.roleId);
  const gives = (userId: string) => {
    const roles = rolesOf(userId);
    return (
      roles.some((id) => managing.has(id)) && (!closedBy || roles.some((id) => closedBy.has(id)))
    );
  };
  return [...new Set(holders.map((row) => row.userId))].filter(gives);
}

export type Access = ReturnType<typeof createAccess>;
