import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { keyboardForEachTest } from '../../testing/keyboard/start.ts';
import {
  choose,
  graciela,
  inCard,
  openUsers,
  person,
  roleChips,
  roles,
  ruben,
  statsText,
  viewer,
} from '../../views/basic/users/users-test-kit.tsx';
import { person as me } from '../sign-in/index.ts';

const shift = { id: 'enc', name: 'Encargado de turno', description: null };
const lucia = person({ id: 'lucia', displayName: 'Lucía Fernández', roleIds: ['enc'] });
const all = { body: { roles: [...roles, shift], people: [ruben, graciela, lucia] } };
const as = (permissions: Person['permissions']) => me.set({ ...viewer, permissions });

describe('Usuarios sin los permisos de «Usuarios completo» (02 · R9.2)', () => {
  keyboardForEachTest();

  afterEach(() => {
    vi.unstubAllGlobals();
    me.set(undefined);
  });

  it('users-E54: sin «Administrar roles» no hay filtro por rol (02 · R9.2)', async () => {
    as(['users.view']);
    openUsers({ '/api/users': all });
    await screen.findByText('Rubén Paredes');
    expect(roleChips()).toBeNull();
    expect(screen.getByText('Lucía Fernández')).toBeTruthy();
  });

  it('users-Zócalo-E85: sin «Cortar sesiones y huellas», la tarjeta muestra nombre, correo, roles y última entrada, sin sesiones ni celulares, y no los pide', async () => {
    as(['users.view', 'users.manage']);
    const plain = ({ sessions, phones, ...rest }: typeof graciela) => rest;
    const server = openUsers({
      '/api/users': { body: { roles, people: [ruben, graciela].map(plain) } },
    });
    await choose(/Graciela/);
    const card = inCard();
    expect(card.getAllByText(/Graciela/).length).toBeGreaterThan(0);
    expect(card.getAllByText('graciela@example.com').length).toBeGreaterThan(0);
    expect(card.getAllByText('Administrador').length).toBeGreaterThan(0);
    expect(card.getAllByText(/Entró/).length).toBeGreaterThan(0);
    await act(async () => {});
    expect(card.queryByText('Chrome en Windows')).toBeNull();
    expect(card.queryByText(/Sesiones abiertas/)).toBeNull();
    expect(server.sent.some((one) => one.path.endsWith('/access'))).toBe(false);
    expect(statsText()).not.toMatch(/sesi|huella/i);
    // Dar de baja no dice cuántas sesiones ni celulares tiene: no vinieron.
    fireEvent.click(card.getByRole('button', { name: /Dar de baja/ }));
    const asked = screen.getByRole('alertdialog').textContent;
    expect(asked).toContain('Ya no entra');
    expect(asked).not.toMatch(/sesi|huella/i);
  });
});
