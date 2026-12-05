// Lo que muestra la ficha (07 · pantalla 2), sin pantalla: por qué está dado de baja (E33), la cuenta
// solo con el costo y el margen (R2.6), los márgenes rápidos sin costo (E32) y el costo que falta.
import { describe, expect, it } from 'vitest';
import { detail, row } from '../../../views/basic/catalog/products-kit.tsx';
import { sheetLines } from './lines.ts';

const step = 100_000;

describe('las líneas de la ficha', () => {
  it('catalog-E33: dice por qué está dado de baja', () => {
    const gone = (more: Parameters<typeof detail>[1]) =>
      sheetLines(detail(row(1, { discontinued: true }), more), step, true).gone;
    expect(gone({ gone: { cause: 'list', since: '2026-08-14' } })).toBe(
      'Dado de baja desde la lista del 14/08/2026',
    );
    expect(gone({ gone: { cause: 'list' } })).toBe('Dado de baja: una lista lo dejó de traer');
    expect(gone({ gone: { cause: 'supplier' } })).toBe('Dado de baja: su proveedor se dio de baja');
    expect(gone({})).toBe('Dado de baja');
    expect(sheetLines(detail(row(1)), step, true).gone).toBeUndefined();
  });

  it('catalog-R2.6: la cuenta, con el costo y el margen; sin «Ver costos», nada de eso', () => {
    const lines = sheetLines(detail(row(1)), step, true);
    expect(lines.how?.at(-1)).toMatch(/^Redondeado a /);
    expect(lines.costs).toMatchObject({ supplier: { name: 'Ferretería Norte' } });
    expect(sheetLines(detail(row(1), { margin: null }), step, true).how).toBeUndefined();
    expect(sheetLines(row(1), step, true).how).toBeUndefined();
    const hidden = sheetLines(detail(row(1)), step, false);
    expect(hidden.costs).toBeUndefined();
    expect(hidden.how).toBeUndefined();
  });

  it('catalog-E32: sin costo, los márgenes rápidos van sin precio y el costo dice que falta', () => {
    const lines = sheetLines(
      detail(row(1, { cost: null, sale: undefined, state: 'no-cost' }), { supplier: null }),
      step,
      true,
    );
    expect(lines.quick.map((one) => one.price)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(lines.costs).toMatchObject({ cost: 'sin costo', supplier: undefined });
    expect(lines.how).toBeUndefined();
    expect(sheetLines(row(1), step, true).quick).toEqual([]);
  });
});
