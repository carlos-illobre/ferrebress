import { catalog } from '@ferrebress/shared/assembly/permissions';
import { soleSuperadminNote } from '@ferrebress/shared/assembly/roles';
import { fireEvent, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigate } from '../../platform/router.ts';
import { openGroups } from '../../views/basic/users/users-roles-kit.tsx';
import {
  access,
  choose,
  graciela,
  inCard,
  openUsers,
  people,
  ruben,
  viewer,
} from '../../views/basic/users/users-test-kit.tsx';
import { person as me } from '../sign-in/index.ts';

const all = catalog.permissions.map((one) => one.id);
const own = catalog.permissions.filter((one) => one.superadmin).map((one) => one.id);
const role = (id: string, name: string, permissions: string[]) => ({
  id,
  name,
  description: null,
  system: true,
  superadmin: id === 'r-super',
  version: 1,
  permissions,
});
const roleRows = [
  role('r-super', 'Superadministrador', all),
  role(
    'r-admin',
    'Administrador',
    all.filter((id) => !own.includes(id)),
  ),
  role('r-seller', 'Vendedor', ['sales.sell']),
];
const roles = roleRows.map(({ id, name, description }) => ({ id, name, description }));
const withPeople = (changed: typeof people) => ({
  '/api/users': { body: { people: changed, roles } },
});

describe('el Superadministrador en Usuarios (users.md § 25.5)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    me.set(undefined);
  });

  it('02 · E95 (02 · R7.11): en la tarjeta del único Superadministrador activo no están dar de baja, cerrar sesiones ni quitar el celular, y un aviso dice por qué', async () => {
    const sole = { ...graciela, soleSuperadmin: true };
    openUsers({
      ...withPeople(people.map((one) => (one.id === sole.id ? sole : one))),
      '/api/users/graciela/access': { body: access },
    });
    await choose(/Graciela/);
    expect(await inCard().findByText(soleSuperadminNote)).toBeTruthy();
    // Las sesiones se ven, sin «Cerrar».
    expect((await inCard().findAllByText(/Chrome en Windows/)).length).toBeGreaterThan(0);
    for (const name of ['Dar de baja', 'Cerrar todas', 'Cerrar', 'Quitar'])
      expect(inCard().queryByRole('button', { name })).toBeNull();
  });

  it('02 · E95: en la propia, el único ve el aviso en lugar de la nota de no darse de baja', async () => {
    const sole = { ...ruben, soleSuperadmin: true };
    openUsers(withPeople(people.map((one) => (one.id === sole.id ? sole : one))));
    await choose(/Rubén/);
    expect(await inCard().findByText(soleSuperadminNote)).toBeTruthy();
  });

  it('02 · E83: un Administrador sin los permisos del Superadministrador autoriza eligiendo entre Administrador y Vendedor', async () => {
    me.set({ ...viewer, permissions: all.filter((id) => !own.includes(id)) as never });
    openUsers({ ...withPeople(people), '/api/roles': { body: { roles: roleRows } } });
    await screen.findByText('Rubén Paredes');
    fireEvent.click(
      screen.getAllByRole('button', { name: /Autorizar a alguien/ })[0] as HTMLElement,
    );
    const dialog = within(screen.getByRole('alertdialog'));
    const box = (name: string) => dialog.getByRole('checkbox', { name: new RegExp(name) });
    await vi.waitFor(() =>
      expect((box('Superadministrador') as HTMLInputElement).disabled).toBe(true),
    );
    fireEvent.click(box('Superadministrador'));
    expect((box('Superadministrador') as HTMLInputElement).checked).toBe(false);
    for (const name of ['Administrador', 'Vendedor']) {
      fireEvent.click(box(`^${name}`));
      expect((box(`^${name}`) as HTMLInputElement).checked).toBe(true);
    }
  });

  const openRole = async (id: string) => {
    navigate(`/users/roles/${id}`, { replace: true, force: true });
    openUsers({ ...withPeople(people), '/api/roles': { body: { roles: roleRows } } });
    await screen.findByText('Información del rol');
    openGroups();
  };
  const box = (name: string) =>
    screen.queryByRole('checkbox', { name: new RegExp(`^${name}`) }) as HTMLInputElement | null;

  it('02 · E96 (T187): en el rol Superadministrador, «Cargar el certificado de ARCA» está tildado y no se destilda, con el porqué', async () => {
    await openRole('r-super');
    const arca = box('Cargar el certificado de ARCA') as HTMLInputElement;
    expect([arca.checked, arca.disabled]).toEqual([true, true]);
    expect(screen.getAllByText(/su rol lo conserva siempre/).length).toBe(own.length);
  });

  it('02 · R7.14 (T187): para quien no los tiene, el porqué dice que los da solo quien los tiene', async () => {
    me.set({ ...viewer, permissions: all.filter((id) => !own.includes(id)) as never });
    await openRole('r-super');
    expect((box('Cambiar la clave de la IA') as HTMLInputElement).disabled).toBe(true);
    expect(screen.getAllByText(/lo da solo quien lo tiene/).length).toBe(own.length);
  });

  it('02 · R7.16 (T187): otro rol no ofrece los permisos propios del Superadministrador', async () => {
    await openRole('r-admin');
    expect(screen.getAllByRole('checkbox', { name: /^Vender/ }).length).toBeGreaterThan(0);
    expect(box('Cargar el certificado de ARCA')).toBeNull();
    expect(box('Cambiar la clave de la IA')).toBeNull();
  });

  it('02 · R7.14 (T187): al autorizar, el rol cerrado dice por qué no se puede elegir', async () => {
    me.set({ ...viewer, permissions: all.filter((id) => !own.includes(id)) as never });
    navigate('/users', { replace: true, force: true });
    openUsers({ ...withPeople(people), '/api/roles': { body: { roles: roleRows } } });
    await screen.findByText('Rubén Paredes');
    fireEvent.click(
      screen.getAllByRole('button', { name: /Autorizar a alguien/ })[0] as HTMLElement,
    );
    expect(
      await within(screen.getByRole('alertdialog')).findByText(
        /lo da o lo saca solo quien los tiene/,
      ),
    ).toBeTruthy();
  });
});
