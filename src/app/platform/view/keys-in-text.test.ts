import { describe, expect, it } from 'vitest';
import { keysInText } from './keys-in-text.ts';

const keys: Record<string, string> = { 'sales.charge': 'Alt + C', 'odd.key': '[[sales.charge]]' };
const resolve = (command: string) => keys[command];

describe('las teclas en los textos', () => {
  it('[[…]] dice la tecla de esa acción', () => {
    expect(keysInText('Cobrá con [[sales.charge]].', resolve)).toBe('Cobrá con Alt + C.');
  });

  it('{{con teclas||con el mouse}} elige la forma con teclas si hay teclado, y la otra si no', () => {
    const text = 'Para cobrar, {{apretá [[sales.charge]]||tocá «Cobrar»}}.';
    expect(keysInText(text, resolve)).toBe('Para cobrar, apretá Alt + C.');
    expect(keysInText(text, undefined)).toBe('Para cobrar, tocá «Cobrar».');
  });

  it('sin teclado, o con una acción sin tecla, una marca suelta no dice nada', () => {
    expect(keysInText('Con [[sales.charge]].', undefined)).toBe('Con .');
    expect(keysInText('Con [[nadie.sabe]].', resolve)).toBe('Con .');
  });

  it('no evalúa nada y lo que inserta no se vuelve a leer como marca', () => {
    expect(keysInText('[[odd.key]]', resolve)).toBe('[[sales.charge]]');
    expect(keysInText('${1+1} [[no es una marca]] {{sin cerrar', resolve)).toBe(
      '${1+1} [[no es una marca]] {{sin cerrar',
    );
  });
});
