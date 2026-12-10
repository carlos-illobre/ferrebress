// Los permisos con que el arranque deja al rol Administrador (Zócalo 02 · R7.4), ordenados: los
// comparan las pruebas que miran al primer Administrador. Salen del mismo filtro que usa el arranque.
import { adminPermissionIds } from '../../modules/users/roles/access.ts';

export const adminPermissions = [...adminPermissionIds].sort();
