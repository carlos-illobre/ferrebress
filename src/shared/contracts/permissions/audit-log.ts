// El permiso de Quién hizo qué (Zócalo 05 · R3.1), en el grupo de Usuarios. No incluye ningún permiso de
// ver de la aplicación: los importes que no se pueden ver se tapan (05 · R3.1, R3.2).
import type { PermissionDef } from './permission-catalog/create-permission-catalog.ts';

export const auditLogPermissions = [
  {
    id: 'audit-log.view',
    group: 'users',
    name: 'Ver quién hizo qué',
    explanation:
      'Abrir Quién hizo qué y ver todas las acciones de todos, con su detalle. Incluye «Ver las personas».',
    includes: ['users.view'],
  },
] as const satisfies readonly PermissionDef[];
