// El permiso de trabajar sin conexión (Zócalo 08 · R1.2; 02 · R9.2), con su grupo.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const offlineGroup: PermissionGroupDef = {
  id: 'offline',
  name: 'Sin conexión',
  detail: 'Seguir trabajando cuando se corta internet',
};

export const offlinePermissions = [
  {
    id: 'offline.work',
    group: 'offline',
    name: 'Trabajar sin conexión',
    explanation: 'Prender en su celular la entrada con la huella sin internet, desde Más.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
