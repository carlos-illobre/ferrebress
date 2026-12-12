import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppFrame } from './AppFrame/AppFrame.tsx';
import { Marks } from './Side/Marks.tsx';
import { NavPart, PersonButton, Sidebar } from './Sidebar/Sidebar.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const button = (name: string | RegExp) => screen.getByRole('button', { name });

afterEach(() => vi.restoreAllMocks());

describe('el menú de la computadora de la biblioteca de la 1.5 (C3, v15-components.md § 4.4)', () => {
  it('AppFrame: el menú y lo principal, minimizado con su clase', () => {
    const { container, rerender } = render(
      <AppFrame collapsed={false} sidebar={<nav aria-label="Menú" />}>
        <p>Lo principal</p>
      </AppFrame>,
    );
    const app = container.firstElementChild as HTMLElement;
    expect([classOf(app), app.hasAttribute('data-layer')]).toEqual(['app', true]);
    expect(classOf(screen.getByText('Lo principal').parentElement)).toBe('main');
    rerender(
      <AppFrame collapsed sidebar={null}>
        {null}
      </AppFrame>,
    );
    expect(classOf(app)).toBe('app is-collapsed');
  });

  it('Sidebar y NavPart: la parte abierta, la cerrada, Más con su menú, la letra y lo que avisa', () => {
    const open = vi.fn();
    const minimize = vi.fn();
    render(
      <Sidebar
        label="Menú"
        collapsed={false}
        logo={<span>logo</span>}
        theme={<span>tema</span>}
        collapse={{ label: 'Minimizar el menú', onPress: minimize, letter: 'I' }}
        person={<span>persona</span>}
      >
        <NavPart icon="shopping-cart" label="Vender" active letter="V" onPress={open} />
        <NavPart
          icon="wallet"
          label="Caja"
          closed
          mark={<span class="soon">Pronto</span>}
          onPress={open}
        />
        <NavPart icon="ellipsis" label="Más" active menu={{ open: true }} onPress={open} />
      </Sidebar>,
    );
    const menu = screen.getByRole('navigation', { name: 'Menú' });
    expect([classOf(menu), menu.hasAttribute('data-letters')]).toEqual(['sidebar', true]);
    const sell = button('Vender');
    expect([classOf(sell), sell.getAttribute('aria-current'), sell.dataset.key]).toEqual([
      'nav-part is-active',
      'page',
      'V',
    ]);
    expect(classOf(sell.querySelector('.key'))).toBe('key');
    expect(button(/^Caja/).getAttribute('aria-disabled')).toBe('true');
    expect([
      button('Más').getAttribute('aria-expanded'),
      button('Más').hasAttribute('aria-current'),
    ]).toEqual(['true', false]);
    fireEvent.click(sell);
    expect(open).toHaveBeenCalledOnce();
    fireEvent.click(button('Minimizar el menú'));
    expect(minimize).toHaveBeenCalledOnce();
    expect(classOf(button('Minimizar el menú'))).toBe('btn btn-plain btn-icon sm collapse');
  });

  it('Sidebar, 00 · R1.6, E03b: minimizado, cada botón dice su nombre en el globo al pasar el mouse o con Tab', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      right: 60,
      top: 100,
      height: 44,
    } as DOMRect);
    const shown = (collapsed: boolean) => (
      <Sidebar
        label="Menú"
        collapsed={collapsed}
        logo={null}
        theme={null}
        collapse={{ label: 'Agrandar el menú', onPress: () => {} }}
        person={
          <PersonButton
            initials="LF"
            name="Lucía Ferreyra"
            roles={['Dueña']}
            open={false}
            collapsed={collapsed}
            onPress={() => {}}
          />
        }
      >
        <NavPart icon="shopping-cart" label="Vender" collapsed={collapsed} onPress={() => {}} />
      </Sidebar>
    );
    const { container, rerender } = render(shown(false));
    const tip = () => container.querySelector('.tip') as HTMLElement;
    fireEvent.mouseOver(button('Vender'));
    expect(classOf(tip())).toBe('tip');
    rerender(shown(true));
    expect(button('Vender').getAttribute('aria-label')).toBe('Vender');
    expect(button('Lucía Ferreyra').getAttribute('aria-label')).toBe('Lucía Ferreyra');
    fireEvent.mouseOver(button('Vender'));
    expect([classOf(tip()), tip().textContent, tip().style.left, tip().style.top]).toEqual([
      'tip is-in',
      'Vender',
      '70px',
      '108px',
    ]);
    fireEvent.mouseOut(button('Vender'));
    expect(classOf(tip())).toBe('tip');
    fireEvent.focusIn(button('Agrandar el menú'));
    expect(tip().textContent).toBe('Agrandar el menú');
    fireEvent.mouseOver(screen.getByRole('navigation'));
    expect(tip().textContent).toBe('Agrandar el menú');
  });

  it('PersonButton: quién entró, con sus roles, abre su menú', () => {
    const onPress = vi.fn();
    render(
      <PersonButton
        initials="LF"
        name="Lucía Ferreyra"
        roles={['Dueña', 'Caja']}
        open
        letter="P"
        onPress={onPress}
      />,
    );
    const person = button(/Lucía Ferreyra/);
    expect([classOf(person), person.getAttribute('aria-expanded'), person.dataset.key]).toEqual([
      'person',
      'true',
      'P',
    ]);
    expect(within(person).getByText('Dueña · Caja')).toBeTruthy();
    fireEvent.click(person);
    expect(onPress).toHaveBeenCalledOnce();
  });

  it('Marks: en el menú minimizado va solo el número; «Pronto» no entra', () => {
    const { container, rerender } = render(
      <Marks mark={{ kind: 'soon', text: 'Pronto' }} collapsed />,
    );
    expect(container.textContent).toBe('');
    rerender(<Marks mark={{ kind: 'count', text: '3' }} collapsed />);
    expect(classOf(container.firstElementChild)).toBe('count');
  });
});
