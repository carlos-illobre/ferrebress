import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CanPhone, ConnLight, StatusCard, StatusLine } from './StatusCard/StatusCard.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const button = (name: string | RegExp) => screen.getByRole('button', { name });

afterEach(() => vi.restoreAllMocks());

describe('la conexión del marco de la computadora de la biblioteca de la 1.5 (C3, v15-components.md § 4.4)', () => {
  it('StatusCard, StatusLine y CanPhone: la conexión con su punto o la ruedita, el vínculo con su hilo, lo que abre', () => {
    const pending = vi.fn();
    const { container } = render(
      <StatusCard label="La conexión: Sin conexión · 2 por enviar">
        <StatusLine lamp={{ tone: 'urgent', spinning: true }} text="Enviando…" />
        <StatusLine
          lamp={{ tone: 'error' }}
          text="Sin conexión · 3 por enviar"
          sub="Buscá internet"
          red
          letter="S"
          onPress={pending}
        />
        <StatusLine
          can={{ tone: 'success', line: 'knot' }}
          text="Por el servidor"
          sub="Moto G54"
          meter="1,8 KB/min"
        />
      </StatusCard>,
    );
    const card = screen.getByRole('region', { name: /^La conexión/ });
    expect(classOf(card)).toBe('status-card card-in');
    const [sending, red, link] = [...card.children] as HTMLElement[];
    expect([sending?.localName, classOf(sending?.firstElementChild)]).toEqual(['div', 'spinner']);
    expect([
      red?.localName,
      classOf(red),
      red?.dataset.key,
      classOf(red?.firstElementChild),
    ]).toEqual(['button', 'status-line is-red', 'S', 'dot error']);
    fireEvent.click(red as HTMLElement);
    expect(pending).toHaveBeenCalledOnce();
    expect(classOf(link?.querySelector('svg'))).toBe('can-phone success');
    expect(link?.querySelector('circle')).toBeTruthy();
    expect(classOf(link?.querySelector('small:last-child'))).toBe('meter-kb');
    render(
      <>
        <CanPhone tone="off" line="cut" large />
        <CanPhone tone="urgent" line="slack" />
        <CanPhone tone="success" line="taut" />
      </>,
    );
    expect(
      [...container.ownerDocument.querySelectorAll('svg.can-phone')].map(classOf).slice(1),
    ).toEqual(['can-phone off lg', 'can-phone urgent', 'can-phone success']);
  });

  it('ConnLight: la luz con su estado como nombre; abierta, roja, y avisa que se tocó', () => {
    const onPress = vi.fn();
    const { rerender } = render(
      <ConnLight
        lamp={{ tone: 'success' }}
        short="En línea"
        label="La conexión: En línea · todo enviado"
        open={false}
        onPress={onPress}
      />,
    );
    const light = button('La conexión: En línea · todo enviado');
    expect([
      classOf(light),
      light.getAttribute('aria-expanded'),
      light.hasAttribute('data-key'),
    ]).toEqual(['conn-light', 'false', false]);
    fireEvent.click(light);
    expect(onPress).toHaveBeenCalledOnce();
    rerender(
      <ConnLight
        lamp={{ tone: 'error', spinning: true }}
        short="Sin conexión"
        label="La conexión"
        open
        red
        letter="L"
        onPress={onPress}
      />,
    );
    expect([classOf(button('La conexión')), button('La conexión').dataset.key]).toEqual([
      'conn-light is-open is-red',
      'L',
    ]);
  });
});
