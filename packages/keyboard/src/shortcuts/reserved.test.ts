import { describe, expect, it } from 'vitest';
import { normalizeCombo } from './combo.ts';
import { reservedKind } from './reserved.ts';

describe('las teclas reservadas', () => {
  it('Zócalo 13 · E34: las que toma el navegador o el sistema no se eligen', () => {
    for (const combo of ['Ctrl+W', 'Ctrl+T', 'Ctrl+L', 'F5', 'Alt+F4', 'Ctrl+Shift+T', 'Ctrl+Tab']) {
      expect(reservedKind(combo)).toBe('browser');
    }
  });

  it('Zócalo 13 · E34: también las demás que Chrome no deja tomar a una página', () => {
    for (const combo of [
      'Ctrl+Shift+W',
      'Ctrl+Shift+Tab',
      'Ctrl+PageUp',
      'Ctrl+PageDown',
      'Ctrl+Shift+Q',
      'Meta+Shift+W',
    ]) {
      expect(reservedKind(combo), combo).toBe('browser');
    }
  });

  it('Zócalo 13 · E26: las de editar texto tampoco, así ningún atajo las pisa', () => {
    for (const key of ['C', 'V', 'X', 'Z', 'A']) expect(reservedKind(`Ctrl+${key}`)).toBe('browser');
  });

  it('Zócalo 13 · E35: las de moverse son de la navegación', () => {
    for (const combo of ['ArrowDown', 'ArrowUp', 'Enter', 'Escape', 'Tab', 'Shift+Tab']) {
      expect(reservedKind(combo)).toBe('navigation');
    }
  });

  it('una tecla libre no está reservada, y se lee igual escrita de otro modo', () => {
    expect(reservedKind('Alt+B')).toBeNull();
    expect(reservedKind('F2')).toBeNull();
    expect(reservedKind('shift+ctrl+t')).toBe('browser');
  });
});

describe('normalizeCombo', () => {
  it('ordena los modificadores y pone la letra en mayúscula', () => {
    expect(normalizeCombo('shift+alt+o')).toBe('Alt+Shift+O');
    expect(normalizeCombo('ctrl+Tab')).toBe('Ctrl+Tab');
    expect(normalizeCombo('f5')).toBe('F5');
    expect(normalizeCombo('arrowdown')).toBe('ArrowDown');
    expect(normalizeCombo('Alt+.')).toBe('Alt+.');
    expect(normalizeCombo('shift+alt++')).toBe('Alt+Shift++');
    expect(normalizeCombo('pagedown')).toBe('PageDown');
    expect(normalizeCombo('')).toBe('');
  });
});
