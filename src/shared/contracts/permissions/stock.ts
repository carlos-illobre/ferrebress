// El permiso del stock (09 · R1.3), con el grupo Depósito, que comparte con los conteos.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const stockGroup: PermissionGroupDef = {
  id: 'stock',
  name: 'Depósito',
  detail: 'El stock, los fallados y los conteos',
};

export const stockPermissions = [
  {
    id: 'stock.adjust',
    group: 'stock',
    name: 'Ajustar stock',
    explanation:
      'Corregir el stock a mano con «Hay N» y «Sacar N», deshacerlo, cerrar un fallado, entero o en parte, o cambiarle el proveedor, y cerrar un conteo.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
