import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setMode } from '../../../platform/appearance/theme.ts';
import { newVersion, online, updateRequired } from '../../../platform/server/api.ts';
import { createStore } from '../../../platform/store.ts';
import { waitBar } from '../../../platform/waiting.ts';
import { option, part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { openFrame } from '../../../views/v15/frame/kit.tsx';
import { crash } from '../notices/crash/crash.ts';
import { dismissed } from '../notices/update/update.ts';
import { cardOpen, providePending } from './connection.ts';

const admin: Person = {
  userId: '0190a000-0000-7000-8000-000000000301',
  name: 'Lucía Ferreyra',
  email: 'lucia@example.com',
  ...administrator,
};
const _seller: Person = {
  ...admin,
  userId: '0190a000-0000-7000-8000-000000000302',
  name: 'Vera Paz',
  roles: [{ id: '0190a000-0000-7000-8000-00000000a003', name: 'Vendedor' }],
  permissions: [],
  rolesChangedBy: 'Lucía Ferreyra',
};

const counter = [part('sell', 'Vender', [tab('sell', 'Vender')])];
const _guarded = [
  option('users', 'Usuarios', [
    tab('users', 'Usuarios', { need: 'users.view' }),
    tab('people', 'Personas', { need: { all: ['users.view', 'users.manage'] } }),
  ]),
  option('administration', 'Administración', [
    tab('review', 'Revisar', { need: { any: ['anomalies.review', 'users.manage'] } }),
  ]),
];
const pending = createStore(0);
const card = () => screen.queryByRole('region', { name: /^La conexión/ });
const light = () => screen.getByRole('button', { name: /^La conexión/ });
const _reload = () => vi.spyOn(location, 'reload').mockImplementation(() => {});

describe('el marco de la 1.5: la luz y la tarjeta de la conexión', () => {
  beforeEach(() => providePending(pending));
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    act(() => {
      online.set(true);
      pending.set(0);
      newVersion.set(false);
      dismissed.set(false);
      updateRequired.set(false);
      crash.set(undefined);
      waitBar.set(undefined);
    });
    providePending();
    setMode('light');
    localStorage.clear();
    sessionStorage.clear();
  });

  it('la regla de la tarjeta: abierta a mano o con algo pendiente; cerrada a mano, hasta que cambia el estado', () => {
    expect(cardOpen(false, 'online', false, undefined)).toBe(false);
    expect(cardOpen(true, 'online', false, undefined)).toBe(true);
    expect(cardOpen(false, 'online', true, undefined)).toBe(true);
    expect(cardOpen(false, 'offline', false, undefined)).toBe(true);
    expect(cardOpen(false, 'offline', false, 'offline')).toBe(false);
    expect(cardOpen(false, 'sending', false, 'offline')).toBe(true);
  });

  it('Zócalo 00 · E20: en línea se ve solo la luz; al tocarla, «En línea · todo enviado» con el vínculo; en el celular, el vínculo y no la luz', () => {
    const link = { wantsCard: false, desk: <span>Directo</span>, phone: <span>Directo</span> };
    const { unmount } = openFrame({ who: admin, parts: counter, link });
    expect(card()).toBeNull();
    fireEvent.click(light());
    expect(within(card() as HTMLElement).getByText('En línea · todo enviado')).toBeTruthy();
    expect(within(card() as HTMLElement).getByText('Directo')).toBeTruthy();
    unmount();
    openFrame({ who: admin, parts: counter, link, phone: true });
    expect(screen.getByText('Directo')).toBeTruthy();
    expect(screen.queryByLabelText(/^La conexión/)).toBeNull();
  });

  it('Zócalo 00 · E21, E68: se corta la red con algo por enviar y la tarjeta aparece sola; al volver y mandar todo, se cierra', () => {
    openFrame({ who: admin, parts: counter });
    act(() => {
      pending.set(2);
      online.set(false);
    });
    expect(light().getAttribute('aria-label')).toBe('La conexión: Sin conexión · 2 por enviar');
    expect(within(card() as HTMLElement).getByText('Sin conexión · 2 por enviar')).toBeTruthy();
    act(() => online.set(true));
    expect(within(card() as HTMLElement).getByText('Enviando…')).toBeTruthy();
    act(() => pending.set(0));
    expect(card()).toBeNull();
  });

  it('Zócalo 00 · E80: cerrada a mano queda cerrada aunque se sume algo; con «Enviando…» se abre sola de nuevo', () => {
    openFrame({ who: admin, parts: counter });
    act(() => {
      pending.set(2);
      online.set(false);
    });
    fireEvent.click(light());
    expect(card()).toBeNull();
    act(() => pending.set(3));
    expect(card()).toBeNull();
    act(() => online.set(true));
    expect(within(card() as HTMLElement).getByText('Enviando…')).toBeTruthy();
    fireEvent.click(light());
    fireEvent.click(light());
    expect(card()).not.toBeNull();
  });

  it('Zócalo 00 · E20, E21: en el celular, sin conexión, la luz aparece debajo del título; el vínculo pide la tarjeta en la computadora', () => {
    const { unmount } = openFrame({ who: admin, parts: counter, phone: true });
    act(() => online.set(false));
    expect(screen.getByLabelText('La conexión: Sin conexión · 0 por enviar')).toBeTruthy();
    unmount();
    act(() => online.set(true));
    openFrame({ who: admin, parts: counter, link: { wantsCard: true, desk: null, phone: null } });
    expect(card()).not.toBeNull();
  });

  it('Zócalo 00 · E23: abierta sin usarse, no le pide nada al servidor', () => {
    vi.useFakeTimers();
    const asked = vi.fn();
    vi.stubGlobal('fetch', asked);
    openFrame({ who: admin, parts: counter });
    act(() => {
      vi.advanceTimersByTime(60 * 60 * 1000);
    });
    expect(asked).not.toHaveBeenCalled();
  });
});
