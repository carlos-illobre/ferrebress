// Los permisos de Procesos (Zócalo 12 · R1.2), con su grupo.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const processesGroup: PermissionGroupDef = {
  id: 'processes',
  name: 'Procesos',
  detail: 'Cómo se hace cada cosa en el local',
};

export const processesPermissions = [
  {
    id: 'processes.view',
    group: 'processes',
    name: 'Ver procesos',
    explanation: 'Ver los procesos vigentes y bajarlos como imagen o PDF.',
    includes: [],
  },
  {
    id: 'processes.draw',
    group: 'processes',
    name: 'Dibujar procesos',
    explanation:
      'Crear un proceso, cambiarle el nombre, dibujar su borrador, publicarlo, descartar el borrador y borrar el proceso. Incluye «Ver procesos».',
    includes: ['processes.view'],
  },
] as const satisfies readonly PermissionDef[];
