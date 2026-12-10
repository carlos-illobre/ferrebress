import { describe, expect, it } from 'vitest';
import { openAnomaliesField } from '../anomalies.ts';
import { offlineHoursField } from '../offline-sign-in.ts';
import { headerLetters, joinLetters, ownLetters } from './header-fields.ts';

describe('las letras genéricas de la cabecera (ADR-033)', () => {
  it('son las de la lista, una vez cada una, y la cabecera se queda con las suyas', () => {
    const letters = Object.values(headerLetters);
    expect(letters.sort()).toEqual(['a', 'e', 'h', 'k', 'l', 'm', 'n', 'p', 't', 'v', 'w']);
    expect([...ownLetters].sort()).toEqual(['e', 'p', 't', 'v']);
  });

  it('los módulos que ya suman su campo usan la letra de la lista', () => {
    expect(openAnomaliesField).toBe(headerLetters.anomalies);
    expect(offlineHoursField).toBe(headerLetters.offlineHours);
  });

  it('juntar las dos listas falla con una letra repetida o que no es una letra (frame.md, tarea 13)', () => {
    const generic = Object.values(headerLetters);
    expect(joinLetters(generic, ['d', 's', 'o'])).toHaveLength(14);
    expect(() => joinLetters(generic, ['d', 'a'])).toThrow('«a» está dos veces');
    expect(() => joinLetters(['d'], ['d'])).toThrow('«d» está dos veces');
    expect(() => joinLetters(['ab'])).toThrow('«ab» no es una letra');
  });
});
