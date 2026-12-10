// Los permisos con que el arranque deja al rol Administrador: todos los del catálogo salvo los del
// Superadministrador (Zócalo 02 · R7.4). Lo comparan las pruebas que miran al primer Administrador.
import { catalog } from '@ferrebress/shared/assembly/permissions';

export const adminPermissions = catalog.permissions
  .filter((one) => !one.superadmin)
  .map((one) => one.id)
  .sort();
