// Las consultas de las personas a la base, cada una de una escritura o una lectura. Las que dependen de que nadie
// cambie la fila a la vez llevan la condición en el mismo `where` (diseño de 02, § 5).
import { type Kysely, sql } from 'kysely';
import { shownOrder } from './roles/tables.ts';
import type { User } from './rules.ts';
import type { DB } from './tables.generated.ts';

export type UsersTables = Pick<DB, 'users.users'>;

const columns = [
  'id',
  'email',
  'google_subject as googleSubject',
  'name',
  'google_name as googleName',
  'active',
  'last_sign_in_at as lastSignInAt',
  'authorized_by as authorizedBy',
  'deactivated_at as deactivatedAt',
  'version',
  'created_at as createdAt',
  'roles_changed_by as rolesChangedBy',
  'roles_changed_at as rolesChangedAt',
  // Sus roles (02 · R3.1), que guarda la tabla de los roles; lo que se acaba de guardar en la misma
  // sentencia no se ve.
  sql<string[]>`array(select role_id::text from users.user_roles where user_id = users.id)`.as(
    'roleIds',
  ),
] as const;

// Ya entró (R1.3): tiene la cuenta de Google atada o una entrada anotada.
const signedIn = (table: string) =>
  sql`(${sql.ref(`${table}.google_subject`)} is not null or ${sql.ref(`${table}.last_sign_in_at`)} is not null)`;

// Es el único Superadministrador activo que ya entró (02 · R7.11, R7.15), en la misma consulta
// de la lista: la cuenta de todos se calcula una vez.
const soleSuperadmin = sql<boolean>`users.active and ${signedIn('users')}
  and exists (select 1 from users.user_roles ur join users.roles r on r.id = ur.role_id
    where ur.user_id = users.id and r.key = 'superadmin')
  and (select count(distinct o.id) from users.users o
    join users.user_roles ur on ur.user_id = o.id
    join users.roles r on r.id = ur.role_id
    where r.key = 'superadmin' and o.active and ${signedIn('o')}) = 1`.as('soleSuperadmin');

type Db = Kysely<UsersTables>;
// Quién tiene cada rol, que crea la migración de los roles: para autorizar con sus roles.
type WithRoles = Pick<DB, 'users.users' | 'users.user_roles'>;

// Buscar personas.
function finding(db: Db) {
  const users = () => db.selectFrom('users.users').select(columns);
  return {
    findById: (id: string): Promise<User | undefined> =>
      users().where('id', '=', id).executeTakeFirst(),

    // La lista de Usuarios, con quién es el único Superadministrador.
    findAll: (): Promise<User[]> => users().select(soleSuperadmin).execute(),
    // Si es el único Superadministrador activo, con la cuenta de la lista.
    isSoleSuperadmin: async (id: string): Promise<boolean> =>
      (await users().select(soleSuperadmin).where('id', '=', id).executeTakeFirst())
        ?.soleSuperadmin === true,

    findByIds: (ids: string[]): Promise<User[]> =>
      ids.length === 0 ? Promise.resolve([]) : users().where('id', 'in', ids).execute(),

    // A lo sumo dos filas: la del identificador y la del correo.
    findGoogleCandidates: (subject: string, email: string): Promise<User[]> =>
      users()
        .where((eb) => eb.or([eb('google_subject', '=', subject), eb('email', '=', email)]))
        .execute(),
  };
}

// Lo que escribe entrar: atar la cuenta de Google y anotar la entrada.
function signingIn(db: Db) {
  return {
    // Solo si sigue siendo esa persona, con ese correo y sin cuenta atada: si la borraron o le
    // cambiaron el correo mientras entraba, no toca nada y la entrada se rechaza.
    linkGoogle: async (id: string, email: string, subject: string, googleName: string | null) =>
      (
        await db
          .updateTable('users.users')
          .set({ google_subject: subject, google_name: googleName })
          .where('id', '=', id)
          .where('email', '=', email)
          .where('google_subject', 'is', null)
          .executeTakeFirst()
      ).numUpdatedRows === 1n,

    // Anota la entrada solo si sigue activa, y dice si lo estaba.
    // Devuelve su nombre y su correo, para anotar la entrada (05 · R2.3); si no está activa, nada.
    recordSignIn: (id: string, at: Date) =>
      db
        .updateTable('users.users')
        .set({ last_sign_in_at: at })
        .where('id', '=', id)
        .where('active', '=', true)
        .returning(['name', 'google_name as googleName', 'email'])
        .executeTakeFirst(),

    // La primera persona de una instalación: con la tabla bloqueada, solo si no hay ninguna.
    addFirst: (id: string, email: string, name: string | null): Promise<boolean> =>
      db.transaction().execute(async (trx) => {
        await sql`lock table users.users in exclusive mode`.execute(trx);
        const inserted = await sql`insert into users.users (id, email, name)
          select ${id}, ${email}, ${name} where not exists (select 1 from users.users)`.execute(
          trx,
        );
        if (inserted.numAffectedRows !== 1n) return false;
        // El Superadministrador y el Administrador (users.md § 25.2), que crean las migraciones.
        await sql`insert into users.user_roles (user_id, role_id)
          select ${id}, id from users.roles where key in ('superadmin', 'admin')`.execute(trx);
        return true;
      }),
  };
}

type NewUser = Pick<User, 'id' | 'email' | 'name' | 'authorizedBy'>;

// Con sus roles (R3.3), en una sola sentencia: un rol que no existe la frena entera (la clave
// foránea, `23503`). Devuelve la persona como quedó, o nada si el correo ya estaba.
function insertWithRoles(
  db: Db,
  user: NewUser,
  roleIds: readonly string[],
): Promise<(User & { roleNames: string[] }) | undefined> {
  return (
    (db as Kysely<WithRoles>)
      .with('u', (qb) =>
        qb
          .insertInto('users.users')
          .values({
            id: user.id,
            email: user.email,
            name: user.name,
            authorized_by: user.authorizedBy,
          })
          .onConflict((oc) => oc.column('email').doNothing())
          .returning(columns),
      )
      .with('r', (qb) =>
        qb
          .insertInto('users.user_roles')
          .columns(['user_id', 'role_id'])
          .expression(
            qb
              .selectFrom('u')
              .select(['u.id', sql<string>`unnest(${roleIds}::uuid[])`.as('role_id')]),
          )
          .returning('user_id'),
      )
      .selectFrom('u')
      .selectAll()
      // Los nombres de sus roles, para la auditoría (R6.1).
      .select(
        sql<string[]>`array(select name from users.roles where id = any(${roleIds}::uuid[])
        order by ${shownOrder('users.roles')})`.as('roleNames'),
      )
      .executeTakeFirst()
  );
}

// Autorizar y borrar a alguien (R3.3, R3.7).
function authorizing(db: Db) {
  return {
    insert: (user: NewUser, roleIds: readonly string[]) => insertWithRoles(db, user, roleIds),

    // Borrar, solo si nunca entró (R3.7).
    // Devuelve a quien se borró, para la auditoría (05 · R2.4).
    remove: (id: string, version: number) =>
      db
        .deleteFrom('users.users')
        .where('id', '=', id)
        .where('version', '=', version)
        .where('google_subject', 'is', null)
        .where('last_sign_in_at', 'is', null)
        .returning(columns)
        .executeTakeFirst(),
  };
}

// Cómo era antes del cambio, para la auditoría (05 · R2.5), en la misma sentencia: la subconsulta
// del `returning` ve la fila como estaba antes de actualizarla.
const previous = (id: string) =>
  sql<{ name: string | null; googleName: string | null; email: string }>`(
    select json_build_object('name', name, 'googleName', google_name, 'email', email)
    from users.users where id = ${id})`.as('previous');

// Lo que cambia Usuarios, siempre con la versión que vio quien cambia.
function changing(db: Db) {
  const bump = () => sql<number>`version + 1`;
  return {
    rename: (id: string, version: number, name: string | null) =>
      db
        .updateTable('users.users')
        .set({ name, version: bump() })
        .where('id', '=', id)
        .where('version', '=', version)
        .returning([...columns, previous(id)])
        .executeTakeFirst(),

    // El correo, solo si nunca entró (R3.6).
    changeEmail: (id: string, version: number, email: string, name?: string | null) =>
      db
        .updateTable('users.users')
        .set({ email, ...(name !== undefined && { name }), version: bump() })
        .where('id', '=', id)
        .where('version', '=', version)
        .where('google_subject', 'is', null)
        .where('last_sign_in_at', 'is', null)
        .returning([...columns, previous(id)])
        .executeTakeFirst(),
  };
}

// Dar de alta y de baja: la baja, con las activas bloqueadas.
function status(db: Db) {
  const bump = () => sql<number>`version + 1`;
  return {
    activate: (id: string, version: number) =>
      db
        .updateTable('users.users')
        .set({ active: true, deactivated_at: null, version: bump() })
        .where('id', '=', id)
        .where('version', '=', version)
        .where('active', '=', false)
        .returning(columns)
        .executeTakeFirst(),

    deactivate: (trx: Db, id: string, version: number, at: Date) =>
      trx
        .updateTable('users.users')
        .set({ active: false, deactivated_at: at, version: bump() })
        .where('id', '=', id)
        .where('version', '=', version)
        .where('active', '=', true)
        .returning(columns)
        .executeTakeFirst(),
  };
}

export const usersData = (db: Db) => ({
  ...finding(db),
  ...signingIn(db),
  ...authorizing(db),
  ...changing(db),
  ...status(db),
});
