// Las tablas de los roles y sus columnas (diseño de 02, § 15), para leerlas y escribirlas.
import { sql } from 'kysely';
import type { DB } from '../tables.generated.ts';

export type RolesTables = Pick<
  DB,
  | 'users.users'
  | 'users.roles'
  | 'users.role_permissions'
  | 'users.user_roles'
  | 'users.known_permissions'
>;

// `system`: es un rol fijo (tiene clave, users.md § 25.2), que no se borra; `superadmin`: es el
// Superadministrador, el único con sus permisos propios (02 · R7.15, R7.16).
export type Role = {
  id: string;
  name: string;
  description: string | null;
  system: boolean;
  superadmin: boolean;
  version: number;
};

export const roleColumns = [
  'id',
  'name',
  'description',
  sql<boolean>`key is not null`.as('system'),
  sql<boolean>`coalesce(key = 'superadmin', false)`.as('superadmin'),
  'version',
] as const;

// El orden en que se muestran los roles: el Superadministrador, el Administrador, los demás fijos y
// después los del negocio, cada grupo por nombre (02 · E82).
export const shownOrder = (table: string) => {
  const key = sql.ref(`${table}.key`);
  return sql`case ${key} when 'superadmin' then 0 when 'admin' then 1 else 2 end, ${key} is null,
    lower(${sql.ref(`${table}.name`)})`;
};
