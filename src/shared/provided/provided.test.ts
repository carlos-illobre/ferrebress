import { describe, expect, it } from 'vitest';
import { provided } from './provided.ts';

describe('provided, lo que lo genérico recibe del armado', () => {
  it('falla con su nombre si se usa antes de que llegue', () => {
    const held = provided<{ name: string }>('el catálogo de prueba');
    expect(() => held.value.name).toThrow('Falta el catálogo de prueba');
  });

  it('lee lo que llegó en cada uso, también desde una referencia tomada antes', () => {
    const held = provided<{ name: string; twice(n: number): number }>('la prueba');
    const early = held.value;
    held.provide({ name: 'uno', twice: (n) => n * 2 });
    expect([early.name, early.twice(2)]).toEqual(['uno', 4]);
    held.provide({ name: 'dos', twice: (n) => n });
    expect(early.name).toBe('dos');
  });

  it('lo que llegó lo ve también otra copia del módulo, como tras volver a cargarlo', () => {
    provided<{ name: string }>('la copia').provide({ name: 'uno' });
    expect(provided<{ name: string }>('la copia').value.name).toBe('uno');
  });
});
