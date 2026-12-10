// Las consultas del arranque de los roles (users.md § 25.3): una cantidad fija por arranque, haya los
// roles y los permisos que haya. Bloquear, leer los roles, anotar los permisos nuevos, crear los fijos
// que faltan, escribir lo que cambió y darle el Superadministrador a quien le toca (02 · R7.10).
import { type Kysely, sql } from 'kysely';
import type { Candidate, FixedRoleSeed, RoleNow } from './boot-rules.ts';
import { type RolesTables, shownOrder } from './tables.ts';

type Db = Kysely<RolesTables>;

export type RoleRead = RoleNow & { name: string; description: string | null };
export type Heir = Candidate & { roles: string[] };

type Granting = readonly { id: string; permissions: readonly string[] }[];

// Los permisos de esos roles, en una sentencia; sin ninguno, no inserta nada.
const insertPermissions = async (db: Db, roles: Granting) => {
  const pairs = roles.flatMap((role) => role.permissions.map((one) => [role.id, one] as const));
  await sql`insert into users.role_permissions (role_id, permission)
    select * from unnest(${pairs.map(([id]) => id)}::uuid[], ${pairs.map(([, one]) => one)}::text[])`.execute(
    db,
  );
};

// Los roles y sus permisos.
const bootRolesData = (db: Db) => ({
  // La fila del Superadministrador: el bloqueo de lo que puede dejar sin quien administre (§ 19).
  lock: async () => {
    await sql`select id from users.roles where key = 'superadmin' for update`.execute(db);
  },

  roles: async (): Promise<RoleRead[]> =>
    (
      await sql<RoleRead>`select r.id, r.key, r.name, r.description,
          array(select rp.permission from users.role_permissions rp
            where rp.role_id = r.id order by 1) as permissions
        from users.roles r order by ${shownOrder('r')}`.execute(db)
    ).rows,

  // Los permisos que el sistema todavía no conocía, ya anotados.
  learn: async (ids: readonly string[]): Promise<string[]> =>
    (
      await db
        .insertInto('users.known_permissions')
        .values(ids.map((permission) => ({ permission })))
        .onConflict((oc) => oc.column('permission').doNothing())
        .returning('permission')
        .execute()
    )
      .map((row) => row.permission)
      .sort(),

  // Los fijos que faltan; un rol del negocio con su nombre lo conserva, con «(anterior)».
  createRoles: async (seeds: readonly (FixedRoleSeed & { id: string })[]) => {
    const names = seeds.map((seed) => seed.name.toLowerCase());
    await sql`update users.roles set name = name || ' (anterior)'
      where key is null and lower(name) = any(${names}::text[])`.execute(db);
    await db
      .insertInto('users.roles')
      .values(seeds.map(({ id, key, name, description }) => ({ id, key, name, description })))
      .execute();
    await insertPermissions(db, seeds);
  },

  // Los permisos de los roles que cambiaron.
  setPermissions: async (roles: Granting) => {
    const ids = roles.map((role) => role.id);
    await db.deleteFrom('users.role_permissions').where('role_id', 'in', ids).execute();
    await insertPermissions(db, roles);
  },
});

// A quién le toca el Superadministrador (02 · R7.10).
const bootHeirsData = (db: Db) => ({
  // Las personas, con sus roles, solo si nadie tiene el Superadministrador. Quien quedó como primer
  // Administrador es la más vieja que nadie autorizó: la cargó el comando de la instalación (R1.2).
  heirCandidates: async (): Promise<Heir[]> =>
    (
      await sql<Heir>`select u.id, u.active,
          (u.google_subject is not null or u.last_sign_in_at is not null) as "signedIn",
          exists(select 1 from users.user_roles ur join users.roles r on r.id = ur.role_id
            where ur.user_id = u.id and r.key = 'admin') as admin,
          coalesce(u.id = (select f.id from users.users f where f.authorized_by is null
            order by f.created_at, f.id limit 1), false) as first,
          array(select r.name from users.user_roles ur join users.roles r on r.id = ur.role_id
            where ur.user_id = u.id order by r.name) as roles
        from users.users u
        where not exists (select 1 from users.user_roles ur join users.roles r on r.id = ur.role_id
          where r.key = 'superadmin')
        order by u.created_at, u.id`.execute(db)
    ).rows,

  // Les da el rol y sube su versión, así un cambio que se pensó antes no lo pisa (§ 19).
  give: async (roleId: string, userIds: readonly string[]) => {
    await sql`insert into users.user_roles (user_id, role_id)
      select p, ${roleId}::uuid from unnest(${userIds}::uuid[]) as p`.execute(db);
    await sql`update users.users set version = version + 1
      where id = any(${userIds}::uuid[])`.execute(db);
  },
});

export const bootData = (db: Db) => ({ ...bootRolesData(db), ...bootHeirsData(db) });

export type BootData = ReturnType<typeof bootData>;
