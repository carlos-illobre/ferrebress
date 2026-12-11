// Lo cerrado lo da solo quien lo tiene (Zócalo 02 · R7.14; diseño de 02, § 25.5): corre dentro del
// bloqueo de lock.ts, contra los permisos que quien lo pide tiene en la base en ese momento, así un
// pedido que estaba en camino cuando se los sacaron no se guarda. La aplicación solo lo muestra apagado.
import { type Data, refuse } from './lock.ts';
import { closedMissing, superadminPermissions } from './rules.ts';

// Si `granted` da algún permiso del Superadministrador que quien lo pide no tiene, se deshace todo.
export async function refuseClosed(data: Data, asking: string, granted: readonly string[]) {
  if (!granted.some((id) => superadminPermissions.includes(id))) return;
  const missing = closedMissing(granted, await data.permissionsOf(asking, true));
  if (missing) refuse('forbidden', { permission: missing });
}

// Lo cerrado es solo del rol Superadministrador (02 · R7.16): quien lo tiene tampoco lo suma a otro rol.
// Se mira después de `refuseClosed`, así a quien no lo tiene se le dice qué le falta.
export function refuseClosedElsewhere(permissions: readonly string[]) {
  if (permissions.some((id) => superadminPermissions.includes(id))) refuse('superadmin-only');
}

// Darle a alguien roles que tienen lo cerrado pide tenerlo. Se mira antes de guardar: quien se da el
// rol a sí mismo no cuenta con lo que recibe.
export async function refuseClosedRoles(data: Data, asking: string, roleIds: readonly string[]) {
  if (roleIds.length === 0) return;
  await refuseClosed(data, asking, await data.permissionsOfRoles(roleIds));
}
