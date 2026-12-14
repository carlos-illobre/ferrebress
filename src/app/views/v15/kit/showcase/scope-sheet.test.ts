import { describe, expect, it } from 'vitest';
import { scopeSheet } from './scope-sheet.ts';

describe('la hoja de una familia, solo en su muestra', () => {
  it('E1a.69: las reglas van dentro de @scope y las animaciones con nombre, afuera', () => {
    const sheet =
      '.split { gap: 20px; }\n@keyframes detail-in { from { opacity: 0; } to { opacity: 1; } }\n.x { animation: detail-in 1s; }';
    expect(scopeSheet(sheet, '[data-sheet="a"]')).toBe(
      '@keyframes detail-in { from { opacity: 0; } to { opacity: 1; } }\n' +
        '@scope ([data-sheet="a"]) {\n.split { gap: 20px; }\n\n.x { animation: detail-in 1s; }\n}',
    );
  });

  it('E1a.69: una hoja sin animaciones queda entera dentro de @scope', () => {
    expect(scopeSheet('.kv { display: grid; }', '[data-sheet="b"]')).toBe(
      '@scope ([data-sheet="b"]) {\n.kv { display: grid; }\n}',
    );
  });
});
