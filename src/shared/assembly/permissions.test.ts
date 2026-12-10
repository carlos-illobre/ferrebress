import { describe, expect, it } from 'vitest';
import { catalog } from './permissions.ts';

// El catálogo cerrado entero (arquitectura, «El catálogo»): cada permiso, en su grupo y en el orden en
// que se muestra (el de la tabla, 02 · R7.1 y la maqueta), con todo lo que incluye, directo o
// encadenado. Una inclusión nueva cambia esta tabla y se ve en el commit.
const closedCatalog = {
  users: {
    'users.view': '',
    'users.manage': 'users.view',
    'users.cut': 'users.view',
    'roles.manage': 'users.view',
    // Hasta E1a.23, que pone `shownWith` en Quién hizo qué y saca «Ver costos».
    'audit-log.view': 'price-lists.costs users.view',
  },
  sales: {
    'sales.sell': '',
    'sales.manual-price': 'sales.sell',
    'sales.over-discount': 'sales.sell',
    'sales.on-account': 'sales.sell',
    'sales.over-limit': 'sales.on-account sales.sell',
    'sales.today': 'sales.sell',
    'sales.other-days': 'sales.sell sales.today',
    'sales.void-today': 'sales.sell sales.today',
    'sales.void-any': 'sales.other-days sales.sell sales.today sales.void-today',
    'sales.returns': 'sales.sell sales.today',
    'sales.exchange-without-sale': 'sales.sell',
    'sales.not-sold': 'business-overview.full',
  },
  catalog: {
    'price-lists.costs': '',
    'price-lists.suppliers': 'price-lists.costs',
    'price-lists.load': 'price-lists.costs',
    'catalog.margins': 'price-lists.costs',
    'catalog.products': '',
    'catalog.merge': 'catalog.duplicates price-lists.costs',
    'price-lists.ai-chat': 'ai.use price-lists.ai-readers',
    'catalog.duplicates': '',
    'price-lists.ai-readers': 'ai.use',
    'price-lists.formats': '',
    'price-lists.own': '',
    'price-lists.dollars': '',
  },
  stock: { 'stock.adjust': '', 'stock-counts.count': 'stock-counts.use', 'stock-counts.use': '' },
  purchases: {
    'purchases.order': '',
    'purchases.receive': '',
    'purchases.void': '',
    'purchases.pay': 'purchases.debt',
    'purchases.debt': '',
  },
  customers: {
    'customers.view': '',
    'customers.manage': 'customers.view',
    'customers.collect': '',
    'customers.refund-credit': '',
  },
  cash: {
    'business-overview.close-register': '',
    'business-overview.cash-move': '',
    'business-overview.closings': '',
    'business-overview.adjust-register': 'business-overview.closings',
  },
  business: {
    'business-overview.view': '',
    'business-overview.profit': 'business-overview.view price-lists.costs purchases.debt',
    'business-overview.expenses': '',
    'business-overview.full': '',
  },
  tickets: { 'tickets.handle': '' },
  processes: { 'processes.view': '', 'processes.draw': 'processes.view' },
  offline: { 'offline.work': '' },
  administration: {
    'settings.change': '',
    'anomalies.review': '',
    'administration.full': '',
    'ai.use': '',
    'ai.key': '',
    'sales.arca-certificate': '',
  },
  settings: { 'device-settings.full': '', 'device-link.mirror': '', 'keyboard-shortcuts.use': '' },
  mcp: { 'mcp.connect': '' },
};

const marked = (mark: 'superadmin' | 'personal') =>
  catalog.permissions.filter((one) => one[mark]).map((one) => one.id);

describe('el catálogo de permisos de la ferretería (02 · R7.1, R9.2)', () => {
  it('cada permiso, en su grupo y en su orden, con todo lo que incluye, como la tabla de la arquitectura', () => {
    const closed: Record<string, [string, string][]> = {};
    for (const one of catalog.permissions) {
      const includes = [...one.includes].sort().join(' ');
      closed[one.group] = [...(closed[one.group] ?? []), [one.id, includes]];
    }
    expect(Object.entries(closed)).toEqual(
      Object.entries(closedCatalog).map(([group, ones]) => [group, Object.entries(ones)]),
    );
  });

  it('solo el Superadministrador tiene la clave de la IA y el certificado de ARCA; tres son «Para vos»', () => {
    expect(marked('superadmin')).toEqual(['ai.key', 'sales.arca-certificate']);
    expect(marked('personal')).toEqual([
      'device-settings.full',
      'device-link.mirror',
      'keyboard-shortcuts.use',
    ]);
  });

  // Configuración y Conectar una IA no están en la maqueta: su línea la dice 02-users/screens.md.
  it('cada grupo lleva su línea: la de la maqueta (people.js) o, si no está en ella, la de screens.md', () => {
    const details = Object.fromEntries(catalog.groups.map((one) => [one.id, one.detail]));
    expect(details).toEqual({
      users: 'Quién entra, sus roles, sus sesiones y lo que hizo',
      sales: 'El mostrador, las ventas del día, los cambios y las devoluciones',
      catalog: 'Los productos, los proveedores y sus listas',
      stock: 'El stock, los fallados y los conteos',
      purchases: 'Los pedidos a proveedores, lo que llega y lo que se les debe',
      customers: 'Las fichas de los clientes y sus cuentas',
      cash: 'La caja del día, sus movimientos y sus cierres',
      business: 'Cómo va el negocio, la ganancia y los gastos',
      tickets: 'Los avisos de todos',
      processes: 'Cómo se hace cada cosa en el local',
      offline: 'Seguir trabajando cuando se corta internet',
      administration: 'Los ajustes de todos, las anomalías, la IA y ARCA',
      settings: 'Lo que cada uno prende para sí',
      mcp: 'Una IA propia que hace lo que puede la persona',
    });
  });

  it('07 · R4.3: «Cambiar márgenes» y «Cambiar los datos de un producto» dicen todo lo que dejan hacer', () => {
    expect(catalog.permissionOf('catalog.margins').explanation).toBe(
      'Elegir el margen de cada producto, que forma su precio de venta, y el proveedor en uso. Incluye «Ver costos»: quien elige un margen ve el costo sobre el que lo pone.',
    );
    expect(catalog.permissionOf('catalog.products').explanation).toBe(
      'Cambiar la unidad, el IVA, el código de barras, la foto, el mínimo y «Viene de a N» de un producto, y armar combos.',
    );
  });

  it('08 · R1.2: «Cargar listas» dice que las ofertas piden además «Otros formatos y ofertas»', () => {
    expect(catalog.permissionOf('price-lists.load').explanation).toBe(
      'Subir una lista, aplicarla y descartarla; con «Otros formatos y ofertas», también cargar, cambiar y anular ofertas. Incluye «Ver costos».',
    );
  });

  it('cada permiso tiene su nombre y su explicación', () => {
    for (const one of catalog.permissions) {
      expect(one.name.length).toBeGreaterThan(0);
      expect(one.explanation.length).toBeGreaterThan(0);
    }
  });

  it('02 · E66: los grupos van en su orden, nadie incluye «Vender sobre el límite» ni «Ajustar la caja», y «Ajustar la caja» incluye «Ver los cierres de caja»', () => {
    expect(catalog.groups.map((one) => one.name)).toEqual([
      'Usuarios',
      'Vender',
      'Catálogo',
      'Depósito',
      'Compras',
      'Clientes',
      'Caja',
      'Negocio',
      'Mejoras y errores',
      'Procesos',
      'Sin conexión',
      'Administración',
      'Configuración',
      'Conectar una IA',
    ]);
    const groupIds = catalog.groups.map((one) => one.id);
    const positions = catalog.permissions.map((one) => groupIds.indexOf(one.group));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    const includedByOthers = catalog.permissions.flatMap((one) => one.includes);
    expect(includedByOthers).not.toContain('sales.over-limit');
    expect(includedByOthers).not.toContain('business-overview.adjust-register');
    expect(catalog.withIncluded(['business-overview.adjust-register'])).toEqual([
      'business-overview.adjust-register',
      'business-overview.closings',
    ]);
  });

  it('02 · E70: «Ver la ganancia» trae «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores»', () => {
    expect(catalog.withIncluded(['business-overview.profit'])).toEqual([
      'business-overview.profit',
      'business-overview.view',
      'price-lists.costs',
      'purchases.debt',
    ]);
  });

  it('02 · E71 (la parte del catálogo): «Ver costos» no trae «Ver la ganancia»', () => {
    expect(catalog.withIncluded(['price-lists.costs'])).toEqual(['price-lists.costs']);
  });

  it('02 · E94: «Chatear con la IA» trae «Lectores generados por IA» e «IA»', () => {
    expect(catalog.withIncluded(['price-lists.ai-chat'])).toEqual([
      'ai.use',
      'price-lists.ai-chat',
      'price-lists.ai-readers',
    ]);
  });

  it('administrar personas, cortar y administrar roles incluyen ver a las personas (02 · R7.1)', () => {
    expect(catalog.withIncluded(['users.cut'])).toEqual(['users.cut', 'users.view']);
    expect(catalog.withIncluded(['roles.manage', 'users.manage'])).toEqual([
      'roles.manage',
      'users.manage',
      'users.view',
    ]);
    expect(catalog.withIncluded(['offline.work'])).toEqual(['offline.work']);
  });

  it('price-lists-E03: administrar proveedores y cargar listas incluyen ver costos', () => {
    expect(catalog.withIncluded(['price-lists.load'])).toEqual([
      'price-lists.costs',
      'price-lists.load',
    ]);
    expect(catalog.withIncluded(['price-lists.suppliers'])).toEqual([
      'price-lists.costs',
      'price-lists.suppliers',
    ]);
    expect(catalog.withIncluded(['anomalies.review'])).toEqual(['anomalies.review']);
  });
});
