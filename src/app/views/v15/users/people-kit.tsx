// El conductor de la pestaña Usuarios de la 1.5 (ADR-019, ADR-026): la lista y la tarjeta montadas con el
// servidor de mentira, en la computadora o en el celular, con quien mira y sus permisos, y cómo está armado
// su HTML. Las pruebas de la vista básica miran su forma; estas son las propias de la 1.5 (constitución XV).
import { catalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { RoleRow } from '@ferrebress/shared/contracts/roles';
import { screen } from '@testing-library/preact';
import type { Reply } from '../../../testing/fake-server.ts';
import { access, now, person } from '../../basic/users/users-test-kit.tsx';
import { mountUsers } from './mount-kit.tsx';
import { People } from './people/People.tsx';

// Las personas y sus sesiones son como las de las pruebas de Usuarios.
export { access };

const hour = 3_600_000;
const day = 24 * hour;
const everything = catalog.permissions.map((one) => one.id);

const roleRow = (id: string, name: string, superadmin = false): RoleRow => ({
  id,
  name,
  description: superadmin ? 'Todo, también la clave de la IA' : null,
  system: superadmin,
  superadmin,
  version: 1,
  permissions: everything,
});
const roleRows = [
  roleRow('super', 'Superadministrador', true),
  roleRow('admin', 'Administrador'),
  roleRow('manager', 'Encargado'),
  roleRow('buyer', 'Comprador'),
];
const roles = roleRows.map(({ id, name, description }) => ({ id, name, description }));

// Lucía mira; Héctor es el único Superadministrador y tiene más permisos que ella; Pedro no entró nunca
// ni tiene nombre; Gustavo está dado de baja.
export const people = [
  person({
    id: 'gustavo',
    displayName: 'Gustavo Ibáñez',
    active: false,
    deactivatedAt: now - 10 * day,
    roleIds: ['buyer'],
  }),
  person({ id: 'marcos', displayName: 'Marcos Paz', sessions: 2, phones: 1, roleIds: ['manager'] }),
  person({
    id: 'pedro',
    displayName: 'pedro@example.com',
    name: null,
    lastSignInAt: null,
    neverSignedIn: true,
    roleIds: ['manager'],
  }),
  person({
    id: 'hector',
    displayName: 'Héctor Medina',
    roleIds: ['super'],
    outranks: true,
    soleSuperadmin: true,
  }),
  person({
    id: 'lucia',
    displayName: 'Lucía Ferreyra',
    self: true,
    sessions: 1,
    roleIds: ['admin'],
    lastSignInAt: now - 2 * hour,
  }),
];

type Open = {
  routes?: Record<string, Reply | Reply[]>;
  phone?: boolean;
  // Los permisos que no tiene quien mira.
  without?: string[];
};

// `phone`: menos de 900 px, con la tarjeta en su página; en la computadora se elige sola la propia.
export function openPeople({ routes = {}, phone = false, without = [] }: Open = {}) {
  const none = { body: { sessions: [], phones: [] } };
  return mountUsers(People, {
    phone,
    without,
    path: '/users',
    routes: {
      '/api/users': { body: { people, roles } },
      '/api/roles': { body: { roles: roleRows } },
      '/api/users/marcos/access': { body: access },
      '/api/users/gustavo/access': none,
      '/api/users/pedro/access': none,
      ...routes,
    },
  });
}

// Las partes que las pruebas miran (ADR-019).
const parts = {
  rows: '.p-row',
  off: '.p-row.is-off',
  names: '.p-row .p-name .tx',
  card: '.person-card, .pc',
  devices: '.dev-row',
  noDevices: '.dev-empty',
  mine: '.me-link',
  lost: '.us-lost',
  counts: '.us-counts',
} as const;
export const all = (name: keyof typeof parts, inside: ParentNode = document) => [
  ...inside.querySelectorAll<HTMLElement>(parts[name]),
];
export const one = (name: keyof typeof parts) => all(name)[0] as HTMLElement;
export const names = () => all('names').map((one) => one.textContent);
// El renglón de una persona en la lista.
export const row = (name: string) =>
  all('rows').find((one) => one.textContent?.includes(name)) as HTMLElement;
// Lo que dice cada grupo de la lista: su nombre y quiénes están.
export const groups = () =>
  [...document.querySelectorAll<HTMLElement>('section[aria-label]:not(.people-list)')]
    .filter((one) => one.querySelector(parts.rows))
    .map((one) => [one.getAttribute('aria-label'), all('names', one).map((n) => n.textContent)]);
export const search = () => screen.getAllByRole('searchbox')[0] as HTMLElement;
// Si algo está en una parte privada, que no se ve al compartir la pantalla (T196).
export const isPrivate = (element: Element) => element.closest('[data-private]') !== null;
// Los dispositivos de la tarjeta: sus sesiones y sus celulares, por su nombre.
export const devices = () =>
  all('devices').map((one) => one.querySelector('.nm, .t-row')?.textContent);
// Las marcas del teclado de una caja (T196): se enfoca al abrir, «/» la enfoca, Esc la borra.
export const keyMarks = (element: Element) =>
  ['autofocus', 'slash', 'clear'].filter((mark) => element.hasAttribute(`data-${mark}`));
