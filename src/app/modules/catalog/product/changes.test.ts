// Lo que se dice cuando un cambio de la ficha no se guarda (07 · R2.7), sin pantalla: un permiso que la
// aplicación no conoce se nombra como llegó.
import { describe, expect, it, vi } from 'vitest';
import { refusedOf } from './changes.ts';

describe('lo que no se guardó', () => {
  it('un permiso que no se conoce se nombra como llegó', () => {
    const say = vi.fn();
    refusedOf(
      { id: 'p', apply: vi.fn(), say, gone: vi.fn() },
      'unit',
    )({
      ok: false,
      error: 'forbidden',
      permission: 'nuevo.permiso',
    });
    expect(say).toHaveBeenCalledWith('Falta el permiso «nuevo.permiso».');
  });

  it('catalog-R7.1: el código que el servidor no toma se dice con la regla', () => {
    const say = vi.fn();
    refusedOf(
      { id: 'p', apply: vi.fn(), say, gone: vi.fn() },
      'barcode',
    )({ ok: false, error: 'invalid-barcode' });
    expect(say).toHaveBeenCalledWith('Un código de 4 a 32 letras y números');
  });
});
