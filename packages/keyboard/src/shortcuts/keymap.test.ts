import { describe, expect, it } from 'vitest';
import { resolveKeymap } from './keymap.ts';

const defaults = {
  'sales.search': 'Alt+B',
  'sales.note': 'Alt+N',
  'stock.search': 'Alt+B',
  'app.menu': 'Alt+0',
};

describe('resolveKeymap: los atajos de arranque con lo elegido encima', () => {
  it('sin nada elegido, queda el arranque', () => {
    expect(resolveKeymap(defaults, [])).toEqual(defaults);
  });

  it('Zócalo 13 · E41: lo que no se tocó sigue al arranque nuevo, y lo elegido se mantiene', () => {
    const next = { ...defaults, 'sales.search': 'Alt+M' };
    expect(resolveKeymap(next, [])['sales.search']).toBe('Alt+M');
    const chosen = [{ command: 'sales.search', combo: 'Alt+K' }];
    expect(resolveKeymap(next, chosen)['sales.search']).toBe('Alt+K');
  });

  it('Zócalo 13 · E42: si la de arranque nueva choca con una elegida, gana la elegida y la otra queda «Sin tecla»', () => {
    const next = { ...defaults, 'sales.search': 'Alt+N' };
    const map = resolveKeymap(next, [{ command: 'sales.note', combo: 'Alt+N' }]);
    expect(map['sales.note']).toBe('Alt+N');
    expect(map['sales.search']).toBeNull();
  });

  it('una elegida sin tecla deja la acción sin tecla', () => {
    const map = resolveKeymap(defaults, [{ command: 'sales.note', combo: null }]);
    expect(map['sales.note']).toBeNull();
  });

  it('otra pantalla no choca, pero las de toda la aplicación chocan con todas', () => {
    const map = resolveKeymap(defaults, [{ command: 'sales.note', combo: 'Alt+B' }]);
    expect(map['stock.search']).toBe('Alt+B');
    expect(map['sales.search']).toBeNull();
    const app = resolveKeymap(defaults, [{ command: 'app.menu', combo: 'Alt+N' }]);
    expect(app['sales.note']).toBeNull();
    expect(app['app.menu']).toBe('Alt+N');
    const screen = resolveKeymap(defaults, [{ command: 'stock.search', combo: 'Alt+0' }]);
    expect(screen['app.menu']).toBeNull();
  });

  it('dos elegidas con la misma tecla en una pantalla: gana la primera', () => {
    const map = resolveKeymap(defaults, [
      { command: 'sales.search', combo: 'Alt+Q' },
      { command: 'sales.note', combo: 'Alt+Q' },
    ]);
    expect(map['sales.search']).toBe('Alt+Q');
    expect(map['sales.note']).toBeNull();
  });

  it('una elegida para una acción que ya no existe se ignora', () => {
    expect(resolveKeymap(defaults, [{ command: 'gone.thing', combo: 'Alt+N' }])).toEqual(defaults);
  });

  it('meta: 1.000 acciones en menos de 2 ms', () => {
    const big: Record<string, string> = {};
    for (let i = 0; i < 1000; i++) big[`screen${i % 50}.cmd${i}`] = `Alt+${i}`;
    const choices = Array.from({ length: 300 }, (_, i) => ({
      command: `screen${i % 50}.cmd${i}`,
      combo: `Ctrl+${i}`,
    }));
    // En caliente, como la ve cada pedido después del primero (la primera llamada es más lenta), y
    // con la mediana: un pico de la máquina ocupada no cuenta, pero la mitad de las corridas sí.
    resolveKeymap(big, choices);
    const times = Array.from({ length: 31 }, () => {
      const start = performance.now();
      resolveKeymap(big, choices);
      return performance.now() - start;
    }).sort((a, b) => a - b);
    expect(times[15]).toBeLessThan(2);
  });
});
