// La primera página que llega del otro dispositivo por el espejo entra solo con la forma que manda el
// servidor (ADR-019): un importe mal escrito o un renglón armado no entran.
import { describe, expect, it } from 'vitest';
import { id, page, row, rows } from '../../views/basic/catalog/products-kit.tsx';
import { catalogSchemas } from './schemas.ts';

const fits = (value: unknown) => catalogSchemas.page.safeParse(value).success;

describe('la forma de la primera página', () => {
  it('entra como la manda el servidor', () => {
    expect(fits(page(rows, { next: '50:x', discontinuedTotal: 2 }))).toBe(true);
  });

  it('sin productos, con un importe mal escrito o un renglón armado, no entra', () => {
    expect(fits(null)).toBe(false);
    expect(fits({ ...page(rows), products: 'x' })).toBe(false);
    expect(fits(page([row(1, { sale: '1e9' })]))).toBe(false);
    expect(fits(page([row(1, { cost: '<b>' })]))).toBe(false);
    expect(fits(page([{ ...row(1), vat: 300 } as never]))).toBe(false);
    expect(fits(page([{ id: 'x' } as never]))).toBe(false);
    expect(fits({ ...page(rows), total: -1 })).toBe(false);
  });

  it('el producto que tiene el código, solo con un UUID: otro texto armaría otra dirección', () => {
    const gone = (id: string) => ({ id, description: 'Viejo', discontinued: true });
    expect(fits(page([], { byCode: 1, byCodeId: id(3) }))).toBe(true);
    expect(fits(page([], { byCode: 1, byCodeId: '../../administration' }))).toBe(false);
    expect(fits(page([], { byCodeGone: gone(id(8)) }))).toBe(true);
    expect(fits(page([], { byCodeGone: gone('../users') }))).toBe(false);
  });
});
