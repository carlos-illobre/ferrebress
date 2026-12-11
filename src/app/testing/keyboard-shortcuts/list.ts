// La lista de Configuración → Atajos de teclado para las pruebas de su modelo: Ana adentro con «Atajos de
// teclado», un menú con dos pantallas, las teclas de arranque de esas pantallas y las de toda la
// aplicación, lo que contesta el `PUT` y cómo se lee un renglón. La tecla apretada llega como la pasa la
// capa de los atajos (capture.ts), ya hecha combinación: lo que hace la capa con el teclado se prueba en
// keyboard/shortcuts/capture.test.ts.
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { afterEach, beforeEach, vi } from 'vitest';
import { provideMenu } from '../../modules/frame/index.ts';
import { capturing, shortcutCatalog } from '../../modules/keyboard-shortcuts/catalog.ts';
import { myChoices } from '../../modules/keyboard-shortcuts/choices/mine.ts';
import {
  keyboardShortcutsModel,
  type ShortcutRow,
  type ShortcutsModel,
} from '../../modules/keyboard-shortcuts/model.ts';
import { person } from '../../modules/sign-in/index.ts';
import { online } from '../../platform/server/api.ts';
import { forgetFields } from '../../platform/server/fields.ts';
import { option, part, tab } from '../menu-registry/menus.ts';

export const path = '/api/me/shortcuts';
export const ana = {
  userId: '0190a000-0000-7000-8000-0000000000a1',
  name: 'Ana',
  email: 'ana@example.com',
  roles: [],
  permissions: ['keyboard-shortcuts.use'],
  rolesChangedBy: null,
  rolesChangedAt: null,
} as unknown as Person;

// Dos pantallas con sus teclas de arranque, como las dejan los `keys.ts`, y las de toda la aplicación.
export const catalog = {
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
export const saved = (choices: { command: string; combo: string | null }[]) => ({
  body: { hash: `h-${choices.length}`, choices },
});

// La combinación apretada mientras la lista espera, como se la pasa la capa; sin nadie esperando, nada.
export const press = (combo: string) => capturing.get()?.(combo);
export const alt = (letter: string) => press(`Alt+${letter}`);

export const rows = (model: ShortcutsModel) =>
  model.screen.get().groups.flatMap((group) => group.rows);
export const row = (model: ShortcutsModel, command: string) =>
  rows(model).find((one) => one.command === command) as ShortcutRow;
export const keyOf = (model: ShortcutsModel, command: string) => row(model, command).key;

// Prende la lista antes de cada prueba y la apaga después; da cómo leer la de la prueba en curso.
export function shortcutsList(): { model: () => ShortcutsModel; restart: () => void } {
  let model: ShortcutsModel;
  const restart = () => {
    model.stop();
    model = keyboardShortcutsModel();
  };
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
  return { model: () => model, restart };
}
