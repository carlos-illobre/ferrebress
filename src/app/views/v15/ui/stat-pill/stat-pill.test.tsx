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

describe('las pastillas con número de la 1.5', () => {
  it('Zócalo 00 · E79: se ve solo la que tiene algo', () => {
    const onPick = vi.fn();
    render(<StatPills label="Filtros" filters={filters} onPick={onPick} />);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Atrasados2']);
    fireEvent.click(screen.getByRole('button', { name: /Atrasados/ }));
    expect(onPick).toHaveBeenCalledWith('late');
  });

  it('Zócalo 00 · E79: la elegida se sigue viendo en 0 hasta que se la suelte', () => {
    const zero = [{ ...filters[0], count: 0 } as (typeof filters)[number], filters[1]];
    const { rerender } = render(
      <StatPills
        label="Filtros"
        filters={zero as typeof filters}
        selected="late"
        onPick={() => {}}
      />,
    );
    const pill = screen.getByRole('button', { name: /Atrasados/ });
    expect(pill.getAttribute('aria-pressed')).toBe('true');
    expect(pill.className).toBe('stat-pill urgent');
    rerender(<StatPills label="Filtros" filters={zero as typeof filters} onPick={() => {}} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
