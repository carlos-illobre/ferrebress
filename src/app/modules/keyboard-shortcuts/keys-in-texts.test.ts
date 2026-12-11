import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { keysInText } from '../../platform/view/keys-in-text.ts';
import { fakeServer } from '../../testing/fake-server.ts';
import { person } from '../sign-in/index.ts';
import { keyResolver, loadDefaultKeys, resolverOf } from './index.ts';

const ana = {
  userId: '0190a000-0000-7000-8000-0000000000a1',
  name: 'Ana',
  email: 'ana@example.com',
  roles: [],
  permissions: ['keyboard-shortcuts.use'],
  rolesChangedBy: null,
  rolesChangedAt: null,
} as unknown as Person;

// La ayuda de guardar un rol, escrita con la marca, nunca con la tecla.
const help = '{{Apretá [[role.save]] para guardar||Tocá «Guardar»}}.';

// Lo que esta computadora tiene guardado de lo que eligió Ana: «Guardar» con Alt + Y.
const altY = () =>
  localStorage.setItem(
    'shortcuts',
    JSON.stringify({
      [ana.userId]: { hash: 'h-y', choices: [{ command: 'role.save', combo: 'Alt+Y' }] },
    }),
  );

const asPhone = () =>
  Object.defineProperty(navigator, 'userAgentData', {
    configurable: true,
    get: () => ({ mobile: true }),
  });

describe('las teclas de la persona en las ayudas y el manual', () => {
  afterEach(() => {
    person.set(undefined);
    localStorage.clear();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'userAgentData');
  });

  it('E44: quien cambió «Guardar» a Alt + Y ve Alt + Y en la ayuda de esa pantalla', async () => {
    altY();
    fakeServer({});
    const { start } = await import('../../keyboard/shortcuts/layer.ts');
    person.set(ana);
    const stop = start();
    expect(keysInText(help, keyResolver.get())).toBe('Apretá Alt + Y para guardar.');
    stop();
    expect(keyResolver.get()).toBeUndefined();
  });

  it('E44: sin cambiar nada, la ayuda dice la de arranque, y una acción «Sin tecla» lo dice', async () => {
    fakeServer({});
    const { start } = await import('../../keyboard/shortcuts/layer.ts');
    person.set(ana);
    const stop = start();
    expect(keysInText(help, keyResolver.get())).toBe('Apretá Alt + G para guardar.');
    stop();
    expect(keysInText('[[role.save]]', resolverOf({ 'role.save': null }))).toBe('Sin tecla');
    expect(keysInText('[[nadie.sabe]]', resolverOf({}))).toBe('');
  });

  it('E45: el manual abierto sin haber entrado muestra las de arranque, sin leer la sesión ni pedir nada', async () => {
    const server = fakeServer({});
    altY();
    const keys = await loadDefaultKeys();
    expect(keys['role.save']).toBe('Alt+G');
    expect(keysInText(help, resolverOf(keys))).toBe('Apretá Alt + G para guardar.');
    expect(server.sent).toEqual([]);
  });

  it('E46: en el celular, aun con «Atajos de teclado», no hay teclas: la ayuda usa la forma con el mouse', async () => {
    asPhone();
    fakeServer({});
    const { start } = await import('./../../keyboard/shortcuts/index.ts');
    person.set(ana);
    const stop = start();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(keyResolver.get()).toBeUndefined();
    expect(keysInText(help, keyResolver.get())).toBe('Tocá «Guardar».');
    stop();
  });

  it('E46: sin el permiso tampoco hay teclas', async () => {
    fakeServer({});
    const { start } = await import('./../../keyboard/shortcuts/index.ts');
    person.set({ ...ana, permissions: [] } as unknown as Person);
    const stop = start();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(keysInText(help, keyResolver.get())).toBe('Tocá «Guardar».');
    stop();
  });
});
