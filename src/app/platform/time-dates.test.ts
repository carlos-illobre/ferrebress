import { afterEach, describe, expect, it } from 'vitest';
import { dateOf, formatTime, fullDateOf, listDateOf, sinceOf, timeFormat } from './time.ts';

// Hoy, 9/12/2026 a las 14:00 en Buenos Aires (las 17:00 en Greenwich).
const now = Date.UTC(2026, 11, 9, 17);
// Una hora del negocio (Buenos Aires, tres horas antes que Greenwich) como instante.
const at = (y: number, m: number, d: number, h = 10) => Date.UTC(y, m - 1, d, h + 3);
const plain = (text: string) => text.replace(/\s/g, ' ');

describe('las fechas de la zona del negocio (Zócalo 00 · R8.4 y R8.5)', () => {
  afterEach(() => timeFormat.set('h24'));

  it('Zócalo 00 · E47: la misma hora del negocio, cada una en su formato, y el mismo «hoy»', () => {
    const action = at(2026, 12, 9, 9);
    const inH24 = { time: formatTime(action), day: listDateOf(action, now) };
    timeFormat.set('h12');
    expect(inH24).toEqual({ time: '09:00', day: 'hoy' });
    expect(plain(formatTime(action))).toBe('9:00 a. m.');
    expect(listDateOf(action, now)).toBe('hoy');
  });

  it('Zócalo 00 · E66: en la ficha, la planilla y lo impreso, la fecha entera, con cualquier formato de hora', () => {
    expect(fullDateOf(at(2026, 12, 9))).toBe('09/12/2026');
    timeFormat.set('h12');
    expect(fullDateOf(at(2026, 12, 9))).toBe('09/12/2026');
  });

  it('Zócalo 00 · E87: en una lista, «hoy», «ayer», el día y el mes, y el año en dos cifras si es de otro', () => {
    expect(listDateOf(at(2026, 12, 9), now)).toBe('hoy');
    expect(listDateOf(at(2026, 12, 8), now)).toBe('ayer');
    expect(listDateOf(at(2026, 12, 7), now)).toBe('07/12');
    expect(listDateOf(at(2025, 11, 28), now)).toBe('28/11/25');
  });

  it('el día cambia a la medianoche del negocio, no a la de Greenwich', () => {
    // Las 02:30 del 10/12 en Greenwich todavía son el 9/12 en Buenos Aires.
    const late = Date.UTC(2026, 11, 10, 2, 30);
    expect(dateOf(late, now)).toBe('09/12');
    expect(fullDateOf(late)).toBe('09/12/2026');
    expect(listDateOf(late, now)).toBe('hoy');
  });

  it('cuándo pasó, como lo dice la gente, hasta la fecha corta', () => {
    expect(sinceOf(now - 30_000, now)).toBe('recién');
    expect(sinceOf(now - 300_000, now)).toBe('hace 5 min');
    expect(sinceOf(now - 7_200_000, now)).toBe('hace 2 horas');
    expect(sinceOf(at(2026, 12, 9, 2), now)).toBe('hoy 02:00');
    expect(sinceOf(at(2026, 12, 8), now)).toBe('ayer 10:00');
    expect(sinceOf(at(2026, 12, 6), now)).toBe('hace 3 días');
    expect(sinceOf(at(2026, 10, 12), now)).toBe('el 12/10');
    expect(sinceOf(at(2025, 11, 28), now)).toBe('el 28/11/25');
  });
});
