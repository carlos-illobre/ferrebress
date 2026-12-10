import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createStore } from '../../platform/store.ts';
import { eye, eyeKey, toggleEye, watchEye } from './eye.ts';
import { frameSettings } from './settings.ts';

const ana = '6f1c2b1e-8a3d-4c5e-9f00-000000000001';
const beto = '6f1c2b1e-8a3d-4c5e-9f00-000000000002';

// Una persona con solo el rol Vendedor: no tiene ningún permiso del catálogo (02 · R8.2).
const vendor = (userId: string): Person => ({
  userId,
  name: 'Ana',
  email: 'ana@ferrebress.test',
  roles: [{ id: 'seller', name: 'Vendedor' }],
  permissions: [],
  rolesChangedBy: null,
  rolesChangedAt: null,
});

const signedIn = createStore<Person | undefined>(undefined);
let stop = () => {};
const enter = (userId: string | undefined) => signedIn.set(userId ? vendor(userId) : undefined);
const covered = () => document.documentElement.dataset.eye === 'hidden';
const saved = () => JSON.parse(localStorage.getItem(eyeKey) ?? 'null');

beforeEach(() => {
  localStorage.clear();
  signedIn.set(undefined);
  stop = watchEye(signedIn);
});

afterEach(() => {
  stop();
  vi.restoreAllMocks();
});

describe('el ojo (Zócalo 00 · R1.13 a R1.15; 00 · R1.15)', () => {
  it('Zócalo 00 · E99: tocarlo tapa los importes sensibles; tocarlo de nuevo los muestra', () => {
    enter(ana);
    expect(eye.get()).toEqual({ hidden: false });
    toggleEye();
    expect(eye.get()).toEqual({ hidden: true });
    expect(covered()).toBe(true);
    toggleEye();
    expect(eye.get()).toEqual({ hidden: false });
    expect(covered()).toBe(false);
  });

  it('Zócalo 00 · E100: al salir y volver a entrar en ese dispositivo queda como lo dejó', () => {
    enter(ana);
    toggleEye();
    enter(undefined);
    expect(covered()).toBe(false);
    enter(ana);
    expect(covered()).toBe(true);
    toggleEye();
    enter(undefined);
    enter(ana);
    expect(eye.get()).toEqual({ hidden: false });
  });

  it('Zócalo 00 · E101: otro dispositivo, u otra persona en el mismo, tiene el suyo', () => {
    enter(ana);
    toggleEye();
    enter(beto);
    expect(covered()).toBe(false);
    // El celular de Ana: su propio guardado, que la dejó a la vista.
    enter(undefined);
    localStorage.clear();
    enter(ana);
    expect(covered()).toBe(false);
  });

  it('00 · E131 y E102: está para quien entró, con cualquier permiso; sin sesión, no hay ojo', () => {
    expect(eye.get()).toBeUndefined();
    enter(ana);
    expect(eye.get()).toEqual({ hidden: false });
    enter(undefined);
    expect(eye.get()).toBeUndefined();
    toggleEye();
    expect(localStorage.getItem(eyeKey)).toBeNull();
  });

  it('cambia en un cuadro, sin pedidos (frame.md § 9)', () => {
    const fetching = vi.spyOn(globalThis, 'fetch');
    enter(ana);
    toggleEye();
    expect(covered()).toBe(true);
    expect(fetching).not.toHaveBeenCalled();
  });

  it('guarda a lo sumo 20 personas, la última primero; la más vieja sale', () => {
    const people = Array.from(
      { length: frameSettings.eyePeople + 1 },
      (_, i) => `6f1c2b1e-8a3d-4c5e-9f00-${String(i).padStart(12, '0')}`,
    );
    for (const id of people) {
      enter(id);
      toggleEye();
    }
    const { order, hidden } = saved();
    expect(order).toHaveLength(frameSettings.eyePeople);
    expect(order[0]).toBe(people.at(-1));
    expect(order).not.toContain(people[0]);
    expect(hidden).not.toContain(people[0]);
    enter(people[0]);
    expect(covered()).toBe(false);
  });

  it.each([
    ['no es JSON', '{'],
    ['no tiene la forma', JSON.stringify({ hidden: 'todos' })],
    ['un id que no es UUID', JSON.stringify({ order: ['ana'], hidden: ['ana'] })],
    [
      'más de 20',
      JSON.stringify({
        order: Array.from({ length: 21 }, () => ana),
        hidden: [ana],
      }),
    ],
    ['lo heredado', `{"__proto__": {"order": ["${ana}"], "hidden": ["${ana}"]}}`],
  ])('lo guardado roto (%s) vale como «ojo abierto» (frame.md § 8)', (_, raw) => {
    localStorage.setItem(eyeKey, raw);
    enter(ana);
    expect(eye.get()).toEqual({ hidden: false });
    toggleEye();
    expect(saved()).toEqual({ order: [ana], hidden: [ana] });
  });
});
