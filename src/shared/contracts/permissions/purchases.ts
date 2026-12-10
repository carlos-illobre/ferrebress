// Los permisos de Compras (11 · R1.2), con su grupo. La deuda con proveedores se ve en todos lados con un
// solo permiso, que también incluye «Ver la ganancia» (14 · R9.2).
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const purchasesGroup: PermissionGroupDef = {
  id: 'purchases',
  name: 'Compras',
  detail: 'Los pedidos a proveedores, lo que llega y lo que se les debe',
};

export const purchasesPermissions = [
  {
    id: 'purchases.order',
    group: 'purchases',
    name: 'Encargar compras',
    explanation: 'Ver «Para comprar»; armar, mandar, cancelar y cerrar pedidos.',
    includes: [],
  },
  {
    id: 'purchases.receive',
    group: 'purchases',
    name: 'Recibir mercadería',
    explanation:
      'Recibir, con o sin pedido, y corregir una compra; unirle la factura a una compra y un renglón «sin producto» a su producto; al recibir, dar de alta un proveedor con solo el nombre y ponerle el sector a un producto que no tiene.',
    includes: [],
  },
  {
    id: 'purchases.void',
    group: 'purchases',
    name: 'Anular compras',
    explanation: 'Anular una compra.',
    includes: [],
  },
  {
    id: 'purchases.pay',
    group: 'purchases',
    name: 'Registrar pagos a proveedores',
    explanation:
      'Anotar un pago, cargar una nota de crédito y anularlos. Incluye «Ver la deuda con proveedores».',
    includes: ['purchases.debt'],
  },
  {
    id: 'purchases.debt',
    group: 'purchases',
    name: 'Ver la deuda con proveedores',
    explanation: 'Ver lo que se debe, las facturas y los pagos.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
