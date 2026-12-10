import { fireEvent, render, screen, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../button/Button.tsx';
import { Empty } from './Empty.tsx';

const why = 'Acá aparecen los productos que quedaron debajo del mínimo; ahora no hay ninguno.';

describe('la lista vacía de la 1.5', () => {
  it('Zócalo 00 · E78: se ven su título y la acción que la llena, y la explicación está en su «?»', () => {
    const add = vi.fn();
    render(
      <Empty
        title="No hay nada para comprar"
        icon="package"
        why={why}
        ok="Entendido"
        action={
          <Button doing="Agregando" onPress={add} primary>
            Agregar un producto
          </Button>
        }
      />,
    );
    const empty = screen.getByRole('region', { name: 'No hay nada para comprar' });
    expect(within(empty).getByRole('heading').textContent).toBe('No hay nada para comprar?');
    expect(within(empty).queryByText(why)).toBeNull();
    fireEvent.click(within(empty).getByRole('button', { name: 'Agregar un producto' }));
    expect(add).toHaveBeenCalledOnce();
    fireEvent.click(within(empty).getByRole('button', { name: 'No hay nada para comprar' }));
    expect(screen.getByRole('tooltip').textContent).toBe(why);
  });

  it('sin acción ni explicación, solo el título; y la línea corta, si el capítulo la pide', () => {
    render(<Empty title="Sin avisos" icon="check" ok="Entendido" line="Te avisamos acá." />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Te avisamos acá.')).toBeTruthy();
  });
});
