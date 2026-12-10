// El permiso de Mejoras y errores (Zócalo 09 · R1.3). Avisar y ver los avisos propios no pide permiso.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const ticketsGroup: PermissionGroupDef = {
  id: 'tickets',
  name: 'Mejoras y errores',
  detail: 'Los avisos de todos',
};

export const ticketsPermissions = [
  {
    id: 'tickets.handle',
    group: 'tickets',
    name: 'Atender mejoras y errores',
    explanation:
      'Ver los avisos de todos, contestar, cambiar estados, unir repetidos, ver «Errores sin aviso» y bajar avisos en un archivo.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
