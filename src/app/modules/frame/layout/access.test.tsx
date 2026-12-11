import { catalog } from '@ferrebress/shared/assembly/permissions';
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setMode } from '../../../platform/appearance/theme.ts';
import { navigate, route } from '../../../platform/router.ts';
import { newVersion, online, updateRequired } from '../../../platform/server/api.ts';
import { createStore } from '../../../platform/store.ts';
import { waitBar } from '../../../platform/waiting.ts';
import { fakeServer, held } from '../../../testing/fake-server.ts';
import { option, part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { frameKit as kit, openFrame } from '../../../views/v15/frame/kit.tsx';
import { crash } from '../notices/crash/crash.ts';
import { dismissed } from '../notices/update/update.ts';
import { providePending } from './connection.ts';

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
const guarded = [
  option('users', 'Usuarios', [
    tab('users', 'Usuarios', { need: 'users.view' }),
    tab('people', 'Personas', { need: { all: ['users.view', 'users.manage'] } }),
  ]),
  option('administration', 'Administración', [
    tab('review', 'Revisar', { need: { any: ['anomalies.review', 'users.manage'] } }),
  ]),
];
const pending = createStore(0);
const _card = () => screen.queryByRole('region', { name: /^La conexión/ });
const _light = () => screen.getByRole('button', { name: /^La conexión/ });
const _reload = () => vi.spyOn(location, 'reload').mockImplementation(() => {});

describe('el marco de la 1.5: «Sin permiso» y «Ya no tenés permiso»', () => {
  beforeEach(() => {
    providePending(pending);
    fakeServer({});
  });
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

  it('Zócalo 02 · E45 (sin «Ver las personas», sin el desplegable): por la dirección, qué falta, «Ir a» la primera opción y «Copiar el pedido»', async () => {
    const copied = vi.fn(async () => {});
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: copied } });
    openFrame({ who: seller, parts: counter, more: guarded, path: '/users' });
    expect(kit.title()).toBe('Usuarios');
    expect(screen.getByRole('heading', { name: 'No tenés permiso para Usuarios' })).toBeTruthy();
    expect(screen.getByText(/Falta «Ver las personas»\./)).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Copiar el pedido/ }));
    });
    expect(copied).toHaveBeenCalledWith(
      'Hola, soy Vera Paz. ¿Me podés dar el permiso «Ver las personas» en Ferrebress? Lo necesito para usar Usuarios.',
    );
    fireEvent.click(screen.getByRole('button', { name: /^Ir a Vender/ }));
    expect(route.get().path).toBe('/sell');
    expect(kit.title()).toBe('Vender');
  });

  it('02 · E86: solo Vendedor, por la dirección Negocio → Resumen: le falta «Ver cómo va el negocio», con «Ir a Vender» y «Copiar el pedido», sin el desplegable y sin pedir quién lo tiene', async () => {
    const server = fakeServer({});
    const business = [
      ...counter,
      part('business', 'Negocio', [tab('summary', 'Resumen', { need: 'business-overview.view' })]),
    ];
    openFrame({ who: seller, parts: business, more: [], path: '/summary' });
    await act(async () => {});
    expect(screen.getByRole('heading', { name: 'No tenés permiso para Resumen' })).toBeTruthy();
    expect(screen.getByText(/Falta «Ver cómo va el negocio»\./)).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Ir a Vender/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Copiar el pedido/ })).toBeTruthy();
    expect(kit.noPermissionWho()).toBeUndefined();
    expect(server.sent.filter((sent) => sent.path.includes('/holders'))).toEqual([]);
  });

  it('02 · R9.2: con «Ver las personas», el desplegable dice quién lo da, los roles que lo tienen con sus personas y los roles propios', async () => {
    const server = fakeServer({
      '/api/permissions/users.manage/holders': {
        body: {
          roles: [
            { id: 'r1', name: 'Administrador', people: ['Lucía Ferreyra'] },
            { id: 'r2', name: 'Encargado', people: ['Marcos Paz', 'Ana Sosa'] },
            { id: 'r3', name: 'Auditor', people: [] },
          ],
          grantedBy: ['Lucía Ferreyra', 'Marcos Paz', 'Ana Sosa'],
        },
      },
    });
    const viewer: Person = { ...seller, permissions: ['users.view'] as Person['permissions'] };
    openFrame({ who: viewer, parts: counter, more: guarded, path: '/people' });
    await screen.findByText('Te lo da Lucía Ferreyra, Marcos Paz o Ana Sosa');
    expect(kit.noPermissionWho()).toEqual({
      summary: 'Te lo da Lucía Ferreyra, Marcos Paz o Ana Sosa',
      rows: {
        'Lo tienen': 'Administrador (Lucía Ferreyra) · Encargado (Marcos Paz, Ana Sosa) · Auditor',
        'Te lo puede dar': 'Quien tiene «Administrar roles»: Lucía Ferreyra, Marcos Paz o Ana Sosa',
        'Tus roles': 'Vendedor',
      },
    });
    expect(server.sent.map((sent) => sent.path)).toContain('/api/permissions/users.manage/holders');
  });

  it('Zócalo 02 · R7.14: uno del Superadministrador lo da quien lo tiene, no quien tiene «Administrar roles»', async () => {
    const closed = catalog.permissions.find((one) => one.superadmin) as {
      id: string;
      name: string;
    };
    fakeServer({
      [`/api/permissions/${closed.id}/holders`]: {
        body: {
          roles: [{ id: 'r0', name: 'Superadministrador', people: ['Lucía Ferreyra'] }],
          grantedBy: ['Lucía Ferreyra'],
        },
      },
    });
    const own = [option('users', 'Usuarios', [tab('own', 'Lo propio', { need: closed.id })])];
    const viewer: Person = { ...seller, permissions: ['users.view'] as Person['permissions'] };
    openFrame({ who: viewer, parts: counter, more: own, path: '/own' });
    await screen.findByText('Te lo da Lucía Ferreyra');
    expect(kit.noPermissionWho()?.rows['Te lo puede dar']).toBe(
      `Quien tiene «${closed.name}»: Lucía Ferreyra`,
    );
  });

  it('02 · R9.2: con «Ver las personas», sin roles que lo tengan ni quien lo dé, lo dice; si el pedido falla, no hay desplegable', async () => {
    fakeServer({
      '/api/permissions/users.manage/holders': { body: { roles: [], grantedBy: [] } },
      '/api/permissions/anomalies.review/holders': { status: 500 },
    });
    const viewer: Person = { ...seller, permissions: ['users.view'] as Person['permissions'] };
    openFrame({ who: viewer, parts: counter, more: guarded, path: '/people' });
    await screen.findByText('Te lo da quien tiene «Administrar roles»');
    expect(kit.noPermissionWho()?.rows).toEqual({
      'Lo tienen': 'Ningún rol lo tiene todavía.',
      'Te lo puede dar': 'Quien tiene «Administrar roles»',
      'Tus roles': 'Vendedor',
    });
    await act(async () => navigate('/review'));
    expect(screen.getByText(/Falta «Revisar las anomalías»\./)).toBeTruthy();
    expect(kit.noPermissionWho()).toBeUndefined();
  });

  it('02 · R9.2: al pasar a otra pestaña sin permiso, el desplegable no muestra lo del permiso anterior mientras llega el nuevo', async () => {
    const later = held({ body: { roles: [], grantedBy: ['Ana Sosa'] } });
    fakeServer({
      '/api/permissions/users.manage/holders': {
        body: { roles: [], grantedBy: ['Lucía Ferreyra'] },
      },
      '/api/permissions/anomalies.review/holders': later.reply,
    });
    const viewer: Person = { ...seller, permissions: ['users.view'] as Person['permissions'] };
    openFrame({ who: viewer, parts: counter, more: guarded, path: '/people' });
    await screen.findByText('Te lo da Lucía Ferreyra');
    await act(async () => navigate('/review'));
    expect(kit.noPermissionWho()).toBeUndefined();
    await act(async () => later.release());
    expect(await screen.findByText('Te lo da Ana Sosa')).toBeTruthy();
  });

  it('Zócalo 02 · R7.7: nombra el primero de «todos» que falta o, si no, el primero de «alguno»; sin primera opción, solo copia', () => {
    const viewer: Person = { ...seller, permissions: ['users.view'] as Person['permissions'] };
    const { unmount } = openFrame({ who: viewer, parts: counter, more: guarded, path: '/people' });
    expect(screen.getByText(/Falta «Administrar personas»\./)).toBeTruthy();
    unmount();
    const nothing = openFrame({ who: seller, parts: [], more: guarded, path: '/review' });
    expect(screen.getByText(/Falta «Revisar las anomalías»\./)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Ir a/ })).toBeNull();
    nothing.unmount();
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
