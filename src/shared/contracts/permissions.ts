// Los permisos que usa hoy la aplicación (02 · R7.1), con su nombre y qué deja hacer, agrupados por
// parte de la aplicación. La comparten el servidor (que controla cada pedido) y la aplicación (que
// muestra solo lo que se puede usar). Los nombres, las explicaciones y lo que incluye cada uno salen del
// catálogo que declara cada módulo (ADR-027): esta lista solo elige cuáles se usan hasta que E1a.13 la
// borre y todos usen el catálogo.
import { catalog } from '../assembly/permissions.ts';
import { administrationGroup } from './permissions/administration.ts';
import { catalogGroup } from './permissions/catalog.ts';
import { offlineGroup } from './permissions/offline.ts';
import { usersGroup } from './permissions/users.ts';

export const permissionGroups = {
  users: usersGroup,
  offline: offlineGroup,
  catalog: catalogGroup,
  administration: administrationGroup,
} as const;

export type PermissionGroup = keyof typeof permissionGroups;

const todayIds = [
  'users.view',
  'users.manage',
  'users.cut',
  'roles.manage',
  'audit-log.view',
  'offline.work',
  'settings.change',
  'anomalies.review',
  'price-lists.costs',
  'price-lists.suppliers',
  'price-lists.load',
  'catalog.margins',
  'catalog.products',
] as const;

export type PermissionId = (typeof todayIds)[number];

export type Permission = {
  readonly id: PermissionId;
  readonly group: PermissionGroup;
  readonly name: string;
  readonly explanation: string;
  readonly includes: readonly PermissionId[];
};

// Mientras el armado le suma «Ver costos» a «Ver quién hizo qué» (hasta E1a.23), la explicación lo dice.
const explanationOverrides: Partial<Record<PermissionId, string>> = {
  'audit-log.view':
    'Abrir Quién hizo qué y ver todas las acciones de todos, con su detalle. Incluye «Ver las personas» y «Ver costos»: las acciones muestran costos y márgenes.',
};

export const permissions: readonly Permission[] = todayIds.map((id) => {
  const one = catalog.permissionOf(id);
  return {
    id,
    group: one.group as PermissionGroup,
    name: one.name,
    explanation: explanationOverrides[id] ?? one.explanation,
    includes: one.includes as readonly PermissionId[],
  };
});

const byId = new Map<string, Permission>(permissions.map((one) => [one.id, one]));

export const permissionIds: PermissionId[] = [...todayIds];

export const isPermission = (value: unknown): value is PermissionId =>
  typeof value === 'string' && byId.has(value);

export const permissionOf = (id: PermissionId): Permission => byId.get(id) as Permission;

// Lo elegido más lo que eso incluye, sin repetir y en orden: así se guarda un rol (02 · R7.1).
export const withIncluded = (ids: readonly PermissionId[]): PermissionId[] =>
  catalog.withIncluded(ids) as PermissionId[];
