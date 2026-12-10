// Menús de prueba para el registro del marco (frame.md § 7.1): un armador de pestañas, partes y
// opciones de Más, Más con las opciones de los módulos genéricos y el menú de la ferretería de 00 ·
// R1.1 y R1.2, con permisos de un catálogo de prueba. El menú de verdad lo registra el armado de la
// aplicación (src/app/assembly/menu.ts); este solo sirve para probar las reglas del marco con él.
import type {
  MenuPart,
  MenuTab,
  MoreOption,
  TabNeed,
} from '../../modules/frame/registry/registry.ts';

const screen = async () => () => null;

// Una pestaña: sin `path` dice «Pronto»; sin `need`, alcanza la sesión.
export const tab = (
  id: string,
  name: string,
  more: { path?: string | null; need?: TabNeed; count?: MenuTab['count'] } = {},
): MenuTab => ({
  id,
  name: { short: name, long: name },
  ...(more.path !== null && { path: more.path ?? `/${id}` }),
  need: more.need ?? 'session',
  screens: [id],
  ...(more.count && { count: more.count }),
  offline: 'needs-internet',
  lazy: screen,
});

export const part = (
  id: string,
  name: string,
  tabs: MenuTab[],
  pinnedBeside?: string,
): MenuPart => ({
  id,
  name: { short: name, long: name },
  icon: 'package',
  ...(pinnedBeside && { pinnedBeside }),
  tabs,
});

export const option = (id: string, name: string, tabs: MenuTab[], over = false): MoreOption => ({
  ...part(id, name, tabs),
  detail: { short: name, long: name },
  tone: 'neutral',
  ...(over && { over }),
});

// Más, con las opciones de los módulos genéricos (Zócalo 00 · R1.2), registradas en otro orden a
// propósito: el marco las ordena.
export const genericMore: MoreOption[] = [
  option('manual', 'Manual', [tab('manual', 'Manual')], true),
  option('users', 'Usuarios', [
    tab('users', 'Usuarios', { need: 'users.view' }),
    tab('roles', 'Roles', { need: 'roles.view' }),
    tab('auditLog', 'Quién hizo qué', { need: 'audit-log.view' }),
  ]),
  option('administration', 'Administración', [
    tab('administration', 'Administración', {
      need: { any: ['settings.view', 'anomalies.review'] },
    }),
  ]),
  option('processes', 'Procesos', [tab('processes', 'Procesos', { path: null })]),
  option('deviceSettings', 'Configuración', [tab('deviceSettings', 'Configuración')]),
  option('tickets', 'Mejoras y errores', [tab('tickets', 'Mejoras y errores', { path: null })]),
];

const full = 'business-overview.full';
const profit = 'business-overview.profit';

// Las seis partes de 00 · R1.1 (Más lo pone el marco), con las pestañas de R1.2 en su orden.
export const hardwareStoreParts: MenuPart[] = [
  part('sell', 'Vender', [
    tab('sell', 'Vender'),
    tab('salesToday', 'Ventas del día'),
    tab('quotes', 'Presupuestos'),
    tab('customerOrders', 'Pedidos de clientes'),
  ]),
  part('cashRegister', 'Caja', [tab('cashRegister', 'Caja'), tab('closings', 'Cierres')], 'sell'),
  part('catalog', 'Catálogo', [
    tab('products', 'Productos'),
    tab('priceLists', 'Listas'),
    tab('duplicates', 'Duplicados'),
    tab('looseItems', 'Ítems libres'),
  ]),
  part('warehouse', 'Depósito', [
    tab('stock', 'Stock'),
    tab('faulty', 'Fallados'),
    tab('toBuy', 'Para comprar'),
    tab('supplierOrders', 'Pedidos a proveedores'),
    tab('receive', 'Recibir'),
    tab('stockCounts', 'Conteos', { need: 'stock-counts.use' }),
  ]),
  part('business', 'Negocio', [
    tab('overview', 'Resumen', { need: { any: [profit, full] } }),
    tab('sales', 'Ventas', { need: full }),
    tab('purchases', 'Compras', { need: full }),
    tab('inventory', 'Inventario', { need: full }),
    tab('expenses', 'Gastos', { need: { any: [profit, full] } }),
    tab('accountant', 'Para el contador', { need: full }),
    tab('customers', 'Clientes'),
    tab('suppliers', 'Proveedores', { count: { field: 'o' } }),
    tab('unsold', 'Lo que no se vendió', { need: full }),
  ]),
];

// Los permisos del catálogo de prueba: los que nombran los menús de arriba.
export const testCatalog = new Set([
  'users.view',
  'roles.view',
  'audit-log.view',
  'settings.view',
  'anomalies.review',
  'stock-counts.use',
  full,
  profit,
]);

export const withPermissions = (...permissions: string[]) => ({ permissions });
export const withEverything = withPermissions(...testCatalog);
