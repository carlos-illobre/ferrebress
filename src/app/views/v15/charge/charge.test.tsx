import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { ChargeTotal } from './ChargeTotal.tsx';
import { Change, Coverage } from './Coverage.tsx';
import { Pay } from './Pay.tsx';
import { PayMethod, PayMethods, PayTitle } from './PayMethod.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const kids = (element: Element | null | undefined) => [...(element?.children ?? [])].map(classOf);
const desk = () => stubMedia(() => false);

afterEach(() => {
  shortcutHints.set({});
  vi.unstubAllGlobals();
});

describe('la familia de Cobrar (C9b, v15-components.md § 4.12)', () => {
  it('PayMethod: el medio con su color, el que se usa marcado, lo que cambia el total, su letra; avisa el toque', () => {
    desk();
    shortcutHints.set({ charge: { cash: 'E' } });
    const onPick = vi.fn();
    const { container } = render(
      <PayMethods>
        <PayMethod
          kind="cash"
          label="Efectivo"
          used
          onPick={onPick}
          shortcut={{ screen: 'charge', command: 'cash' }}
        />
        <PayMethod kind="debit" label="Débito" tag="+5 %" onPick={onPick} />
      </PayMethods>,
    );
    expect(classOf(container.firstElementChild)).toBe('methods');
    const cash = screen.getByRole('button', { name: /Efectivo/ });
    expect(classOf(cash)).toBe('method m-cash is-used');
    expect(cash.getAttribute('aria-pressed')).toBe('true');
    expect(kids(cash)).toEqual(['sw', 'mt', 'key']);
    expect(kids(cash.children[1])).toEqual(['nm']);
    const debit = screen.getByRole('button', { name: /Débito/ });
    expect(classOf(debit)).toBe('method m-debit');
    expect(kids(debit)).toEqual(['sw', 'mt', 'tag']);
    fireEvent.click(debit);
    expect(onPick).toHaveBeenCalledOnce();
  });

  it('PayMethod: el que no se puede no es un botón, dice por qué y su «?» es lo único que se toca', () => {
    desk();
    const onPick = vi.fn();
    render(
      <PayMethod
        kind="account"
        label="Cuenta corriente"
        off
        why="Elegí un cliente"
        help={<button type="button">Por qué</button>}
        onPick={onPick}
      />,
    );
    expect(screen.queryByRole('button', { name: /Cuenta corriente/ })).toBeNull();
    const method = screen.getByText('Cuenta corriente').parentElement?.parentElement as HTMLElement;
    expect(method.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByText('Elegí un cliente', { exact: false }).getAttribute('class')).toBe(
      'why',
    );
    fireEvent.click(method);
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Por qué' })).toBeTruthy();
  });

  it('PayMethod en el celular: la grilla de dos, el nombre en su `span` con estilo y sin letra', () => {
    stubMedia(narrowOnly);
    shortcutHints.set({ charge: { cash: 'E' } });
    const { container } = render(
      <PayMethods>
        <PayMethod
          kind="balance"
          label="Saldo a favor"
          why="Hasta $ 12.000"
          onPick={vi.fn()}
          shortcut={{ screen: 'charge', command: 'cash' }}
        />
      </PayMethods>,
    );
    expect(classOf(container.firstElementChild)).toBe('ch-methods');
    const balance = screen.getByRole('button', { name: /Saldo a favor/ });
    expect(classOf(balance)).toBe('method m-balance');
    expect(balance.getAttribute('aria-pressed')).toBe('false');
    expect(kids(balance)).toEqual(['sw', null]);
    expect((balance.children[1] as HTMLElement).style.flex).toContain('1');
    expect(kids(balance.children[1])).toEqual(['nm', 'why']);
  });

  it('PayTitle: «Cómo paga» con su «?»', () => {
    const { container } = render(
      <PayTitle help={<button type="button">?</button>}>Cómo paga</PayTitle>,
    );
    expect(classOf(container.firstElementChild)).toBe('t-label pay-title');
    expect(container.textContent).toBe('Cómo paga ?');
  });

  it('ChargeTotal: el total y sus renglones, con el recargo y el total de abajo; la factura adentro en la computadora', () => {
    desk();
    const lines = [
      { label: 'Suma', value: '$ 100.200' },
      { label: 'Recargo', value: '$ 5.010', tone: 'sur' as const },
      { label: 'Total', value: '$ 105.210', tone: 'tot' as const },
    ];
    const { container } = render(
      <ChargeTotal label="Total a cobrar" total={<b>$ 105.210</b>} lines={lines}>
        <div class="invoice-box">Factura B</div>
      </ChargeTotal>,
    );
    const sum = container.firstElementChild;
    expect(classOf(sum)).toBe('charge-sum');
    expect(kids(sum)).toEqual([
      't-label',
      null,
      'acc-line',
      'acc-line sur',
      'acc-line tot',
      'invoice-box',
    ]);
    expect(kids(sum?.children[3])).toEqual([null, 'v num']);
    expect(screen.getByText('$ 5.010')).toBeTruthy();
  });

  it('ChargeTotal en el celular: `ch-total` con `line` y el número en `num`', () => {
    stubMedia(narrowOnly);
    const { container } = render(
      <ChargeTotal
        label="Total a cobrar"
        total={<b>$ 101.000</b>}
        lines={[{ label: 'Redondeo', value: '$ 800' }]}
      />,
    );
    const total = container.firstElementChild;
    expect(classOf(total)).toBe('ch-total');
    expect(kids(total)).toEqual(['t-label', null, 'line']);
    expect(kids(total?.children[2])).toEqual([null, 'num']);
  });

  it('Pay: en la computadora la raya, el color en línea, el importe, el hueco sin «Quitar» y lo de abajo; el nuevo entra', () => {
    desk();
    const { container, rerender } = render(
      <Pay kind="credit" label="Crédito" amount={<input aria-label="Importe" />} fresh>
        <span>Recargo 10 %</span>
      </Pay>,
    );
    const pay = container.firstElementChild as HTMLElement;
    expect(classOf(pay)).toBe('pay m-credit enter-row');
    expect(pay.style.getPropertyValue('--c')).toBe('var(--card)');
    expect(kids(pay)).toEqual(['bar', 'in']);
    expect(kids(pay.children[1])).toEqual(['row1', 'row2']);
    const row = pay.children[1]?.children[0] as HTMLElement;
    expect(kids(row)).toEqual(['nm', null, null]);
    expect(row.textContent).toBe('Crédito');
    expect((row.children[2] as HTMLElement).style.width).toBe('34px');
    rerender(
      <Pay
        kind="cash"
        label="Efectivo"
        amount={<input aria-label="Importe" />}
        remove={<button type="button">Quitar Efectivo</button>}
      />,
    );
    expect(classOf(container.firstElementChild)).toBe('pay m-cash');
    expect(kids(container.firstElementChild?.children[1])).toEqual(['row1']);
    expect(screen.getByRole('button', { name: 'Quitar Efectivo' })).toBeTruthy();
  });

  it('Pay en el celular: `r1` y `r2`, sin el color en línea', () => {
    stubMedia(narrowOnly);
    const { container } = render(
      <Pay kind="transfer" label="Transferencia o QR" amount={<input aria-label="Importe" />}>
        <span>Sin recargo</span>
      </Pay>,
    );
    const pay = container.firstElementChild as HTMLElement;
    expect(classOf(pay)).toBe('pay m-transfer');
    expect(pay.getAttribute('style')).toBeNull();
    expect(kids(pay)).toEqual(['r1', 'r2']);
    expect(kids(pay.children[0])).toEqual(['nm', null]);
  });

  it('Coverage: cada tono con su ícono y su texto, y lo de cada medio a la derecha', () => {
    const { rerender } = render(<Coverage tone="urgent">Faltan $ 4.100</Coverage>);
    const status = screen.getByRole('status');
    expect(classOf(status)).toBe('coverage urgent');
    expect(kids(status)).toEqual(['icon', 'grow']);
    rerender(
      <Coverage tone="success" split="Efectivo $ 60.000 · Crédito $ 45.100">
        Está todo cubierto
      </Coverage>,
    );
    expect(kids(screen.getByRole('status'))).toEqual(['icon', 'grow', 'num']);
    rerender(<Coverage tone="error">Te pasaste</Coverage>);
    expect(classOf(screen.getByRole('status'))).toBe('coverage error');
  });

  it('Change: el vuelto, con el importe en `b.num` en la computadora y en `span.change.num` en el celular', () => {
    desk();
    const { container, unmount } = render(<Change label="Vuelto" amount="$ 50.000" />);
    expect(classOf(container.firstElementChild)).toBe('change');
    expect(kids(container.firstElementChild)).toEqual(['num']);
    expect(container.textContent).toBe('Vuelto $ 50.000');
    unmount();
    stubMedia(narrowOnly);
    const phone = render(<Change label="Vuelto" amount="$ 50.000" />);
    expect(classOf(phone.container.firstElementChild)).toBeNull();
    expect(kids(phone.container.firstElementChild)).toEqual(['change num']);
  });
});
