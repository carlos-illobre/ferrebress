// Los permisos con que el arranque deja al rol Administrador (Zócalo 02 · R7.4), ordenados: los
// comparan las pruebas que miran al primer Administrador. Salen del mismo filtro que usa el arranque.
import { catalog } from '@ferrebress/shared/assembly/permissions';
import { adminPermissionsOf } from '../../modules/users/roles/boot-rules.ts';

export const adminPermissions = adminPermissionsOf(catalog.permissions);

// Los del primer Administrador, que tiene además el Superadministrador (users.md § 25.2): todos.
export const firstAdministratorPermissions = catalog.permissions.map((one) => one.id).sort();
