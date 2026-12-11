import { describe, expect, it } from 'vitest';
import { allowedShape } from './shape.ts';

describe('con qué teclas apretadas se elige un atajo', () => {
  it('Zócalo 13 · R5.3: con Alt, con Ctrl, con Alt y Mayús, con Ctrl y Mayús, una de función o una sola', () => {
    for (const combo of ['Alt+Y', 'Ctrl+K', 'Alt+Shift+O', 'Ctrl+Shift+1', 'F1', 'F12', '/', 'Ctrl++', '+'])
      expect(allowedShape(combo), combo).toBe(true);
  });

  it('Zócalo 13 · R5.3: con Mayús sola, con Meta o con Ctrl y Alt juntas, no', () => {
    for (const combo of ['Shift+A', 'Meta+X', 'Ctrl+Alt+1', 'Shift+F3', 'Alt+Meta+K', 'Ctrl+Alt+Shift+P'])
      expect(allowedShape(combo), combo).toBe(false);
  });
});
