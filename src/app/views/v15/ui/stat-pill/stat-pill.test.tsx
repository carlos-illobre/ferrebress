import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { StatPills } from './StatPills.tsx';

const filters = [
  { id: 'late', label: 'Atrasados', count: 2, tone: 'urgent' as const, icon: 'clock' as const },
  { id: 'waiting', label: 'Esperan mercadería', count: 0 },
];

it('la pastilla sin tono lleva el número en el color del texto', () => {
  render(
    <StatPills
      label="Filtros"
      filters={[{ id: 'all', label: 'Todos', count: 5 }]}
      onPick={() => {}}
    />,
  );
  expect(screen.getByRole('button', { name: /Todos/ }).className).toBe('stat-pill');
});

// Qué pastillas se ven lo decide el modelo (frame/kit/filters.ts, con Zócalo 00 · E79): la pieza dibuja
// las que recibe.
describe('las pastillas con número de la 1.5', () => {
  it('dibuja las que le da el modelo, con su número, y tocar una avisa cuál', () => {
    const onPick = vi.fn();
    render(<StatPills label="Filtros" filters={filters} onPick={onPick} />);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Atrasados2',
      'Esperan mercadería0',
    ]);
    fireEvent.click(screen.getByRole('button', { name: /Atrasados/ }));
    expect(onPick).toHaveBeenCalledWith('late');
  });

  it('la elegida va marcada, con su tono, aunque valga 0', () => {
    const zero = [{ ...filters[0], count: 0 } as (typeof filters)[number]];
    render(<StatPills label="Filtros" filters={zero} selected="late" onPick={() => {}} />);
    const pill = screen.getByRole('button', { name: /Atrasados/ });
    expect(pill.getAttribute('aria-pressed')).toBe('true');
    expect(pill.className).toBe('stat-pill urgent');
  });
});
