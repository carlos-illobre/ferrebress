import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { PalettePick } from './palette-pick/PalettePick.tsx';
import { ProgressWait } from './progress-wait/ProgressWait.tsx';

describe('las piezas de la 1.5, segunda parte', () => {
  it('la muestra de colores es un grupo de opciones con la elegida marcada', () => {
    const onPick = vi.fn();
    const palettes = [
      { id: 'lavender', name: 'Lavanda' },
      { id: 'clay', name: 'Arcilla' },
    ];
    render(<PalettePick label="Colores" palettes={palettes} selected="lavender" onPick={onPick} />);
    expect((screen.getByRole('radio', { name: 'Lavanda' }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Arcilla' }));
    expect(onPick).toHaveBeenCalledWith('clay');
  });

  it('00 · R7.3: la espera dice qué hace, cuánto lleva si se mide, que sigue si no, y «Listo»', () => {
    const { rerender } = render(<ProgressWait doing="Esperando al servidor" />);
    expect(screen.getByRole('status').textContent).toBe('Esperando al servidor');
    expect(screen.queryByRole('progressbar')).toBeNull();
    rerender(
      <ProgressWait
        doing="Subiendo la lista"
        measured={{ done: 3, total: 10, text: '3 de 10 MB' }}
      />,
    );
    expect(
      screen.getByRole('progressbar', { name: 'Subiendo la lista' }).getAttribute('value'),
    ).toBe('3');
    expect(screen.getByText('3 de 10 MB')).toBeTruthy();
    rerender(<ProgressWait doing="Subiendo la lista" done="Listo" />);
    expect(screen.getByRole('status').textContent).toBe('Listo');
  });
});
