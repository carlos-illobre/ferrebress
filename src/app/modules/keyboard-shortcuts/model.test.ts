import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { act, renderHook } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openScreens } from '../../platform/screens.ts';
import { online } from '../../platform/server/api.ts';
import { forgetFields } from '../../platform/server/fields.ts';
import { useNotice } from '../../platform/view/notify.ts';
import { fakeServer, held } from '../../testing/fake-server.ts';
import { option, part, tab } from '../../testing/menu-registry/menus.ts';
import { provideMenu } from '../frame/index.ts';
import { person } from '../sign-in/index.ts';
import { shortcutCatalog } from './catalog.ts';
import { myChoices } from './choices/mine.ts';
import {
  keyboardShortcutsModel,
  type ShortcutRow,
  type ShortcutsModel,
  useKeyboardShortcuts,
} from './model.ts';

const path = '/api/me/shortcuts';
const ana = {
  userId: '0190a000-0000-7000-8000-0000000000a1',
  name: 'Ana',
  email: 'ana@example.com',
  roles: [],
  permissions: ['keyboard-shortcuts.use'],
  rolesChangedBy: null,
  rolesChangedAt: null,
} as unknown as Person;

// Dos pantallas con sus teclas de arranque, como las dejan los `keys.ts`, y las de toda la aplicación.
const catalog = {
  defaults: {
    'app.mode': 'Alt+O',
    'role.save': 'Alt+G',
    'role.search': 'Alt+B',
    'role.note': 'Alt+N',
    'role.duplicate': 'Alt+U',
    'users.authorize': 'Alt+Z',
    'role.unnamed': 'Alt+H',
  },
  names: {
    'app.mode': 'Cambiar el modo claro u oscuro',
    'role.save': 'Guardar',
    'role.search': 'Buscar',
    'role.note': 'Nota',
    'role.duplicate': 'Duplicar',
    'users.authorize': 'Autorizar',
  },
};

// Lo que el servidor guardó, tal como contesta el `PUT`.
const saved = (choices: { command: string; combo: string | null }[]) => ({
  body: { hash: `h-${choices.length}`, choices },
});

const pressKey = (init: KeyboardEventInit) =>
  dispatchEvent(new KeyboardEvent('keydown', { cancelable: true, bubbles: true, ...init }));
const alt = (letter: string) =>
  pressKey({ key: letter.toLowerCase(), code: `Key${letter}`, altKey: true });

const rows = (model: ShortcutsModel) => model.screen.get().groups.flatMap((group) => group.rows);
const row = (model: ShortcutsModel, command: string) =>
  rows(model).find((one) => one.command === command) as ShortcutRow;
const keyOf = (model: ShortcutsModel, command: string) => row(model, command).key;

describe('Configuración → Atajos de teclado: el modelo', () => {
  let model: ShortcutsModel;
  beforeEach(() => {
    provideMenu(
      [part('sell', 'Vender', [tab('users', 'Usuarios')])],
      [option('users', 'Usuarios', [tab('role', 'Roles')])],
    );
    shortcutCatalog.set(catalog);
    person.set(ana);
    online.set(true);
    model = keyboardShortcutsModel();
  });
  afterEach(() => {
    model.stop();
    person.set(undefined);
    myChoices.set(undefined);
    shortcutCatalog.set(undefined);
    provideMenu([], []);
    forgetFields();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('R5.1, R6.1: la lista empieza por las de toda la aplicación y sigue cada «Parte · Pantalla» en el orden del menú', () => {
    const groups = model.screen.get().groups;
    expect(groups.map((group) => group.title)).toEqual([
      'En toda la aplicación',
      'Vender · Usuarios',
      'Más · Roles',
    ]);
    expect(groups[2]?.rows.map((one) => [one.name, one.key])).toEqual([
      ['Guardar', 'Alt + G'],
      ['Buscar', 'Alt + B'],
      ['Nota', 'Alt + N'],
      ['Duplicar', 'Alt + U'],
    ]);
  });

  it('R5.1: el buscador encuentra por el nombre de la acción, sin tildes, o por la tecla', () => {
    model.search('GUARD');
    expect(rows(model).map((one) => one.command)).toEqual(['role.save']);
    model.search('alt + z');
    expect(rows(model).map((one) => one.command)).toEqual(['users.authorize']);
    expect(model.screen.get().empty).toBeUndefined();
    model.search('nada parecido ');
    expect(model.screen.get()).toMatchObject({
      groups: [],
      term: 'nada parecido ',
      empty: 'Ningún atajo con «nada parecido»',
    });
  });

  it('E30: se toca «Guardar», dice «Apretá la tecla nueva», y con Alt + Y queda Alt + Y, sin otro botón, con el PUT de la lista', async () => {
    const server = fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Alt+Y' }]) });
    model.wait('role.save');
    expect(row(model, 'role.save').waiting).toBe(true);
    alt('Y');
    expect(keyOf(model, 'role.save')).toBe('Alt + Y');
    expect(row(model, 'role.save')).toMatchObject({ waiting: false, changed: true });
    await vi.waitFor(() =>
      expect(server.bodies(path)).toEqual([
        { choices: [{ command: 'role.save', combo: 'Alt+Y' }] },
      ]),
    );
    await vi.waitFor(() => expect(myChoices.get()?.hash).toBe('h-1'));
  });

  it('R5.1: mientras espera, Esc lo deja como estaba; Alt, Ctrl o Mayús solos siguen esperando', () => {
    const server = fakeServer({});
    model.wait('role.save');
    pressKey({ key: 'Alt', code: 'AltLeft', altKey: true });
    expect(row(model, 'role.save').waiting).toBe(true);
    pressKey({ key: 'Escape', code: 'Escape' });
    expect(row(model, 'role.save')).toMatchObject({ waiting: false, key: 'Alt + G' });
    expect(server.sent).toEqual([]);
  });

  it('tocar otra vez el renglón que espera deja de esperar', () => {
    model.wait('role.save');
    model.wait('role.save');
    expect(row(model, 'role.save').waiting).toBe(false);
  });

  it('E31: con Alt + B, que ya es «Buscar», dice «Alt + B ya es “Buscar”»; «Cambiarlas de lugar» deja Guardar con Alt + B y Buscar con Alt + G', async () => {
    const server = fakeServer({
      [path]: saved([
        { command: 'role.save', combo: 'Alt+B' },
        { command: 'role.search', combo: 'Alt+G' },
      ]),
    });
    model.wait('role.save');
    alt('B');
    expect(row(model, 'role.save').clash).toBe('Alt + B ya es “Buscar”');
    expect(server.sent).toEqual([]);
    model.swap();
    expect(keyOf(model, 'role.save')).toBe('Alt + B');
    expect(keyOf(model, 'role.search')).toBe('Alt + G');
    expect(row(model, 'role.save').clash).toBeUndefined();
    await vi.waitFor(() =>
      expect(server.bodies(path)).toEqual([
        {
          choices: [
            { command: 'role.save', combo: 'Alt+B' },
            { command: 'role.search', combo: 'Alt+G' },
          ],
        },
      ]),
    );
  });

  it('E31: con una de toda la aplicación (Alt O, el modo) también choca', () => {
    model.wait('role.save');
    alt('O');
    expect(row(model, 'role.save').clash).toBe('Alt + O ya es “Cambiar el modo claro u oscuro”');
  });

  it('E32: «Cancelar» deja las dos como estaban, sin mandar nada', () => {
    const server = fakeServer({});
    model.wait('role.save');
    alt('B');
    model.cancel();
    expect(keyOf(model, 'role.save')).toBe('Alt + G');
    expect(keyOf(model, 'role.search')).toBe('Alt + B');
    expect(row(model, 'role.save').clash).toBeUndefined();
    expect(server.sent).toEqual([]);
  });

  it('E33: una tecla que usa una acción de otra pantalla queda sin preguntar', () => {
    fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Alt+Z' }]) });
    model.wait('role.save');
    alt('Z');
    expect(row(model, 'role.save').key).toBe('Alt + Z');
    expect(row(model, 'role.save').clash).toBeUndefined();
    expect(keyOf(model, 'users.authorize')).toBe('Alt + Z');
  });

  it.each([
    ['Ctrl + W', { key: 'w', code: 'KeyW', ctrlKey: true }],
    ['Ctrl + T', { key: 't', code: 'KeyT', ctrlKey: true }],
    ['Ctrl + L', { key: 'l', code: 'KeyL', ctrlKey: true }],
    ['F5', { key: 'F5', code: 'F5' }],
  ])(
    'E34: con %s dice «Esa tecla la usa el navegador; elegí otra» y sigue con la que tenía',
    (_, init) => {
      const server = fakeServer({});
      model.wait('role.save');
      pressKey(init);
      expect(row(model, 'role.save')).toMatchObject({
        note: 'Esa tecla la usa el navegador; elegí otra',
        key: 'Alt + G',
        waiting: false,
      });
      expect(server.sent).toEqual([]);
    },
  );

  it.each([
    ['↓', { key: 'ArrowDown', code: 'ArrowDown' }],
    ['Enter', { key: 'Enter', code: 'Enter' }],
    ['Esc', { key: 'Escape', code: 'Escape' }],
  ])('E35: con %s dice «Esa tecla es para moverse» y sigue con la que tenía', (_, init) => {
    const server = fakeServer({});
    model.wait('role.save');
    pressKey(init);
    expect(row(model, 'role.save')).toMatchObject({
      note: 'Esa tecla es para moverse',
      key: 'Alt + G',
      waiting: false,
    });
    expect(server.sent).toEqual([]);
  });

  it('una tecla con +, como Ctrl + +, se dice con el signo', () => {
    fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Ctrl++' }]) });
    model.wait('role.save');
    pressKey({ key: '+', code: 'BracketRight', ctrlKey: true });
    expect(keyOf(model, 'role.save')).toBe('Ctrl + +');
  });

  it('sin conexión al mandar el cambio, vuelve a como estaba y avisa', async () => {
    fakeServer({ [path]: 'offline' });
    model.wait('role.save');
    alt('Y');
    await vi.waitFor(() => expect(keyOf(model, 'role.save')).toBe('Alt + G'));
  });

  it('la misma tecla que ya tiene no cambia nada', () => {
    const server = fakeServer({});
    model.wait('role.save');
    alt('G');
    expect(row(model, 'role.save')).toMatchObject({ key: 'Alt + G', changed: false });
    expect(server.sent).toEqual([]);
  });

  it('E36: «Guardar» cambiado a Alt + Y vuelve a Alt + G con «Volver a como viene» de su renglón', async () => {
    myChoices.set({ hash: 'h', choices: [{ command: 'role.save', combo: 'Alt+Y' }] });
    const server = fakeServer({ [path]: saved([]) });
    expect(row(model, 'role.save').changed).toBe(true);
    model.restore('role.save');
    expect(row(model, 'role.save')).toMatchObject({ key: 'Alt + G', changed: false });
    await vi.waitFor(() => expect(server.bodies(path)).toEqual([{ choices: [] }]));
  });

  it('R5.9: una acción «Sin tecla» se ve sin tecla y vuelve a la suya con «Volver a como viene»', () => {
    myChoices.set({ hash: 'h', choices: [{ command: 'role.note', combo: null }] });
    fakeServer({ [path]: saved([]) });
    expect(row(model, 'role.note')).toMatchObject({ key: null, changed: true });
    model.restore('role.note');
    expect(row(model, 'role.note')).toMatchObject({ key: 'Alt + N', changed: false });
  });

  it('E37: «Volver a como viene» para todos devuelve los tres, con «Deshacer» 5 segundos que los deja como los había elegido', async () => {
    const mine = [
      { command: 'role.duplicate', combo: 'Alt+K' },
      { command: 'role.save', combo: 'Alt+Y' },
      { command: 'users.authorize', combo: 'Alt+W' },
    ];
    myChoices.set({ hash: 'h', choices: mine });
    const server = fakeServer({ [path]: [saved([]), saved(mine)] });
    const { result } = renderHook(() => useNotice());
    expect(model.screen.get().anyChanged).toBe(true);
    model.restoreAll();
    expect([
      keyOf(model, 'role.duplicate'),
      keyOf(model, 'role.save'),
      keyOf(model, 'users.authorize'),
    ]).toEqual(['Alt + U', 'Alt + G', 'Alt + Z']);
    expect(model.screen.get().anyChanged).toBe(false);
    await vi.waitFor(() => expect(result.current.notice?.action?.label).toBe('Deshacer'));
    expect(result.current.notice?.action?.ms).toBe(5000);
    act(() => result.current.act());
    expect(keyOf(model, 'role.save')).toBe('Alt + Y');
    await vi.waitFor(() =>
      expect(server.bodies(path)).toEqual([{ choices: [] }, { choices: mine }]),
    );
  });

  it('E38: con «Buscar» en Alt + G y «Guardar» en Alt + Y, «Volver a como viene» en «Guardar» dice «Alt + G ya es “Buscar”»', () => {
    myChoices.set({
      hash: 'h',
      choices: [
        { command: 'role.save', combo: 'Alt+Y' },
        { command: 'role.search', combo: 'Alt+G' },
      ],
    });
    const server = fakeServer({});
    model.restore('role.save');
    expect(row(model, 'role.save').clash).toBe('Alt + G ya es “Buscar”');
    expect(server.sent).toEqual([]);
  });

  it('R5.8: sin conexión, la lista se ve gris con «Sin conexión» y no se puede cambiar', () => {
    const server = fakeServer({});
    online.set(false);
    expect(model.screen.get()).toMatchObject({
      offline: true,
      offlineText: 'Sin conexión: los atajos andan, pero se cambian con conexión',
    });
    model.wait('role.save');
    alt('Y');
    model.restore('role.save');
    model.restoreAll();
    expect(row(model, 'role.save')).toMatchObject({ key: 'Alt + G', waiting: false });
    expect(server.sent).toEqual([]);
  });

  it('si el PUT falla, vuelve a como estaba y avisa «No se pudo cambiar el atajo»', async () => {
    fakeServer({ [path]: { status: 500, body: { error: 'unexpected' } } });
    const { result } = renderHook(() => useNotice());
    model.wait('role.save');
    alt('Y');
    expect(keyOf(model, 'role.save')).toBe('Alt + Y');
    await vi.waitFor(() => expect(keyOf(model, 'role.save')).toBe('Alt + G'));
    expect(result.current.notice?.words.long).toBe('No se pudo cambiar el atajo. Probá de nuevo.');
  });

  it('sin el permiso, el PUT vuelve atrás y dice que ya no lo tiene', async () => {
    fakeServer({ [path]: { status: 403, body: { error: 'forbidden' } } });
    const { result } = renderHook(() => useNotice());
    model.wait('role.save');
    alt('Y');
    await vi.waitFor(() => expect(keyOf(model, 'role.save')).toBe('Alt + G'));
    expect(result.current.notice?.words.long).toBe(
      'Ya no tenés «Atajos de teclado»: no se cambió.',
    );
  });

  it('con dos cambios seguidos, vale la respuesta del último, aunque la del primero llegue después', async () => {
    const first = held(saved([{ command: 'role.save', combo: 'Alt+Y' }]));
    const last = [
      { command: 'role.duplicate', combo: 'Alt+K' },
      { command: 'role.save', combo: 'Alt+Y' },
    ];
    fakeServer({ [path]: [first.reply, saved(last)] });
    model.wait('role.save');
    alt('Y');
    model.wait('role.duplicate');
    alt('K');
    await vi.waitFor(() => expect(myChoices.get()?.hash).toBe('h-2'));
    first.release();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(myChoices.get()?.hash).toBe('h-2');
    expect(keyOf(model, 'role.duplicate')).toBe('Alt + K');
  });

  it('lo que contesta el servidor cuando ya entró otra persona no se aplica', async () => {
    const answer = held(saved([{ command: 'role.save', combo: 'Alt+Y' }]));
    fakeServer({ [path]: answer.reply });
    model.wait('role.save');
    alt('Y');
    person.set(undefined);
    myChoices.set(undefined);
    answer.release();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(myChoices.get()).toBeUndefined();
  });

  it('sin la lista de la capa todavía, no hay renglones', () => {
    shortcutCatalog.set(undefined);
    expect(model.screen.get().groups).toEqual([]);
  });

  it('una pantalla que no está en el menú va al final, en «Otras pantallas»', () => {
    model.stop();
    provideMenu([], []);
    model = keyboardShortcutsModel();
    expect(model.screen.get().groups.map((group) => group.title)).toEqual([
      'En toda la aplicación',
      'Otras pantallas',
    ]);
  });

  it('meta: buscar en una lista de 1.000 acciones tarda menos de 5 ms por tecla', () => {
    const defaults: Record<string, string> = {};
    const names: Record<string, string> = {};
    for (let i = 0; i < 1000; i++) {
      defaults[`screen-${i % 40}.action${i}`] = `Alt+${String.fromCharCode(65 + (i % 26))}`;
      names[`screen-${i % 40}.action${i}`] = `Acción número ${i}`;
    }
    shortcutCatalog.set({ defaults, names });
    const typed = 'número 99';
    const times = Array.from({ length: 5 }, () =>
      [...typed].map((_, i) => {
        const start = performance.now();
        model.search(typed.slice(0, i + 1));
        return performance.now() - start;
      }),
    ).flat();
    const median = times.sort((a, b) => a - b)[Math.floor(times.length / 2)] as number;
    expect(median).toBeLessThan(5);
    expect(rows(model).length).toBeGreaterThan(0);
  });

  it('el gancho de la vista da lo mismo que el modelo y lo apaga al salir', () => {
    const { result, unmount } = renderHook(() => useKeyboardShortcuts());
    expect(result.current.groups[0]?.title).toBe('En toda la aplicación');
    act(() => result.current.search('guardar'));
    expect(result.current.term).toBe('guardar');
    unmount();
  });
});

describe('la capa de los atajos y la lista', () => {
  afterEach(() => {
    person.set(undefined);
    openScreens.set([]);
    myChoices.set(undefined);
    forgetFields();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('E30: desde que «Guardar» queda con Alt + Y, Alt + Y guarda y Alt + G ya no, sin recargar', async () => {
    const { start } = await import('../../keyboard/shortcuts/layer.ts');
    const save = vi.fn();
    openScreens.set([{ name: 'role', model: () => ({ save }) }]);
    person.set(ana);
    online.set(true);
    const stop = start();
    fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Alt+Y' }]) });
    const model = keyboardShortcutsModel();
    expect(keyOf(model, 'role.save')).toBe('Alt + G');
    model.wait('role.save');
    alt('Y');
    alt('Y');
    expect(save).toHaveBeenCalledTimes(1);
    save.mockClear();
    alt('G');
    expect(save).not.toHaveBeenCalled();
    model.stop();
    stop();
  });
  it('E30: mientras espera la tecla nueva, los atajos no andan: Alt + G no guarda', async () => {
    const { start } = await import('../../keyboard/shortcuts/layer.ts');
    const save = vi.fn();
    openScreens.set([{ name: 'role', model: () => ({ save }) }]);
    person.set(ana);
    const stop = start();
    const server = fakeServer({});
    const model = keyboardShortcutsModel();
    model.wait('role.save');
    alt('G');
    expect(save).not.toHaveBeenCalled();
    expect(server.sent).toEqual([]);
    alt('G');
    expect(save).toHaveBeenCalledTimes(1);
    model.stop();
    stop();
  });
});
