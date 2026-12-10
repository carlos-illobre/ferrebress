// El motor de los atajos (00 · R2.8 a R2.10): cada pantalla declara sus comandos, el mapa les pone la
// tecla y vale solo la pantalla de arriba; un comando que hoy no se puede usar deja pasar la tecla.
import { afterEach, describe, expect, it } from 'vitest';
import { defineShortcuts } from './define.ts';
import { type ShortcutHints, startShortcuts } from './shortcuts.ts';

type Model = { saved: string[]; dirty: boolean };

const press = (code: string, extra: KeyboardEventInit = {}) =>
  window.dispatchEvent(
    new KeyboardEvent('keydown', { key: code.slice(-1), code, cancelable: true, ...extra }),
  );

const role = defineShortcuts<Model>('role', {
  save: { run: (model) => model.dirty && model.saved.push('role.save') > 0, name: 'Guardar' },
  back: { run: (model) => model.saved.push('role.back') > 0, name: 'Volver' },
  scan: { run: (model) => model.saved.push('role.scan') > 0, name: 'Escanear' },
});
const discard = defineShortcuts<Model>('role-discard', {
  discard: { run: (model) => model.saved.push('discard') > 0, name: 'Descartar' },
});

describe('el motor de los atajos', () => {
  let stop = () => {};
  afterEach(() => stop());

  it('app-E12, E13: Alt más la tecla del mapa hace el comando de la pantalla de arriba', () => {
    const model: Model = { saved: [], dirty: false };
    let top = 'role';
    let hints: ShortcutHints = {};
    stop = startShortcuts({
      declared: [role, discard],
      keymap: { 'role.save': 'Alt+G', 'role.back': 'Alt+L', 'role-discard.discard': 'Alt+T' },
      topScreen: () => ({ name: top, model: () => model }),
      publishHints: (shown) => {
        hints = shown;
      },
    });
    expect(hints).toEqual({ role: { save: 'G', back: 'L' }, 'role-discard': { discard: 'T' } });
    // Sin cambios, guardar no se puede: la tecla sigue de largo.
    expect(press('KeyG', { altKey: true })).toBe(true);
    model.dirty = true;
    expect(press('KeyG', { altKey: true })).toBe(false);
    press('KeyT', { altKey: true });
    top = 'role-discard';
    press('KeyL', { altKey: true });
    press('KeyT', { altKey: true });
    expect(model.saved).toEqual(['role.save', 'discard']);
  });

  it('sin pantalla arriba no hace nada, y al apagarse no deja teclas para mostrar', () => {
    let hints: ShortcutHints = { x: {} };
    stop = startShortcuts({
      declared: [role],
      keymap: {},
      topScreen: () => undefined,
      publishHints: (shown) => {
        hints = shown;
      },
    });
    expect(press('KeyG', { altKey: true })).toBe(true);
    stop();
    stop = () => {};
    expect(hints).toEqual({});
  });

  it('cada acción lleva el nombre de su botón', () => {
    expect(role.names).toEqual({ save: 'Guardar', back: 'Volver', scan: 'Escanear' });
  });

  it('E27: una de toda la aplicación vale en cualquier pantalla; si la pantalla tiene ese comando, es el suyo', () => {
    const model: Model = { saved: [], dirty: false };
    const done: string[] = [];
    const app = defineShortcuts('app', {
      mode: { run: () => done.push('mode'), name: 'Cambia el modo' },
      scan: { run: () => done.push('app.scan') && false, name: 'Escanear' },
    });
    let top = 'role';
    let hints: ShortcutHints = {};
    stop = startShortcuts({
      declared: [role, discard, app],
      keymap: { 'app.mode': 'Alt+O', 'app.scan': 'Alt+E' },
      topScreen: () => ({ name: top, model: () => model }),
      publishHints: (shown) => {
        hints = shown;
      },
    });
    expect(hints.app).toEqual({ mode: 'O', scan: 'E' });
    // La E se ve en «Escanear» de la pantalla que lo tiene.
    expect(hints.role).toEqual({ scan: 'E' });
    expect(hints['role-discard']).toBeUndefined();
    expect(press('KeyO', { altKey: true })).toBe(false);
    expect(press('KeyE', { altKey: true })).toBe(false);
    top = 'role-discard';
    // Una pantalla sin «Escanear»: lo de «app», que acá no hace nada, y la tecla sigue de largo.
    expect(press('KeyE', { altKey: true })).toBe(true);
    press('KeyO', { altKey: true });
    expect(model.saved).toEqual(['role.scan']);
    expect(done).toEqual(['mode', 'app.scan', 'mode']);
  });

  it('una pantalla con arrows: screen se queda con las flechas, aunque no tengan atajo', () => {
    const model: Model = { saved: [], dirty: false };
    const drawing = defineShortcuts<Model>(
      'drawing',
      { up: { run: (m) => m.saved.push('up') > 0, name: 'Subir' } },
      { arrows: 'screen' },
    );
    let top = 'drawing';
    stop = startShortcuts({
      declared: [drawing, role],
      keymap: { 'drawing.up': 'Alt+ArrowUp' },
      topScreen: () => ({ name: top, model: () => model }),
      publishHints: () => undefined,
    });
    const arrow = (key: string, extra: KeyboardEventInit = {}) =>
      window.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, cancelable: true, ...extra }));
    expect(arrow('ArrowUp', { altKey: true })).toBe(false);
    expect(arrow('ArrowDown')).toBe(false);
    top = 'role';
    expect(arrow('ArrowDown')).toBe(true);
    expect(model.saved).toEqual(['up']);
  });
});
