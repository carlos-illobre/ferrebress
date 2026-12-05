// Los textos del catálogo que cambian con el número (07 · E38, R7.4).
import { describe, expect, it } from 'vitest';
import { catalogTexts } from './texts.ts';

describe('los textos del catálogo', () => {
  it('catalog-E38: uno solo dado de baja, en singular', () => {
    expect(catalogTexts.discontinuedCount(1)).toBe('1 dado de baja');
    expect(catalogTexts.discontinuedCount(12)).toBe('12 dados de baja');
  });

  it('catalog-R7.4: los otros con el mismo código, en singular y con miles', () => {
    expect(catalogTexts.sameMore(1)).toBe('y 1 más');
    expect(catalogTexts.sameMore(1200)).toBe('y 1.200 más');
  });
});
