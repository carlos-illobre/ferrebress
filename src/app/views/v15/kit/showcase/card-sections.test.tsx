import nodeConsole from 'node:console';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../../testing/media.ts';
import { type Look, Showcase } from './Showcase.tsx';
import { sections } from './sections.ts';

const mockup = '/__mockup/';
const light: Look = { theme: 'light', palette: 'lavender' };

// El navegador de las pruebas no carga páginas en un marco y lo dice en cada uno por la consola de Node.
beforeEach(() => {
  vi.spyOn(nodeConsole, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('la página de muestra: las tarjetas, las listas y los avisos (C6)', () => {
  // Las secciones de C6 en un ancho: todas con su muestra, y el paginado cambia de página.
  function cardsAndLists(answer: (query: string) => boolean, shown: string) {
    stubMedia(answer);
    const view = render(<Showcase mockup={mockup} look={light} onLook={vi.fn()} />);
    const cards = sections.filter((piece) => piece.pack === 'C6 (E1a.65)');
    expect(cards.map((piece) => piece.name)).toEqual([
      'Card',
      'SectionHead',
      'Facts',
      'Disclosure',
      'Notice',
      'Empty',
      'Table',
      'PhoneList, PhoneItem',
      'ListFoot, Pager',
    ]);
    for (const piece of cards) {
      const section = within(screen.getByRole('region', { name: piece.name }));
      expect(section.queryByText(/^Todavía no está/)).toBeNull();
    }
    const pages = within(screen.getByRole('navigation', { name: 'Las páginas' }));
    fireEvent.click(pages.getByRole('button', { name: 'Siguiente' }));
    expect(pages.getByText(shown)).toBeTruthy();
    fireEvent.click(pages.getByRole('button', { name: 'Anterior' }));
    expect((pages.getByRole('button', { name: 'Anterior' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    return view;
  }

  it('E1a.65: en la computadora, las secciones de C6 tienen su muestra y el renglón de la tabla se abre', () => {
    cardsAndLists(() => false, '47 acciones · página 2 de 3');
    const table = within(screen.getByRole('table', { name: 'Productos' }));
    const hammer = table.getByRole('row', { name: /Martillo carpintero 27 mm/ });
    fireEvent.click(hammer);
    expect(hammer.getAttribute('aria-selected')).toBe('true');
    expect(
      screen.getByText('En la computadora no hay listas de renglones: es una Table.'),
    ).toBeTruthy();
  });

  it('E1a.65: en el celular, las secciones de C6 tienen su muestra y el renglón avisa cada toque', () => {
    cardsAndLists(narrowOnly, 'Página 2 de 3');
    fireEvent.click(screen.getByRole('button', { name: /Martillo carpintero/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Contar' }));
    expect(screen.getByText('Tocado 2 veces')).toBeTruthy();
    expect(screen.getByText('En el celular no hay tablas: es una PhoneList.')).toBeTruthy();
  });
});
