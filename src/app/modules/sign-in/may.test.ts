// Lo que puede quien está ahora (02 · R7.7, 01 · R3.4): con la sesión cerrada, nada de lo que muestra
// costos.
import { act, renderHook } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { sessionClosed } from '../../platform/server/api.ts';
import { useMay } from './may.ts';
import { person } from './session.ts';

describe('lo que puede quien está ahora', () => {
  afterEach(() => {
    sessionClosed.set(undefined);
    person.set(undefined);
  });

  it('sign-in-R3.4: con la sesión cerrada deja de ver los costos, y lo demás sigue', () => {
    person.set({
      userId: 'u',
      name: 'Ana',
      email: 'ana@example.com',
      roles: [],
      permissions: ['price-lists.costs', 'catalog.margins', 'catalog.products'],
    } as never);
    const { result } = renderHook(() => useMay());
    expect(result.current('price-lists.costs')).toBe(true);
    act(() => sessionClosed.set('expired'));
    expect(result.current('price-lists.costs')).toBe(false);
    expect(result.current('catalog.margins')).toBe(false);
    expect(result.current('catalog.products')).toBe(true);
    expect(result.current('users.view')).toBe(false);
  });
});
