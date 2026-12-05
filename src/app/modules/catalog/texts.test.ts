// Los textos del catálogo que cambian con el número (07 · E38).
import { describe, expect, it } from 'vitest';
import { catalogTexts } from './texts.ts';

describe('los textos del catálogo', () => {
  it('catalog-E38: uno solo dado de baja, en singular', () => {
    expect(catalogTexts.discontinuedCount(1)).toBe('1 dado de baja');
    expect(catalogTexts.discontinuedCount(12)).toBe('12 dados de baja');
  });
});
