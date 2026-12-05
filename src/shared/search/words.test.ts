import { describe, expect, it } from 'vitest';
import { barcodeKeyOf, codeForms, codeOf, withinOne, wordsOf } from './words.ts';

describe('cómo se parte un texto para buscar', () => {
  it('las palabras, sin acentos ni mayúsculas, de 2 letras o más', () => {
    expect(wordsOf('Tornillo autoperforante 8 x 1" ÁGUILA')).toEqual([
      'tornillo',
      'autoperforante',
      'aguila',
    ]);
  });

  it('catalog-R3.2: un código, sin signos ni espacios', () => {
    expect(codeOf('A-1.2')).toBe('a12');
    expect(codeOf(' 7790001 000017 ')).toBe('7790001000017');
  });

  it('catalog-R3.2: las formas de un código entero, UPC-A y EAN-13, solo con dígitos del 0 al 9', () => {
    expect(codeForms('036000291452')).toEqual(['036000291452', '0036000291452']);
    expect(codeForms('0036000291452')).toEqual(['0036000291452', '036000291452']);
    expect(codeForms('7790001000017')).toEqual(['7790001000017']);
    expect(codeForms('A-1.2')).toEqual(['a12']);
    expect(codeForms('--')).toEqual([]);
    // Doce dígitos arábigos orientales no son un UPC-A.
    expect(codeForms('٠٣٦٠٠٠٢٩١٤٥٢')).toHaveLength(1);
  });

  it('catalog-R7.4: la clave de un código de barras, con el UPC-A como EAN-13', () => {
    expect(barcodeKeyOf('036000291452')).toBe('0036000291452');
    expect(barcodeKeyOf('0036000291452')).toBe('0036000291452');
    expect(barcodeKeyOf('AB-12')).toBe('ab12');
    expect(barcodeKeyOf('--')).toBeNull();
    expect(barcodeKeyOf(null)).toBeNull();
  });

  it('catalog-R3.1: a una letra de distancia', () => {
    expect(withinOne('tornilo', 'tornillo')).toBe(true);
    expect(withinOne('tornillo', 'tornilo')).toBe(true);
    expect(withinOne('tornikko', 'tornillo')).toBe(false);
    expect(withinOne('tornilko', 'tornillo')).toBe(true);
    expect(withinOne('tronillo', 'tornillo')).toBe(true);
    expect(withinOne('tornillo', 'tornillo')).toBe(false);
    expect(withinOne('torno', 'tornillo')).toBe(false);
    expect(withinOne('abc', 'abd')).toBe(true);
  });
});
