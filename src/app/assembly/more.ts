// Las opciones de Más (Zócalo 00 · R1.2; frame.md § 7.1). Las pone cada módulo genérico con su
// `moreOption` cuando su pantalla pasa a la 1.5 (Administración en E1a.32, Usuarios y Roles en E1a.39,
// Configuración en E1b): hasta entonces van acá, sin dirección («Pronto»), con el permiso y el texto de
// hoy (`modules/frame/menu.ts`). El marco las ordena. Quién hizo qué ya está en la 1.5 y se baja al
// abrirla (audit-log.md § 10).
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
    // Lo nuevo en Mejoras y errores no suma a Más: no pide hacer algo (Zócalo 00 · R1.9).
    soon('tickets', 'Mejoras y errores', { need: 'session', count: { field: 'n', toPart: false } }),
  ]),
  option('users', 'Usuarios', 'users', 'Quién entra y desde dónde', [
    soon('users', 'Usuarios', { need: 'users.view' }),
    soon('roles', 'Roles', { need: 'roles.manage', screens: ['role'] }),
    auditLog,
  ]),
  option('deviceSettings', 'Configuración', 'settings', 'Lo tuyo, en este dispositivo', [
    soon('deviceSettings', 'Configuración', {
      need: 'session',
      screens: ['device-settings'],
      works: true,
    }),
  ]),
  option('administration', 'Administración', 'sliders-horizontal', 'Ajustes para todos', [
    soon('administration', 'Administración', {
      need: 'session',
      screens: ['administration', 'anomalies'],
      // Las anomalías abiertas: lo único que suma a Más (Zócalo 00 · R1.9, E59).
      count: { field: 'a' },
    }),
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
