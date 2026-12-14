import nodeConsole from 'node:console';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../../../testing/media.ts';
import { type Look, Showcase } from '../Showcase.tsx';
import { sections } from '../sections.ts';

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
  'PayMethod, PayMethods, PayTitle (Cobrar)',
  'ChargeTotal (Cobrar)',
  'Pay, Change (Cobrar)',
  'Coverage (Cobrar)',
  'MiniLines, Kv (Ventas y Clientes)',
  'PayDot, PayDots (Ventas y Clientes)',
  'History (Ventas y Clientes)',
  'Choice (Ventas y Clientes)',
  'DetailHead, PageFoot, ScCount (Ventas y Clientes)',
  'La biblioteca con la hoja de Ventas y Clientes',
  'ReviewRow, ReviewGroup (las listas)',
  'La biblioteca con la hoja de las listas',
  'TicketHead, TicketType, TicketBlocks (Mejoras)',
  'TicketRow, TicketSummary (Mejoras)',
  'La biblioteca con la hoja de Mejoras',
];

// Las secciones de C9b en un ancho, todas con su muestra y con la hoja de su familia en los dos
// dispositivos (las pruebas no cargan hojas: el texto llega vacío).
function families(answer: (query: string) => boolean) {
  stubMedia(answer);
  render(<Showcase mockup="/__mockup/" look={light} onLook={vi.fn()} />);
  const mine = sections.filter((piece) => piece.pack === 'C9b (E1a.69)');
  expect(mine.map((piece) => piece.name)).toEqual(names);
  for (const piece of mine) {
    expect(Object.keys(piece.sheets ?? {})).toEqual(['desktop', 'phone']);
    const region = within(screen.getByRole('region', { name: piece.name }));
    expect(region.queryByText(/^Todavía no está/)).toBeNull();
  }
  return (name: string) => within(screen.getByRole('region', { name }));
}

describe('la página de muestra: las familias de ventas, cobrar, listas y mejoras (C9b)', () => {
  it('E1a.69 (§ 8.3): la hoja de la familia vale solo en la muestra de su sección, la del dispositivo', () => {
    for (const [answer, rule] of [
      [() => false, '.method { gap: 1px; }'],
      [narrowOnly, '.method { gap: 2px; }'],
    ] as const) {
      stubMedia(answer);
      const piece = {
        name: 'Con hoja',
        pack: 'C9b (E1a.69)',
        sample: () => <span>La pieza</span>,
        sheets: { desktop: '.method { gap: 1px; }', phone: '.method { gap: 2px; }' },
      };
      const { unmount } = render(
        <Showcase
          mockup={undefined}
          look={light}
          onLook={vi.fn()}
          pieces={[piece, { ...piece, name: 'Sin hoja', sheets: undefined }]}
        />,
      );
      const region = screen.getByRole('region', { name: 'Con hoja' });
      const sample = within(region).getByText('La pieza').parentElement as HTMLElement;
      expect(sample.dataset.sheet).toBeTruthy();
      expect(sample.previousElementSibling?.textContent).toBe(
        `@scope ([data-sheet="${sample.dataset.sheet}"]) {\n${rule}\n}`,
      );
      const plain = screen.getByRole('region', { name: 'Sin hoja' });
      const bare = within(plain).getByText('La pieza').parentElement as HTMLElement;
      expect(bare.dataset.sheet).toBeUndefined();
      expect(bare.previousElementSibling).toBeNull();
      unmount();
    }
  });

  it('E1a.69: en la computadora, con la hoja de cada familia; los medios, los pagos y los filtros se tocan', () => {
    const section = families(() => false);
    const methods = section('PayMethod, PayMethods, PayTitle (Cobrar)');
    expect(methods.getByText('Elegí un cliente', { exact: false })).toBeTruthy();
    const debit = methods.getByRole('button', { name: /Débito/ });
    fireEvent.click(debit);
    expect(debit.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(methods.getByRole('button', { name: /Efectivo/ }));
    expect(methods.getByRole('button', { name: /Efectivo/ }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    expect(section('ChargeTotal (Cobrar)').getByText('Factura B')).toBeTruthy();
    const pays = section('Pay, Change (Cobrar)');
    expect(pays.getByText('$ 50.000')).toBeTruthy();
    fireEvent.input(pays.getByRole('textbox', { name: 'Paga con' }), { target: { value: '' } });
    expect(pays.queryByText('$ 50.000')).toBeNull();
    fireEvent.click(pays.getByRole('button', { name: /6 · 20 %/ }));
    expect(pays.getByRole('button', { name: /6 · 20 %/ }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(section('Coverage (Cobrar)').getAllByRole('status')).toHaveLength(3);
    expect(section('MiniLines, Kv (Ventas y Clientes)').getByText('Renglones')).toBeTruthy();
    const choice = section('Choice (Ventas y Clientes)');
    fireEvent.click(choice.getByRole('radio', { name: /Cambio por otro producto/ }));
    expect(
      (choice.getByRole('radio', { name: /Cambio por otro producto/ }) as HTMLInputElement).checked,
    ).toBe(true);
    fireEvent.click(choice.getByRole('radio', { name: /Saldo a favor/ }));
    expect((choice.getByRole('radio', { name: /Saldo a favor/ }) as HTMLInputElement).checked).toBe(
      true,
    );
    expect(
      section('DetailHead, PageFoot, ScCount (Ventas y Clientes)').getByText(/Es del celular/),
    );
    const sales = section('La biblioteca con la hoja de Ventas y Clientes');
    fireEvent.click(sales.getByRole('button', { name: /A favor/ }));
    expect(sales.getByRole('button', { name: /A favor/ }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    fireEvent.click(sales.getByRole('button', { name: /A favor/ }));
    expect(sales.getByRole('button', { name: /A favor/ }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    fireEvent.input(sales.getByRole('searchbox', { name: 'Buscar un cliente' }), {
      target: { value: 'Ana' },
    });
    expect((sales.getByRole('searchbox') as HTMLInputElement).value).toBe('Ana');
    const lists = section('La biblioteca con la hoja de las listas');
    fireEvent.click(lists.getByRole('button', { name: /En espera/ }));
    expect(lists.getByRole('button', { name: /En espera/ }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    fireEvent.click(lists.getByRole('button', { name: /En espera/ }));
    expect(lists.getByRole('button', { name: /En espera/ }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    fireEvent.input(lists.getByRole('searchbox'), { target: { value: 'Fix' } });
    expect((lists.getByRole('searchbox') as HTMLInputElement).value).toBe('Fix');
    expect(section('TicketRow, TicketSummary (Mejoras)').getByRole('table')).toBeTruthy();
    const tickets = section('La biblioteca con la hoja de Mejoras');
    fireEvent.click(tickets.getByRole('button', { name: /Frenan el trabajo/ }));
    expect(
      tickets.getByRole('button', { name: /Frenan el trabajo/ }).getAttribute('aria-pressed'),
    ).toBe('true');
    fireEvent.click(tickets.getByRole('button', { name: /Frenan el trabajo/ }));
    expect(
      tickets.getByRole('button', { name: /Frenan el trabajo/ }).getAttribute('aria-pressed'),
    ).toBe('false');
  });

  it('E1a.69: en el celular, la página de un detalle, «Ver qué cambia» y los avisos que se tildan', () => {
    const section = families(narrowOnly);
    const detail = section('DetailHead, PageFoot, ScCount (Ventas y Clientes)');
    expect(detail.getByRole('heading', { name: 'Tornillo autoperforante 14 × 1' })).toBeTruthy();
    expect(detail.getByText('6 presupuestos')).toBeTruthy();
    const review = section('ReviewRow, ReviewGroup (las listas)');
    expect(review.getByText('Para revisar · más del 50 %')).toBeTruthy();
    expect(review.getByRole('button', { name: 'Así se calcula el costo de Arandela plana' }));
    const rows = section('TicketRow, TicketSummary (Mejoras)');
    const row = rows.getByRole('button', { name: /código de barras/ });
    fireEvent.click(row);
    expect(row.getAttribute('class')).toContain('is-picked');
    expect(section('ChargeTotal (Cobrar)').queryByText('Factura B')).toBeNull();
    expect(section('MiniLines, Kv (Ventas y Clientes)').getByText('Cómo pagó')).toBeTruthy();
    expect(section('La biblioteca con la hoja de las listas').queryByRole('searchbox')).toBeNull();
  });
});
