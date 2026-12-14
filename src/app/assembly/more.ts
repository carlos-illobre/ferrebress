// Las opciones de Más (00 · R1.2; frame.md § 7.1), con el permiso y el texto de hoy
// (`modules/frame/menu.ts`). Una pestaña sin pantalla en la 1.5 va sin dirección («Pronto»: Configuración
// hasta E1b); la que ya la tiene lleva su dirección y su `import()`, y se baja al abrirla: Usuarios y Roles
// (users.md § 22, § 25.7), Quién hizo qué (audit-log.md § 10) y Administración (E1a.32). El marco las
// ordena.
import type { MenuTab, MoreOption } from '../modules/frame/registry/registry.ts';
import { soon } from './menu.ts';

const option = (
  id: string,
  name: string,
  icon: MoreOption['icon'],
  detail: string,
  tabs: MenuTab[],
  extra: Partial<Pick<MoreOption, 'tone' | 'over'>> = {},
): MoreOption => ({
  id,
  name: { short: name, long: name },
  icon,
  detail: { short: detail, long: detail },
  tone: 'neutral',
  ...extra,
  tabs,
});

const administration: MenuTab = {
  id: 'administration',
  name: { short: 'Administración', long: 'Administración' },
  path: '/administration',
  need: 'session',
  screens: ['administration', 'anomalies'],
  // Las anomalías abiertas: lo único que suma a Más (00 · R1.9, E59).
  count: { field: 'a' },
  offline: 'needs-internet',
  lazy: () =>
    import('../views/v15/administration/Administration.tsx').then(
      (loaded) => loaded.Administration,
    ),
};

// La lista de personas y su tarjeta; lo que se abre encima es de la misma pantalla (`users`).
const people: MenuTab = {
  id: 'users',
  name: { short: 'Usuarios', long: 'Usuarios' },
  path: '/users',
  need: 'users.view',
  screens: ['users'],
  offline: 'needs-internet',
  lazy: () => import('../views/v15/users/people/People.tsx').then((loaded) => loaded.People),
};

// Sus pantallas: la lista (`users-roles`) y la de un rol (`role`, con su «¿Descartar…?»).
const roles: MenuTab = {
  id: 'roles',
  name: { short: 'Roles', long: 'Roles' },
  path: '/users/roles',
  need: 'roles.manage',
  screens: ['users-roles', 'role'],
  offline: 'needs-internet',
  lazy: () => import('../views/v15/users/roles/Roles.tsx').then((loaded) => loaded.Roles),
};

const auditLog: MenuTab = {
  id: 'auditLog',
  name: { short: 'Quién hizo qué', long: 'Quién hizo qué' },
  path: '/users/audit-log',
  need: 'audit-log.view',
  screens: ['audit-log', 'audit-tape'],
  offline: 'needs-internet',
  lazy: () => import('../views/v15/audit-log/AuditLog.tsx').then((loaded) => loaded.AuditLog),
};

export const more: MoreOption[] = [
  option('processes', 'Procesos', 'workflow', 'Cómo se trabaja, paso a paso', [
    soon('processes', 'Procesos', { need: 'processes.view' }),
  ]),
  option('tickets', 'Mejoras y errores', 'bug', 'Avisá algo que falla o una idea', [
    // Lo nuevo en Mejoras y errores no suma a Más: no pide hacer algo (00 · R1.9).
    soon('tickets', 'Mejoras y errores', { need: 'session', count: { field: 'n', toPart: false } }),
  ]),
  option('users', 'Usuarios', 'users', 'Quién entra y desde dónde', [people, roles, auditLog]),
  option('deviceSettings', 'Configuración', 'settings', 'Lo tuyo, en este dispositivo', [
    soon('deviceSettings', 'Configuración', {
      need: 'session',
      screens: ['device-settings'],
      works: true,
    }),
  ]),
  option('administration', 'Administración', 'sliders-horizontal', 'Ajustes para todos', [
    administration,
  ]),
  option(
    'manual',
    'Manual',
    'book-open',
    'Cómo se usa Ferrebress',
    [soon('manual', 'Manual', { need: 'session' })],
    { over: true },
  ),
];
