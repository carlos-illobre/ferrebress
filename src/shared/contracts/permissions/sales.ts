// Los permisos de Vender (10 · R1.2, R1.3), con su grupo, y el certificado de ARCA, que va en
// Administración y es solo del Superadministrador (10 · R10.13; 02 · R7.4).
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const salesGroup: PermissionGroupDef = {
  id: 'sales',
  name: 'Vender',
  detail: 'El mostrador, las ventas del día, los cambios y las devoluciones',
};

export const salesPermissions = [
  {
    id: 'sales.sell',
    group: 'sales',
    name: 'Vender',
    explanation:
      'Armar una venta, cobrarla con cualquier medio que no sea cuenta corriente, dejarla en espera, pasarla a la caja, vender ítems libres, dar de alta rápido un cliente, anotar «No llevó», hacer presupuestos y tomar pedidos de clientes, y mandar la factura de una venta propia de hoy. Ver sus propias ventas de hoy, sin totales.',
    includes: [],
  },
  {
    id: 'sales.manual-price',
    group: 'sales',
    name: 'Poner precio a mano',
    explanation: 'Cambiar el precio de un renglón para esa venta, sin tope.',
    includes: ['sales.sell'],
  },
  {
    id: 'sales.over-discount',
    group: 'sales',
    name: 'Hacer descuentos sobre el tope',
    explanation: 'Hacer un descuento mayor que el tope de Administración.',
    includes: ['sales.sell'],
  },
  {
    id: 'sales.on-account',
    group: 'sales',
    name: 'Vender en cuenta corriente',
    explanation:
      'Cobrar una venta, o parte de ella, con «Cuenta corriente», mientras la deuda del cliente no pase su límite.',
    includes: ['sales.sell'],
  },
  {
    id: 'sales.over-limit',
    group: 'sales',
    name: 'Vender sobre el límite',
    explanation:
      'Cobrar en cuenta corriente una venta que deja la deuda del cliente por encima de su límite.',
    includes: ['sales.on-account'],
  },
  {
    id: 'sales.today',
    group: 'sales',
    name: 'Ver las ventas del día',
    explanation: 'Ver todas las ventas de hoy, de todos, con sus totales.',
    includes: ['sales.sell'],
  },
  {
    id: 'sales.other-days',
    group: 'sales',
    name: 'Ver ventas de otros días',
    explanation: 'Lo mismo, de cualquier día.',
    includes: ['sales.today'],
  },
  {
    id: 'sales.void-today',
    group: 'sales',
    name: 'Anular ventas del día',
    explanation: 'Anular, corregir y cambiar una venta de hoy.',
    includes: ['sales.today'],
  },
  {
    id: 'sales.void-any',
    group: 'sales',
    name: 'Anular ventas de cualquier día',
    explanation: 'Lo mismo, con una venta de cualquier día.',
    includes: ['sales.void-today', 'sales.other-days'],
  },
  {
    id: 'sales.returns',
    group: 'sales',
    name: 'Registrar devoluciones',
    explanation:
      'Recibir una devolución sin que el cliente se lleve otra cosa, con reintegro o saldo a favor.',
    includes: ['sales.today'],
  },
  {
    id: 'sales.exchange-without-sale',
    group: 'sales',
    name: 'Aceptar cambios sin la venta',
    explanation: 'Aceptar un cambio o una devolución sin encontrar la venta.',
    includes: ['sales.sell'],
  },
  {
    id: 'sales.not-sold',
    group: 'sales',
    name: 'Ver lo que no se vendió',
    explanation: 'Ver Negocio → Lo que no se vendió.',
    includes: ['business-overview.full'],
  },
  {
    id: 'sales.arca-certificate',
    group: 'administration',
    name: 'Cargar el certificado de ARCA',
    explanation: 'Cargar y cambiar el CUIT del negocio y el certificado de ARCA, y probarlo.',
    includes: [],
    superadmin: true,
  },
] as const satisfies readonly PermissionDef[];
