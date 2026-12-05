import { describe, expect, it } from 'vitest';
import { accepter } from './accept.ts';

describe('qué lectura se toma', () => {
  it('device-link-R9.1, E48: solo los formatos de los artículos; un QR no', () => {
    const accept = accepter('products');
    expect(accept({ text: '7790001000017', format: 'ean_13' })).toBe('7790001000017');
    expect(accept({ text: 'https://x.example', format: 'qr_code' })).toBeUndefined();
    expect(accept(undefined)).toBeUndefined();
  });

  it('solo ASCII imprimible y, en un artículo, hasta 64 caracteres', () => {
    const accept = accepter('products');
    expect(accept({ text: 'AB\u0007CD', format: 'code_128' })).toBeUndefined();
    expect(accept({ text: 'ABC‮DEF', format: 'code_128' })).toBeUndefined();
    expect(accept({ text: 'A'.repeat(65), format: 'code_128' })).toBeUndefined();
    expect(accept({ text: 'A'.repeat(64), format: 'code_128' })).toBe('A'.repeat(64));
    expect(
      accepter('qr')({ text: `https://x.example/${'a'.repeat(200)}`, format: 'qr_code' }),
    ).toBeDefined();
  });

  it('Code 39 se toma cuando dos cuadros seguidos leen lo mismo', () => {
    const accept = accepter('products');
    const read = (text: string) => accept({ text, format: 'code_39' });
    expect(read('AB-12')).toBeUndefined();
    expect(read('AB-13')).toBeUndefined();
    expect(read('AB-13')).toBe('AB-13');
    // Un cuadro sin nada en el medio corta la serie.
    expect(read('X1')).toBeUndefined();
    expect(accept(undefined)).toBeUndefined();
    expect(read('X1')).toBeUndefined();
  });
});
