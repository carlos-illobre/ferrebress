// Lo que controla el servidor de cada atajo elegido (diseño de keyboard-shortcuts, § 3), sin base.
import { describe, expect, it } from 'vitest';
import { byCommand, choicesHash, invalidRow } from './rules.ts';

const ok = { command: 'catalog-products.save', combo: 'Alt+Y' };

describe('las reglas de los atajos elegidos', () => {
  it('acepta acciones con forma de identificador, teclas normalizadas y «Sin tecla»', () => {
    expect(
      invalidRow([
        ok,
        { command: 'app.menu', combo: null },
        { command: 'users-roles.newRole', combo: 'Alt+Shift+N' },
        { command: 'a.b.c', combo: 'Ctrl+Shift+1' },
        { command: 'app.report', combo: 'F2' },
      ]),
    ).toBeUndefined();
    expect(invalidRow([])).toBeUndefined();
  });

  it('rechaza una acción sin forma de identificador', () => {
    for (const command of ['sin-punto', 'Mayus.save', '.save', 'catalog.', 'catalog products.save'])
      expect(invalidRow([ok, { command, combo: null }])).toBe(1);
  });

  it('rechaza una tecla que no está escrita como la deja normalizeCombo', () => {
    for (const combo of ['alt+y', 'Shift+Alt+Y', 'Alt+arrowup'])
      expect(invalidRow([{ ...ok, combo }])).toBe(0);
  });

  it('rechaza las teclas reservadas: las del navegador y las de moverse', () => {
    for (const combo of ['Ctrl+W', 'Ctrl+Shift+Q', 'Ctrl+C', 'Tab', 'ArrowUp'])
      expect(invalidRow([{ ...ok, combo }])).toBe(0);
  });

  it('Zócalo 13 · R5.3: rechaza una tecla con Mayús sola, con Meta o con Ctrl y Alt juntas', () => {
    for (const combo of ['Shift+A', 'Meta+K', 'Ctrl+Alt+1'])
      expect(invalidRow([{ ...ok, combo }])).toBe(0);
  });

  it('rechaza una acción repetida', () => {
    expect(invalidRow([ok, { command: 'app.menu', combo: null }, { ...ok, combo: null }])).toBe(2);
  });

  it('la huella no depende del orden y cambia con la tecla', () => {
    const none = { command: 'app.menu', combo: null };
    expect(choicesHash([ok, none])).toBe(choicesHash([none, ok]));
    expect(choicesHash([ok, none])).not.toBe(choicesHash([ok, { ...none, combo: 'Alt+M' }]));
    expect(choicesHash([ok])).not.toBe(choicesHash([]));
    expect(choicesHash([])).toMatch(/^[0-9a-f]{8}$/);
  });

  it('ordena por la acción letra por letra, sin el idioma de la base: GET y PUT dan el mismo orden', () => {
    const choices = ['a.b', 'a-b.c', 'A.b', 'a_b.c'].map((command) => ({ command, combo: null }));
    expect(byCommand(choices).map((one) => one.command)).toEqual(['A.b', 'a-b.c', 'a.b', 'a_b.c']);
  });
});
