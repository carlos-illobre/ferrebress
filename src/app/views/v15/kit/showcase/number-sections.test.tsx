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

describe('la página de muestra: los números (C7)', () => {
  // Las secciones de C7 en un ancho, todas con su muestra; los números y las píldoras se eligen.
  function numbers(answer: (query: string) => boolean) {
    stubMedia(answer);
    render(<Showcase mockup="/__mockup/" look={light} onLook={vi.fn()} />);
    const mine = sections.filter((piece) => piece.pack === 'C7 (E1a.66)');
    expect(mine.map((piece) => piece.name)).toEqual([
      'Stat, Stats',
      'StatPill',
      'Kpis, Kpi, PeriodBar',
      'Steps, Track',
    ]);
    for (const piece of mine) {
      const section = within(screen.getByRole('region', { name: piece.name }));
      expect(section.queryByText(/^Todavía no está/)).toBeNull();
    }
    const stats = within(screen.getByRole('region', { name: 'Stat, Stats' }));
    const debt = stats.getByRole('button', { name: /Deben todos/ });
    const credit = stats.getByRole('button', { name: /A favor/ });
    fireEvent.click(credit);
    expect(credit.getAttribute('aria-pressed')).toBe('true');
    expect(debt.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(credit);
    expect(credit.getAttribute('aria-pressed')).toBe('false');
    const pills = within(screen.getByRole('region', { name: 'StatPill' }));
    for (const name of [/Con errores/, /Al día/, /Para revisar/]) {
      const pill = pills.getByRole('button', { name });
      fireEvent.click(pill);
      expect(pill.getAttribute('aria-pressed')).toBe('true');
    }
    return within(screen.getByRole('region', { name: 'Kpis, Kpi, PeriodBar' }));
  }

  it('E1a.66: en la computadora, las secciones de C7 tienen su muestra, con los números de Negocio en tres columnas', () => {
    const kpis = numbers(() => false);
    expect(
      kpis.getByText('En la computadora la barra del período es de Negocio (C9a).'),
    ).toBeTruthy();
    expect(
      // La flecha de la tarjeta, en su rótulo, en su tarjeta, en la fila de los números.
      kpis.getByRole('button', { name: 'Ventas' }).parentElement?.parentElement?.parentElement
        ?.style.gridTemplateColumns,
    ).toBe('repeat(3,minmax(0,1fr))');
  });

  it('E1a.66: en el celular, las secciones de C7 tienen su muestra, el período se elige y los segmentos llevan a un paso', () => {
    const kpis = numbers(narrowOnly);
    const year = kpis.getByRole('button', { name: 'Año' });
    fireEvent.click(year);
    expect(year.getAttribute('aria-pressed')).toBe('true');
    expect(kpis.getByText('Diciembre de 2026')).toBeTruthy();
    const steps = within(screen.getByRole('region', { name: 'Steps, Track' }));
    const first = steps.getByRole('button', { name: 'Paso 1' });
    fireEvent.click(first);
    expect(first.getAttribute('class')).toBe('seg on');
  });
});
