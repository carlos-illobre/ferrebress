// Los permisos de los conteos (16 · R1.2, R10.1), en el grupo Depósito. Contar se hace en la pestaña
// Conteos, por eso «Contar stock» incluye «Conteos».
import type { PermissionDef } from './permission-catalog/create-permission-catalog.ts';

export const stockCountsPermissions = [
  {
    id: 'stock-counts.count',
    group: 'stock',
    name: 'Contar stock',
    explanation:
      'Crear, renombrar, ordenar y borrar sectores; ponerle el sector a un producto; empezar un conteo, contar y descartar un conteo abierto. Incluye «Conteos».',
    includes: ['stock-counts.use'],
  },
  {
    id: 'stock-counts.use',
    group: 'stock',
    name: 'Conteos',
    explanation: 'Ver la pestaña Conteos y contar ahí. Sin él, el stock se corrige a mano.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
