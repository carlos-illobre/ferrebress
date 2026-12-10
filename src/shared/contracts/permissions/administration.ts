// Los permisos de Administración (Zócalo 06 · R1.4, R23.4; 02 · R9.2), con su grupo. Otros módulos suman
// los suyos al mismo grupo.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const administrationGroup: PermissionGroupDef = {
  id: 'administration',
  name: 'Administración',
  detail: 'Los ajustes de todos, las anomalías, la IA y ARCA',
};

export const administrationPermissions = [
  {
    id: 'settings.change',
    group: 'administration',
    name: 'Cambiar los ajustes',
    explanation:
      'Cambiar en Administración el redondeo, los márgenes rápidos, los ajustes de las listas, los tiempos de la sesión y los días del vínculo, y borrar a mano el archivo de una lista.',
    includes: [],
  },
  {
    id: 'administration.full',
    group: 'administration',
    name: 'Administración completa',
    explanation:
      'Ver y cambiar los demás ajustes, en sus grupos; filtrar las anomalías y ver las revisadas y las cerradas; y las pantallas que la aplicación le suma a Administración.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
