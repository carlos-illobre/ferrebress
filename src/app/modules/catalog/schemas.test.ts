// La primera página que llega del otro dispositivo por el espejo entra solo con su forma (ADR-019).
import { describe, expect, it } from 'vitest';
import { catalogSchemas } from './schemas.ts';

describe('la forma de la primera página', () => {
  it('entra con sus productos; sin ellos, o sin nada, no', () => {
    expect(catalogSchemas.page.safeParse({ products: [] }).success).toBe(true);
    expect(catalogSchemas.page.safeParse({ products: 'x' }).success).toBe(false);
    expect(catalogSchemas.page.safeParse(null).success).toBe(false);
    expect(catalogSchemas.page.safeParse('x').success).toBe(false);
  });
});
