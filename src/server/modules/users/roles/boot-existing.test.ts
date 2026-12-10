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

const registries = { catalog, fixedRoles };

// Una instalación de antes de los roles fijos: quien quedó como primer Administrador (sin quién lo
// autorizó, el más viejo), y dos Administradores autorizados por él, uno que ya entró y otro que no.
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
    await migrate(db, [
      {
        schema: 'users',
        migrations: { ...people, '003-roles': addRoles, '004-role-keys': addRoleKeys },
      },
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
