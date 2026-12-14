// El conductor de lo que se abre encima de Usuarios en la 1.5 (ADR-019, ADR-026): el modelo de Usuarios
// con el servidor de mentira, en la computadora o en el celular, y lo que se abre encima, que la prueba
// abre por el modelo como lo harán los botones de la lista y la tarjeta (E1a.47). En la computadora,
// cambiar el nombre va en la cabecera de la tarjeta: acá se pone suelto.
import {
  catalog,
  type PermissionId,
} from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { RoleRow } from '@ferrebress/shared/contracts/roles';
import type { AccessResponse, PersonRow } from '@ferrebress/shared/contracts/users';
import { act, render, screen, waitFor, within } from '@testing-library/preact';
import { expect } from 'vitest';
import { person as me } from '../../../modules/sign-in/index.ts';
import { type Users, UsersContext, useUsers } from '../../../modules/users/model.ts';
import { navigate } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { syncServerTime } from '../../../platform/server/clock.ts';
import { fakeServer, type Reply } from '../../../testing/fake-server.ts';
import { stubMedia } from '../../../testing/media.ts';
import { NameEdit, UsersSheets } from './sheets/Sheets.tsx';

const now = 1_700_000_000_000;
const everything = catalog.permissions.map((one) => one.id);
const own = catalog.permissions.filter((one) => one.superadmin).map((one) => one.id);
export const notOwn = everything.filter((id) => !own.includes(id)) as PermissionId[];

const role = (id: string, name: string, permissions: PermissionId[], superadmin = false) => ({
  id,
  name,
  description: id === 'seller' ? 'Vende en el mostrador' : null,
  system: true,
  superadmin,
  version: 1,
  permissions,
});

// Ningún rol armado: los tres fijos (02 · E82, E83).
export const roles: RoleRow[] = [
  role('super', 'Superadministrador', everything, true),
  role('admin', 'Administrador', notOwn),
  role('seller', 'Vendedor', ['sales.sell']),
];

const person = (
  id: string,
  displayName: string,
  roleIds: string[],
  more: Partial<PersonRow> = {},
) =>
  ({
    id,
    name: displayName,
    displayName,
    email: `${id}@example.com`,
    active: true,
    self: false,
    authorizedAt: now,
    authorizedBy: null,
    deactivatedAt: null,
    lastSignInAt: now,
    neverSignedIn: false,
    version: 1,
    sessions: 2,
    phones: 1,
    roleIds,
    outranks: false,
    soleSuperadmin: false,
    ...more,
  }) satisfies PersonRow;

export const people = [
  person('lucia', 'Lucía Ferreyra', ['admin'], { self: true }),
  person('hector', 'Héctor Medina', ['super'], { outranks: true }),
  person('marcos', 'Marcos Paz', ['seller']),
  person('pedro', 'pedro@example.com', ['seller'], { name: null, neverSignedIn: true }),
];

export const access: AccessResponse = {
  sessions: [
    {
      id: 's1',
      deviceLabel: 'Chrome en Windows',
      way: 'google',
      isPhone: false,
      createdAt: now,
      lastUsedAt: now,
    },
    {
      id: 's2',
      deviceLabel: 'Chrome en Android',
      way: 'passkey',
      isPhone: true,
      createdAt: now,
      lastUsedAt: now,
    },
  ],
  phones: [{ id: 'f1', deviceLabel: 'Chrome en Android', createdAt: now, lastUsedAt: now }],
};

// Con conexión, en Usuarios, en la computadora o en el celular, y entrada como Lucía.
function start(permissions: PermissionId[], phone: boolean) {
  syncServerTime(now);
  online.set(true);
  me.set({
    userId: 'lucia',
    name: 'Lucía Ferreyra',
    email: 'lucia@example.com',
    permissions,
  } as never);
  stubMedia((query) => query.includes('max-width') === phone);
  navigate('/users', { replace: true, force: true });
}

// Quien mira: Lucía, con los permisos que diga la prueba (sin decir, todo menos lo del Superadministrador).
export function openSheets({
  routes = {},
  phone = false,
  permissions = notOwn,
  authorized = [],
}: {
  routes?: Record<string, Reply | Reply[]>;
  phone?: boolean;
  permissions?: PermissionId[];
  // Lo que contesta /api/users después de la lista: autorizar a alguien.
  authorized?: Reply[];
} = {}) {
  start(permissions, phone);
  const server = fakeServer({
    '/api/users': [
      {
        body: {
          people,
          roles: roles.map(({ id, name, description }) => ({ id, name, description })),
        },
      },
      ...authorized,
    ],
    '/api/roles': { body: { roles } },
    '/api/users/lucia/access': { body: access },
    '/api/users/marcos/access': { body: access },
    ...routes,
  });
  const held: { users?: Users } = {};
  function Host() {
    const users = useUsers();
    held.users = users;
    const renaming = !phone && users.overlay?.kind === 'rename' && users.overlay.person;
    return (
      <UsersContext.Provider value={users}>
        {renaming && <NameEdit person={renaming} />}
        <UsersSheets />
      </UsersContext.Provider>
    );
  }
  render(
    <div id="app" data-layer="">
      <Host />
    </div>,
  );
  const users = () => held.users as Users;
  return {
    server,
    users,
    // Lo que abriría un botón, con la lista y los roles ya traídos: lo de una persona, por su nombre.
    async open(kind: Kind, id = 'marcos') {
      await waitFor(() => expect(users().people && users().roleRows).toBeTruthy());
      const one = users().people?.find((p) => p.id === id) as PersonRow;
      const overlay = kind === 'authorize' || kind === 'lost' ? { kind } : { kind, person: one };
      act(() => users().open(overlay));
    },
  };
}

type Kind = 'authorize' | 'lost' | 'close-all' | 'roles' | 'deactivate' | 'email' | 'rename';

// Lo de encima: el diálogo de la computadora o la hoja del celular.
export const layer = () => within(screen.getAllByRole('dialog').at(-1) as HTMLElement);
