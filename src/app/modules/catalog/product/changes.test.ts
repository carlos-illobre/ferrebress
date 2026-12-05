// Lo que se dice cuando un cambio de la ficha no se guarda (07 · R2.7), sin pantalla: un permiso que la
// aplicación no conoce se nombra como llegó; y cómo se cuenta un solo dado de baja (E38).
import { describe, expect, it, vi } from 'vitest';
import { catalogTexts } from '../texts.ts';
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

  it('catalog-E38: uno solo dado de baja, en singular', () => {
    expect(catalogTexts.discontinuedCount(1)).toBe('1 dado de baja');
  });
});
