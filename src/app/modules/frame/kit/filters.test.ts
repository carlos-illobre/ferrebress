import { describe, expect, it } from 'vitest';
import { shownFilters } from './filters.ts';

const filters = [
  { id: 'late', count: 2 },
  { id: 'waiting', count: 0 },
];

describe('las pastillas con número que se ven (Zócalo 00 · R3.7)', () => {
  it('Zócalo 00 · E79: se ve solo la que tiene algo', () => {
    expect(shownFilters(filters, undefined).map((one) => one.id)).toEqual(['late']);
  });

  it('Zócalo 00 · E79: la elegida se sigue viendo en 0 hasta que se la suelte', () => {
    const zero = [{ id: 'late', count: 0 }, filters[1] as (typeof filters)[number]];
    expect(shownFilters(zero, 'late').map((one) => one.id)).toEqual(['late']);
    expect(shownFilters(zero, undefined)).toEqual([]);
  });
});
