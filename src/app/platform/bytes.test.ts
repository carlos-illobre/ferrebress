// Base64 una sola vez (diseño de 07b2b, § 4): con y sin la forma de las direcciones, por tramos, y el
// esquema que mide lo que trae.
import { describe, expect, it } from 'vitest';
import { base64Length, fromBase64, toBase64 } from './bytes.ts';
import { base64Of } from './schema.ts';

const all = Uint8Array.from({ length: 256 }, (_, at) => at);

describe('base64', () => {
  it('ida y vuelta de todos los bytes, como btoa', () => {
    const text = toBase64(all);
    expect(text).toBe(btoa(String.fromCharCode(...all)));
    expect(fromBase64(text)).toEqual(all);
  });

  it('la forma de las direcciones: sin + ni / ni relleno, y vuelve igual', () => {
    const text = toBase64(all, { url: true });
    expect(text).not.toMatch(/[+/=]/);
    expect(fromBase64(text)).toEqual(all);
  });

  it('un archivo grande sale por tramos, sin pasarse de los argumentos', () => {
    const big = Uint8Array.from({ length: 300_000 }, (_, at) => at % 251);
    expect(fromBase64(toBase64(big))).toEqual(big);
  });

  it('cuántas letras ocupa', () => {
    expect(base64Length(45_056)).toBe(60_076);
    expect(base64Length(1)).toBe(4);
    expect(toBase64(new Uint8Array(45_056))).toHaveLength(60_076);
  });

  it('un texto que no es base64 no se lee', () => {
    expect(() => fromBase64('no es*base64')).toThrow();
  });
});

describe('base64Of', () => {
  const schema = base64Of(3);

  it('acepta hasta los bytes dichos', () => {
    expect(schema.safeParse('AAAA').success).toBe(true);
    expect(schema.safeParse('AA==').success).toBe(true);
  });

  it('rechaza más largo, letras de otra cosa o lo que no es texto', () => {
    expect(schema.safeParse('AAAAAAAA').success).toBe(false);
    expect(schema.safeParse('AA<>').success).toBe(false);
    expect(schema.safeParse('').success).toBe(false);
    expect(schema.safeParse(12).success).toBe(false);
  });
});
