import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { ListFoot } from './list-foot/ListFoot.tsx';
import { Pager, type PagerProps } from './list-foot/Pager.tsx';
import { PhoneItem, PhoneList } from './phone-list/PhoneList.tsx';
import { Table } from './table/Table.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');

afterEach(() => vi.unstubAllGlobals());

describe('las listas de la 1.5 (C6, v15-components.md § 4.8)', () => {
  it('Table (I12): las columnas de un número a la derecha con `r`, los estados del renglón y el pie', () => {
    const open = vi.fn();
    render(
      <Table
        label="Productos"
        look="compact"
        columns={[
          { label: 'Producto' },
          { label: 'Stock', end: true },
          { label: '', className: 'min' },
        ]}
        rows={[
          { id: 'm', cells: ['Martillo', '8 un.', 'Hay'], onOpen: () => open('m') },
          { id: 't', cells: ['Tarugos', '3 un.', 'Bajo'], selected: true, className: 'tone-amber' },
        ]}
        foot={
          <tr>
            <td>Total</td>
            <td class="r">11 un.</td>
            <td />
          </tr>
        }
      />,
    );
    const table = screen.getByRole('table', { name: 'Productos' });
    expect(classOf(table)).toBe('table compact');
    expect(classOf(table.parentElement)).toBe('table-wrap');
    const heads = within(table).getAllByRole('columnheader');
    expect(heads.map(classOf)).toEqual([null, 'r', 'min']);
    const [, hammer, plugs, total] = within(table).getAllByRole('row');
    expect(
      within(hammer as HTMLElement)
        .getAllByRole('cell')
        .map(classOf),
    ).toEqual([null, 'r', 'min']);
    expect(hammer?.hasAttribute('data-row')).toBe(true);
    expect(hammer?.hasAttribute('data-mark')).toBe(true);
    fireEvent.click(hammer as HTMLElement);
    expect(open).toHaveBeenCalledWith('m');
    expect(classOf(plugs)).toBe('is-selected tone-amber');
    expect(plugs?.getAttribute('aria-selected')).toBe('true');
    expect(plugs?.hasAttribute('data-mark')).toBe(false);
    expect(total?.parentElement?.tagName).toBe('TFOOT');
  });

  it('Table: sin forma ni pie, la tabla del kit', () => {
    render(<Table label="Vacía" columns={[{ label: 'A' }]} rows={[]} />);
    const table = screen.getByRole('table', { name: 'Vacía' });
    expect(classOf(table)).toBe('table');
    expect(table.querySelector('tfoot')).toBeNull();
  });

  it('PhoneItem: lo de adelante, el renglón, el detalle, las pastillas, lo de la derecha y la flecha', () => {
    const open = vi.fn();
    const { container } = render(
      <PhoneList className="sc-list">
        <PhoneItem
          lead={<span class="thumb" />}
          leadKind="thumb"
          title="Martillo carpintero"
          detail="Bahco · BAH-428"
          pills={<span class="pill error">Stock bajo</span>}
          end={<b>$ 24.000</b>}
          chevron
          onOpen={open}
          className="sc-row"
        />
        <PhoneItem title="Sin tocar" leadKind="lead" lead={<div class="lead">12</div>} />
      </PhoneList>,
    );
    expect(classOf(container.firstElementChild)).toBe('list sc-list');
    const hammer = screen.getByRole('button', { name: /Martillo carpintero/ });
    expect(classOf(hammer)).toBe('item has-thumb sc-row');
    expect([...hammer.children].map(classOf)).toEqual(['thumb', 'main', 'end', 'icon chev']);
    expect([...(hammer.children[1] as HTMLElement).children].map(classOf)).toEqual([
      't-row',
      't-detail',
      'pills',
    ]);
    fireEvent.click(hammer);
    expect(open).toHaveBeenCalledOnce();
    const still = screen.getByText('Sin tocar').closest('.item') as HTMLElement;
    expect(still.tagName).toBe('DIV');
    expect(classOf(still)).toBe('item has-lead');
    expect([...still.children].map(classOf)).toEqual(['lead', 'main']);
  });

  it('PhoneItem con una segunda acción (I10): lo que abre es `item-tap` y la otra va al lado', () => {
    const open = vi.fn();
    const more = vi.fn();
    render(
      <PhoneItem
        title="Retiro"
        end={<span class="amt num">$ 5.000</span>}
        onOpen={open}
        secondary={
          <button type="button" class="go" aria-label="Más acciones" onClick={more}>
            …
          </button>
        }
      />,
    );
    const tap = screen.getByRole('button', { name: /Retiro/ });
    expect(classOf(tap)).toBe('item-tap');
    expect(classOf(tap.parentElement)).toBe('item');
    expect(tap.parentElement?.tagName).toBe('DIV');
    fireEvent.click(tap);
    fireEvent.click(screen.getByRole('button', { name: 'Más acciones' }));
    expect(open).toHaveBeenCalledOnce();
    expect(more).toHaveBeenCalledOnce();
  });

  it('ListFoot (I8): cuántas hay al pie, con su «?» y la clase de su familia', () => {
    const { container } = render(
      <>
        <ListFoot help={<span class="help-q">?</span>}>
          <span>48 clientes</span>
        </ListFoot>
        <ListFoot look="pl-count">12 productos</ListFoot>
      </>,
    );
    const [foot, count] = [...container.children];
    expect(foot?.outerHTML).toBe(
      '<div class="list-foot"><span>48 clientes</span><span class="help-q">?</span></div>',
    );
    expect(count?.outerHTML).toBe('<div class="pl-count">12 productos</div>');
  });
});

describe('el paginado de la 1.5 (C6, v15-components.md § 4.8)', () => {
  const props = (go: (to: string) => void): PagerProps => ({
    label: 'Las páginas',
    total: '47 acciones · página 1 de 3',
    page: 'Página 1 de 3',
    count: '47 acciones',
    previous: { label: 'Anterior', onPress: () => go('previous'), disabled: true, hint: 'RePág' },
    next: { label: 'Siguiente', onPress: () => go('next'), hint: 'AvPág' },
  });

  it('en la computadora: cuántas hay, y anterior y siguiente con su tecla; avisa cuál se tocó', () => {
    stubMedia(() => false);
    const go = vi.fn();
    render(<Pager {...props(go)} />);
    const pager = screen.getByRole('navigation', { name: 'Las páginas' });
    expect(classOf(pager)).toBe('pager');
    expect([...pager.children].map(classOf)).toEqual([
      't-detail pg-total',
      'grow',
      'btn sm',
      'btn sm',
    ]);
    expect(within(pager).getByText('47 acciones · página 1 de 3')).toBeTruthy();
    const previous = within(pager).getByRole('button', { name: 'Anterior' });
    expect((previous as HTMLButtonElement).disabled).toBe(true);
    expect(previous.dataset.page).toBe('previous');
    expect(within(previous).getByText('RePág').className).toBe('hint');
    const next = within(pager).getByRole('button', { name: 'Siguiente' });
    expect([...next.children].map(classOf)).toEqual(['hint', 'icon-s']);
    fireEvent.click(next);
    expect(go).toHaveBeenCalledWith('next');
  });

  it('en el celular: los dos botones suaves con la flecha grande y la página en el medio, sin teclas', () => {
    stubMedia(narrowOnly);
    const go = vi.fn();
    render(<Pager {...props(go)} />);
    const pager = screen.getByRole('navigation', { name: 'Las páginas' });
    expect([...pager.children].map(classOf)).toEqual(['btn btn-soft', 'mid', 'btn btn-soft']);
    expect(pager.children[1]?.innerHTML).toBe('<b>Página 1 de 3</b><span>47 acciones</span>');
    const previous = within(pager).getByRole('button', { name: 'Anterior' });
    expect(previous.firstElementChild?.getAttribute('class')).toBe('icon-l');
    expect(screen.queryByText('RePág')).toBeNull();
    fireEvent.click(within(pager).getByRole('button', { name: 'Siguiente' }));
    expect(go).toHaveBeenCalledWith('next');
  });
});
