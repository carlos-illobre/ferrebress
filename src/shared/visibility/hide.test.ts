import { describe, expect, it } from 'vitest';
import type { Need } from '../contracts/can.ts';
import { hidden, hideFields, isHidden, type ShownWith } from './hide.ts';

type Sale = { day: string; data: { total: number; items: number }; changes: Changes };
type Changes = Record<string, { before: unknown; after: unknown }>;

const sale = (day: string): Sale => ({
  day,
  data: { total: 125_000, items: 3 },
  changes: { cost: { before: 800, after: 900 }, unit: { before: 'u', after: 'm' } },
});
const only =
  (...granted: string[]) =>
  (need: Need<string>) =>
    typeof need === 'string' && granted.includes(need);

describe('lo tapado por permiso (hideFields)', () => {
  it('tapa un campo anidado con la marca y deja los demás, sin cambiar el original', () => {
    const original = sale('hoy');
    const shownWith: ShownWith<Sale> = { 'changes.cost.after': 'costs', 'data.total': 'totals' };
    const shown = hideFields(original, shownWith, only('totals'));
    expect(shown).toEqual({
      day: 'hoy',
      data: { total: 125_000, items: 3 },
      changes: { cost: { before: 800, after: hidden }, unit: { before: 'u', after: 'm' } },
    });
    expect(original.changes.cost?.after).toBe(900);
    expect(shown.data).toBe(original.data);
  });

  it('con el permiso no tapa nada, y devuelve el mismo valor', () => {
    const original = sale('hoy');
    expect(hideFields(original, { 'data.total': 'totals' }, only('totals'))).toBe(original);
    expect(hideFields(original, undefined, only())).toBe(original);
  });

  it('el permiso puede salir del valor: una venta de hoy no se tapa y una de otro día sí', () => {
    const shownWith: ShownWith<Sale> = {
      'data.total': (one) => (one.day === 'hoy' ? undefined : 'other-days'),
    };
    expect(hideFields(sale('hoy'), shownWith, only()).data.total).toBe(125_000);
    expect(hideFields(sale('ayer'), shownWith, only()).data.total).toEqual(hidden);
    expect(hideFields(sale('ayer'), shownWith, only('other-days')).data.total).toBe(125_000);
  });

  it('pide la condición entera: todos de `all` y alguno de `any`', () => {
    const asked: Need<string>[] = [];
    const shownWith: ShownWith<Sale> = { 'data.total': { all: ['a'], any: ['b', 'c'] } };
    hideFields(sale('hoy'), shownWith, (need) => {
      asked.push(need);
      return false;
    });
    expect(asked).toEqual([{ all: ['a'], any: ['b', 'c'] }]);
  });

  it('un camino que no está no agrega la marca, y en una lista tapa el renglón que nombra', () => {
    const shownWith = { 'data.margin': 'costs', 'changes.price.after': 'costs', 'lines.1': 'x' };
    const original = { ...sale('hoy'), lines: [10, 20, 30] };
    const shown = hideFields(original, shownWith, only());
    expect(shown.data).toEqual({ total: 125_000, items: 3 });
    expect(shown.changes).toEqual(original.changes);
    expect(shown.lines).toEqual([10, hidden, 30]);
    expect(Array.isArray(shown.lines)).toBe(true);
    expect(hideFields({ data: null }, { 'data.total': 'x' }, only())).toEqual({ data: null });
  });

  it('la marca se reconoce, y un importe que vale lo mismo no se confunde con ella', () => {
    expect(isHidden(hidden)).toBe(true);
    expect(isHidden({ hidden: true })).toBe(true);
    expect(isHidden({ hidden: 'sí' })).toBe(false);
    expect(isHidden(0)).toBe(false);
    expect(isHidden(null)).toBe(false);
  });

  it('meta (diseño de 05, § 14.7): tapar una página de 20 acciones, en menos de 1 ms', () => {
    const shownWith: ShownWith<Sale> = {
      'data.total': (one) => (one.day === 'hoy' ? undefined : 'other-days'),
      'changes.cost.before': 'costs',
      'changes.cost.after': 'costs',
    };
    const page = Array.from({ length: 20 }, (_, i) => sale(i % 2 ? 'hoy' : 'ayer'));
    const pages = 200;
    const started = performance.now();
    for (let n = 0; n < pages; n++) for (const one of page) hideFields(one, shownWith, only());
    expect((performance.now() - started) / pages).toBeLessThan(1);
  });
});
