import { describe, expect, it } from 'vitest';
import { dateOf, sinceOf } from './time.ts';

// Las 17:05 del 6/11/2026 en Greenwich son las 14:05 en Buenos Aires.
const now = Date.UTC(2026, 10, 6, 17, 5);
const hours = (count: number) => count * 3_600_000;

describe('las fechas de la zona del negocio (00 · R8.4)', () => {
  it('E47, E48: hoy y ayer con su hora, y los días anteriores como se dicen', () => {
    expect(sinceOf(now - 30_000, now)).toBe('recién');
    expect(sinceOf(now - 300_000, now)).toBe('hace 5 min');
    expect(sinceOf(now - hours(2), now)).toBe('hace 2 horas');
    expect(sinceOf(Date.UTC(2026, 10, 6, 5), now)).toBe('hoy 02:00');
    expect(sinceOf(Date.UTC(2026, 10, 5, 13), now)).toBe('ayer 10:00');
    expect(sinceOf(Date.UTC(2026, 10, 3, 13), now)).toBe('hace 3 días');
  });

  it('E66, E87: dd/mm con el año si no es el de ahora, y el día cambia a medianoche del negocio', () => {
    expect(dateOf(Date.UTC(2026, 9, 12, 15), now)).toBe('12/10');
    expect(dateOf(Date.UTC(2025, 9, 12, 15), now)).toBe('12/10/2025');
    // 02:30 en Greenwich del 7/11 todavía es el 6/11 en Buenos Aires.
    expect(dateOf(Date.UTC(2026, 10, 7, 2, 30), now)).toBe('06/11');
    expect(sinceOf(Date.UTC(2026, 9, 12, 15), now)).toBe('el 12/10');
  });
});
