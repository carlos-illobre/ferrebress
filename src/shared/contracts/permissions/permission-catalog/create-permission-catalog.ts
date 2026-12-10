// Junta los permisos que declara cada módulo en un solo catálogo (ADR-027): cierra lo que incluye cada
// uno, también encadenado, y falla al arrancar si algo no cierra, así un error de declaración nunca llega
// a un rol guardado. Es genérico: no sabe qué permisos ni qué grupos hay; se los da el armado.

export type PermissionDef<Id extends string = string> = {
  readonly id: Id;
  readonly group: string;
  readonly name: string;
  readonly explanation: string;
  readonly includes: readonly string[];
  // Solo lo tiene el Superadministrador (Zócalo 02 · R7.4).
  readonly superadmin?: boolean;
  // Un «Para vos»: prende algo entero para quien lo tiene (02 · R9.5).
  readonly personal?: boolean;
};

// `detail` es la línea que acompaña al grupo en la pantalla del rol, en la computadora.
export type PermissionGroupDef = {
  readonly id: string;
  readonly name: string;
  readonly detail?: string;
};

// Lo que incluye, ya cerrado: directo y encadenado, en el orden en que se encuentra.
export type ClosedPermission<Id extends string> = Omit<PermissionDef<Id>, 'includes'> & {
  readonly includes: readonly Id[];
};

export type PermissionCatalog<Id extends string> = {
  readonly groups: readonly PermissionGroupDef[];
  // En el orden de los grupos y, dentro de cada uno, en el de `order` o, si no tiene, en el de la lista
  // del armado.
  readonly permissions: readonly ClosedPermission<Id>[];
  isPermission(value: unknown): value is Id;
  permissionOf(id: Id): ClosedPermission<Id>;
  // Lo elegido más lo que eso incluye, sin repetir y en orden: así se guarda un rol (02 · R7.1).
  withIncluded(ids: readonly Id[]): Id[];
};

type Options = {
  // El orden de la lista es el orden en que se muestran los grupos (02 · E66).
  readonly groups: readonly PermissionGroupDef[];
  // Una inclusión sobre un permiso de otro módulo, que declara quien la necesita.
  readonly extends?: Readonly<Record<string, readonly string[]>>;
  // El orden en que se muestran los permisos de un grupo que declaran varios módulos (02 · R7.1): nombra
  // una vez a cada uno de sus permisos.
  readonly order?: Readonly<Record<string, readonly string[]>>;
};

const fail = (problem: string): never => {
  throw new Error(`El catálogo de permisos no cierra: ${problem}`);
};

// Lo que incluye cada uno directo: lo suyo más lo que le suman otros módulos, todo existente.
function directIncludes(defs: readonly PermissionDef[], extra: Options['extends'] = {}) {
  const direct = new Map<string, readonly string[]>();
  for (const one of defs) {
    if (direct.has(one.id)) fail(`«${one.id}» está repetido`);
    direct.set(one.id, one.includes);
  }
  for (const [id, more] of Object.entries(extra)) {
    const own = direct.get(id) ?? fail(`«${id}» recibe inclusiones y no existe`);
    direct.set(id, [...own, ...more]);
  }
  for (const [id, includes] of direct) {
    const missing = includes.find((included) => !direct.has(included));
    if (missing) fail(`«${id}» incluye «${missing}», que no existe`);
  }
  return direct;
}

function closeIncludes(direct: ReadonlyMap<string, readonly string[]>) {
  const closed = new Map<string, string[]>();
  const close = (id: string, path: readonly string[]): string[] => {
    if (path.includes(id)) fail(`ciclo: ${[...path, id].join(' → ')}`);
    const known = closed.get(id);
    if (known) return known;
    const deeper = (included: string) => [included, ...close(included, [...path, id])];
    const all = [...new Set((direct.get(id) as readonly string[]).flatMap(deeper))];
    closed.set(id, all);
    return all;
  };
  for (const id of direct.keys()) close(id, []);
  return closed;
}

function checkClosed(
  defs: readonly PermissionDef[],
  closed: ReadonlyMap<string, string[]>,
  groups: Options['groups'],
) {
  const superadmins = new Set(defs.filter((one) => one.superadmin).map((one) => one.id));
  for (const one of defs) {
    if (!groups.some((group) => group.id === one.group))
      fail(`«${one.id}» es del grupo «${one.group}», que no está`);
    const superadmin = one.superadmin
      ? undefined
      : closed.get(one.id)?.find((id) => superadmins.has(id));
    if (superadmin)
      fail(`«${one.id}» no es del Superadministrador e incluye «${superadmin}», que sí`);
  }
}

function checkOrder(defs: readonly PermissionDef[], order: Options['order'] = {}) {
  for (const [group, ids] of Object.entries(order)) {
    const own = defs.filter((one) => one.group === group).map((one) => one.id);
    const once = new Set(ids).size === ids.length && ids.length === own.length;
    if (!once || own.some((id) => !ids.includes(id)))
      fail(`el orden de «${group}» no nombra una vez a cada uno de sus permisos`);
  }
}

// La posición de un permiso: su grupo y, dentro de él, su lugar en el orden del grupo o en la lista.
function rankOf(defs: readonly PermissionDef[], options: Options) {
  const groupOrder = options.groups.map((group) => group.id);
  return (one: PermissionDef) => {
    const within = options.order?.[one.group]?.indexOf(one.id) ?? defs.indexOf(one);
    return groupOrder.indexOf(one.group) * defs.length + within;
  };
}

export function createPermissionCatalog<Id extends string>(
  defs: readonly PermissionDef<Id>[],
  options: Options,
): PermissionCatalog<Id> {
  const closed = closeIncludes(directIncludes(defs, options.extends));
  checkClosed(defs, closed, options.groups);
  checkOrder(defs, options.order);
  const rank = rankOf(defs, options);
  const permissions = [...defs]
    .sort((a, b) => rank(a) - rank(b))
    .map((one) => ({ ...one, includes: closed.get(one.id) as Id[] }));
  const closedById = new Map<string, ClosedPermission<Id>>(permissions.map((one) => [one.id, one]));
  const permissionOf = (id: Id) => closedById.get(id) as ClosedPermission<Id>;
  return {
    groups: options.groups,
    permissions,
    isPermission: (value): value is Id => typeof value === 'string' && closedById.has(value),
    permissionOf,
    withIncluded: (ids) =>
      [...new Set(ids.flatMap((id) => [id, ...permissionOf(id).includes]))].sort(),
  };
}
