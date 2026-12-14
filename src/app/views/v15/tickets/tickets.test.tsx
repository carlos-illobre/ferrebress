import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { TicketHead } from './TicketHead.tsx';
import { TicketRow, TicketSummary } from './TicketRow.tsx';
import { TicketBlocks, TicketType } from './TicketTags.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const kids = (element: Element | null | undefined) => [...(element?.children ?? [])].map(classOf);

afterEach(() => vi.unstubAllGlobals());

const row = {
  top: <span class="tk-n">124</span>,
  text: 'Cuando busco por código de barras',
  sub: <span>· Ayer 16:02</span>,
};

describe('la familia de Mejoras y errores (C9b, v15-components.md § 4.12)', () => {
  it('TicketType y TicketBlocks: el tipo con su ícono o sin él, y la mano de lo que frena, con «·» en la tabla', () => {
    const { container } = render(
      <>
        <TicketType kind="bug">Algo anda mal</TicketType>
        <TicketType kind="idea" bare>
          Quiero una mejora
        </TicketType>
        <TicketBlocks after>Me frena el trabajo</TicketBlocks>
        <TicketBlocks>Me frena el trabajo</TicketBlocks>
      </>,
    );
    expect(kids(container)).toEqual(['tk-type bug', 'tk-type idea', 'blocks', 'blocks']);
    expect(kids(container.children[0])).toEqual(['icon-s']);
    expect(kids(container.children[1])).toEqual([]);
    expect(container.children[2]?.textContent).toBe('· Me frena el trabajo');
    expect(container.children[3]?.textContent).toBe('Me frena el trabajo');
  });

  it('TicketHead: el ícono del tipo grande, el título y las marcas en la computadora', () => {
    stubMedia(() => false);
    const { container } = render(
      <TicketHead kind="bug" title="Aviso 124">
        <span class="pill">En el plan</span>
      </TicketHead>,
    );
    const head = container.firstElementChild;
    expect(classOf(head)).toBe('tkt-head');
    expect(kids(head)).toEqual(['type-ico lg red', 'grow']);
    expect(kids(head?.children[1])).toEqual(['t-section', 'tags tk']);
    expect(screen.getByText('Aviso 124')).toBeTruthy();
  });

  it('TicketHead en el celular: el ícono chico, verde si es una mejora, y las marcas en `tkt-tags`', () => {
    stubMedia(narrowOnly);
    const { container } = render(
      <TicketHead kind="idea" title="Aviso 119">
        <span>Quiero una mejora</span>
      </TicketHead>,
    );
    const head = container.firstElementChild;
    expect(kids(head)).toEqual(['type-ico pine', null]);
    expect(kids(head?.children[1])).toEqual(['t-section', 'tkt-tags']);
  });

  it('TicketRow: el renglón que se abre, con lo nuevo y la flecha; avisa el toque', () => {
    const onOpen = vi.fn();
    render(<TicketRow {...row} news picked onOpen={onOpen} />);
    const open = screen.getByRole('button', { name: /código de barras/ });
    expect(classOf(open)).toBe('item tk-row has-news is-picked');
    expect(kids(open)).toEqual(['main', 'icon chev']);
    expect(kids(open.firstElementChild)).toEqual(['top', 'text', 'sub']);
    fireEvent.click(open);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('TicketRow: el que no se mandó no se abre, lleva una línea más y su botón; y la casilla adelante', () => {
    const { container } = render(
      <TicketRow
        {...row}
        unsent
        extra="Sale solo cuando vuelva internet."
        lead={<span class="tk-pick" />}
        side={<button type="button">Qué hacer</button>}
      />,
    );
    const item = container.firstElementChild;
    expect(item?.localName).toBe('div');
    expect(classOf(item)).toBe('item tk-row is-unsent');
    expect(kids(item)).toEqual(['tk-pick', 'main', null]);
    expect(kids(item?.children[1])).toEqual(['top', 'text', 'sub', 'extra']);
    expect(screen.getByRole('button', { name: 'Qué hacer' })).toBeTruthy();
  });

  it('TicketSummary: el texto y sus marcas, en la celda de la computadora', () => {
    const { container } = render(<TicketSummary text="El remito se corta" sub="· Remito" />);
    expect(kids(container)).toEqual(['tk-text', 'tk-sub']);
  });
});
