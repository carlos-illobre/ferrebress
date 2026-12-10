import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { RowAction } from './RowAction.tsx';

const toBuy = ['Tornillo 4 x 40', 'Tarugo 8', 'Mecha 6 mm'];

function ToBuy() {
  return (
    <ul>
      {toBuy.map((name, index) => (
        <li key={name}>
          {name}
          <RowAction index={index} doing="Pidiendo" onPress={() => {}}>
            Pedir
          </RowAction>
        </li>
      ))}
    </ul>
  );
}

describe('la acción de un renglón de la 1.5', () => {
  it.each([
    ['00 · E60: en Para comprar en el celular'],
    ['Zócalo 00 · E60: en una lista con una acción en cada renglón'],
  ])('%s, se destaca solo la del primer renglón y ninguna otra como ella', () => {
    render(<ToBuy />);
    const looks = screen
      .getAllByRole('button', { name: 'Pedir' })
      .map((button) => button.className);
    expect(looks).toEqual(['btn btn-primary', 'btn btn-secondary', 'btn btn-secondary']);
    expect(
      screen.getAllByRole('button').filter((b) => b.className.includes('btn-primary')),
    ).toHaveLength(1);
  });
});
