import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Hidden } from './Hidden.tsx';

describe('la pieza de lo tapado por permiso', () => {
  it('dibuja «$ •••» en lugar del importe, y dice por qué a quien no ve', () => {
    render(
      <p>
        Cambió el costo: <Hidden label="Tapado: se ve con «Ver costos»" />
      </p>,
    );
    const mark = screen.getByRole('img', { name: 'Tapado: se ve con «Ver costos»' });
    expect(mark.textContent).toBe('$ •••');
    expect(mark.className).toBe('hidden-amount');
  });
});
