import { describe, expect, it } from 'vitest';
import { barcodeInputMax, barcodeOf } from './barcode.ts';

describe('el código de barras cargado a mano', () => {
  it('catalog-E53: se le sacan los espacios y los signos', () => {
    expect(barcodeOf('AB-123.4')).toBe('AB1234');
    expect(barcodeOf(' 7790001 000017 ')).toBe('7790001000017');
    expect(barcodeOf('a/b+c%d$e')).toBe('abcde');
  });

  it('catalog-E42: de 4 a 32 letras y números; otra cosa, nada', () => {
    expect(barcodeOf('12 3')).toBeUndefined();
    expect(barcodeOf('1234')).toBe('1234');
    expect(barcodeOf('A'.repeat(32))).toBe('A'.repeat(32));
    expect(barcodeOf('A'.repeat(33))).toBeUndefined();
    expect(barcodeOf('ÑANDU1')).toBeUndefined();
    expect(barcodeOf('١٢٣٤٥')).toBeUndefined();
    expect(barcodeOf('-'.repeat(barcodeInputMax + 1))).toBeUndefined();
  });
});
