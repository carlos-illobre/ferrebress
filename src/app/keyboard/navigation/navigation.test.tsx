import { defineShortcuts, startShortcuts } from '@ferrebress/keyboard';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { topScreen } from '../../platform/screens.ts';
import { keyboardForEachTest } from '../../testing/keyboard/start.ts';
import { type Done, keys, openKeyboardFrame } from '../../views/v15/frame/keyboard-kit.tsx';
import { frameKit } from '../../views/v15/frame/kit.tsx';

describe('21 · la navegación con el teclado en la 1.5', () => {
  keyboardForEachTest();
  afterEach(() => localStorage.clear());

  it('E05 y E06: al abrir, el cursor está en la caja principal y ↑ ↓ recorren los renglones sin sacarlo de ahí', async () => {
    await openKeyboardFrame();
    expect(keys.cursorInBox()).toBe(true);
    await keys.press('ArrowDown');
    expect(keys.marked()).toBe('Tornillo');
    await keys.press('ArrowDown');
    expect(keys.marked()).toBe('Tuerca');
    await keys.press('ArrowUp');
    expect(keys.marked()).toBe('Tornillo');
    expect(keys.cursorInBox()).toBe(true);
  });

  it('E07: con «mapa» escrito y el cursor al final, ← mueve el cursor dentro del texto y la marca no se mueve', async () => {
    await openKeyboardFrame();
    keys.type('mapa');
    await keys.press('ArrowLeft');
    expect(keys.marked()).toBeUndefined();
    expect(keys.boxText()).toBe('mapa');
  });

  it('E08: con el cursor al principio, ← pasa a las pestañas; desde la primera, al menú', async () => {
    await openKeyboardFrame();
    keys.type('mapa', 0);
    await keys.press('ArrowLeft');
    expect(keys.markedIsTab()).toBe(true);
    expect(keys.marked()).toBe('Vender');
    await keys.press('ArrowLeft');
    expect(keys.markedInMenu()).toBe(true);
    expect(keys.marked()).toBe('Vender');
  });

  it('E08: con la caja vacía, ← sale siempre a las pestañas, y → las recorre', async () => {
    await openKeyboardFrame();
    await keys.press('ArrowLeft');
    await keys.press('ArrowRight');
    expect(keys.marked()).toBe('Ventas del día');
  });

  it('E09: con la marca en el menú, ↑ ↓ recorren las partes y Enter abre la marcada', async () => {
    await openKeyboardFrame();
    await keys.alt('0', 'Digit0');
    await keys.press('ArrowDown');
    expect(keys.marked()).toBe('Catálogo');
    await keys.press('ArrowUp');
    await keys.press('ArrowDown');
    await keys.press('Enter');
    expect(frameKit.title()).toBe('Productos');
  });

  it('E10: con la marca en una fila de una grilla, ← o → salen al menú del costado', async () => {
    await openKeyboardFrame({ grid: true });
    await keys.press('ArrowDown');
    expect(keys.marked()).toBe('Tornillo');
    await keys.press('ArrowRight');
    expect(keys.markedInMenu()).toBe(true);
    await keys.press('Escape');
    await keys.press('ArrowDown');
    await keys.press('ArrowLeft');
    expect(keys.markedInMenu()).toBe(true);
  });

  it('E11: Enter abre el renglón marcado; sin nada marcado, en la caja hace la acción principal', async () => {
    const done = await openKeyboardFrame();
    await keys.press('Enter');
    expect(done.primary).toHaveBeenCalledOnce();
    await keys.press('ArrowDown');
    await keys.press('Enter');
    expect(done.opened).toHaveBeenCalledWith('Tornillo');
    expect(done.primary).toHaveBeenCalledOnce();
  });

  it('E12: con una hoja abierta, Esc la cierra y la pantalla queda como estaba', async () => {
    await openKeyboardFrame();
    keys.type('mapa');
    keys.openSheet();
    expect(keys.sheetOpen()).toBe(true);
    await keys.press('Escape');
    expect(keys.sheetOpen()).toBe(false);
    expect(keys.boxText()).toBe('mapa');
  });

  it('E13: el mouse esconde la marca y una flecha la vuelve a mostrar', async () => {
    await openKeyboardFrame();
    await keys.press('ArrowDown');
    keys.moveMouse();
    expect(keys.marked()).toBeUndefined();
    await keys.press('ArrowDown');
    expect(keys.marked()).toBe('Tornillo');
  });

  it('E14: Alt 0 marca la parte abierta y deja ver las letras; la letra de una opción la abre', async () => {
    await openKeyboardFrame();
    expect(keys.lettersShown()).toEqual([]);
    await keys.alt('0', 'Digit0');
    expect(keys.marked()).toBe('Vender');
    expect(keys.lettersShown()).toEqual(['O', 'I', 'V', 'C', 'M', 'P', 'L']);
    await keys.letter('c');
    expect(frameKit.title()).toBe('Productos');
  });

  it('E14: la letra de Más lo abre con su primera opción marcada y Esc lo cierra', async () => {
    await openKeyboardFrame();
    await keys.alt('0', 'Digit0');
    await keys.letter('m');
    expect(keys.moreOpen()).toBe(true);
    await keys.press('Escape');
    expect(keys.moreOpen()).toBe(false);
  });
});

describe('21 · E15: con Alt, las letras son de la pantalla', () => {
  keyboardForEachTest();
  let stop: () => void;
  beforeEach(() => {
    // La pantalla de prueba usa Alt M para «Márgenes».
    stop = startShortcuts({
      declared: [
        defineShortcuts<Done>('keyboard-fixture', {
          margins: { run: (done) => done.margins(), name: 'Márgenes' },
        }),
      ],
      keymap: { 'keyboard-fixture.margins': 'Alt+M' },
      topScreen,
      publishHints: () => undefined,
    });
  });
  afterEach(() => stop());

  it('E15: Alt M hace lo del botón de la pantalla y no abre Más', async () => {
    const done = await openKeyboardFrame();
    await keys.alt('m', 'KeyM');
    expect(done.margins).toHaveBeenCalledOnce();
    expect(keys.moreOpen()).toBe(false);
  });
});

describe('21 · «Otras cosas» con el teclado en la 1.5', () => {
  keyboardForEachTest();
  afterEach(() => localStorage.clear());

  it('E17: Alt + . abre el del renglón marcado con la primera opción marcada y sus letras; ↑ ↓ y Enter', async () => {
    const done = await openKeyboardFrame();
    await keys.press('ArrowDown');
    await keys.alt('.', 'Period');
    expect(keys.dotsOpen()).toBe('Otras cosas');
    expect(keys.dotsOptions()).toEqual(['Actualizar', 'Borrar']);
    expect(keys.marked()).toBe('Actualizar');
    expect(keys.lettersShown()).toEqual(['A', 'B']);
    await keys.press('ArrowDown');
    expect(keys.marked()).toBe('Borrar');
    await keys.press('ArrowUp');
    await keys.press('ArrowDown');
    await keys.press('Enter');
    expect(done.rowAction).toHaveBeenCalledWith('Borrar');
    expect(keys.dotsOpen()).toBeUndefined();
  });

  it('E18: la letra de una opción la hace; Esc cierra sin hacer nada y la marca vuelve al renglón', async () => {
    const done = await openKeyboardFrame();
    await keys.press('ArrowDown');
    await keys.alt('.', 'Period');
    await keys.press('Escape');
    expect(keys.dotsOpen()).toBeUndefined();
    expect(done.rowAction).not.toHaveBeenCalled();
    expect(keys.marked()).toBe('Tornillo');
    await keys.alt('.', 'Period');
    await keys.letter('a');
    expect(done.rowAction).toHaveBeenCalledWith('Actualizar');
    expect(keys.dotsOpen()).toBeUndefined();
  });

  it('E19: con «mapa» en el buscador y un renglón marcado, Alt + . abre el del renglón y el buscador sigue diciendo «mapa»', async () => {
    const done = await openKeyboardFrame();
    keys.type('mapa');
    await keys.press('ArrowDown');
    await keys.alt('.', 'Period');
    expect(keys.dotsOpen()).toBe('Otras cosas');
    expect(keys.boxText()).toBe('mapa');
    expect(keys.cursorInBox()).toBe(true);
    // Mientras está abierto, las letras son suyas aunque el cursor siga en la caja.
    await keys.letter('b');
    expect(done.rowAction).toHaveBeenCalledWith('Borrar');
    expect(keys.boxText()).toBe('mapa');
  });

  it('E20: con una ficha y ningún renglón marcado, Alt + . abre el de la ficha', async () => {
    await openKeyboardFrame({ card: true });
    await keys.alt('.', 'Period');
    expect(keys.dotsOpen()).toBe('Otras cosas de la ficha');
  });

  it('E20: en una pantalla sin ficha y sin renglón marcado, Alt + . abre el de la pantalla', async () => {
    const done = await openKeyboardFrame();
    await keys.alt('.', 'Period');
    expect(keys.dotsOpen()).toBe('Otras cosas de la pantalla');
    await keys.press('Enter');
    expect(done.screenAction).toHaveBeenCalledOnce();
  });

  it('E21: la ficha con dorso se da vuelta con la primera acción marcada; Esc vuelve al frente y la marca queda donde estaba', async () => {
    const done = await openKeyboardFrame({ card: true });
    await keys.alt('.', 'Period');
    expect(keys.cardFront()).toBe(false);
    expect(keys.marked()).toBe('Ver el historial');
    await keys.press('Escape');
    expect(keys.cardFront()).toBe(true);
    expect(keys.marked()).toBeUndefined();
    await keys.alt('.', 'Period');
    await keys.press('Enter');
    expect(done.cardAction).toHaveBeenCalledOnce();
    expect(keys.cardFront()).toBe(true);
  });
});
