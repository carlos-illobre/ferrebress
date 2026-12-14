import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Choice } from './Choice.tsx';
import { DetailHead } from './DetailHead.tsx';
import { History } from './History.tsx';
import { Kv, KvLine } from './Kv.tsx';
import { MiniLine, MiniLines } from './MiniLines.tsx';
import { PageFoot } from './PageFoot.tsx';
import { PayDot, PayDots } from './PayDot.tsx';
import { ScCount } from './ScCount.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const kids = (element: Element | null | undefined) => [...(element?.children ?? [])].map(classOf);

afterEach(() => vi.unstubAllGlobals());

describe('la familia de Ventas y Clientes (C9b, v15-components.md § 4.12)', () => {
  it('MiniLines: cada renglón con su nombre, su importe y lo de abajo; el que ya no está, tachado', () => {
    const { container } = render(
      <MiniLines>
        <MiniLine name="Martillo" amount="$ 24.000" sub={<span>1 un. × $ 24.000</span>} />
        <MiniLine name="Lámpara" amount="$ 3.000" gone />
      </MiniLines>,
    );
    const lines = container.firstElementChild;
    expect(classOf(lines)).toBe('mini-lines');
    expect(kids(lines)).toEqual(['mini-line', 'mini-line is-gone']);
    expect(kids(lines?.children[0])).toEqual(['nm', 'am num', 'sub']);
    expect(kids(lines?.children[1])).toEqual(['nm', 'am num']);
    expect(screen.getByText('1 un. × $ 24.000')).toBeTruthy();
  });

  it('Kv: el rótulo y el número, el total y lo que resta; un valor que no es un número va suelto', () => {
    const { container } = render(
      <Kv>
        <KvLine label="Suma" value="$ 27.000" />
        <KvLine label="Devuelto" value="− $ 3.000" tone="neg" />
        <KvLine label="Factura B" value={<span class="pill">B</span>} bare />
        <KvLine label="Total" value="$ 24.000" tone="tot" />
      </Kv>,
    );
    const kv = container.firstElementChild;
    expect(classOf(kv)).toBe('kv');
    expect(kids(kv)).toEqual(['ln', 'ln neg', 'ln', 'ln tot']);
    expect(kids(kv?.children[0])).toEqual([null, 'v num']);
    expect(kids(kv?.children[2])).toEqual([null, null]);
  });

  it('PayDot: el punto del medio con la clase de cada dispositivo, el importe y el color del texto', () => {
    stubMedia(() => false);
    const { container, unmount } = render(
      <PayDots>
        <PayDot kind="debit" amount="$ 23.000">
          Débito
        </PayDot>
        <PayDot kind="balance" ink>
          Saldo a favor
        </PayDot>
      </PayDots>,
    );
    expect(classOf(container.firstElementChild)).toBe('mps');
    expect(kids(container.firstElementChild)).toEqual(['mp pay-card', 'mp pay-balance']);
    expect(container.firstElementChild?.children[0]?.textContent).toBe('Débito $ 23.000');
    const balance = container.firstElementChild?.children[1] as HTMLElement;
    expect(balance.style.color).toBe('var(--ink)');
    unmount();
    stubMedia(narrowOnly);
    const phone = render(<PayDot kind="debit">Débito</PayDot>);
    expect(classOf(phone.container.firstElementChild)).toBe('mp m-debit');
    expect(phone.container.firstElementChild?.getAttribute('style')).toBeNull();
  });

  it('History: cada cosa con su ícono en su tono, qué pasó y cuándo', () => {
    const { container } = render(
      <History
        items={[
          { key: 'a', icon: 'check', tone: 'success', text: <b>Cobrada</b>, when: 'Hoy 12:41' },
          { key: 'b', icon: 'minus', text: 'Bajó' },
        ]}
      />,
    );
    const list = screen.getByRole('list');
    expect(classOf(list)).toBe('history');
    const [first, second] = screen.getAllByRole('listitem');
    expect(kids(first)).toEqual(['ic success', null]);
    expect(kids(first?.children[1])).toEqual([null, 't-detail']);
    expect(kids(second)).toEqual(['ic', null]);
    expect(container.textContent).toBe('CobradaHoy 12:41Bajó');
  });

  it('Choice: la tarjeta con su radio, la elegida marcada, la que no se puede apagada; avisa la elegida', () => {
    const onPick = vi.fn();
    render(
      <>
        <Choice
          name="how"
          value="refund"
          title="Reintegro"
          detail="Pide un permiso"
          on={false}
          off
          onPick={onPick}
        />
        <Choice name="how" value="credit" title="Saldo a favor" on onPick={onPick} />
        <Choice name="how" value="change" title="Cambio" on={false} onPick={onPick} />
      </>,
    );
    const refund = screen.getByRole('radio', { name: /Reintegro/ }) as HTMLInputElement;
    expect(refund.disabled).toBe(true);
    expect(refund.parentElement?.getAttribute('aria-disabled')).toBe('true');
    const credit = screen.getByRole('radio', { name: /Saldo a favor/ }) as HTMLInputElement;
    expect(credit.checked).toBe(true);
    expect(classOf(credit.parentElement)).toBe('choice is-on');
    expect(kids(credit.nextElementSibling)).toEqual([null]);
    expect(kids(refund.nextElementSibling)).toEqual([null, 't-detail']);
    fireEvent.click(screen.getByRole('radio', { name: /Cambio/ }));
    expect(onPick).toHaveBeenCalledOnce();
  });

  it('DetailHead: qué es, quién con su línea, el importe, las pastillas y lo de abajo; o el nombre grande', () => {
    const { container, rerender } = render(
      <DetailHead
        kicker="Presupuesto N.º 0148"
        title="Ramón Quiroga"
        subtitle="11 5555-0142"
        amount="$ 182.000"
        pills={<span class="pill">Vigente</span>}
        detail="El 08/12"
      />,
    );
    const head = container.firstElementChild;
    expect(classOf(head)).toBe('dh');
    expect(kids(head)).toEqual(['kicker', 'top', 'pills', 't-detail']);
    expect(kids(head?.children[1])).toEqual(['grow', 'amount num']);
    expect(kids(head?.children[1]?.firstElementChild?.firstElementChild)).toEqual([
      't-row',
      't-detail',
    ]);
    rerender(
      <DetailHead kicker="Descripción libre" title="Tornillo" end={<span class="pill" />} big />,
    );
    expect(kids(container.firstElementChild)).toEqual(['kicker', null]);
    expect(screen.getByRole('heading', { name: 'Tornillo' })).toBeTruthy();
    rerender(<DetailHead kicker="Pedido" title="Ana" end={<span class="pill" />} />);
    expect(kids(container.firstElementChild?.children[1])).toEqual(['grow', 'pill']);
  });

  it('PageFoot y ScCount: los botones parejos con el porqué arriba; la cuenta con lo de la derecha', () => {
    const { container } = render(
      <>
        <PageFoot why="Sin internet no se manda.">
          <button type="button">Recordar</button>
        </PageFoot>
        <PageFoot>
          <button type="button">Cobrar</button>
        </PageFoot>
        <ScCount end={<button type="button">Ordenar</button>}>6 presupuestos</ScCount>
        <ScCount>12 clientes</ScCount>
      </>,
    );
    expect(kids(container)).toEqual(['pf-why', 'pf', 'pf', 'sc-count', 'sc-count']);
    expect(kids(container.children[3])).toEqual(['spacer', null]);
    expect(kids(container.children[4])).toEqual([]);
  });
});
