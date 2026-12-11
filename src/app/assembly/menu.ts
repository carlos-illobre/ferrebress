// Las partes del menú de la ferretería (00 · R1.1 y R1.2; frame.md § 7.1; assembly.md § 3.3): el marco
// no las nombra, las registra el armado. Cada pestaña pide lo que fija el diseño de su dueño; sin
// pantalla en la 1.5 todavía, va sin dirección y dice «Pronto» (00 · R1.3): el módulo que llega le
// pone su `path` y su `lazy`. Lo que anda sin conexión es lo que dice «Qué necesita internet».
import type { MenuPart, MenuTab, TabNeed } from '../modules/frame/registry/registry.ts';

const pending = () => Promise.reject(new Error('Esta pestaña todavía no tiene pantalla'));

type Soon = { need: TabNeed; screens?: string[]; works?: true; count?: MenuTab['count'] };

// Una pestaña que todavía no existe en la 1.5: su nombre, su permiso y su prefijo de pantalla.
export const soon = (id: string, name: string, more: Soon): MenuTab => ({
  id,
  name: { short: name, long: name },
  need: more.need,
  screens: more.screens ?? [id],
  ...(more.count && { count: more.count }),
  offline: more.works ? 'works' : 'needs-internet',
  lazy: pending,
});

// `letter`: su letra sola en el menú (21 · R2.7), la de la maqueta.
const part = (
  id: string,
  name: string,
  icon: MenuPart['icon'],
  letter: string,
  tabs: MenuTab[],
): MenuPart => ({
  id,
  name: { short: name, long: name },
  icon,
  letter,
  tabs,
});

const sell = 'sales.sell';
const view = 'business-overview.view';
const full = 'business-overview.full';
const profit = 'business-overview.profit';
const order = 'purchases.order';

export const parts: MenuPart[] = [
  // sales.md § 7: Ventas del día con «Vender» muestra solo las propias (10 · R12.1).
  part('sell', 'Vender', 'shopping-cart', 'v', [
    soon('sell', 'Vender', { need: sell, works: true }),
    soon('salesToday', 'Ventas del día', { need: sell, screens: ['sales-today'] }),
    soon('quotes', 'Presupuestos', { need: sell }),
    soon('customerOrders', 'Pedidos de clientes', { need: sell, screens: ['customer-orders'] }),
  ]),
  // business-overview-cash.md § 7: en el celular, pestaña fija al lado de Vender (00 · R1.1).
  {
    ...part('cashRegister', 'Caja', 'banknote', 'j', [
      soon('cashRegister', 'Caja', {
        need: {
          any: [
            'business-overview.cash-move',
            'business-overview.closings',
            'business-overview.close-register',
          ],
        },
        screens: ['cash-register'],
        works: true,
      }),
      soon('closings', 'Cierres', { need: 'business-overview.closings' }),
    ]),
    pinnedBeside: 'sell',
  },
  // catalog.md § 7, price-lists.md y sales.md § 7 (Ítems libres).
  part('catalog', 'Catálogo', 'tags', 'c', [
    soon('products', 'Productos', { need: 'session', screens: ['catalog-products'] }),
    soon('priceLists', 'Listas', { need: 'session', screens: ['price-lists'] }),
    soon('duplicates', 'Duplicados', { need: 'catalog.merge', count: { field: 'd' } }),
    soon('looseItems', 'Ítems libres', { need: 'price-lists.load', screens: ['free-items'] }),
  ]),
  // stock.md § 7, purchases.md § 9 y stock-counts.md § 7 (`SEE`).
  part('warehouse', 'Depósito', 'package', 'd', [
    soon('stock', 'Stock', { need: 'session', count: { field: 's' }, works: true }),
    soon('faulty', 'Fallados', { need: 'session' }),
    soon('toBuy', 'Para comprar', { need: order, screens: ['to-buy'] }),
    soon('supplierOrders', 'Pedidos a proveedores', { need: order, screens: ['purchase-orders'] }),
    soon('receive', 'Recibir', {
      need: { any: ['purchases.receive', 'purchases.void'] },
      works: true,
    }),
    soon('stockCounts', 'Conteos', {
      need: { all: ['stock-counts.use'], any: ['stock-counts.count', 'stock.adjust'] },
      screens: ['counts'],
      works: true,
    }),
  ]),
  // business-overview.md § 4 y § 7, y los de customers, purchases y sales, en ese orden (E156).
  part('business', 'Negocio', 'chart-column', 'n', [
    soon('overview', 'Resumen', { need: view }),
    soon('sales', 'Ventas', { need: { all: [view, full] }, screens: ['business-sales'] }),
    soon('purchases', 'Compras', {
      need: { all: ['purchases.debt', full] },
      screens: ['business-purchases'],
    }),
    soon('inventory', 'Inventario', { need: { all: [view, full] } }),
    soon('expenses', 'Gastos', { need: { any: [profit, 'business-overview.expenses'] } }),
    soon('accountant', 'Para el contador', { need: { all: [profit, full] } }),
    soon('customers', 'Clientes', { need: 'session', works: true }),
    soon('suppliers', 'Proveedores', {
      need: 'session',
      count: { field: 'o' },
      screens: ['suppliers-debt'],
    }),
    soon('unsold', 'Lo que no se vendió', { need: 'sales.not-sold', screens: ['not-sold'] }),
  ]),
];
