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
  'ListTopBar (dp-top)',
  'DepotGroup',
  'DepotProduct, DepotQty',
  'SelectionBar',
  'DepotHero',
  'Results',
  'AccountLines',
  'Abc, AbcSplit',
  'DepotActionBar',
  'BusinessBar, StampHead',
  'Kpi (Negocio)',
  'TableCard',
  'ChartCard',
  'Figures',
  'Words',
  'BusinessLoading',
];

// Las secciones de C9a en un ancho, todas con su muestra.
function families(answer: (query: string) => boolean) {
  stubMedia(answer);
  render(<Showcase mockup="/__mockup/" look={light} onLook={vi.fn()} />);
  const mine = sections.filter((piece) => piece.pack === 'C9a (E1a.68)');
  expect(mine.map((piece) => piece.name)).toEqual(names);
  for (const name of names) {
    const section = within(screen.getByRole('region', { name }));
    expect(section.queryByText(/^Todavía no está/)).toBeNull();
  }
  return (name: string) => within(screen.getByRole('region', { name }));
}

describe('la página de muestra: las familias del depósito y de Negocio (C9a)', () => {
  it('E1a.68: en la computadora, cada pieza con su muestra: se tilda un grupo, se busca, se elige una tarjeta y gráfico o tabla', () => {
    const section = families(() => false);
    const group = section('DepotGroup');
    fireEvent.click(group.getByRole('checkbox', { name: 'Tildar todos' }));
    expect(group.getByText('0 de 5 tildados')).toBeTruthy();

    const results = section('Results');
    expect(
      results.getByRole('option', { name: /Cinta métrica/ }).getAttribute('aria-selected'),
    ).toBe('true');
    fireEvent.mouseDown(results.getByRole('option', { name: /Cinta aisladora/ }));
    expect(
      results.getByRole('option', { name: /Cinta aisladora/ }).getAttribute('aria-selected'),
    ).toBe('true');
    const find = results.getByRole('searchbox', { name: 'Sumá un renglón: descripción o código' });
    fireEvent.input(find, { target: { value: 'xx' } });
    expect(results.getByText('Ningún producto con «xx».')).toBeTruthy();
    fireEvent.input(find, { target: { value: '' } });
    expect(results.queryByRole('option')).toBeNull();

    const cards = section('TableCard');
    fireEvent.click(cards.getByRole('button', { name: 'Elegir esta tarjeta' }));
    expect(cards.getByRole('heading', { name: 'Por vendedor' })).toBeTruthy();
    fireEvent.click(cards.getByRole('row', { name: /Efectivo/ }));
    expect(cards.getByRole('row', { name: /Efectivo/ })).toBeTruthy();

    const chart = section('ChartCard');
    const table = chart.getByRole('button', { name: /Tabla/ });
    fireEvent.click(table);
    expect(table.getAttribute('aria-pressed')).toBe('true');

    const kpis = section('Kpi (Negocio)');
    expect(kpis.getAllByRole('button', { name: 'Ventas' })).toHaveLength(3);
    expect(section('BusinessBar, StampHead').getByText('Números de las 11:32')).toBeTruthy();
    expect(
      section('DepotActionBar').getByRole('button', { name: 'Recibir mercadería' }),
    ).toBeTruthy();
  });

  it('E1a.68: en el celular, la tarjeta del grupo con su pie, lo tildado en la barra de abajo y los renglones de la cuenta', () => {
    const section = families(narrowOnly);
    expect(section('DepotGroup').getAllByRole('button', { name: /11 5555-0145/ })).toHaveLength(1);
    expect(
      section('SelectionBar').getByText('Bulonera Centro · 5 renglones tildados'),
    ).toBeTruthy();
    expect(section('BusinessBar, StampHead').getByText(/PeriodBar/)).toBeTruthy();
    expect(section('Figures').getByRole('button', { name: 'Ver los gastos' })).toBeTruthy();
    expect(section('BusinessLoading').getByRole('status').textContent).toContain('Calculando');
  });
});
