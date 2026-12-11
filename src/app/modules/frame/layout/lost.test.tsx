// «Ya no tenés permiso» en el marco de la 1.5 (Zócalo 02 · R7.8, E48, E77): le sacan el permiso de lo que
// tiene abierto, el aviso dice quién y por qué, y a los 5 segundos lo lleva a la primera opción.
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigate, route } from '../../../platform/router.ts';
import { option, part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { openFrame } from '../../../views/v15/frame/kit.tsx';

const admin: Person = {
  userId: '0190a000-0000-7000-8000-000000000301',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};
const seller: Person = {
  ...admin,
  userId: '0190a000-0000-7000-8000-000000000302',
  name: 'Vera Paz',
  roles: [{ id: '0190a000-0000-7000-8000-00000000a003', name: 'Vendedor' }],
  permissions: [],
  rolesChangedBy: 'Lucía Ferreyra',
};
const counter = [part('sell', 'Vender', [tab('sell', 'Vender')])];
const guarded = [option('users', 'Usuarios', [tab('users', 'Usuarios', { need: 'users.view' })])];

describe('el marco de la 1.5: «Ya no tenés permiso»', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    navigate('/', { replace: true });
  });

  it('Zócalo 02 · E48, E77: le sacan el rol con Usuarios abierto; la cuenta se detiene con el mouse encima y después va sola', () => {
    vi.useFakeTimers();
    const { change } = openFrame({ who: admin, parts: counter, more: guarded, path: '/users' });
    change(seller);
    const lost = screen.getByRole('dialog', { name: 'Ya no tenés permiso para Usuarios' });
    expect(
      within(lost).getByText(
        'Lucía Ferreyra te sacó «Administrador» recién. Lo demás sigue igual.',
      ),
    ).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(within(lost).getByText('En 2 s vas a Vender')).toBeTruthy();
    fireEvent.pointerEnter(within(lost).getByText(/te sacó/).parentElement as HTMLElement);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole('dialog', { name: 'Ya no tenés permiso para Usuarios' })).toBeTruthy();
    fireEvent.pointerLeave(within(lost).getByText(/te sacó/).parentElement as HTMLElement);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByRole('dialog', { name: 'Ya no tenés permiso para Usuarios' })).toBeNull();
    expect(route.get().path).toBe('/sell');
  });

  it('Zócalo 02 · R7.8: la cuenta se detiene con el mouse o el dedo en cualquier parte del aviso, también el título y el botón', () => {
    vi.useFakeTimers();
    const { change } = openFrame({ who: admin, parts: counter, more: guarded, path: '/users' });
    change(seller);
    const lost = screen.getByRole('dialog', { name: 'Ya no tenés permiso para Usuarios' });
    const title = within(lost).getByRole('heading');
    fireEvent.pointerEnter(title);
    // Pasar del título al botón no es salir del aviso.
    fireEvent.pointerLeave(title, { relatedTarget: within(lost).getByRole('button') });
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(within(lost).getByText('En 5 s vas a Vender')).toBeTruthy();
    fireEvent.pointerLeave(lost);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByRole('dialog', { name: 'Ya no tenés permiso para Usuarios' })).toBeNull();
  });

  it('Zócalo 02 · R7.8: si cambió un rol que tiene, no nombra a nadie, y «Ir a» va antes de la cuenta', () => {
    navigate('/', { replace: true });
    const { change } = openFrame({ who: admin, parts: counter, more: guarded, path: '/users' });
    change({ ...admin, permissions: [] });
    expect(
      screen.getByText('Cambiaron los permisos de un rol que tenés. Lo demás sigue igual.'),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Te llevo a Vender/ }));
    expect(screen.queryByRole('dialog', { name: 'Ya no tenés permiso para Usuarios' })).toBeNull();
  });

  it('Zócalo 02 · R7.8: sin saber quién, dice «Alguien»; sin ninguna opción, el botón solo cierra', () => {
    const { change } = openFrame({ who: admin, parts: [], more: guarded, path: '/users' });
    change({ ...seller, rolesChangedBy: null });
    expect(
      screen.getByText('Alguien te sacó «Administrador» recién. Lo demás sigue igual.'),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Te llevo a/ }));
    expect(screen.queryByRole('dialog', { name: 'Ya no tenés permiso para Usuarios' })).toBeNull();
    expect(route.get().path).toBe('/users');
  });
});
