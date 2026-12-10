// Los permisos de Usuarios (Zócalo 02 · R7.1; 02 · R9.2), con su grupo, que va primero.
import type {
  PermissionDef,
  PermissionGroupDef,
} from './permission-catalog/create-permission-catalog.ts';

export const usersGroup: PermissionGroupDef = {
  id: 'users',
  name: 'Usuarios',
  detail: 'Quién entra, sus roles, sus sesiones y lo que hizo',
};

export const usersPermissions = [
  {
    id: 'users.view',
    group: 'users',
    name: 'Ver las personas',
    explanation:
      'Abrir Usuarios: la lista y la tarjeta de cada persona. En «Sin permiso», quién tiene cada permiso y quién lo da.',
    includes: [],
  },
  {
    id: 'users.manage',
    group: 'users',
    name: 'Administrar personas',
    explanation:
      'Cambiar el nombre y el correo, borrar, dar de baja y de alta. Con «Administrar roles», autorizar.',
    includes: ['users.view'],
  },
  {
    id: 'users.cut',
    group: 'users',
    name: 'Cortar sesiones y huellas',
    explanation:
      'Ver las sesiones y los celulares con huella en la tarjeta de cada persona, cerrar una sesión o todas, quitar un celular y «Se perdió un celular».',
    includes: ['users.view'],
  },
  {
    id: 'roles.manage',
    group: 'users',
    name: 'Administrar roles',
    explanation:
      'Abrir la pestaña Roles, armar los roles, darles o quitarles roles a las personas y filtrar la lista por rol.',
    includes: ['users.view'],
  },
] as const satisfies readonly PermissionDef[];
