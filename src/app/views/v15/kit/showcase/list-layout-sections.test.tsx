import nodeConsole from 'node:console';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../../testing/media.ts';
import { type Look, Showcase } from './Showcase.tsx';
import { sections } from './sections.ts';

const light: Look = { theme: 'light', palette: 'lavender' };

// El navegador de las pruebas no carga páginas en un marco y lo dice en cada uno por la consola de Node.
beforeEach(() => {
  vi.spyOn(nodeConsole, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const names = [
  'ListTopBar',
  'Split, DetailPane (pane)',
  'Split, DetailPane (card)',
  'SettingRow, Settings',
];

// Las secciones de C8 en un ancho, todas con su muestra.
function listLayout(answer: (query: string) => boolean) {
  stubMedia(answer);
  render(<Showcase mockup="/__mockup/" look={light} onLook={vi.fn()} />);
  const mine = sections.filter((piece) => piece.pack === 'C8 (E1a.67)');
  expect(mine.map((piece) => piece.name)).toEqual(names);
  for (const name of names) {
    const section = within(screen.getByRole('region', { name }));
    expect(section.queryByText(/^Todavía no está/)).toBeNull();
  }
  return (name: string) => within(screen.getByRole('region', { name }));
}

describe('la página de muestra: cómo se arma una lista (C8)', () => {
  it('E1a.67: en la computadora, las cuatro barras, el detalle que cambia y se vacía, y los ajustes', () => {
    const section = listLayout(() => false);
    const bars = section('ListTopBar');
    const late = bars.getByRole('button', { name: 'Atrasados' });
    fireEvent.click(late);
    expect(late.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(late);
    expect(late.getAttribute('aria-pressed')).toBe('false');
    const closed = bars.getByRole('button', { name: 'Cerrados' });
    fireEvent.click(closed);
    expect(closed.getAttribute('aria-pressed')).toBe('true');
    const type = bars.getByRole('combobox', { name: 'Tipo' }) as HTMLSelectElement;
    fireEvent.change(type, { target: { value: 'bug' } });
    expect(type.value).toBe('bug');
    fireEvent.click(bars.getByRole('button', { name: /Sacar los filtros/ }));
    expect(type.value).toBe('');

    const pane = section('Split, DetailPane (pane)');
    fireEvent.click(pane.getByRole('row', { name: /Cambió un precio/ }));
    expect(pane.getByRole('complementary', { name: 'La acción' }).textContent).toContain(
      'Martillo carpintero',
    );
    fireEvent.click(pane.getByRole('button', { name: 'Sin nada elegido' }));
    expect(pane.getByRole('heading', { name: 'Elegí una acción' })).toBeTruthy();

    const card = section('Split, DetailPane (card)');
    fireEvent.click(card.getByRole('row', { name: /0091/ }));
    expect(card.getByRole('heading', { name: 'Pedido N.º 0091' })).toBeTruthy();
    fireEvent.click(card.getByRole('row', { name: /0091/ }));
    expect(card.getByText('Elegí un pedido para verlo.')).toBeTruthy();

    const settings = section('SettingRow, Settings');
    fireEvent.click(settings.getByRole('button', { name: /^IA/ }));
    expect(settings.getByRole('region', { name: 'IA' })).toBeTruthy();
    const days = settings.getByRole('textbox', { name: 'Días de un costo viejo' });
    fireEvent.input(days, { target: { value: '3' } });
    expect(settings.getByText('Tiene que ser de 7 a 730 días.')).toBeTruthy();
    fireEvent.click(settings.getByRole('button', { name: 'Sin el permiso' }));
    expect(settings.getByRole('button', { name: 'Con el permiso' })).toBeTruthy();
  });

  it('E1a.67: en el celular, la barra de Anomalías y la fila de la vitrina; el detalle va en una hoja', () => {
    const section = listLayout(narrowOnly);
    expect(section('ListTopBar').getByRole('combobox', { name: 'Tipo' })).toBeTruthy();
    expect(section('Split, DetailPane (pane)').getByText(/se abre en una hoja/)).toBeTruthy();
    expect(section('Split, DetailPane (card)').getByText(/se abre en una hoja/)).toBeTruthy();
    expect(
      section('SettingRow, Settings').getByRole('textbox', { name: 'Días para recordar' }),
    ).toBeTruthy();
  });
});
