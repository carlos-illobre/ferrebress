import { permissionsHash as hashOf } from '@ferrebress/shared/contracts/can';
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keyboardOn } from '../modules/keyboard-shortcuts/index.ts';
import { person, watchPermissions } from '../modules/sign-in/index.ts';
import { mode } from '../platform/appearance/theme.ts';
import { permissionsHash, readServerHeader } from '../platform/server/api.ts';
import { fakeServer } from '../testing/fake-server.ts';
import { keysShown, markedId } from '../testing/keyboard/marks.ts';
import { start as startNavigation } from './navigation/index.ts';
import { start as startShortcuts } from './shortcuts/index.ts';

// Cada capa avisa cuando se baja: con la puerta cerrada, no se baja.
const loaded = vi.hoisted(() => [] as string[]);
vi.mock('./shortcuts/layer.ts', async (original) => {
  loaded.push('shortcuts');
  return original();
});
vi.mock('./navigation/layer.ts', async (original) => {
  loaded.push('navigation');
  return original();
});

const ana = (permissions: string[]): Person =>
  ({
    userId: '0190a000-0000-7000-8000-0000000000a1',
    name: 'Ana',
    email: 'ana@example.com',
    roles: [{ id: '0190a000-0000-7000-8000-00000000a001', name: 'Vendedor' }],
    permissions,
    rolesChangedBy: null,
    rolesChangedAt: null,
  }) as Person;
const withKeyboard = ana(['users.view', 'keyboard-shortcuts.use']);
const withoutKeyboard = ana(['users.view']);

const press = (key: string, extra: KeyboardEventInit = {}, target: EventTarget = window) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }),
  );
const altO = () => press('o', { code: 'KeyO', altKey: true });

// Lo que el teclado hace solo con las capas prendidas: Alt O cambia el modo y las flechas mueven la
// marca.
async function keyboardWorks(): Promise<boolean> {
  const before = mode.get();
  altO();
  const changed = mode.get() !== before;
  if (changed) altO();
  return changed;
}

describe('la puerta del teclado', () => {
  let stops: (() => void)[] = [];
  beforeEach(() => {
    document.body.innerHTML = `
      <main data-layer>
        <form id="search"><input id="box" aria-label="Buscar" /></form>
        <button id="a" data-mark>A</button><button id="b" data-mark>B</button>
      </main>`;
  });
  afterEach(() => {
    for (const stop of stops) stop();
    stops = [];
    person.set(undefined);
    permissionsHash.set(undefined);
    vi.unstubAllGlobals();
    document.body.className = '';
  });
  const start = () => {
    stops = [startNavigation(), startShortcuts()];
  };

  it('00 · R12.2: abierta solo con la persona entrada, el permiso y la computadora', () => {
    expect(keyboardOn(withKeyboard, false)).toBe(true);
    expect(keyboardOn(withoutKeyboard, false)).toBe(false);
    expect(keyboardOn(withKeyboard, true)).toBe(false);
    expect(keyboardOn(undefined, false)).toBe(false);
  });

  it('con la puerta cerrada las capas no se bajan', async () => {
    person.set(withoutKeyboard);
    start();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(loaded).toEqual([]);
  });

  it('E01: sin el permiso, Alt no muestra letras y Alt más una letra no hace nada', () => {
    person.set(withoutKeyboard);
    start();
    expect(press('Alt', { altKey: true })).toBe(true);
    expect(keysShown()).toBe(false);
    const before = mode.get();
    expect(altO()).toBe(true);
    expect(mode.get()).toBe(before);
  });

  it('E02 y E03: sin el permiso, Tab, Enter y Espacio sobre un botón, y Enter del lector en la búsqueda, quedan para el navegador', () => {
    person.set(withoutKeyboard);
    start();
    const button = document.getElementById('a') as HTMLElement;
    const box = document.getElementById('box') as HTMLElement;
    box.focus();
    expect(press('Tab', {}, box)).toBe(true);
    expect(press('Enter', {}, button)).toBe(true);
    expect(press(' ', {}, button)).toBe(true);
    // El lector escribe el código y aprieta Enter: nada lo frena, y la búsqueda se manda.
    for (const digit of '7790001') expect(press(digit, {}, box)).toBe(true);
    expect(press('Enter', {}, box)).toBe(true);
  });

  it('E04: sin el permiso, las flechas no muestran la marca', () => {
    person.set(withoutKeyboard);
    start();
    press('ArrowDown');
    expect(markedId()).toBeUndefined();
  });

  it('E47 y E48 (la puerta): darle, sacarle y volver a darle el permiso a un rol de la persona prende, apaga y vuelve a prender el teclado sin recargar', async () => {
    person.set(withoutKeyboard);
    start();
    expect(await keyboardWorks()).toBe(false);
    person.set(withKeyboard);
    await vi.waitFor(async () => expect(await keyboardWorks()).toBe(true));
    press('ArrowDown');
    expect(markedId()).toBe('a');
    person.set(withoutKeyboard);
    expect(await keyboardWorks()).toBe(false);
    person.set(withKeyboard);
    await vi.waitFor(async () => expect(await keyboardWorks()).toBe(true));
    expect(loaded).toEqual(['navigation', 'shortcuts']);
  });

  it('E47: le dan el permiso a un rol de la persona; con el próximo pedido, que trae la huella `p` nueva, el teclado se prende sin recargar', async () => {
    person.set(withoutKeyboard);
    start();
    fakeServer({ '/api/start': { body: { person: withKeyboard } } });
    stops.push(watchPermissions());
    expect(await keyboardWorks()).toBe(false);
    const p = hashOf(withKeyboard.permissions);
    await readServerHeader(
      new Response('{}', { headers: { 'X-Ferrebress': `v=app-test; e=testing; p=${p}` } }),
    );
    await vi.waitFor(async () => expect(await keyboardWorks()).toBe(true));
  });

  it('E47: las demás personas siguen sin él', async () => {
    person.set(withKeyboard);
    start();
    await vi.waitFor(async () => expect(await keyboardWorks()).toBe(true));
    person.set({
      ...withoutKeyboard,
      userId: '0190a000-0000-7000-8000-0000000000b2',
      name: 'Beto',
    });
    expect(await keyboardWorks()).toBe(false);
  });

  it('otra persona con el permiso que entra en la misma computadora sigue con el teclado prendido', async () => {
    person.set(withKeyboard);
    start();
    await vi.waitFor(async () => expect(await keyboardWorks()).toBe(true));
    person.set({ ...withKeyboard, userId: '0190a000-0000-7000-8000-0000000000c3', name: 'Ceci' });
    expect(await keyboardWorks()).toBe(true);
  });

  it('E49 (R1.5): en la entrada, sin persona, Alt O no hace nada', async () => {
    start();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(await keyboardWorks()).toBe(false);
  });

  it('una bajada que llega con la puerta ya cerrada no prende nada', async () => {
    person.set(withKeyboard);
    start();
    person.set(withoutKeyboard);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(await keyboardWorks()).toBe(false);
  });
});
