import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mode } from '../../platform/appearance/theme.ts';
import { type OpenScreen, openScreens } from '../../platform/screens.ts';
import { shortcutHints } from '../../platform/view/shortcut-hints.ts';
import { keysShown } from '../../testing/keyboard/marks.ts';
import { startKeyboard } from '../../testing/keyboard/start.ts';

const alt = (letter: string, extra: KeyboardEventInit = {}) =>
  window.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: letter.toLowerCase(),
      code: `Key${letter}`,
      altKey: true,
      cancelable: true,
      ...extra,
    }),
  );

// Una pantalla abierta arriba, con un modelo de mentira.
const open = (name: string, model: unknown) =>
  openScreens.set([...openScreens.get(), { name, model: () => model } satisfies OpenScreen]);

describe('los atajos de arranque, prendidos', () => {
  let stop: () => void;
  beforeEach(() => {
    document.body.innerHTML =
      '<main data-layer><input id="box" aria-label="Buscar" data-slash /></main>';
    stop = startKeyboard();
  });
  afterEach(() => {
    stop();
    openScreens.set([]);
    document.body.className = '';
  });

  it('E22 (R3.2): con Alt apretado se ven las letras de los botones; al soltarlo, no', () => {
    expect(shortcutHints.get().role).toMatchObject({ save: 'G', back: 'L' });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Alt', altKey: true }));
    expect(keysShown()).toBe(true);
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));
    expect(keysShown()).toBe(false);
  });

  it('E23 y E50: una letra hace lo mismo que su botón, con su permiso', () => {
    const done: string[] = [];
    open('users', {
      may: { authorize: false },
      online: true,
      open: (sheet: { kind: string }) => done.push(sheet.kind),
    });
    // Sin «Autorizar a alguien», la tecla no hace nada, como el botón que no ve.
    expect(alt('Z')).toBe(true);
    openScreens.set([]);
    open('users', {
      may: { authorize: true },
      online: true,
      open: (sheet: { kind: string }) => done.push(sheet.kind),
    });
    expect(alt('Z')).toBe(false);
    expect(done).toEqual(['authorize']);
  });

  it('E25 (R3.3): la misma tecla en dos pantallas hace solo lo de la de arriba', () => {
    const done: string[] = [];
    open('audit-log', { live: { shown: true, toggle: () => done.push('live') }, online: true });
    open('role', { openPicker: () => done.push('giveTo') });
    alt('R');
    expect(done).toEqual(['giveTo']);
  });

  it('E27 (R3.5): Alt O cambia el modo en cualquier pantalla, y con Alt el sol y la luna muestra la O', () => {
    expect(shortcutHints.get().app).toMatchObject({ mode: 'O', amounts: 'Shift+O' });
    open('role', {});
    const before = mode.get();
    alt('O');
    expect(mode.get()).not.toBe(before);
    alt('O');
    expect(mode.get()).toBe(before);
  });

  it('E27: escanear es Alt E en toda la aplicación, y su E se ve en «Escanear» de la pantalla que lo ofrece', () => {
    expect(shortcutHints.get()['catalog-products']?.scan).toBe('E');
    const done: string[] = [];
    open('catalog-products', { inBarcode: false, canScan: true, scan: () => done.push('scan') });
    alt('E');
    expect(done).toEqual(['scan']);
    // Donde la pantalla no ofrece «Escanear», Alt E sigue de largo; «Avisar» también, hasta que exista.
    openScreens.set([]);
    open('role', {});
    expect(alt('E')).toBe(true);
    expect(alt('A', { shiftKey: true })).toBe(true);
  });

  it('E28: una acción sin tecla no muestra ninguna letra', () => {
    // La entrada de Administración no tiene letra (R3.1): no hay nada que mostrar sobre su botón.
    expect(Object.keys(shortcutHints.get().administration ?? {})).not.toContain('entry');
  });

  it('E29: «/» con el cursor fuera de toda caja lleva al buscador; en el buscador, se escribe', () => {
    const box = document.getElementById('box') as HTMLInputElement;
    const slash = (target: EventTarget) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }),
      );
    expect(slash(document.body)).toBe(false);
    expect(document.activeElement).toBe(box);
    expect(slash(box)).toBe(true);
  });
});
