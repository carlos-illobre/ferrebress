import type { MyShortcuts } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { person } from '../../modules/sign-in/index.ts';
import { openScreens } from '../../platform/screens.ts';
import { readServerHeader, settle } from '../../platform/server/api.ts';
import { forgetFields } from '../../platform/server/fields.ts';
import { fakeServer, type Reply } from '../../testing/fake-server.ts';
import { start } from './index.ts';

const path = '/api/me/shortcuts';
const withKeyboard = (userId: string, name: string): Person =>
  ({
    userId,
    name,
    email: `${name}@example.com`,
    roles: [],
    permissions: ['keyboard-shortcuts.use'],
    rolesChangedBy: null,
    rolesChangedAt: null,
  }) as unknown as Person;
const ana = withKeyboard('0190a000-0000-7000-8000-0000000000a1', 'ana');
const beto = withKeyboard('0190a000-0000-7000-8000-0000000000b2', 'beto');

const altY: MyShortcuts = { hash: 'h-y', choices: [{ command: 'role.save', combo: 'Alt+Y' }] };
const altK: MyShortcuts = { hash: 'h-k', choices: [{ command: 'role.save', combo: 'Alt+K' }] };
const reply = (mine: MyShortcuts): Reply => ({ body: mine });

// Una respuesta cualquiera del servidor, con la huella `k` de lo elegido.
const answerWith = (k: string) =>
  readServerHeader(
    new Response('{}', { headers: { 'X-Ferrebress': `v=app-test; e=testing; k=${k}` } }),
  );

// Lo que dejó guardado esta computadora la última vez, como lo deja la aplicación.
const savedBefore = (copy: unknown) => localStorage.setItem('shortcuts', JSON.stringify(copy));

// La pantalla de un rol, abierta arriba, con «Guardar» que anota cuántas veces se guardó.
const save = vi.fn();
const press = (letter: string) =>
  dispatchEvent(
    new KeyboardEvent('keydown', {
      key: letter,
      code: `Key${letter.toUpperCase()}`,
      altKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
const saves = (letter: string) => {
  save.mockClear();
  press(letter);
  return save.mock.calls.length === 1;
};

describe('los atajos elegidos, en la aplicación', () => {
  let stop: () => void = () => {};
  // La capa se baja con la puerta abierta; bajada antes, ninguna prueba espera la primera vez en frío.
  beforeAll(() => import('./layer.ts'));
  beforeEach(() => {
    openScreens.set([{ name: 'role', model: () => ({ save }) }]);
  });
  afterEach(() => {
    stop();
    person.set(undefined);
    openScreens.set([]);
    forgetFields();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('E39: quien cambió «Guardar» a Alt + Y en otra computadora entra en esta, y con el próximo pedido Alt + Y guarda también acá', async () => {
    const server = fakeServer({ [path]: reply(altY) });
    stop = start();
    person.set(ana);
    await answerWith(altY.hash);
    await vi.waitFor(() => expect(saves('y')).toBe(true));
    expect(saves('g')).toBe(false);
    expect(server.bodies(path)).toHaveLength(1);
  });

  it('E39: otra persona que entra en la misma computadora tiene los suyos: para ella guarda Alt + G', async () => {
    savedBefore({ [ana.userId]: altY });
    fakeServer({});
    stop = start();
    person.set(ana);
    await vi.waitFor(() => expect(saves('y')).toBe(true));
    person.set(undefined);
    person.set(beto);
    await vi.waitFor(() => expect(saves('g')).toBe(true));
    expect(saves('y')).toBe(false);
  });

  it('R5.7: un cambio hecho en otra computadora llega con el próximo pedido, sin recargar', async () => {
    savedBefore({ [ana.userId]: altY });
    const server = fakeServer({ [path]: reply(altK) });
    stop = start();
    person.set(ana);
    await vi.waitFor(() => expect(saves('y')).toBe(true));
    await answerWith(altK.hash);
    await vi.waitFor(() => expect(saves('k')).toBe(true));
    expect(saves('y')).toBe(false);
    expect(server.bodies(path)).toHaveLength(1);
  });

  it('E40: sin conexión, Alt + Y, cambiado antes, guarda con lo último que bajó la computadora, sin pedir nada', async () => {
    savedBefore({ [ana.userId]: altY });
    const server = fakeServer({ [path]: 'offline' });
    stop = start();
    person.set(ana);
    await vi.waitFor(() => expect(saves('y')).toBe(true));
    expect(server.sent).toEqual([]);
  });

  it('se baja solo cuando cambia la huella `k`: la misma huella, o la de la copia, no pide nada', async () => {
    savedBefore({ [ana.userId]: altY });
    const server = fakeServer({ [path]: reply(altK) });
    stop = start();
    person.set(ana);
    await answerWith(altY.hash);
    await answerWith(altY.hash);
    expect(server.sent).toEqual([]);
    await answerWith(altK.hash);
    await answerWith(altK.hash);
    await vi.waitFor(() => expect(saves('k')).toBe(true));
    expect(server.bodies(path)).toHaveLength(1);
  });

  it('nunca con un temporizador: sin pedidos, pasa el tiempo y no se baja nada', async () => {
    vi.useFakeTimers();
    savedBefore({ [ana.userId]: altY });
    const server = fakeServer({ [path]: reply(altK) });
    stop = start();
    person.set(ana);
    await vi.advanceTimersByTimeAsync(24 * 60 * 60 * 1000);
    expect(server.sent).toEqual([]);
  });

  it('si la bajada no llega (se cortó la conexión), se vuelve a intentar con el próximo pedido que contesta bien', async () => {
    const server = fakeServer({ [path]: ['offline', reply(altY)] });
    stop = start();
    person.set(ana);
    await answerWith(altY.hash);
    await vi.waitFor(() => expect(server.bodies(path)).toHaveLength(1));
    expect(saves('y')).toBe(false);
    await settle(new Response('{}', { status: 200 }));
    await vi.waitFor(() => expect(saves('y')).toBe(true));
    expect(server.bodies(path)).toHaveLength(2);
  });

  it('lo bajado queda guardado para la próxima vez, sin conexión', async () => {
    fakeServer({ [path]: reply(altY) });
    stop = start();
    person.set(ana);
    await answerWith(altY.hash);
    await vi.waitFor(() => expect(saves('y')).toBe(true));
    stop();
    person.set(undefined);
    fakeServer({ [path]: 'offline' });
    stop = start();
    person.set(ana);
    await vi.waitFor(() => expect(saves('y')).toBe(true));
  });

  it('la copia guardada se valida al leer: lo roto se descarta y valen las de arranque', async () => {
    savedBefore({ [ana.userId]: { hash: 'h', choices: [{ command: 'role.save', combo: 7 }] } });
    fakeServer({});
    stop = start();
    person.set(ana);
    await vi.waitFor(() => expect(saves('g')).toBe(true));
  });

  it('lo que llega tarde de una persona que ya salió no cambia los atajos de la que entró', async () => {
    let release: (reply: Reply) => void = () => {};
    const late = new Promise<Reply>((resolve) => {
      release = resolve;
    });
    const server = fakeServer({ [path]: [{ held: late }, reply({ hash: 'h-b', choices: [] })] });
    stop = start();
    person.set(ana);
    await vi.waitFor(() => expect(saves('g')).toBe(true));
    await answerWith(altY.hash);
    await vi.waitFor(() => expect(server.bodies(path)).toHaveLength(1));
    person.set(undefined);
    person.set(beto);
    release(reply(altY));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(saves('g')).toBe(true);
    expect(saves('y')).toBe(false);
  });
});
