import { describe, expect, it } from 'vitest';
import { pickLetters } from './letters.ts';

const named = (...names: string[]) => names.map((name) => ({ name }));

describe('la letra de cada opción de un menú (21 · R2.7, R2.9)', () => {
  it('la primera de una palabra de su nombre, sin acentos, distinta de las demás', () => {
    expect(pickLetters(named('Vender', 'Caja', 'Catálogo', 'Ver el historial'))).toEqual([
      'v',
      'c',
      'a',
      'e',
    ]);
  });

  it('la que trae la opción se respeta, y ni esa ni las tomadas se repiten', () => {
    expect(
      pickLetters([{ name: 'Caja', letter: 'j' }, { name: 'Catálogo' }, { name: 'Ocho' }], ['o']),
    ).toEqual(['j', 'c', 'h']);
  });

  it('si su nombre no tiene ninguna libre, la primera libre del abecedario; sin ninguna, nada', () => {
    expect(pickLetters(named('A', 'A', '1'))).toEqual(['a', 'b', 'c']);
    const all = 'abcdefghijklmnopqrstuvwxyz'.split('');
    expect(pickLetters(named(...all, 'Otra')).at(-1)).toBe('');
  });
});
