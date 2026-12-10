// El permiso de las anomalías (Zócalo 06 · R9.3), en el grupo Administración.
import type { PermissionDef } from './permission-catalog/create-permission-catalog.ts';

export const anomaliesPermissions = [
  {
    id: 'anomalies.review',
    group: 'administration',
    name: 'Revisar las anomalías',
    explanation:
      'Ver en Administración lo que el sistema encontró y marcarlo revisado o volver a abrirlo.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
