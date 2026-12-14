import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { ChartCard } from './ChartCard.tsx';
import { Figures } from './Figures.tsx';
import { TableCard } from './TableCard.tsx';

const html = (container: Element) =>
  container.innerHTML.replace(
    /<svg[^>]*class="([^"]*)"[^>]*>.*?<\/svg>/g,
    '<svg class="$1"></svg>',
  );
const desk = () => stubMedia(() => false);
const phone = () => stubMedia(narrowOnly);

afterEach(() => vi.unstubAllGlobals());

const series = [
  { kind: 'sales', label: 'Ventas' },
  { kind: 'previous', label: 'Antes' },
  { kind: 'profit', label: 'Ganancia bruta' },
] as const;
const legend =
  '<span><i style="background: var(--series-sales);"></i>Ventas</span><span><i class="ghost"></i>Antes</span><span><i style="background: var(--series-profit);" class="line"></i>Ganancia bruta</span>';

const calc = {
  title: 'Así se calcula',
  lines: [{ label: 'Ventas', value: '$ 2.158.210' }],
  total: { label: 'Ganancia', value: '$ 2.158.210' },
};

describe('las tarjetas y los renglones de Negocio de la 1.5 (C9a, v15-components.md § 4.12)', () => {
  it('TableCard: el título con su «?», de dónde sale y lo de la derecha; la elegida en la computadora, la tarjeta del celular', () => {
    desk();
    const { container, unmount } = render(
      <TableCard title="Por proveedor" help={<b>?</b>} line="Del mes" tools={<i />} chosen>
        <p>tabla</p>
      </TableCard>,
    );
    expect(container.innerHTML).toBe(
      '<section class="tcard is-chosen"><div class="tcard-head"><div class="titles"><h3>Por proveedor <b>?</b></h3><p>Del mes</p></div><i></i></div><p>tabla</p></section>',
    );
    unmount();
    phone();
    expect(
      render(
        <TableCard title="Por proveedor" chosen>
          <p>renglones</p>
        </TableCard>,
      ).container.innerHTML,
    ).toBe(
      '<section class="card bz-card"><div class="bz-card-head"><div class="titles"><h3>Por proveedor</h3></div></div><p>renglones</p></section>',
    );
  });

  it('ChartCard: gráfico o tabla y la planilla juntos en la computadora, la elección debajo en el celular, con la leyenda de cada uno', () => {
    desk();
    const card = (
      <ChartCard
        title="Ventas por día"
        view={<u>Gráfico</u>}
        download={<s>Planilla</s>}
        series={series}
      >
        <div>gráfico</div>
      </ChartCard>
    );
    const { container, unmount } = render(card);
    expect(container.innerHTML).toBe(
      `<section class="tcard chart-card"><div class="tcard-head"><div class="titles"><h3>Ventas por día</h3></div><div class="chart-tools"><u>Gráfico</u><s>Planilla</s></div></div><div class="legend chart-legend">${legend}</div><div>gráfico</div></section>`,
    );
    unmount();
    phone();
    expect(render(card).container.innerHTML).toBe(
      `<section class="card bz-card"><div class="bz-card-head"><div class="titles"><h3>Ventas por día</h3></div><s>Planilla</s></div><div class="bz-tools"><u>Gráfico</u></div><div class="bz-legend">${legend}</div><div>gráfico</div></section>`,
    );
  });

  it('Figures: en la computadora, el renglón que lleva a otra pestaña desde su rótulo y el número que abre su cuenta, sin un botón dentro de otro', () => {
    desk();
    const go = vi.fn();
    const { container } = render(
      <Figures
        figures={[
          { label: 'Gastos', value: '− $ 2.002.500', go: { label: 'Ver los gastos', onPress: go } },
          {
            label: 'Resultado',
            value: '$ 155.710',
            explain: calc,
            tone: 'success',
            total: true,
            big: true,
          },
          { label: 'Retiros', value: '$ 350.000', sub: 'Aparte', muted: true },
        ]}
      />,
    );
    expect(container.innerHTML).toBe(
      '<div class="figs">' +
        '<div data-row="" class="fig has-cover"><span><button type="button" data-mark="" class="cover">Gastos</button></span><span class="v num">− $ 2.002.500</span></div>' +
        '<div class="fig total big"><span>Resultado</span><button type="button" aria-expanded="false" class="explain v num"><span style="color: var(--success-text);">$ 155.710</span></button></div>' +
        '<div class="fig"><span>Retiros</span><span class="v num">$ 350.000</span></div></div>',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Gastos' }));
    expect(go).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: '$ 155.710' }));
    expect(screen.getByRole('dialog', { name: 'Así se calcula' })).toBeTruthy();
  });

  it('Figures: en el celular, el rótulo con lo de abajo, la flecha que lleva a otra pestaña y el número que abre su cuenta', () => {
    phone();
    const go = vi.fn();
    const { container } = render(
      <Figures
        figures={[
          {
            label: 'Gastos',
            value: '− $ 2.002.500',
            explain: calc,
            go: { label: 'Ver los gastos', onPress: go },
          },
          {
            label: 'Retiros',
            value: '$ 350.000',
            sub: 'Aparte',
            muted: true,
            total: true,
            big: true,
          },
        ]}
      />,
    );
    expect(html(container)).toBe(
      '<div class="bz-rows">' +
        '<div class="bz-r has-cover"><span class="l"><span class="n">Gastos</span></span><span class="v"><b class="num"><button type="button" aria-expanded="false" class="explain num"><span>− $ 2.002.500</span></button></b></span><button type="button" aria-label="Ver los gastos" class="cover"><svg class="icon chev"></svg></button></div>' +
        '<div class="bz-r big muted total"><span class="l"><span class="n">Retiros</span><small>Aparte</small></span><span class="v"><b class="num">$ 350.000</b></span></div></div>',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ver los gastos' }));
    expect(go).toHaveBeenCalledOnce();
  });
});
