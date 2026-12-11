import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keyboardShortcutsModel } from '../../modules/keyboard-shortcuts/model.ts';
import { openScreens } from '../../platform/screens.ts';
import { fakeServer } from '../../testing/fake-server.ts';
import { keyOf, path, row, saved, shortcutsList } from '../../testing/keyboard-shortcuts/list.ts';
import { start } from './layer.ts';

const pressKey = (init: KeyboardEventInit) =>
  dispatchEvent(new KeyboardEvent('keydown', { cancelable: true, bubbles: true, ...init }));
const alt = (letter: string) =>
  pressKey({ key: letter.toLowerCase(), code: `Key${letter}`, altKey: true });

describe('la capa de los atajos y la lista que espera una tecla', () => {
  const list = shortcutsList();
  let stop: () => void;
  const save = vi.fn();
  beforeEach(() => {
    save.mockClear();
    openScreens.set([{ name: 'role', model: () => ({ save }) }]);
    stop = start();
    list.restart();
  });
  afterEach(() => {
    stop();
    openScreens.set([]);
  });

  it('E30: desde que «Guardar» queda con Alt + Y, Alt + Y guarda y Alt + G ya no, sin recargar', () => {
    fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Alt+Y' }]) });
    const model = list.model();
    expect(keyOf(model, 'role.save')).toBe('Alt + G');
    model.wait('role.save');
    alt('Y');
    alt('Y');
    expect(save).toHaveBeenCalledTimes(1);
    save.mockClear();
    alt('G');
    expect(save).not.toHaveBeenCalled();
  });

  it('E30: mientras espera la tecla nueva, los atajos no andan: Alt + G no guarda', () => {
    const server = fakeServer({});
    list.model().wait('role.save');
    alt('G');
    expect(save).not.toHaveBeenCalled();
    expect(server.sent).toEqual([]);
    alt('G');
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('R5.1: mientras espera, Alt, Ctrl o Mayús solos siguen esperando, y la tecla no sigue a la pantalla', () => {
    const model = list.model();
    model.wait('role.save');
    for (const key of ['Alt', 'Control', 'Shift']) expect(pressKey({ key })).toBe(false);
    expect(row(model, 'role.save').waiting).toBe(true);
    expect(pressKey({ key: 'Escape', code: 'Escape' })).toBe(false);
    expect(row(model, 'role.save')).toMatchObject({ waiting: false, key: 'Alt + G' });
  });

  it('la tecla con el signo + llega como Ctrl + +', () => {
    fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Ctrl++' }]) });
    const model = list.model();
    model.wait('role.save');
    pressKey({ key: '+', code: 'BracketRight', ctrlKey: true });
    expect(keyOf(model, 'role.save')).toBe('Ctrl + +');
  });

  it('con la lista cerrada, la capa deja de escuchar: la tecla sigue a la pantalla', () => {
    const model = keyboardShortcutsModel();
    model.wait('role.save');
    model.stop();
    alt('G');
    expect(save).toHaveBeenCalledTimes(1);
  });
});
