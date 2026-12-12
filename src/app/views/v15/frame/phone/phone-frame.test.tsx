import { fireEvent, render, screen, waitFor, within } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { appForEachTest } from '../../../../testing/layers.ts';
import { Page } from '../../ui/sheet/Page.tsx';
import { ActionBar, BarRow } from './ActionBar.tsx';
import { PhCompact } from './PhCompact.tsx';
import { PhHead } from './PhHead.tsx';
import { PhNav } from './PhNav.tsx';
import { PhoneFrame } from './PhoneFrame.tsx';
import { PhTabs } from './PhTabs.tsx';
import { LightLead, StatusPill } from './StatusPill.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const childClasses = (element: Element) => [...element.children].map(classOf);
const back = (onBack = vi.fn()) => ({ label: 'Caja', href: '/cashRegister', onBack });

describe('el marco del celular (C4, v15-components.md § 4.5)', () => {
  appForEachTest();

  it('PhoneFrame: el aparato con la barra chica, lo que se desplaza, la acción, el menú y lo de encima; al bajar aparece la barra chica', () => {
    const { container } = render(
      <PhoneFrame
        title="Vender"
        bar={<button type="button">Cobrar</button>}
        nav={<nav class="ph-nav" />}
        over={<div class="test-frame" />}
      >
        <section class="screen">La pantalla</section>
      </PhoneFrame>,
    );
    const device = container.firstElementChild as HTMLElement;
    expect(childClasses(device)).toEqual(['ph-app', 'test-frame', 'home-indicator']);
    const app = device.firstElementChild as HTMLElement;
    expect(childClasses(app)).toEqual(['ph-compact', 'ph-scroll', 'ph-actionbar', 'ph-nav']);
    const scroll = app.children[1] as HTMLElement;
    scroll.scrollTop = 45;
    fireEvent.scroll(scroll);
    expect(classOf(app.firstElementChild)).toBe('ph-compact is-in');
    expect((app.firstElementChild as HTMLElement).inert).toBe(false);
    expect(classOf(scroll)).toBe('ph-scroll has-compact');
    scroll.scrollTop = 44;
    fireEvent.scroll(scroll);
    expect(classOf(app.firstElementChild)).toBe('ph-compact');
    expect((app.firstElementChild as HTMLElement).getAttribute('aria-hidden')).toBe('true');
  });

  it('PhoneFrame: una página encima corre la aplicación y lleva el sol y la luna chicos; al cerrarla, vuelve deslizando', async () => {
    function Shown({ open }: { open: boolean }) {
      return (
        <PhoneFrame title="Productos">
          {open && (
            <Page title="Martillo" back="Productos" onBack={vi.fn()}>
              La ficha
            </Page>
          )}
        </PhoneFrame>
      );
    }
    const { container, rerender } = render(<Shown open={false} />);
    const app = () => container.firstElementChild?.firstElementChild;
    expect(classOf(app())).toBe('ph-app');
    rerender(<Shown open />);
    await waitFor(() => expect(classOf(app())).toBe('ph-app is-behind'));
    const page = within(screen.getByRole('dialog', { name: 'Martillo' }));
    expect(classOf(page.getByRole('button', { name: /^Modo/ }))).toBe('theme-btn sm');
    rerender(<Shown open={false} />);
    expect(classOf(app())).toBe('ph-app is-back');
  });

  it('PhCompact: el título, volver (que avisa) y el sol y la luna chicos', () => {
    const onBack = vi.fn();
    const { container } = render(<PhCompact title="Cierres" back={back(onBack)} shown />);
    const bar = container.firstElementChild as HTMLElement;
    expect(childClasses(bar)).toEqual(['back-mini', 'ttl', 'theme-btn sm']);
    const link = screen.getByRole('link', { name: 'Caja' });
    expect(link.getAttribute('href')).toBe('/cashRegister');
    fireEvent.click(link);
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('PhHead: volver, el título con el sol y la luna y los botones de la pantalla; debajo, lo de la conexión', () => {
    const onBack = vi.fn();
    const { container } = render(
      <PhHead
        title="Cierres"
        back={back(onBack)}
        eye={false}
        actions={<button type="button">Filtrar</button>}
        status={<span>Vínculo</span>}
      />,
    );
    const head = container.firstElementChild as HTMLElement;
    expect(childClasses(head)).toEqual(['ph-back', 'ph-title-row', 'ph-status']);
    expect(childClasses(head.children[1] as HTMLElement)).toEqual([
      't-title',
      'theme-btn',
      'ph-actions',
    ]);
    expect(screen.getByRole('heading', { name: 'Cierres' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Filtrar' })).toBeTruthy();
    expect(screen.getByText('Vínculo').parentElement?.className).toBe('ph-status');
    fireEvent.click(screen.getByRole('link', { name: 'Caja' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('PhHead: sin volver, el ojo va antes del sol y la luna (sin sesión no se dibuja)', () => {
    const { container } = render(<PhHead title="Vender" />);
    expect(childClasses(container.firstElementChild as HTMLElement)).toEqual([
      'ph-title-row',
      'ph-status',
    ]);
  });

  it('PhTabs: la elegida marcada con la raya debajo, «Más» con su número, y avisa la que se toca', () => {
    const onPick = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get: () => 80,
    });
    render(
      <PhTabs
        label="Vender"
        tabs={[
          { id: 'sale', label: 'Vender' },
          { id: 'cash', label: 'Caja', count: 2 },
        ]}
        more={{ id: 'more', label: 'Más', count: 3 }}
        selected="cash"
        onPick={onPick}
      />,
    );
    const strip = screen.getByRole('tablist', { name: 'Vender' });
    expect(childClasses(strip)).toEqual([
      'ph-tab',
      'ph-tab is-active',
      'ph-tab ph-tab-more',
      'ink',
    ]);
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Caja2');
    expect((strip.lastElementChild as HTMLElement).style.width).toBe('80px');
    fireEvent.click(screen.getByRole('tab', { name: 'Más 3' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Vender' }));
    expect(onPick.mock.calls).toEqual([['more'], ['sale']]);
    Reflect.deleteProperty(HTMLElement.prototype, 'offsetWidth');
  });

  it('PhTabs: con «Más» elegida, la marca es suya; sin ninguna elegida, la raya se esconde', () => {
    const tabs = [{ id: 'sale', label: 'Vender' }];
    const { rerender } = render(
      <PhTabs
        label="Vender"
        tabs={tabs}
        more={{ id: 'more', label: 'Más' }}
        selected="more"
        onPick={vi.fn()}
      />,
    );
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Más');
    rerender(<PhTabs label="Vender" tabs={tabs} selected="other" onPick={vi.fn()} />);
    const strip = screen.getByRole('tablist', { name: 'Vender' });
    expect((strip.lastElementChild as HTMLElement).hidden).toBe(true);
  });

  it('ActionBar y BarRow: la barra de la acción principal y su fila', () => {
    const { container } = render(
      <ActionBar>
        <BarRow>
          <button type="button">Recibir</button>
        </BarRow>
      </ActionBar>,
    );
    expect(container.innerHTML).toBe(
      '<div class="ph-actionbar"><div class="bar-row"><button type="button">Recibir</button></div></div>',
    );
  });

  it('PhNav: cada parte con su ícono, su número o «Pronto»; la abierta marcada, la que no se abre lo dice, y avisa la que se toca', () => {
    const onPress = vi.fn();
    render(
      <PhNav
        label="Menú"
        parts={[
          {
            id: 'sell',
            name: 'Vender',
            icon: 'shopping-cart',
            on: true,
            mark: { kind: 'count', text: '2' },
            onPress,
          },
          { id: 'cash', name: 'Caja', icon: 'wallet', on: false, onPress },
          {
            id: 'more',
            name: 'Más',
            icon: 'menu',
            on: false,
            closed: true,
            mark: { kind: 'soon', text: 'Pronto' },
            onPress,
          },
        ]}
      />,
    );
    const sell = screen.getByRole('button', { name: /Vender/ });
    expect(classOf(sell)).toBe('nav-part is-active');
    expect(childClasses(sell.firstElementChild as HTMLElement)).toEqual(['icon-l', 'count']);
    const more = screen.getByRole('button', { name: /Más/ });
    expect(more.getAttribute('aria-disabled')).toBe('true');
    expect(classOf(more.firstElementChild?.lastElementChild)).toBe('soon');
    fireEvent.click(more);
    expect(onPress).toHaveBeenCalledOnce();
  });

  it('StatusPill: con acción es un botón en su tono; sin ella, solo dice; la luz es un punto o, enviando, la ruedita', () => {
    const onPress = vi.fn();
    const { rerender } = render(
      <StatusPill
        status="conn"
        tone="red"
        lead={<LightLead tone="error" spins={false} />}
        text="Sin conexión · 3"
        small="Buscá internet"
        onPress={onPress}
      />,
    );
    const pill = screen.getByRole('button', { name: /Sin conexión/ });
    expect(classOf(pill)).toBe('st-pill is-red');
    expect(pill.dataset.status).toBe('conn');
    expect(pill.innerHTML).toBe(
      '<span aria-hidden="true" class="dot error"></span><span>Sin conexión · 3<small>Buscá internet</small></span>',
    );
    fireEvent.click(pill);
    expect(onPress).toHaveBeenCalledOnce();
    rerender(
      <StatusPill
        status="conn"
        tone="amber"
        lead={<LightLead tone="urgent" spins />}
        text="Enviando…"
        label="La conexión: Enviando…"
      />,
    );
    const said = screen.getByRole('status', { name: 'La conexión: Enviando…' });
    expect(classOf(said)).toBe('st-pill is-amber');
    expect(classOf(said.firstElementChild)).toBe('spinner');
  });
});
