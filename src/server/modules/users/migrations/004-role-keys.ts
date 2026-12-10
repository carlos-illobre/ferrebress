// Las claves de los roles fijos (users.md § 25.2; ADR-027): el arranque los busca por su clave, nunca
// por el nombre, que el negocio puede cambiar. El rol del sistema pasa a `admin`, la marca `system` se
// borra y se crea el Superadministrador, que bloquea lo que puede dejar sin quien administre (§ 19).
// A quién se le da al pasar lo decide el arranque de los roles (02 · R7.10), que lo anota.
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';

export const addRoleKeys: Migration = {
  async up(db: Kysely<unknown>) {
    await sql`alter table users.roles add column key text`.execute(db);
    await sql`create unique index roles_key on users.roles (key)`.execute(db);
    await sql`update users.roles set key = 'admin' where system`.execute(db);
    // Con la columna se va su índice, el del único rol del sistema.
    await sql`alter table users.roles drop column system`.execute(db);
    // Un rol del negocio que ya tenía el nombre lo conserva, con «(anterior)».
    await sql`update users.roles set name = name || ' (anterior)'
      where key is null and lower(name) = 'superadministrador'`.execute(db);
    await sql`insert into users.roles (id, name, description, key) values (gen_random_uuid(),
      'Superadministrador', 'Todo, también la clave de la IA y el certificado de ARCA',
      'superadmin')`.execute(db);
  },
};
