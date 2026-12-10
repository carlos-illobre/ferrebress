// La capa de los atajos. Cada pantalla declara sus comandos sobre su modelo (define.ts) y un mapa de
// teclas les pone la combinación; al apretarla, se ejecuta el comando de la pantalla de más arriba. Las
// de toda la aplicación («app.<comando>») valen en cualquier pantalla: hacen el comando de ese nombre de
// la pantalla de arriba si lo tiene (Alt + E escanea donde la pantalla lo ofrece) o, si no, el de «app».
// Mientras Alt está apretado, la página de arriba lleva la clase show-keys, para que la vista muestre las
// teclas. Las teclas de los botones no se escriben en el HTML; las letras sin Alt de una región como el
// menú son de la navegación (data-letters). Escucha antes que la navegación: una tecla que usa un atajo
// ya no la mueve.
import { topLayer } from '../layers.ts';
import { comboOf, shownKey } from './combo.ts';
import type { Command, ScreenShortcuts } from './define.ts';

// Por pantalla, el comando y lo que se muestra de su tecla («R», «1»).
export type ShortcutHints = Record<string, Record<string, string>>;

export type ShortcutsSetup = {
  // Los atajos que declaró cada pantalla.
  declared: readonly ScreenShortcuts[];
  // «<pantalla>.<comando>» y su combinación: «Alt+R».
  keymap: Readonly<Record<string, string>>;
  // La pantalla de más arriba y su modelo de ahora, si hay.
  topScreen: () => { name: string; model: () => unknown } | undefined;
  // Dónde dejar qué tecla tiene cada atajo, para que la vista la muestre; al apagarse, vacío.
  publishHints: (hints: ShortcutHints) => void;
  // Sin teclado físico (un celular), no hace nada.
  touchOnly?: boolean;
};

const showKeysClass = 'show-keys';
const appWide = 'app';
const arrowKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

type Screen = { commands: Record<string, Command<never>>; arrows?: 'screen' | undefined };

// Lo declarado, junto por pantalla (una pantalla puede declarar sus atajos en más de un archivo).
function byScreen(declared: readonly ScreenShortcuts[]): Map<string, Screen> {
  const screens = new Map<string, Screen>();
  for (const { screen, commands, arrows } of declared) {
    const before = screens.get(screen);
    screens.set(screen, {
      commands: { ...before?.commands, ...commands },
      arrows: arrows ?? before?.arrows,
    });
  }
  return screens;
}

// Por combinación, los comandos que la tienen en una pantalla, en el orden de su archivo.
function commandsByCombo(screen: string, keymap: ShortcutsSetup['keymap'], found: Screen) {
  const combos = new Map<string, string[]>();
  for (const name of Object.keys(found.commands)) {
    const combo = keymap[`${screen}.${name}`];
    if (combo) combos.set(combo, [...(combos.get(combo) ?? []), name]);
  }
  return combos;
}

export function hintsOf(keymap: Readonly<Record<string, string>>): ShortcutHints {
  const shown: ShortcutHints = {};
  for (const [command, combo] of Object.entries(keymap)) {
    const [screen, name] = command.split('.') as [string, string];
    shown[screen] = { ...shown[screen], [name]: shownKey(combo) };
  }
  return shown;
}

// Una de toda la aplicación se muestra también en el botón de cada pantalla que tiene ese comando
// (la E de «Escanear»).
function withAppWide(hints: ShortcutHints, screens: Map<string, Screen>): ShortcutHints {
  const app = Object.entries(hints[appWide] ?? {});
  for (const [screen, { commands }] of screens) {
    for (const [name, shown] of app) {
      if (screen !== appWide && commands[name] && !hints[screen]?.[name])
        hints[screen] = { ...hints[screen], [name]: shown };
    }
  }
  return hints;
}

function hideKeys(): void {
  for (const element of document.querySelectorAll(`.${showKeysClass}`))
    element.classList.remove(showKeysClass);
}

// Prende los atajos; devuelve cómo apagarlos.
export function startShortcuts(setup: ShortcutsSetup): () => void {
  if (setup.touchOnly) return () => {};
  const screens = byScreen(setup.declared);
  const combos = new Map(
    [...screens].map(([name, found]) => [name, commandsByCombo(name, setup.keymap, found)]),
  );
  setup.publishHints(withAppWide(hintsOf(setup.keymap), screens));
  // El primero de esos comandos que se puede usar ahora.
  const runFirst = (screen: string, names: readonly string[], model: unknown) =>
    names.some((name) => screens.get(screen)?.commands[name]?.(model as never) !== false);
  const run = (event: KeyboardEvent): boolean => {
    const top = setup.topScreen();
    const combo = comboOf(event);
    const model = top?.model();
    if (top && runFirst(top.name, combos.get(top.name)?.get(combo) ?? [], model)) return true;
    const app = combos.get(appWide)?.get(combo) ?? [];
    const onTop = app.filter((name) => top && screens.get(top.name)?.commands[name]);
    return (!!top && runFirst(top.name, onTop, model)) || runFirst(appWide, app, undefined);
  };
  const arrowsOfScreen = (event: KeyboardEvent) => {
    const top = setup.topScreen();
    return !!top && screens.get(top.name)?.arrows === 'screen' && arrowKeys.has(event.key);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Alt') {
      topLayer().classList.add(showKeysClass);
      event.preventDefault();
    } else if (run(event) || arrowsOfScreen(event)) event.preventDefault();
  };
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key === 'Alt') hideKeys();
  };
  // keydown en la captura, para llegar antes que la navegación.
  const listeners: [string, EventListener, boolean][] = [
    ['keydown', onKeyDown as EventListener, true],
    ['keyup', onKeyUp as EventListener, false],
    ['blur', hideKeys, false],
  ];
  for (const [type, listener, capture] of listeners) addEventListener(type, listener, capture);
  return () => {
    for (const [type, listener, capture] of listeners)
      removeEventListener(type, listener, capture);
    setup.publishHints({});
  };
}
