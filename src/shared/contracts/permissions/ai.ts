// Los permisos de la IA (Zócalo 10 · R2.4, R4.1; 02 · R9.2), en el grupo Administración. La clave es solo
// del Superadministrador.
import type { PermissionDef } from './permission-catalog/create-permission-catalog.ts';

export const aiPermissions = [
  {
    id: 'ai.use',
    group: 'administration',
    name: 'IA',
    explanation: 'La pantalla IA de Administración y todo lo que la persona usa con IA.',
    includes: [],
  },
  {
    id: 'ai.key',
    group: 'administration',
    name: 'Cambiar la clave de la IA',
    explanation: 'Cambiar, quitar y probar la clave de la IA.',
    includes: [],
    superadmin: true,
  },
] as const satisfies readonly PermissionDef[];
