// Lo que las dos vistas de Quién hizo qué reciben resuelto del modelo (ADR-019): el período del resumen y
// qué número va marcado (R4.9, E35c), el nombre de cada día de la semana de la cinta (R4.11) y si los
// días elegidos a mano valen (R4.5).
import { describe, expect, it } from 'vitest';
import { datesChosen, periodLabel, toneOf, weekDayLabel } from './logic.ts';
import { texts } from './texts.ts';

describe('lo que el modelo de Quién hizo qué da resuelto', () => {
  it('el período del resumen: hoy sin fecha, el rango elegido, o «En esos días» con días a mano', () => {
    expect(periodLabel(undefined)).toBe(texts.total.today);
    expect(periodLabel({ range: 'week' })).toBe(texts.total.week);
    expect(periodLabel({ from: '2026-11-01', until: '2026-11-03' })).toBe(texts.total.days);
  });

  it('va marcado el número del color elegido como tipo, y ninguno con otro tipo o sin tipo', () => {
    expect(toneOf({ tone: 'red' })).toBe('red');
    expect(toneOf({ group: 'users' })).toBeUndefined();
    expect(toneOf(undefined)).toBeUndefined();
  });

  it('cada día de la semana de la cinta: «Hoy», o su fecha corta en el día del negocio', () => {
    expect(weekDayLabel('2026-11-07', '2026-11-07')).toBe(texts.total.today);
    expect(weekDayLabel('2026-11-05', '2026-11-07')).toMatch(/^0?5\/11/);
  });

  it('los días a mano valen con los dos y «desde» no después de «hasta»', () => {
    expect(datesChosen('2026-11-01', '2026-11-03')).toBe(true);
    expect(datesChosen('2026-11-03', '2026-11-03')).toBe(true);
    expect(datesChosen('2026-11-04', '2026-11-03')).toBe(false);
    expect(datesChosen('', '2026-11-03')).toBe(false);
    expect(datesChosen('2026-11-01', '')).toBe(false);
  });
});
