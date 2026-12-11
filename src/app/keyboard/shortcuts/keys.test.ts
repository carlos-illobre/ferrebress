import { normalizeCombo, reservedKind } from '@ferrebress/keyboard';
import { allowedShape } from '@ferrebress/keyboard/combos';
import { describe, expect, it } from 'vitest';
import { defaultKeys } from '../../modules/keyboard-shortcuts/defaults.ts';
import { appKeys, navigationCommands } from '../../modules/keyboard-shortcuts/index.ts';
import { declared } from './layer.ts';

const appWide = 'app';
const screenOf = (command: string) => command.slice(0, command.lastIndexOf('.'));
const nameOf = (command: string) => command.slice(command.lastIndexOf('.') + 1);
const isApp = (command: string) => screenOf(command) === appWide;

const commands = new Set(
  declared.flatMap(({ screen, commands: all }) =>
    Object.keys(all).map((name) => `${screen}.${name}`),
  ),
);
const screenKeys = Object.entries(defaultKeys).filter(([command]) => !isApp(command));

// Dos comandos de una pantalla con la misma tecla, que nunca se pueden usar a la vez: se prueba primero
// el que está antes en su archivo.
const neverTogether = [
  ['administration.retry', 'administration.roundingStep'],
  ['users.remove', 'users.deactivate'],
];

// Teclas de función de antes de la 1.5: la ficha del producto de la 1.5 (E1b.17) lleva su acción a
// «Otras cosas» (07 · pantalla 2) y la saca de acá.
const functionKeysBefore = ['catalog-products.how'];

describe('los atajos de arranque de cada módulo', () => {
  it('cada tecla es de un comando que existe, y cada comando declarado tiene tecla', () => {
    const appCommands = Object.keys(appKeys).filter((key) => !navigationCommands.includes(key));
    expect(
      Object.keys(defaultKeys).filter(
        (command) => !navigationCommands.includes(command) && !commands.has(command),
      ),
    ).toEqual([]);
    // Un comando de una pantalla con el nombre de uno de toda la aplicación (escanear) usa esa tecla.
    expect(
      [...commands].filter(
        (command) => !(command in defaultKeys) && !appCommands.includes(`app.${nameOf(command)}`),
      ),
    ).toEqual([]);
  });

  it('cada acción lleva un nombre', () => {
    const unnamed = declared.flatMap(({ screen, commands: all, names }) =>
      Object.keys(all)
        .filter((name) => !names[name]?.trim())
        .map((name) => `${screen}.${name}`),
    );
    expect(unnamed).toEqual([]);
  });

  it('E24 (R3.1): como mucho 8 letras con Alt por pantalla, sin las de toda la aplicación; Alt + 1 a 9 cuenta como una', () => {
    const letters = new Map<string, Set<string>>();
    for (const [command, combo] of screenKeys) {
      if (!combo.startsWith('Alt+')) continue;
      const screen = screenOf(command);
      letters.set(screen, (letters.get(screen) ?? new Set()).add(combo.replace(/\d$/, '#')));
    }
    expect([...letters].filter(([, used]) => used.size > 8).map(([screen]) => screen)).toEqual([]);
  });

  it('R3.1: sin teclas de función', () => {
    expect(
      screenKeys
        .filter(([, combo]) => /^F\d+$/.test(combo.split('+').at(-1) ?? ''))
        .map(([command]) => command),
    ).toEqual(functionKeysBefore);
  });

  it('R3.1, R3.5: ninguna pantalla usa una tecla de toda la aplicación para otra cosa', () => {
    const app = new Set<string>(Object.values(appKeys));
    expect(screenKeys.filter(([, combo]) => app.has(combo))).toEqual([]);
  });

  it('E25 (R3.3): dentro de una pantalla una tecla es de una sola acción, salvo las que nunca van juntas', () => {
    const owners = new Map<string, string[]>();
    for (const [command, combo] of screenKeys) {
      const key = `${screenOf(command)} ${combo}`;
      owners.set(key, [...(owners.get(key) ?? []), command]);
    }
    const repeated = [...owners.values()].filter((same) => same.length > 1);
    expect(repeated).toEqual(neverTogether);
  });

  it('E26 (R3.4): ninguna es del navegador, de editar texto ni de moverse', () => {
    expect(Object.entries(defaultKeys).filter(([, combo]) => reservedKind(combo))).toEqual([]);
  });

  it('R5.3: cada una se arma con Alt, con Ctrl, con Alt y Mayús, con Ctrl y Mayús, o sola', () => {
    expect(Object.entries(defaultKeys).filter(([, combo]) => !allowedShape(combo))).toEqual([]);
  });

  it('cada tecla está escrita como la deja normalizeCombo, que es como la compara resolveKeymap', () => {
    expect(
      Object.entries(defaultKeys).filter(([, combo]) => combo !== normalizeCombo(combo)),
    ).toEqual([]);
  });

  it('21 · E27 (R3.5): las de toda la aplicación son las de la regla', () => {
    expect(appKeys).toEqual({
      'app.menu': 'Alt+0',
      'app.dots': 'Alt+.',
      'app.mode': 'Alt+O',
      'app.amounts': 'Alt+Shift+O',
      'app.report': 'Alt+Shift+A',
      'app.scan': 'Alt+E',
    });
  });
});
