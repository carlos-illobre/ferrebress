import { describe, expect, it, vi } from 'vitest';
import { fakeServer } from '../../testing/fake-server.ts';
import {
  alt,
  keyOf,
  path,
  press,
  row,
  saved,
  shortcutsList,
} from '../../testing/keyboard-shortcuts/list.ts';
import { myChoices } from './choices/mine.ts';

describe('Configuración → Atajos de teclado: elegir una tecla', () => {
  const list = shortcutsList();

  it('E30: se toca «Guardar», dice «Apretá la tecla nueva», y con Alt + Y queda Alt + Y, sin otro botón, con el PUT de la lista', async () => {
    const model = list.model();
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

  it('R5.1: mientras espera, Esc lo deja como estaba', () => {
    const model = list.model();
    const server = fakeServer({});
    model.wait('role.save');
    press('Escape');
    expect(row(model, 'role.save')).toMatchObject({ waiting: false, key: 'Alt + G' });
    expect(server.sent).toEqual([]);
  });

  it('R5.3: con Mayús sola, con Meta o con Ctrl y Alt juntas no se elige: sigue esperando', () => {
    const model = list.model();
    const server = fakeServer({});
    model.wait('role.save');
    for (const combo of ['Shift+A', 'Meta+K', 'Ctrl+Alt+1']) press(combo);
    expect(row(model, 'role.save')).toMatchObject({ waiting: true, key: 'Alt + G' });
    expect(server.sent).toEqual([]);
  });

  it('tocar otra vez el renglón que espera deja de esperar', () => {
    const model = list.model();
    model.wait('role.save');
    model.wait('role.save');
    expect(row(model, 'role.save').waiting).toBe(false);
  });

  it('E31: con Alt + B, que ya es «Buscar», dice «Alt + B ya es “Buscar”»; «Cambiarlas de lugar» deja Guardar con Alt + B y Buscar con Alt + G', async () => {
    const model = list.model();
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
    const model = list.model();
    model.wait('role.save');
    alt('O');
    expect(row(model, 'role.save').clash).toBe('Alt + O ya es “Cambiar el modo claro u oscuro”');
  });

  it('E32: «Cancelar» deja las dos como estaban, sin mandar nada', () => {
    const model = list.model();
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
    const model = list.model();
    fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Alt+Z' }]) });
    model.wait('role.save');
    alt('Z');
    expect(row(model, 'role.save').key).toBe('Alt + Z');
    expect(row(model, 'role.save').clash).toBeUndefined();
    expect(keyOf(model, 'users.authorize')).toBe('Alt + Z');
  });

  it.each(['Ctrl+W', 'Ctrl+T', 'Ctrl+L', 'F5'])(
    'E34: con %s dice «Esa tecla la usa el navegador; elegí otra» y sigue con la que tenía',
    (combo) => {
      const model = list.model();
      const server = fakeServer({});
      model.wait('role.save');
      press(combo);
      expect(row(model, 'role.save')).toMatchObject({
        note: 'Esa tecla la usa el navegador; elegí otra',
        key: 'Alt + G',
        waiting: false,
      });
      expect(server.sent).toEqual([]);
    },
  );

  it.each(['ArrowDown', 'Enter', 'Escape'])(
    'E35: con %s dice «Esa tecla es para moverse» y sigue con la que tenía',
    (combo) => {
      const model = list.model();
      const server = fakeServer({});
      model.wait('role.save');
      press(combo);
      expect(row(model, 'role.save')).toMatchObject({
        note: 'Esa tecla es para moverse',
        key: 'Alt + G',
        waiting: false,
      });
      expect(server.sent).toEqual([]);
    },
  );

  it('una tecla con +, como Ctrl + +, se dice con el signo', () => {
    const model = list.model();
    fakeServer({ [path]: saved([{ command: 'role.save', combo: 'Ctrl++' }]) });
    model.wait('role.save');
    press('Ctrl++');
    expect(keyOf(model, 'role.save')).toBe('Ctrl + +');
  });

  it('la misma tecla que ya tiene no cambia nada', () => {
    const model = list.model();
    const server = fakeServer({});
    model.wait('role.save');
    alt('G');
    expect(row(model, 'role.save')).toMatchObject({ key: 'Alt + G', changed: false });
    expect(server.sent).toEqual([]);
  });
});
