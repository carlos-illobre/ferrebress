// El conductor de la lista de roles de la 1.5 (ADR-019, ADR-026): la pestaña Roles montada con el servidor
// de mentira, en la computadora o en el celular, y cómo está armado su HTML. Las pruebas de hoy de Usuarios
// y Roles miran la forma de la vista básica y corren solo con ella; estas son las propias de la 1.5
// (constitución XV; T193).
import {
  catalog,
  type PermissionId,
} from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { RoleRow } from '@ferrebress/shared/contracts/roles';
import type { PersonRow } from '@ferrebress/shared/contracts/users';
import { render, screen } from '@testing-library/preact';
import { person as me } from '../../../modules/sign-in/index.ts';
import { navigate } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { syncServerTime } from '../../../platform/server/clock.ts';
import { fakeServer, type Reply } from '../../../testing/fake-server.ts';
import { stubMedia } from '../../../testing/media.ts';
import { administrator } from '../../../testing/person.ts';
import { Roles } from './roles/Roles.tsx';

// La hora que dice el servidor de mentira en cada respuesta.
const now = 1_700_000_000_000;
const everything = catalog.permissions.map((one) => one.id);
const own = catalog.permissions.filter((one) => one.superadmin).map((one) => one.id);

const role = (
  id: string,
  name: string,
  description: string | null,
  permissions: PermissionId[],
  fixed: Partial<Pick<RoleRow, 'system' | 'superadmin'>> = {},
): RoleRow => ({
  id,
  name,
  description,
  system: false,
  superadmin: false,
  version: 1,
  permissions,
  ...fixed,
});

// Los roles de la maqueta (people.js) que se pueden armar hoy.
export const roles = [
  role(
    'super',
    'Superadministrador',
    'Todo, también la clave de la IA y el certificado de ARCA',
    everything,
    {
      system: true,
      superadmin: true,
    },
  ),
  role(
    'admin',
    'Administrador',
    'Todo, salvo la clave de la IA y el certificado de ARCA',
    everything.filter((id) => !own.includes(id)),
    { system: true },
  ),
  role('manager', 'Encargado', 'Abre y cierra el local', ['users.cut', 'users.view', 'sales.sell']),
  role('cashier', 'Cajero', null, ['offline.work']),
  role('buyer', 'Comprador', 'Arma los pedidos a proveedores y carga las listas', [
    'price-lists.costs',
  ]),
];

const person = (id: string, displayName: string, roleIds: string[], active = true): PersonRow => ({
  id,
  name: displayName,
  displayName,
  email: `${id}@example.com`,
  active,
  self: id === 'lucia',
  authorizedAt: now,
  authorizedBy: null,
  deactivatedAt: active ? null : now,
  lastSignInAt: now,
  neverSignedIn: false,
  version: 1,
  roleIds,
  outranks: false,
  soleSuperadmin: false,
});

// Seis con Cajero: en la computadora se ven cuatro y «+2»; en el celular, cinco y «+1».
export const people = [
  person('hector', 'Héctor Medina', ['super']),
  person('lucia', 'Lucía Ferreyra', ['admin']),
  person('marcos', 'Marcos Paz', ['manager']),
  ...['Ana Gil', 'Beto Ruiz', 'Carla Sosa', 'Dario Vera', 'Elsa Luna', 'Fito Paez'].map((name) =>
    person(name.split(' ')[0]?.toLowerCase() as string, name, ['cashier']),
  ),
  person('gustavo', 'Gustavo Ibáñez', ['buyer'], false),
];

const viewer = {
  userId: 'lucia',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};

// `phone`: menos de 900 px, con las tarjetas en lugar de la tabla.
export function openRoles({
  routes = {},
  phone = false,
  path = '/users/roles',
}: {
  routes?: Record<string, Reply | Reply[]>;
  phone?: boolean;
  path?: string;
} = {}) {
  syncServerTime(now);
  online.set(true);
  me.set(viewer);
  stubMedia((query) => query.includes('max-width') === phone);
  navigate(path, { replace: true, force: true });
  const server = fakeServer({
    '/api/users': {
      body: {
        people,
        roles: roles.map(({ id, name, description }) => ({ id, name, description })),
      },
    },
    '/api/roles': { body: { roles } },
    ...routes,
  });
  render(
    <div id="app" data-layer="">
      <Roles />
    </div>,
  );
  return server;
}

// Las partes que las pruebas miran (ADR-019).
const parts = {
  rows: '.role-row',
  cards: '.ro-card',
  kept: '.pill',
  why: '.why',
  faces: '.avatar',
} as const;
export const all = (name: keyof typeof parts, inside: ParentNode = document) => [
  ...inside.querySelectorAll<HTMLElement>(parts[name]),
];

// Lo que se ve de un rol: su renglón en la computadora y su tarjeta en el celular.
export const roleBox = (name: string) => {
  const opener = screen.getByRole('button', { name: `Abrir «${name}»` });
  return (opener.closest('.ro-card') ?? opener) as HTMLElement;
};
export const hasLock = (element: Element) => element.querySelector('svg') !== null;
