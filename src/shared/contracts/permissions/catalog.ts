// Los permisos del catálogo de productos (07 · R4.3, R10.4, R16.1, R17.2), con el grupo Catálogo, que comparte
// con las listas de precios.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const catalogGroup: PermissionGroupDef = {
  id: 'catalog',
  name: 'Catálogo',
  detail: 'Los productos, los proveedores y sus listas',
};

export const catalogPermissions = [
  {
    id: 'catalog.margins',
    group: 'catalog',
    name: 'Cambiar márgenes',
    explanation:
      'Elegir el margen de cada producto, que forma su precio de venta, y el proveedor en uso. Incluye «Ver costos»: quien elige un margen ve el costo sobre el que lo pone.',
    includes: ['price-lists.costs'],
  },
  {
    id: 'catalog.products',
    group: 'catalog',
    name: 'Cambiar los datos de un producto',
    explanation:
      'Cambiar la unidad, el IVA, el código de barras, la foto, el mínimo y «Viene de a N» de un producto, y armar combos.',
    includes: [],
  },
  {
    id: 'catalog.merge',
    group: 'catalog',
    name: 'Unir productos',
    explanation:
      'Pedir «Buscar duplicados», contestar una sugerencia, unir y separar. Incluye «Duplicados e historia» y «Ver costos».',
    includes: ['catalog.duplicates', 'price-lists.costs'],
  },
  {
    id: 'catalog.duplicates',
    group: 'catalog',
    name: 'Duplicados e historia',
    explanation:
      'Ver la pestaña Duplicados, la historia de cada producto y los proveedores de un producto unido, y buscar con una foto.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
