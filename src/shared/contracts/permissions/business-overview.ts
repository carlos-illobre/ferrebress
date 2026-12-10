// Los permisos de la caja y de cómo va el negocio (14 · R1.2, R9.2, R18.3), con sus dos grupos, Caja y
// Negocio. «Ajustar la caja» no lo incluye nadie (02 · E66).
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const cashGroup: PermissionGroupDef = {
  id: 'cash',
  name: 'Caja',
  detail: 'La caja del día, sus movimientos y sus cierres',
};
export const businessGroup: PermissionGroupDef = {
  id: 'business',
  name: 'Negocio',
  detail: 'Cómo va el negocio, la ganancia y los gastos',
};

export const businessOverviewPermissions = [
  {
    id: 'business-overview.close-register',
    group: 'cash',
    name: 'Cerrar la caja',
    explanation:
      'Contar el efectivo y guardar el cierre, y ver y mandar el resumen del cierre que está haciendo.',
    includes: [],
  },
  {
    id: 'business-overview.cash-move',
    group: 'cash',
    name: 'Mover dinero de la caja',
    explanation: 'Anotar un retiro, un gasto o un ingreso, y anularlo hasta el cierre.',
    includes: [],
  },
  {
    id: 'business-overview.closings',
    group: 'cash',
    name: 'Ver los cierres de caja',
    explanation:
      'Ver durante el día todos los movimientos de la caja abierta y cuánto efectivo debería haber; el historial de cierres, con sus diferencias; y mandar el resumen de cualquier cierre.',
    includes: [],
  },
  {
    id: 'business-overview.adjust-register',
    group: 'cash',
    name: 'Ajustar la caja',
    explanation:
      'Anotar un «Ajuste de caja» que corrige un cierre ya guardado, y anularlo hasta el cierre. Incluye «Ver los cierres de caja».',
    includes: ['business-overview.closings'],
  },
  {
    id: 'business-overview.view',
    group: 'business',
    name: 'Ver cómo va el negocio',
    explanation:
      'Ver las ventas, los rankings por unidades y por pesos y lo que no rota, sin importes de costo.',
    includes: [],
  },
  {
    id: 'business-overview.profit',
    group: 'business',
    name: 'Ver la ganancia',
    explanation:
      'Ver además la ganancia, también la del día en «Ventas del día», los gastos y el resultado, el dinero invertido, lo que deben los clientes y «Para el contador». Incluye «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores».',
    includes: ['business-overview.view', 'price-lists.costs', 'purchases.debt'],
  },
  {
    id: 'business-overview.expenses',
    group: 'business',
    name: 'Cargar gastos',
    explanation:
      'Cargar, cambiar y anular los gastos que no salen de la caja, y ver la lista de esos gastos.',
    includes: [],
  },
  {
    id: 'business-overview.full',
    group: 'business',
    name: 'Cómo va el negocio completo',
    explanation:
      'Las pestañas Ventas, Compras, Inventario, Para el contador y Lo que no se vendió; el rango de fechas y la comparación con el año pasado; el gráfico y el resumen en palabras; los gastos de todos los meses y bajar las planillas.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
