// Las claves de los roles fijos (users.md § 25.2; ADR-027): el arranque los busca por su clave, nunca
// por el nombre, que el negocio puede cambiar. El rol del sistema pasa a `admin` y la marca `system` se
// borra. El Superadministrador, con todos sus permisos, lo crea el arranque de los roles, como a
// cualquier fijo que falta, y también decide a quién se le da al pasar (02 · R7.10).
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';

export const addRoleKeys: Migration = {
  async up(db: Kysely<unknown>) {
    await sql`alter table users.roles add column key text`.execute(db);
    await sql`create unique index roles_key on users.roles (key)`.execute(db);
    await sql`update users.roles set key = 'admin' where system`.execute(db);
    // Con la columna se va su índice, el del único rol del sistema.
    await sql`alter table users.roles drop column system`.execute(db);
  },
};
