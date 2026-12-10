import { fireEvent, render, screen, within } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { describe, expect, it, vi } from 'vitest';
import type { NamedAction, NamedActionGroup } from './action.ts';
import { Dots } from './Dots.tsx';
import { DotsShown } from './DotsShown.tsx';
import { FlipCard } from './FlipCard.tsx';

const action = (id: string, more: Partial<NamedAction> = {}): NamedAction => ({
  id,
  label: id,
  run: vi.fn(),
  ...more,
});

// Las opciones en una sola lista, sin título: como las da el modelo con pocas opciones.
const inOne = (actions: NamedAction[]): NamedActionGroup[] => [{ title: '', actions }];

describe('«Otras cosas» de la 1.5', () => {
  it('Zócalo 00 · E12g: se abre al lado del renglón, afuera cierra sin hacer nada y una opción hace lo de su botón', () => {
    const remove = action('Borrar');
    render(
      <ul>
        <li aria-label="Tornillo">
          Tornillo <Dots label="Otras cosas" groups={inOne([remove])} />
        </li>
        <li>Tuerca</li>
      </ul>,
    );
    const row = screen.getByRole('listitem', { name: 'Tornillo' });
    fireEvent.click(within(row).getByRole('button', { name: 'Otras cosas' }));
    expect(within(row).getByRole('menu', { name: 'Otras cosas' })).toBeTruthy();
    fireEvent.click(screen.getByText('Tuerca'));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(remove.run).not.toHaveBeenCalled();
    fireEvent.click(within(row).getByRole('button', { name: 'Otras cosas' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Borrar' }));
    expect(remove.run).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('Zócalo 00 · E64: el filtro a la vista como interruptor filtra igual que en «Otras cosas», que lo muestra prendido', () => {
    function Screen() {
      const [late, setLate] = useState(false);
      const filter = action('Solo atrasados', {
        group: 'Filtros',
        alsoShown: true,
        on: late,
        run: () => setLate(!late),
      });
      return (
        <>
          <DotsShown groups={inOne([filter])} />
          <Dots label="Otras cosas" groups={inOne([filter])} />
          <p>{late ? 'Atrasados' : 'Todos'}</p>
        </>
      );
    }
    render(<Screen />);
    const toggle = screen.getByRole('switch', { name: 'Solo atrasados' });
    fireEvent.click(toggle);
    expect(screen.getByText('Atrasados')).toBeTruthy();
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Otras cosas' }));
    const item = screen.getByRole('menuitemcheckbox', { name: 'Solo atrasados' });
    expect(item.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(item);
    expect(screen.getByText('Todos')).toBeTruthy();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
  });

  it('Zócalo 00 · E65: la ficha con dorso se da vuelta con «…» y tocar afuera vuelve al frente', () => {
    const history = action('Ver el historial');
    render(
      <>
        <FlipCard label="Otras cosas de la ficha" groups={inOne([history])}>
          <h3>Martillo</h3>
        </FlipCard>
        <p>Afuera</p>
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Otras cosas de la ficha' }));
    expect(screen.getByRole('menu', { name: 'Otras cosas de la ficha' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Martillo' })).toBeNull();
    fireEvent.click(screen.getByText('Afuera'));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Martillo' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Otras cosas de la ficha' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Ver el historial' }));
    expect(history.run).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { name: 'Martillo' })).toBeTruthy();
  });

  it('Zócalo 00 · E89: la acción principal de «Otras cosas» a la vista es un botón menos destacado y hace lo mismo', () => {
    const newRole = action('Nuevo rol', { alsoShown: true });
    render(
      <>
        <button type="button" class="btn-primary">
          Guardar
        </button>
        <DotsShown groups={inOne([newRole, action('Bajar la planilla')])} />
        <Dots label="Otras cosas" groups={inOne([newRole, action('Bajar la planilla')])} />
      </>,
    );
    const shown = screen.getByRole('button', { name: 'Nuevo rol' });
    expect(shown.className).toBe('shown-action');
    expect(screen.queryByRole('button', { name: 'Bajar la planilla' })).toBeNull();
    fireEvent.click(shown);
    fireEvent.click(screen.getByRole('button', { name: 'Otras cosas' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Nuevo rol' }));
    expect(newRole.run).toHaveBeenCalledTimes(2);
  });

  it('dibuja cada grupo que le da el modelo con su título, en su orden', () => {
    const groups = [
      {
        title: 'Acciones',
        actions: [
          action('Actualizar', { icon: 'refresh-cw' }),
          action('Dar de alta'),
          action('Borrar', { danger: true, disabled: true }),
        ],
      },
      { title: 'Filtros', actions: [action('Solo con stock', { on: false })] },
    ];
    render(<Dots label="Otras cosas" groups={groups} />);
    fireEvent.click(screen.getByRole('button', { name: 'Otras cosas' }));
    const shown = screen.getAllByRole('group');
    expect(shown.map((group) => group.getAttribute('aria-label'))).toEqual(['Acciones', 'Filtros']);
    expect(
      within(shown[0] as HTMLElement)
        .getAllByRole('menuitem')
        .map((b) => b.textContent),
    ).toEqual(['Actualizar', 'Dar de alta', 'Borrar']);
    expect((screen.getByRole('menuitem', { name: 'Borrar' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it('el grupo sin título va sin título', () => {
    render(<Dots label="Otras cosas" groups={inOne([action('A'), action('B')])} />);
    fireEvent.click(screen.getByRole('button', { name: 'Otras cosas' }));
    expect(screen.getByRole('group').getAttribute('aria-label')).toBeNull();
  });
});
