import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Kpi, Kpis } from './kpi/Kpi.tsx';
import { PeriodBar } from './kpi/PeriodBar.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const desk = () => stubMedia(() => false);
const phone = () => stubMedia(narrowOnly);

afterEach(() => vi.unstubAllGlobals());

const sold = {
  label: 'Total vendido',
  icon: 'receipt',
  value: '$ 7.412.000',
  explain: {
    title: 'Así se calcula',
    lines: [{ label: 'Ventas', value: '$ 7.500.000' }],
    total: { label: 'Total', value: '$ 7.412.000' },
  },
  compare: [
    { change: { text: '+13,7 %', trend: 'up', look: 'good' }, against: '01/11 al 08/11' },
    { change: { text: 'sin datos', look: 'none' }, against: 'el año pasado' },
    { change: { text: 'igual' }, against: 'la semana pasada' },
  ],
} as const;

describe('los números de Negocio de la 1.5 (C7, v15-components.md § 4.9)', () => {
  it('Kpi (I6): en la computadora, la tarjeta y el número van separados: la flecha del título lleva a otra pestaña y el número abre su cuenta', () => {
    desk();
    const go = vi.fn();
    const { container } = render(
      <Kpis columns={3}>
        <Kpi {...sold} go={{ label: 'Ventas', onPress: go }} />
        <Kpi
          label="Lo invertido"
          value="$ 19.770.523"
          small="34 sin contar"
          tone="urgent"
          apart
          help={<b>?</b>}
        />
        <Kpi label="Ventas" value="398" sub="En el mes" />
      </Kpis>,
    );
    const kpis = container.firstElementChild as HTMLElement;
    expect(classOf(kpis)).toBe('kpis');
    expect(kpis.style.gridTemplateColumns).toBe('repeat(3,minmax(0,1fr))');
    const arrow = screen.getByRole('button', { name: 'Ventas' });
    expect(classOf(arrow)).toBe('go cover');
    expect(arrow.hasAttribute('data-mark')).toBe(true);
    expect(classOf(arrow.parentElement)).toBe('k-label');
    const total = arrow.closest('.kpi') as HTMLElement;
    expect(total.tagName).toBe('DIV');
    expect(classOf(total)).toBe('kpi has-cover');
    const number = within(total).getByRole('button', { name: '$ 7.412.000' });
    expect(classOf(number)).toBe('explain num');
    expect(classOf(number.parentElement)).toBe('k-value');
    expect(arrow.contains(number) || number.contains(arrow)).toBe(false);
    fireEvent.click(number);
    expect(go).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Así se calcula' })).toBeTruthy();
    fireEvent.click(arrow);
    expect(go).toHaveBeenCalledOnce();
    const lines = total.querySelectorAll('.cmp > .cmp-line');
    expect([...lines].map((line) => classOf(line.firstElementChild))).toEqual([
      'delta good',
      'delta none',
      'delta',
    ]);
    expect(lines[0]?.querySelector('.delta > svg')).not.toBeNull();
    expect(lines[0]?.lastElementChild?.outerHTML).toBe(
      '<span class="against-what">01/11 al 08/11</span>',
    );
    const apart = screen.getByText('Lo invertido').closest('.kpi') as HTMLElement;
    expect(apart.tagName).toBe('DIV');
    expect(classOf(apart)).toBe('kpi tone-urgent apart');
    expect(apart.querySelector('.k-label > b')?.textContent).toBe('?');
    expect(apart.querySelector('.k-value')?.innerHTML).toBe(
      '<span class="num">$ 19.770.523</span><small>34 sin contar</small>',
    );
    expect(screen.getByText('En el mes').outerHTML).toBe('<span class="k-sub">En el mes</span>');
  });

  it('Kpi (I6): en el celular, el número es el botón, las comparaciones del kit y «Ver» abajo', () => {
    phone();
    const go = vi.fn();
    render(
      <Kpis>
        <Kpi {...sold} wide go={{ label: 'Ventas', onPress: go }} />
        <Kpi label="Promedio" value="$ 18.623" icon="calculator" tone="success" />
      </Kpis>,
    );
    const number = screen.getByRole('button', { name: '$ 7.412.000' });
    expect(classOf(number)).toBe('explain k-value num');
    expect(number.innerHTML).toBe('<span class="explain">$ 7.412.000</span>');
    const card = number.parentElement as HTMLElement;
    expect(card.tagName).toBe('DIV');
    expect(classOf(card)).toBe('kpi wide');
    expect(
      [...card.querySelectorAll('.kpi-cmp > .kpi-cmp-line')].map((line) => line.textContent),
    ).toEqual(['+13,7 %01/11 al 08/11', 'sin datosel año pasado', 'igualla semana pasada']);
    expect(classOf(card.querySelector('.kpi-cmp-line > span'))).toBe('kpi-delta good');
    fireEvent.click(screen.getByRole('button', { name: 'Ventas' }));
    expect(go).toHaveBeenCalledOnce();
    expect(classOf(screen.getByRole('button', { name: 'Ventas' }))).toBe('k-go');
    const average = screen.getByText('$ 18.623').parentElement as HTMLElement;
    expect(average.outerHTML).toBe('<span class="k-value num"><span>$ 18.623</span></span>');
    expect(classOf(average.parentElement)).toBe('kpi tone-success');
  });

  it('PeriodBar: el período elegido, contra qué se compara y de qué hora son los números', () => {
    phone();
    const choose = vi.fn();
    const { container } = render(
      <>
        <PeriodBar
          options={[
            { value: 'today', label: 'Hoy', selected: false },
            { value: 'month', label: 'Mes', selected: true },
          ]}
          onChoose={choose}
          against={
            <>
              <b>01/12 al 08/12</b> · contra 01/11 al 08/11
            </>
          }
          stamp="Números de las 11:32"
        />
        <PeriodBar fixed="Diciembre de 2026" />
        <PeriodBar left={<span>El mes</span>} />
      </>,
    );
    const [bar, fixed, left] = [...container.children];
    expect(classOf(bar)).toBe('period-bar');
    expect(classOf(bar?.firstElementChild)).toBe('segmented block period-seg');
    const month = screen.getByRole('button', { name: 'Mes' });
    expect(month.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Hoy' }));
    expect(choose).toHaveBeenCalledWith('today');
    expect(classOf(screen.getByText('01/12 al 08/12').parentElement)).toBe('period-against');
    const stamp = screen.getByText('Números de las 11:32');
    expect(classOf(stamp)).toBe('period-stamp');
    expect(stamp.firstElementChild?.tagName).toBe('svg');
    expect(classOf(fixed?.firstElementChild)).toBe('period-fixed');
    expect(classOf(fixed?.querySelector('.period-fixed > svg'))).toBe('icon-s');
    expect(fixed?.textContent?.trim()).toBe('Diciembre de 2026');
    expect(left?.innerHTML).toBe('<span>El mes</span>');
  });
});
