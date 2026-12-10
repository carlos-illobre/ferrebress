// Las claves de los roles fijos (users.md § 25.2): el rol del sistema pasa a ser `admin`, se crea el
// Superadministrador y la marca `system` deja de existir.
import { type Kysely, sql } from 'kysely';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { inMemoryUrl, migrate, openDatabase } from '../../../platform/storage/db.ts';
import { createUsers } from './001-users.ts';
import { addPeople } from './002-people.ts';
import { addRoles } from './003-roles.ts';
import { addRoleKeys } from './004-role-keys.ts';

describe('las claves de los roles fijos', () => {
  let db: Kysely<unknown>;
  const before = { '001-users': createUsers, '002-people': addPeople, '003-roles': addRoles };
  beforeAll(async () => {
    db = await openDatabase(inMemoryUrl);
    await migrate(db, [{ schema: 'users', migrations: before }]);
    // Un rol del negocio que ya se llamaba como el nuevo.
    await sql`insert into users.roles (id, name) values (gen_random_uuid(), 'superadministrador')`.execute(
      db,
    );
    await migrate(db, [
      { schema: 'users', migrations: { ...before, '004-role-keys': addRoleKeys } },
    ]);
  });
  afterAll(() => db.destroy());

  it('el Administrador queda con su clave, se crea el Superadministrador y el del negocio queda como «(anterior)»', async () => {
    const { rows } = await sql<{ name: string; key: string | null }>`
      select name, key from users.roles order by lower(name)`.execute(db);
    expect(rows).toEqual([
      { name: 'Administrador', key: 'admin' },
      { name: 'Superadministrador', key: 'superadmin' },
      { name: 'superadministrador (anterior)', key: null },
    ]);
  });

  it('una clave no se repite, y la marca `system` ya no está', async () => {
    const twice = sql`insert into users.roles (id, name, key)
      values (gen_random_uuid(), 'Otro', 'admin')`.execute(db);
    await expect(twice).rejects.toThrow();
    const { rows } = await sql`select column_name from information_schema.columns
      where table_schema = 'users' and table_name = 'roles' and column_name = 'system'`.execute(db);
    expect(rows).toEqual([]);
  });
});
