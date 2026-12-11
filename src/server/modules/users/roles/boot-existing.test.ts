import { catalog } from '@ferrebress/shared/assembly/permissions';
import { fixedRoles } from '@ferrebress/shared/assembly/roles';
import { type Kysely, sql } from 'kysely';
import { describe, expect, it } from 'vitest';
import { createEvents } from '../../../platform/events.ts';
import type { Platform } from '../../../platform/modules.ts';
import { inMemoryUrl, migrate, openDatabase } from '../../../platform/storage/db.ts';
import { createUsers } from '../migrations/001-users.ts';
import { addPeople } from '../migrations/002-people.ts';
import { addRoles } from '../migrations/003-roles.ts';
import { addRoleKeys } from '../migrations/004-role-keys.ts';
import { bootRoles } from './boot.ts';
import { adminPermissionsOf } from './boot-rules.ts';

const registries = { catalog, fixedRoles };

// Una instalación de antes de los roles fijos, como la dejó el arranque de entonces: todo el catálogo
// ya conocido, el Administrador con todo menos lo del Superadministrador y un rol del negocio que se
// llama como el fijo nuevo. Quien quedó como primer Administrador (sin quién lo autorizó, el más
// viejo), y dos Administradores autorizados por él, uno que ya entró y otro que no.
describe('al pasar a los roles fijos una instalación con personas (02 · R7.10)', () => {
  const first = '00000000-0000-7000-8000-000000000001';
  const entered = '00000000-0000-7000-8000-000000000002';
  const never = '00000000-0000-7000-8000-000000000003';
  const recorded: { type: string; actor: unknown; targets?: { id: string }[] }[] = [];

  // Lo que el arranque usa de la plataforma, sobre esa base.
  const platformOn = (db: Kysely<unknown>) =>
    ({
      db,
      events: createEvents(),
      clock: { now: () => new Date('2026-12-01T12:00:00Z') },
      audit: { record: (event: (typeof recorded)[number]) => void recorded.push(event) },
    }) as unknown as Platform;

  async function installation(firstActive: boolean) {
    const db = await openDatabase<unknown>(inMemoryUrl);
    const people = { '001-users': createUsers, '002-people': addPeople };
    await migrate(db, [{ schema: 'users', migrations: people }]);
    await sql`insert into users.users (id, email, active, authorized_by, created_at, last_sign_in_at) values
      (${first}, 'primero@example.com', ${firstActive}, null, '2026-01-01', '2026-01-01'),
      (${entered}, 'entro@example.com', true, ${first}, '2026-02-01', '2026-02-01'),
      (${never}, 'nunca@example.com', true, ${first}, '2026-02-02', null)`.execute(db);
    const roles = { ...people, '003-roles': addRoles };
    await migrate(db, [{ schema: 'users', migrations: roles }]);
    const ids = catalog.permissions.map((one) => one.id);
    await sql`insert into users.known_permissions (permission)
      select * from unnest(${ids}::text[])`.execute(db);
    await sql`insert into users.role_permissions (role_id, permission)
      select r.id, p from users.roles r, unnest(${adminPermissionsOf(catalog.permissions)}::text[]) p
      where r.system`.execute(db);
    await sql`insert into users.roles (id, name) values (gen_random_uuid(), 'superadministrador')`.execute(
      db,
    );
    await migrate(db, [
      { schema: 'users', migrations: { ...roles, '004-role-keys': addRoleKeys } },
    ]);
    await bootRoles(platformOn(db), registries);
    return db;
  }

  const superadmins = async (db: Kysely<unknown>) =>
    (
      await sql<{ id: string }>`select ur.user_id as id from users.user_roles ur
        join users.roles r on r.id = ur.role_id where r.key = 'superadmin' order by 1`.execute(db)
    ).rows.map((row) => row.id);
  const roleNames = async (db: Kysely<unknown>, id: string) =>
    (
      await sql<{ name: string }>`select r.name from users.user_roles ur
        join users.roles r on r.id = ur.role_id where ur.user_id = ${id} order by 1`.execute(db)
    ).rows.map((row) => row.name);

  const permissionsOf = async (db: Kysely<unknown>, key: string) =>
    (
      await sql<{ permission: string }>`select rp.permission from users.role_permissions rp
        join users.roles r on r.id = rp.role_id where r.key = ${key} order by 1`.execute(db)
    ).rows.map((row) => row.permission);

  it('el Superadministrador queda con todo el catálogo y el Administrador con todo menos lo suyo (Zócalo 02 · R7.15)', async () => {
    const db = await installation(true);
    expect(await permissionsOf(db, 'superadmin')).toEqual(
      catalog.permissions.map((one) => one.id).sort(),
    );
    expect(await permissionsOf(db, 'admin')).toEqual(adminPermissionsOf(catalog.permissions));
    await db.destroy();
  });

  it('el rol del negocio que se llamaba como el Superadministrador queda como «(anterior)»', async () => {
    const db = await installation(true);
    const { rows } = await sql<{ name: string; key: string | null }>`
      select name, key from users.roles where lower(name) like 'superadministrador%'
      order by lower(name)`.execute(db);
    expect(rows).toEqual([
      { name: 'Superadministrador', key: 'superadmin' },
      { name: 'superadministrador (anterior)', key: null },
    ]);
    await db.destroy();
  });

  it('02 · E97: con el primer Administrador activo, solo él recibe el Superadministrador y los demás quedan con Administrador', async () => {
    recorded.length = 0;
    const db = await installation(true);
    expect(await superadmins(db)).toEqual([first]);
    expect(await roleNames(db, entered)).toEqual(['Administrador']);
    expect(await roleNames(db, never)).toEqual(['Administrador']);
    expect(recorded.filter((one) => one.type === 'user.roles-changed')).toEqual([
      expect.objectContaining({
        actor: { kind: 'system' },
        targets: [expect.objectContaining({ id: first })],
      }),
    ]);
    // Correrlo otra vez no cambia nada.
    recorded.length = 0;
    await bootRoles(platformOn(db), registries);
    expect(recorded).toEqual([]);
    await db.destroy();
  });

  it('02 · E98: con el primer Administrador dado de baja, lo recibe solo el Administrador activo que ya entró', async () => {
    const db = await installation(false);
    expect(await superadmins(db)).toEqual([entered]);
    expect(await roleNames(db, never)).toEqual(['Administrador']);
    await db.destroy();
  });
});
