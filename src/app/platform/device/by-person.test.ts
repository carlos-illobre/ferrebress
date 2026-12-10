import { afterEach, describe, expect, it } from 'vitest';
import * as z from 'zod/mini';
import { byPerson } from './by-person.ts';

const key = 'by-person-test';
const schema = z.strictObject({ n: z.number() });
const saved = byPerson(key, schema, 3);
const raw = () => JSON.parse(localStorage.getItem(key) ?? 'null');

describe('lo que el dispositivo guarda de cada persona', () => {
  afterEach(() => localStorage.clear());

  it('guarda y lee lo de cada persona por separado', () => {
    saved.set('ana', { n: 1 });
    saved.set('beto', { n: 2 });
    expect(saved.get('ana')).toEqual({ n: 1 });
    expect(saved.get('beto')).toEqual({ n: 2 });
    expect(saved.get('ceci')).toBeUndefined();
  });

  it('se valida al leer: lo que no tiene forma se descarta y lo demás sigue', () => {
    localStorage.setItem(key, JSON.stringify({ ana: { n: 'uno' }, beto: { n: 2 }, ceci: null }));
    expect(saved.get('ana')).toBeUndefined();
    expect(saved.get('beto')).toEqual({ n: 2 });
    saved.set('dani', { n: 4 });
    expect(raw()).toEqual({ beto: { n: 2 }, dani: { n: 4 } });
  });

  it('lo guardado que no es un objeto, o que no es JSON, cuenta como nada', () => {
    for (const broken of ['[1,2]', '"texto"', '{roto']) {
      localStorage.setItem(key, broken);
      expect(saved.get('0')).toBeUndefined();
    }
    saved.set('ana', { n: 1 });
    expect(raw()).toEqual({ ana: { n: 1 } });
  });

  it('guarda como mucho el tope de personas: sale la que guardó hace más tiempo', () => {
    saved.set('ana', { n: 1 });
    saved.set('beto', { n: 2 });
    saved.set('ceci', { n: 3 });
    // Ana vuelve a guardar: pasa a ser la más reciente.
    saved.set('ana', { n: 11 });
    saved.set('dani', { n: 4 });
    expect(Object.keys(raw())).toEqual(['ceci', 'ana', 'dani']);
    expect(saved.get('beto')).toBeUndefined();
    expect(saved.get('ana')).toEqual({ n: 11 });
  });

  it('al leer, si hay más que el tope, quedan las más recientes', () => {
    localStorage.setItem(
      key,
      JSON.stringify({ a: { n: 1 }, b: { n: 2 }, c: { n: 3 }, d: { n: 4 } }),
    );
    expect(saved.get('a')).toBeUndefined();
    expect(saved.get('d')).toEqual({ n: 4 });
  });
});
