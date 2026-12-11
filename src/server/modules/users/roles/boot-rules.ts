// Las reglas del arranque de los roles (users.md § 25.3; ADR-027), sin la base: qué roles fijos
// tienen que existir, qué permisos le quedan a cada rol y a quién le toca el Superadministrador al pasar
// a los roles fijos (02 · R7.10). Es genérico: los permisos y los fijos de la aplicación se los dan.

// Un permiso del catálogo, con lo que incluye ya cerrado (directo y encadenado).
export type CatalogPermission = {
  readonly id: string;
  readonly superadmin?: boolean;
  readonly includes: readonly string[];
};

export type FixedRoleSeed = {
  readonly key: string;
  readonly name: string;
  readonly description: string;
  readonly permissions: readonly string[];
};

export type RoleNow = {
  readonly id: string;
  readonly key: string | null;
  readonly permissions: readonly string[];
};

// Alguien que podría recibir el Superadministrador: si es quien quedó como primer Administrador, si
// sigue activo, si ya entró y si tiene el rol Administrador.
export type Candidate = {
  readonly id: string;
  readonly first: boolean;
  readonly active: boolean;
  readonly signedIn: boolean;
  readonly admin: boolean;
};

const sorted = (ids: Iterable<string>) => [...new Set(ids)].sort();

// Lo de la lista más lo que incluye cada uno; lo que ya no está en el catálogo se queda (02 · R9.6).
function withIncluded(ids: readonly string[], permissions: readonly CatalogPermission[]) {
  const includes = new Map(permissions.map((one) => [one.id, one.includes]));
  return sorted(ids.flatMap((id) => [id, ...(includes.get(id) ?? [])]));
}

const superadminIds = (permissions: readonly CatalogPermission[]) =>
  permissions.filter((one) => one.superadmin).map((one) => one.id);

// Los permisos del Administrador: todos salvo los del Superadministrador (Zócalo 02 · R7.4).
export const adminPermissionsOf = (permissions: readonly CatalogPermission[]) =>
  sorted(permissions.filter((one) => !one.superadmin).map((one) => one.id));

// Los roles fijos, en el orden en que se muestran: los dos de users y los de la aplicación, cada uno
// con lo que incluye.
export function fixedRoleSeeds(
  permissions: readonly CatalogPermission[],
  own: readonly FixedRoleSeed[],
): FixedRoleSeed[] {
  return [
    {
      key: 'superadmin',
      name: 'Superadministrador',
      description: 'Todo, también la clave de la IA y el certificado de ARCA',
      permissions: sorted(permissions.map((one) => one.id)),
    },
    {
      key: 'admin',
      name: 'Administrador',
      description: 'Todo, salvo la clave de la IA y el certificado de ARCA',
      permissions: adminPermissionsOf(permissions),
    },
    ...own.map((role) => ({ ...role, permissions: withIncluded(role.permissions, permissions) })),
  ];
}

// Los permisos de un rol después del arranque: `withNew` con los permisos nuevos que le tocan (al
// Superadministrador todos; al Administrador, los que no son del Superadministrador; a los demás,
// ninguno), y `settled` además con lo que incluyen y lo cerrado: lo del Superadministrador solo lo
// tiene él, y él tiene todo el catálogo, también lo que no es nuevo (Zócalo 02 · R7.15).
export function settledPermissions(
  role: RoleNow,
  newly: readonly string[],
  permissions: readonly CatalogPermission[],
) {
  const only = superadminIds(permissions);
  const gained =
    role.key === 'superadmin'
      ? newly
      : role.key === 'admin'
        ? newly.filter((id) => !only.includes(id))
        : [];
  const withNew = sorted([...role.permissions, ...gained]);
  const included = withIncluded(withNew, permissions);
  const settled =
    role.key === 'superadmin'
      ? sorted([...included, ...permissions.map((one) => one.id)])
      : included.filter((id) => !only.includes(id));
  return { withNew, settled };
}

// 02 · R7.10: quien quedó como primer Administrador, si sigue activo; si no, las personas activas con
// el rol Administrador que ya entraron.
export function superadminHeirs(people: readonly Candidate[]): string[] {
  const first = people.find((one) => one.first);
  if (first?.active) return [first.id];
  return people.filter((one) => one.active && one.signedIn && one.admin).map((one) => one.id);
}
