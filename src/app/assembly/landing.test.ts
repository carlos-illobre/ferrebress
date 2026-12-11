import { describe, expect, it } from 'vitest';
import { landing } from './landing.ts';

describe('lo que vende la entrada de la ferretería (sign-in.md § 18.2)', () => {
  it('la promesa, tres funcionalidades y tres características, cada una con su texto y su «?»', () => {
    expect(landing.promise.title).toBe('Vendé en segundos, con los precios siempre al día.');
    expect(landing.features.map((one) => one.title)).toEqual([
      'Vender en segundos',
      'Precios siempre al día',
      'Saber cómo va el negocio',
    ]);
    expect(landing.technical.map((one) => one.title)).toEqual([
      'Sigue vendiendo sin internet',
      'El celular y la compu, juntos',
      'La IA lee cualquier lista',
    ]);
    for (const point of [...landing.features, ...landing.technical]) {
      expect(point.line.length).toBeGreaterThan(0);
      expect(point.help.length).toBeGreaterThan(point.line.length);
    }
  });
});
