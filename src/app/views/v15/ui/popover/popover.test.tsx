import { fireEvent, render, screen, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { appForEachTest, pressEscape } from '../../../../testing/layers.ts';
import { LayerRoot } from '../layer/LayerRoot.tsx';
import { MenuItem, MenuList, MenuSep } from './MenuList.tsx';
import { Popover } from './Popover.tsx';
import { place } from './place.ts';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const view = { width: 1366, height: 768 };
const own = { width: 280, height: 200 };
const at = (left: number, top: number) => ({ left, top, right: left + 40, bottom: top + 40 });

describe('el menú flotante de la 1.5 (C2, v15-components.md § 4.3)', () => {
  const { app } = appForEachTest();

  it('place: abajo y a la izquierda de lo que lo abrió, sin salirse de la ventana', () => {
    expect(place(at(100, 100), own, view)).toEqual({ left: 100, top: 146, up: false });
    expect(place(at(1300, 100), own, view)).toEqual({ left: 1074, top: 146, up: false });
    expect(place(at(100, 100), own, view, { alignRight: true })).toEqual({
      left: 12,
      top: 146,
      up: false,
    });
    expect(place(at(600, 100), own, view, { alignRight: true }).left).toBe(360);
  });

  it('place: arriba si abajo no entra, o si se pide; al costado si se pide', () => {
    expect(place(at(100, 600), own, view)).toEqual({ left: 100, top: 394, up: true });
    expect(place(at(100, 400), own, view, { side: 'top' })).toEqual({
      left: 100,
      top: 192,
      up: true,
    });
    expect(place(at(100, 100), own, view, { side: 'right' })).toEqual({
      left: 148,
      top: 100,
      up: false,
    });
    expect(place(at(100, 700), own, view, { side: 'right' }).top).toBe(556);
  });

  it('Popover: al lado de lo que lo abrió, una capa con sus letras; tocar afuera (no el toque que lo abrió) y Esc lo cierran', () => {
    const onClose = vi.fn();
    const anchor = app().appendChild(document.createElement('button'));
    const opening = new MouseEvent('click', { bubbles: true });
    render(
      <>
        <p>Afuera</p>
        <Popover anchor={anchor} label="Más de esta pantalla" onClose={onClose} width={280} letters>
          <p>Adentro</p>
        </Popover>
      </>,
    );
    const menu = screen.getByRole('menu', { name: 'Más de esta pantalla' });
    expect([classOf(menu), menu.style.width, menu.style.left]).toEqual([
      'popover',
      '280px',
      '12px',
    ]);
    expect([menu.hasAttribute('data-layer'), menu.hasAttribute('data-letters')]).toEqual([
      true,
      true,
    ]);
    expect(app().inert).toBe(false);
    fireEvent(anchor, opening);
    fireEvent.click(screen.getByText('Adentro'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Afuera'));
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('Popover: un globo o un formulario chico, y arriba si abajo no entra', () => {
    const anchor = app().appendChild(document.createElement('button'));
    anchor.getBoundingClientRect = () =>
      DOMRect.fromRect({ x: 100, y: 760, width: 20, height: 20 });
    render(
      <Popover anchor={anchor} role="tooltip" onClose={() => {}}>
        Texto
      </Popover>,
    );
    const tip = screen.getByRole('tooltip');
    expect(classOf(tip)).toBe('popover up');
    expect(tip.hasAttribute('data-letters')).toBe(false);
  });

  it('Popover dentro del lugar de las capas: se mide en su recuadro', () => {
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
    rect.mockImplementation(function (this: HTMLElement) {
      return this.classList.contains('layer-root')
        ? DOMRect.fromRect({ x: 200, y: 50, width: 800, height: 600 })
        : DOMRect.fromRect({ x: 300, y: 100, width: 20, height: 20 });
    });
    const anchor = app().appendChild(document.createElement('button'));
    render(
      <LayerRoot inPlace>
        <Popover anchor={anchor} onClose={() => {}}>
          Menú
        </Popover>
      </LayerRoot>,
    );
    const menu = screen.getByRole('menu');
    expect(menu.parentElement?.className).toBe('layer-root');
    expect([menu.style.left, menu.style.top]).toEqual(['100px', '76px']);
    rect.mockRestore();
  });

  it('MenuList y MenuItem: el ícono, el texto, la línea chica, lo del final y la letra; avisa al tocarlo', () => {
    const edit = vi.fn();
    render(
      <MenuList label="Acciones">
        <MenuItem icon="pencil" letter="e" small="El nombre y el precio" onPick={edit}>
          Editar
        </MenuItem>
        <MenuSep />
        <MenuItem danger disabled onPick={() => {}} end={<span>Fin</span>}>
          Borrar
        </MenuItem>
        <MenuItem on onPick={() => {}}>
          Solo con stock
        </MenuItem>
      </MenuList>,
    );
    const list = screen.getByRole('menu', { name: 'Acciones' });
    expect(classOf(list)).toBe('menu-list');
    const editItem = within(list).getByRole('menuitem', { name: /Editar/ });
    expect([...editItem.children].map(classOf)).toEqual(['icon', 'grow', 'key']);
    expect(within(editItem).getByText('El nombre y el precio').localName).toBe('small');
    fireEvent.click(editItem);
    expect(edit).toHaveBeenCalledOnce();
    expect(classOf(list.children[1])).toBe('menu-sep');
    const remove = within(list).getByRole('menuitem', { name: /Borrar/ }) as HTMLButtonElement;
    expect([classOf(remove), remove.disabled]).toEqual(['menu-item danger is-disabled', true]);
    const filter = within(list).getByRole('menuitemcheckbox', { name: 'Solo con stock' });
    expect(filter.getAttribute('aria-checked')).toBe('true');
  });

  it('MenuList en el menú flotante: el menú es el flotante, la lista no lleva rol', () => {
    render(
      <MenuList>
        <MenuItem onPick={() => {}}>Copiar</MenuItem>
      </MenuList>,
    );
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
