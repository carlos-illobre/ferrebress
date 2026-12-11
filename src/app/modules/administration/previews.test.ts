import { describe, expect, it } from 'vitest';
import { previewLines } from './previews.ts';
import { now } from './scenario-kit.ts';

describe('lo que haría cada opción, sin la pantalla', () => {
  it('06 · R23.4: sin los tiempos ni los días que no llegaron, cuenta con los de arranque', () => {
    const lines = previewLines({}, undefined, now);
    expect(lines.day.idleLine).toContain('13:10');
    expect(lines.day.maxLine).toContain('16:00');
    expect(lines.pairing.days).toBe(30);
  });

  it('06 · R11.1: mirar otra de las horas sin conexión no dice nada debajo de la fila', () => {
    const lines = previewLines({ offlineHours: 24 }, { key: 'offlineHours', value: 8 }, now);
    expect(lines.effect('offlineHours')).toBeUndefined();
    expect(lines.effect('sessionIdle')).toBeUndefined();
  });
});
