// Los permisos de Clientes (13 · R1.2), con su grupo. Vender en cuenta corriente es de Vender.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const customersGroup: PermissionGroupDef = {
  id: 'customers',
  name: 'Clientes',
  detail: 'Las fichas de los clientes y sus cuentas',
};

export const customersPermissions = [
  {
    id: 'customers.view',
    group: 'customers',
    name: 'Ver clientes',
    explanation:
      'Ver de cada cliente el domicilio, el correo, el DNI o CUIT, la nota y sus compras: ventas, presupuestos, pedidos y lo que más compra.',
    includes: [],
  },
  {
    id: 'customers.manage',
    group: 'customers',
    name: 'Administrar clientes',
    explanation:
      'Dar de alta un cliente con todos sus datos, cambiarlos, habilitar o quitar la cuenta corriente, poner el límite y el descuento, cargar y anular la «Deuda anterior», unir dos clientes, dar de baja, reactivar y borrar los datos personales. Incluye «Ver clientes».',
    includes: ['customers.view'],
  },
  {
    id: 'customers.collect',
    group: 'customers',
    name: 'Cobrar cuentas corrientes',
    explanation: 'Cobrar un pago de la cuenta de un cliente y anularlo.',
    includes: [],
  },
  {
    id: 'customers.refund-credit',
    group: 'customers',
    name: 'Devolver saldo a favor',
    explanation: 'Devolverle a un cliente su saldo a favor en efectivo.',
    includes: [],
  },
] as const satisfies readonly PermissionDef[];
