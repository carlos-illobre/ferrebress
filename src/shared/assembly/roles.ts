// Los roles fijos que pone la ferretería y el texto del único Superadministrador (ADR-027, ADR-042).
// Superadministrador y Administrador los pone users, que es genérico; Vendedor es de la ferretería (02 ·
// R8.2). El arranque de los roles lo crea una sola vez si falta, buscándolo por su clave: después lo
// cambia quien tiene «Administrar roles».
import type { PermissionId } from './permissions.ts';

export type FixedRole = {
  readonly key: string;
  readonly name: string;
  readonly description: string;
  readonly permissions: readonly PermissionId[];
};

export const fixedRoles: readonly FixedRole[] = [
  {
    key: 'seller',
    name: 'Vendedor',
    description: 'Atiende el mostrador y cobra; no ve costos',
    // Atiende, cobra y cierra la caja, sin anular ventas, sin ver costos ni la ganancia y sin cambiar
    // ajustes; ninguno de los permisos que reemplazan a las extensiones (02 · R8.3).
    permissions: [
      'sales.sell',
      'sales.today',
      'sales.on-account',
      'sales.returns',
      'customers.collect',
      'business-overview.cash-move',
      'business-overview.close-register',
    ],
  },
];

// Lo que ve el único Superadministrador activo en lugar de los botones que no aparecen (02 · R7.4):
// nombra lo de la ferretería, por eso no está en users.
export const soleSuperadminNote =
  'Es el único que puede cargar la clave de la IA y el certificado de ARCA';
