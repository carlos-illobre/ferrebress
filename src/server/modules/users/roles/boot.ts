// El arranque de los roles (users.md § 25.3; ADR-027), cada vez que arranca el servidor: crea los roles
// fijos que faltan (buscados por su clave), le da los permisos nuevos al Superadministrador y al
// Administrador, le suma a cada rol lo que incluyen los suyos, deja lo del Superadministrador solo en
// él y, al pasar a los roles fijos una instalación con personas, le da el Superadministrador a quien le
// toca (02 · R7.10). Todo en una transacción, bajo el bloqueo de la fila del Superadministrador, y lo
// que cambia queda en Quién hizo qué como hecho por el sistema. Correrlo otra vez no cambia nada.
import type { Kysely } from 'kysely';
import { newId } from '../../../platform/ids.ts';
import type { Platform } from '../../../platform/modules.ts';
import { type BootData, bootData, type Heir, type RoleRead } from './boot-data.ts';
import {
  type CatalogPermission,
  type FixedRoleSeed,
  fixedRoleSeeds,
  settledPermissions,
  superadminHeirs,
} from './boot-rules.ts';
import { roleRecord, shownAs } from './changes.ts';
import type { RolesTables } from './tables.ts';

type BootPlatform = Pick<Platform, 'db' | 'events' | 'audit' | 'clock'>;

// Lo que reciben del armado: el catálogo de permisos y los roles fijos de la aplicación.
export type RoleRegistries = {
  readonly catalog: { readonly permissions: readonly CatalogPermission[] };
  readonly fixedRoles: readonly FixedRoleSeed[];
};

// Un rol cuyos permisos cambió el arranque: con los nuevos y con todo lo de después.
type Settled = RoleRead & { withNew: string[]; settled: string[] };

type Booted = {
  created: (FixedRoleSeed & { id: string })[];
  newly: string[];
  settled: Settled[];
  heirs: Heir[];
};

const same = (one: readonly string[], other: readonly string[]) =>
  one.length === other.length && one.every((id, at) => id === other[at]);

async function createMissing(data: BootData, platform: BootPlatform, seeds: FixedRoleSeed[]) {
  const existing = new Set((await data.roles()).map((role) => role.key));
  const missing = seeds
    .filter((seed) => !existing.has(seed.key))
    .map((seed) => ({ ...seed, id: newId(platform.clock) }));
  if (missing.length > 0) await data.createRoles(missing);
  return missing;
}

// Los roles con lo que les queda; se escriben los que cambiaron.
async function settle(data: BootData, newly: string[], permissions: readonly CatalogPermission[]) {
  const roles = (await data.roles()).map((role) => ({
    ...role,
    ...settledPermissions(role, newly, permissions),
  }));
  const changed = roles.filter((role) => !same(role.settled, role.permissions));
  if (changed.length > 0)
    await data.setPermissions(changed.map((role) => ({ id: role.id, permissions: role.settled })));
  return roles;
}

// 02 · R7.10: solo si nadie lo tiene.
async function giveSuperadmin(data: BootData, roles: readonly RoleRead[]) {
  const people = await data.heirCandidates();
  const heirs = superadminHeirs(people);
  const superadmin = roles.find((role) => role.key === 'superadmin') as RoleRead;
  if (heirs.length > 0) await data.give(superadmin.id, heirs);
  return people.filter((one) => heirs.includes(one.id));
}

export async function bootRoles(platform: BootPlatform, registries: RoleRegistries) {
  const { permissions } = registries.catalog;
  const booted = await platform.events.transaction(platform.db, async (trx, publish) => {
    const data = bootData(trx as Kysely<RolesTables>);
    await data.lock();
    const created = await createMissing(
      data,
      platform,
      fixedRoleSeeds(permissions, registries.fixedRoles),
    );
    const newly = await data.learn(permissions.map((one) => one.id));
    const roles = await settle(data, newly, permissions);
    const heirs = await giveSuperadmin(data, roles);
    const changed = roles.some((role) => !same(role.settled, role.permissions));
    if (created.length + newly.length + heirs.length > 0 || changed)
      await publish('users.permissions-changed', { userIds: 'all' });
    return { created, newly, settled: roles, heirs };
  });
  recordBoot(platform, booted);
}

// Lo que hizo, en Quién hizo qué: los roles creados, los permisos nuevos (una línea), cada rol al que
// lo incluido o lo cerrado le cambió los permisos, y a quién se le dio el Superadministrador.
function recordBoot(platform: BootPlatform, { created, newly, settled, heirs }: Booted) {
  const at = platform.clock.now();
  const actor = { kind: 'system' as const };
  for (const role of created)
    platform.audit.record({
      type: 'role.created',
      at,
      actor,
      ...roleRecord(role.id, null, shownAs(role, role.permissions)),
    });
  if (newly.length > 0)
    platform.audit.record({
      type: 'role.permissions-added',
      at,
      actor,
      data: { permissions: newly },
    });
  for (const role of settled.filter((one) => !same(one.settled, one.withNew)))
    platform.audit.record({
      type: 'role.changed',
      at,
      actor,
      ...roleRecord(role.id, shownAs(role, role.withNew), shownAs(role, role.settled)),
    });
  const superadmin = settled.find((role) => role.key === 'superadmin') as RoleRead;
  for (const heir of heirs)
    platform.audit.record({
      type: 'user.roles-changed',
      at,
      actor,
      targets: [{ kind: 'person', id: heir.id }],
      changes: { roles: { before: heir.roles, after: [...heir.roles, superadmin.name].sort() } },
    });
}
