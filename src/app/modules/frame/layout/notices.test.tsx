import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setMode } from '../../../platform/appearance/theme.ts';
import { route } from '../../../platform/router.ts';
import { newVersion, online, updateRequired } from '../../../platform/server/api.ts';
import { createStore } from '../../../platform/store.ts';
import { waitBar } from '../../../platform/waiting.ts';
import { later } from '../../../testing/later.ts';
import { option, part, tab } from '../../../testing/menu-registry/menus.ts';
import { administrator } from '../../../testing/person.ts';
import { OfflineStep } from '../../../views/v15/frame/index.ts';
import { frameKit as kit, openFrame } from '../../../views/v15/frame/kit.tsx';
import { Button } from '../../../views/v15/ui/button/Button.tsx';
import { crash, reportCrash } from '../notices/crash/crash.ts';
import { dismissed } from '../notices/update/update.ts';
import { providePending } from './connection.ts';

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
const _card = () => screen.queryByRole('group', { name: /^La conexión/ });
const _light = () => screen.getByRole('button', { name: /^La conexión/ });
const reload = () => vi.spyOn(location, 'reload').mockImplementation(() => {});

describe('el marco de la 1.5: los avisos y el ambiente de pruebas', () => {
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

  it('00 · E28, E29: en uso avisa la versión nueva, sin recargar; cerrada, no vuelve hasta la próxima vez', () => {
    const reloaded = reload();
    openFrame({ who: admin, parts: counter });
    act(() => newVersion.set(true));
    const notice = screen.getByRole('status', { name: 'Hay una versión nueva' });
    expect(reloaded).not.toHaveBeenCalled();
    fireEvent.click(within(notice).getByRole('button', { name: 'Ahora no' }));
    expect(screen.queryByRole('status', { name: 'Hay una versión nueva' })).toBeNull();
    expect(kit.toast()).toBe('Se actualiza sola la próxima vez.');
  });

  it('00 · E30: «Actualizar» vuelve a cargar la aplicación en la misma parte', async () => {
    const reloaded = reload();
    openFrame({ who: admin, parts: counter, path: '/sell' });
    act(() => newVersion.set(true));
    fireEvent.click(screen.getByRole('button', { name: /^Actualizar/ }));
    await waitFor(() => expect(reloaded).toHaveBeenCalledOnce());
    expect(route.get().path).toBe('/sell');
  });

  it('00 · E31: si el servidor ya no la entiende, se bloquea y solo deja tocar «Actualizar»', async () => {
    const reloaded = reload();
    openFrame({ who: admin, parts: counter });
    act(() => updateRequired.set(true));
    const block = screen.getByRole('alertdialog', { name: 'Hay que actualizar para seguir' });
    expect((document.getElementById('app') as HTMLElement).inert).toBe(true);
    fireEvent.click(within(block).getByRole('button', { name: /^Actualizar/ }));
    await waitFor(() => expect(reloaded).toHaveBeenCalledOnce());
  });

  it('00 · E42, E56: lo que tarda dice al lado qué hace y, al terminar, «Listo»; la espera de entrar no se ve', async () => {
    act(() => waitBar.set('Entrando'));
    const { unmount } = openFrame({ who: admin, parts: counter });
    expect(screen.queryByText('Entrando')).toBeNull();
    act(() => waitBar.set(undefined));
    expect(screen.queryByText('Listo')).toBeNull();
    unmount();
    vi.useFakeTimers();
    let finish = () => {};
    function Saving() {
      return (
        <Button
          doing="Guardando los cambios"
          onPress={() => new Promise<void>((done) => (finish = done))}
        >
          Guardar
        </Button>
      );
    }
    openFrame({
      who: admin,
      parts: [part('sell', 'Vender', [{ ...tab('sell', 'Vender'), lazy: async () => Saving }])],
    });
    await later(0);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await later(1000);
    expect(within(kit.workArea()).getByRole('status').textContent).toBe('Guardando los cambios');
    await act(async () => finish());
    await later(0);
    expect(within(kit.workArea()).getByRole('status').textContent).toBe('Listo');
  });

  it('00 · E49, E50: «Algo salió mal» dice qué hacer y deja avisar; «Avisar y seguir» lo guarda y vuelve', async () => {
    openFrame({ who: admin, parts: counter });
    await act(() => reportCrash());
    const dialog = screen.getByRole('dialog', { name: 'Algo salió mal' });
    expect(within(dialog).getByText(/^Código F-\d{4} · /)).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Lo que va en el aviso' })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: /^Avisar y seguir/ }));
    expect(screen.queryByRole('dialog', { name: 'Algo salió mal' })).toBeNull();
    expect(kit.toast()).toMatch(/^Aviso guardado\./);
    await act(() => reportCrash());
    fireEvent.click(screen.getByRole('button', { name: /^Seguir sin avisar/ }));
    expect(screen.queryByRole('dialog', { name: 'Algo salió mal' })).toBeNull();
  });

  it('00 · E51, E76: en el ambiente de pruebas, la cinta de obra y el cartel, iguales en claro y en oscuro', () => {
    openFrame({ who: admin, parts: counter, testing: true });
    // El cartel se lee también sin ver la pantalla: no está escondido para el lector.
    expect(kit.testSign()).toBe('Ambiente de prueba · nada de esto es real');
    expect(kit.testTape()).toBe(true);
    setMode('dark');
    expect(kit.testSign()).toBe('Ambiente de prueba · nada de esto es real');
    expect(kit.testTape()).toBe(true);
    // Que la cinta sea amarilla y negra, igual en claro y en oscuro, lo mira la captura (T176).
  });

  it('00 · E52: en producción no hay cinta ni cartel', () => {
    openFrame({ who: admin, parts: counter });
    expect(screen.queryByText('Ambiente de prueba · nada de esto es real')).toBeNull();
    expect(kit.testTape()).toBe(false);
    expect(kit.testSign()).toBe('');
  });

  it('14 · E148: sin conexión, el aviso se ve en cada paso de lo que se abre encima, en la computadora y el celular', () => {
    const steps = () =>
      render(
        <div>
          <section aria-label="Paso 1">
            <OfflineStep />
          </section>
          <section aria-label="Paso 2">
            <OfflineStep />
          </section>
        </div>,
      );
    const { unmount } = steps();
    expect(screen.queryAllByRole('status', { name: 'Sin conexión' })).toHaveLength(0);
    act(() => online.set(false));
    for (const step of ['Paso 1', 'Paso 2'])
      expect(
        within(screen.getByRole('region', { name: step })).getByRole('status').textContent,
      ).toBe('Sin conexión');
    unmount();
  });
});
