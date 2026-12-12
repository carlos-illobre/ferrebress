import { fireEvent, render, screen, within } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { describe, expect, it, vi } from 'vitest';
import { appForEachTest, asPhone, pressEscape } from '../../../../testing/layers.ts';
import type { NamedAction, NamedActionGroup } from './action.ts';
import { DotsMenu } from './DotsMenu.tsx';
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

describe('«Otras cosas» de la 1.5 (C2, v15-components.md § 4.3)', () => {
  appForEachTest();

  it('00 · E12g: se abre al lado del renglón, afuera cierra sin hacer nada y una opción hace lo de su botón', () => {
    const remove = action('Borrar');
    render(
      <ul>
        <li aria-label="Tornillo">
          Tornillo <DotsMenu label="Otras cosas" groups={inOne([remove])} />
        </li>
        <li>Tuerca</li>
      </ul>,
    );
    const row = screen.getByRole('listitem', { name: 'Tornillo' });
    fireEvent.click(within(row).getByRole('button', { name: 'Otras cosas' }));
    expect(screen.getByRole('menu', { name: 'Otras cosas' })).toBeTruthy();
    fireEvent.click(screen.getByText('Tuerca'));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(remove.run).not.toHaveBeenCalled();
    fireEvent.click(within(row).getByRole('button', { name: 'Otras cosas' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Borrar' }));
    expect(remove.run).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('00 · E64: el filtro a la vista como interruptor filtra igual que en «Otras cosas», que lo muestra prendido', () => {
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
          <DotsMenu label="Otras cosas" groups={inOne([filter])} />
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

  it('00 · E65: la ficha con dorso se da vuelta con «…» y tocar afuera vuelve al frente', () => {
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

  it('00 · E89: la acción principal de «Otras cosas» a la vista es un botón menos destacado y hace lo mismo', () => {
    const newRole = action('Nuevo rol', { alsoShown: true });
    render(
      <>
        <button type="button" class="btn-primary">
          Guardar
        </button>
        <DotsShown groups={inOne([newRole, action('Bajar la planilla')])} />
        <DotsMenu label="Otras cosas" groups={inOne([newRole, action('Bajar la planilla')])} />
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

  it('DotsMenu: el botón de la cabecera y el menú con su título, cada grupo con su título y en su orden', () => {
    const groups = [
      {
        title: 'Acciones',
        actions: [
          action('Actualizar', { icon: 'refresh-cw', letter: 'A' }),
          action('Dar de alta'),
          action('Borrar', { danger: true, disabled: true }),
        ],
      },
      { title: 'Filtros', actions: [action('Solo con stock', { on: false })] },
    ];
    render(<DotsMenu label="Más de esta pantalla" groups={groups} />);
    const button = screen.getByRole('button', { name: 'Más de esta pantalla' });
    expect([button.className, button.dataset.dots]).toEqual([
      'btn btn-plain btn-icon dots',
      'screen',
    ]);
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const list = screen.getByRole('menu').querySelector('.dots-menu') as HTMLElement;
    expect(list.className).toBe('menu-list dots-menu');
    expect([...list.children].map((child) => `${child.className}: ${child.textContent}`)).toEqual([
      't-label: Más de esta pantalla',
      'dots-group: Acciones',
      'menu-item: ActualizarA',
      'menu-item: Dar de alta',
      'menu-item danger is-disabled: Borrar',
      'dots-group: Filtros',
      'menu-item: Solo con stock',
    ]);
    expect(
      screen
        .getByRole('menuitem', { name: 'Actualizar' })
        .querySelector('svg')
        ?.getAttribute('class'),
    ).toBe('icon-s');
    pressEscape();
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.click(button);
    fireEvent.click(button);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('DotsMenu de una ficha: chico, arriba a la derecha', () => {
    render(<DotsMenu label="Más de la ficha" groups={inOne([action('A')])} corner />);
    const button = screen.getByRole('button', { name: 'Más de la ficha' });
    expect([button.className, button.dataset.dots]).toEqual([
      'btn btn-plain btn-icon sm dots dots-corner',
      'card',
    ]);
  });

  it('DotsMenu en el celular: el menú de acciones en una hoja, con los grupos separados', () => {
    asPhone();
    const later = action('Para después');
    render(
      <DotsMenu
        label="Más acciones"
        groups={[
          { title: 'Acciones', actions: [later] },
          { title: 'Filtros', actions: [action('Solo atrasados')] },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Más acciones' }));
    const sheet = screen.getByRole('dialog', { name: 'Más acciones' });
    expect(sheet.className).toContain('sheet');
    const list = within(sheet).getByRole('menu');
    expect([...list.children].map((child) => child.className)).toEqual([
      'menu-item',
      'menu-sep',
      'menu-item',
    ]);
    fireEvent.click(within(list).getByRole('menuitem', { name: 'Para después' }));
    expect(later.run).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('la ficha con dorso se cierra con Esc', () => {
    render(
      <FlipCard label="Otras cosas de la ficha" groups={inOne([action('Ver')])}>
        <h3>Martillo</h3>
      </FlipCard>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Otras cosas de la ficha' }));
    pressEscape();
    expect(screen.getByRole('heading', { name: 'Martillo' })).toBeTruthy();
  });
});
