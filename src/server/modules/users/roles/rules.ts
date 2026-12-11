// Las reglas de los roles, sin tecnología (02 · R7, R1.3; diseño de 02, §§ 16, 19 y 25.5): cómo se
// limpia un nombre o una descripción, quién tiene más permisos que quién, si un cambio da algo, si da
// lo cerrado sin tenerlo, y si deja al sistema sin quien administre o sin Superadministrador.
import { catalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import { cleanText } from '@ferrebress/shared/text/clean';

// Los permisos del Superadministrador (02 · R7.4): lo cerrado.
export const superadminPermissions: readonly string[] = catalog.permissions
  .filter((one) => one.superadmin)
  .map((one) => one.id);

// 02 · R7.14: el primer permiso del Superadministrador que se da y quien lo da no tiene.
export const closedMissing = (granted: readonly string[], asking: readonly string[]) =>
  superadminPermissions.find((id) => granted.includes(id) && !asking.includes(id));

// 02 · R7.15: al rol Superadministrador le faltaría alguno de los suyos.
export const losesOwn = (permissions: readonly string[]): boolean =>
  superadminPermissions.some((id) => !permissions.includes(id));

// Un nombre o una descripción, limpios como cualquier texto que ven otros; vacío es ninguno.
export const cleanRoleText = (text: string | null | undefined, max: number): string | null =>
  cleanText(text, max);

// R7.11: `target` tiene algún permiso que `asking` no tiene.
export const outranks = (target: readonly string[], asking: readonly string[]): boolean =>
  target.some((permission) => !asking.includes(permission));

// R3.8: después hay algún permiso que antes no estaba; dar algo pide confirmar quién es.
export const gives = (before: readonly string[], after: readonly string[]): boolean =>
  after.some((permission) => !before.includes(permission));

// Quién administra, contado en la base: personas activas que ya entraron con cada permiso y con el
// rol Superadministrador, y si quien hace el cambio tiene cada uno.
export type Administration = {
  managers: number;
  roleManagers: number;
  superadmins: number;
  askingManages: boolean;
  askingManagesRoles: boolean;
  askingSuperadmin: boolean;
};

type Holding = 'askingManages' | 'askingManagesRoles' | 'askingSuperadmin';

// Lo que quien hace el cambio tenía y deja de tener.
export const lostByAsking = (before: Administration, after: Administration, what: Holding) =>
  before[what] && !after[what];

// R1.3 y 02 · R7.15: nadie se quita a sí mismo esos permisos ni el rol Superadministrador,
// nunca queda nadie con alguno de esos permisos, y quien tenía el rol no queda sin nadie.
export function administrationProblem(
  before: Administration,
  after: Administration,
): 'self' | 'last-administrator' | 'last-superadmin' | undefined {
  const holdings: Holding[] = ['askingManages', 'askingManagesRoles', 'askingSuperadmin'];
  if (holdings.some((what) => lostByAsking(before, after, what))) return 'self';
  if (after.managers === 0 || after.roleManagers === 0) return 'last-administrator';
  if (before.superadmins > 0 && after.superadmins === 0) return 'last-superadmin';
  return undefined;
}
