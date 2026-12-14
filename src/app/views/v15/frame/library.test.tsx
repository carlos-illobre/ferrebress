import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appForEachTest } from '../../../testing/layers.ts';
import { Blocker } from './Blocker/Blocker.tsx';
import { Header } from './Header/Header.tsx';
import { OfflineBanner } from './OfflineBanner/OfflineBanner.tsx';
import { Scanner, type ScannerProps } from './Scanner/Scanner.tsx';
import { ScreenArea } from './ScreenArea/ScreenArea.tsx';
import { Soon } from './Soon/Soon.tsx';
import { Tabs } from './Tabs/Tabs.tsx';
import { TestFrame } from './TestFrame/TestFrame.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const button = (name: string | RegExp) => screen.getByRole('button', { name });

afterEach(() => vi.restoreAllMocks());

describe('el marco de la computadora de la biblioteca de la 1.5 (C3, v15-components.md § 4.4)', () => {
  const { app } = appForEachTest();

  it('Tabs: las pestañas con su número, la elegida con la píldora, y la que se toca', () => {
    const onPick = vi.fn();
    const tabs = [
      { id: 'sale', label: 'Vender', href: '/sell' },
      { id: 'quotes', label: 'Presupuestos', count: 3 },
    ];
    const { container, rerender } = render(
      <Tabs label="Vender" tabs={tabs} selected="quotes" onPick={onPick} />,
    );
    const list = screen.getByRole('tablist', { name: 'Vender' });
    expect(classOf(list)).toBe('tabs');
    const quotes = screen.getByRole('tab', { selected: true });
    expect([classOf(quotes), quotes.textContent, classOf(quotes.lastElementChild)]).toEqual([
      'tab is-active',
      'Presupuestos3',
      'count',
    ]);
    expect(screen.getByRole('tab', { name: 'Vender' }).getAttribute('href')).toBe('/sell');
    const sale = screen.getByRole('tab', { name: 'Vender' });
    fireEvent.click(sale);
    expect(onPick).toHaveBeenCalledWith('sale', sale);
    const ink = container.querySelector('.tab-ink') as HTMLElement;
    expect(ink.hidden).toBe(false);
    rerender(<Tabs label="Vender" tabs={tabs} selected={undefined} onPick={onPick} />);
    expect(ink.hidden).toBe(true);
  });

  it('Header: el título y, para volver, adónde', () => {
    const go = vi.fn();
    const frame = { tabs: () => [], strip: () => undefined } as never;
    render(
      <Header
        frame={frame}
        phone={false}
        title="Un rol"
        crumb={{ label: 'Roles', href: '/users/roles', go }}
      />,
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Un rol');
    const back = screen.getByRole('link', { name: 'Roles' });
    expect([classOf(back.parentElement), back.getAttribute('href')]).toEqual([
      'crumb',
      '/users/roles',
    ]);
    fireEvent.click(back);
    expect(go).toHaveBeenCalledOnce();
  });

  it('ScreenArea, OfflineBanner: la pantalla, gris y quieta sin conexión, y el aviso con su tono', () => {
    const { rerender } = render(
      <ScreenArea label="Área de trabajo" scroll>
        <p>Pantalla</p>
      </ScreenArea>,
    );
    const area = screen.getByRole('main', { name: 'Área de trabajo' });
    expect([classOf(area), area.inert]).toEqual(['screen screen-enter scroll', false]);
    rerender(
      <ScreenArea label="Área de trabajo" dim>
        <OfflineBanner text="Sin conexión" tone="red">
          <button type="button">Reintentar</button>
        </OfflineBanner>
      </ScreenArea>,
    );
    expect([classOf(area), area.inert]).toEqual(['screen screen-enter is-offline-dim', true]);
    const banner = screen.getByRole('status', { name: 'Sin conexión' });
    expect([classOf(banner), classOf(banner.querySelector('span'))]).toEqual([
      'offline-banner fade-in red',
      'grow',
    ]);
    rerender(<OfflineBanner text="Sin conexión" icon="triangle-alert" />);
    expect(classOf(screen.getByRole('status'))).toBe('offline-banner fade-in');
  });

  it('TestFrame y Blocker: la cinta con su cartel, y el bloqueo que deja inerte lo de atrás', () => {
    const update = vi.fn();
    render(<TestFrame text="Ambiente de prueba · nada de esto es real" />);
    const sign = screen.getByRole('note');
    expect([classOf(sign.parentElement), sign.textContent]).toEqual([
      'test-frame',
      'Ambiente de prueba · nada de esto es real',
    ]);
    render(
      <Blocker
        title="Hay que actualizar para seguir"
        icon="refresh-cw"
        help={<button type="button">?</button>}
      >
        <button type="button" onClick={update}>
          Actualizar
        </button>
      </Blocker>,
    );
    const block = screen.getByRole('alertdialog', { name: 'Hay que actualizar para seguir' });
    expect(app().inert).toBe(true);
    expect([classOf(block), classOf(block.parentElement)]).toEqual(['card raised', 'blocker']);
    fireEvent.click(within(block).getByRole('button', { name: 'Actualizar' }));
    expect(update).toHaveBeenCalledOnce();
  });

  it('Soon: qué pasa y las partes adonde ir', () => {
    const go = vi.fn();
    render(
      <Soon
        title="Próximamente"
        line="Esta pantalla todavía no está."
        exits={[{ id: 'sell', icon: 'shopping-cart', label: 'Vender', go }]}
      />,
    );
    expect(classOf(screen.getByRole('heading', { name: 'Próximamente' }).parentElement)).toBe(
      'card soon-card fade-in',
    );
    fireEvent.click(button('Vender'));
    expect(go).toHaveBeenCalledOnce();
  });

  it('Scanner: leyendo con el celular, el aviso de cada estado con lo que se puede hacer, tipear y cerrar', async () => {
    const said: string[] = [];
    const props: ScannerProps = {
      title: 'Escanear',
      state: 'reading',
      says: 'Leyendo con el celular…',
      line: 'Apuntá la cámara al código.',
      typing: {
        label: 'O escribí el código',
        value: '779',
        onInput: (text) => said.push(text),
        onSend: () => said.push('mandar'),
      },
      close: { label: 'Cerrar', onPress: () => said.push('cerrar') },
    };
    const { rerender } = render(<Scanner {...props} />);
    const dialog = screen.getByRole('dialog', { name: 'Escanear' });
    expect(within(dialog).getByText('Leyendo con el celular…').localName).toBe('b');
    expect(within(dialog).queryByRole('status')).toBeNull();
    const box = within(dialog).getByRole('searchbox', { name: 'O escribí el código' });
    fireEvent.input(box, { target: { value: '7791' } });
    fireEvent.submit(box.closest('form') as HTMLFormElement);
    fireEvent.click(
      within(dialog).getAllByRole('button', { name: 'Cerrar' }).at(-1) as HTMLElement,
    );
    expect(said).toEqual(['7791', 'mandar', 'cerrar']);
    const link = vi.fn();
    rerender(
      <Scanner
        {...props}
        state="unlinked"
        says="El lector es la cámara del celular."
        action={{ label: 'Vincular el celular', icon: 'qr-code', onPress: link }}
        log="Martillo"
      />,
    );
    expect(classOf(screen.getByRole('status'))).toBe('notice info');
    fireEvent.click(button('Vincular el celular'));
    expect(link).toHaveBeenCalledOnce();
    expect(screen.getByText('Martillo').getAttribute('aria-live')).toBe('polite');
    rerender(<Scanner {...props} state="paused" says="En pausa" />);
    expect(classOf(screen.getByRole('status'))).toBe('notice urgent scan-off');
    rerender(
      <Scanner
        {...props}
        state="waiting"
        says="Abrí Ferrebress"
        typing={{ ...props.typing, invalid: 'Un código de hasta 64' }}
      />,
    );
    expect(classOf(screen.getByRole('status'))).toBe('notice urgent');
    expect(screen.getByText('Un código de hasta 64')).toBeTruthy();
    rerender(<Scanner {...props} state="typing" says="" />);
    await act(async () => {});
    expect(screen.queryByRole('status')).toBeNull();
  });
});
