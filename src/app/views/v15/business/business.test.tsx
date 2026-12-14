import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { BusinessBar } from './BusinessBar.tsx';
import { BusinessLoading } from './BusinessLoading.tsx';
import { StampHead } from './StampHead.tsx';
import { Words } from './Words.tsx';

// El HTML dibujado, con cada ícono sin su dibujo: se compara con el de la maqueta.
const html = (container: Element) =>
  container.innerHTML.replace(
    /<svg[^>]*class="([^"]*)"[^>]*>.*?<\/svg>/g,
    '<svg class="$1"></svg>',
  );
const desk = () => stubMedia(() => false);
const phone = () => stubMedia(narrowOnly);

afterEach(() => vi.unstubAllGlobals());

describe('la familia de Negocio de la 1.5 (C9a, v15-components.md § 4.12)', () => {
  it('BusinessBar: los períodos con contra qué se compara, el período fijo y lo que pone la pestaña, con lo de la derecha', () => {
    desk();
    const choose = vi.fn();
    const { container } = render(
      <>
        <BusinessBar
          options={[
            { value: 'today', label: 'Hoy', selected: false },
            { value: 'month', label: 'Este mes', selected: true },
          ]}
          onChoose={choose}
          against={<b>Del 01/12 al 08/12</b>}
        />
        <BusinessBar fixed="Números de hoy" end={<i />} />
        <BusinessBar left={<u>Mes</u>} />
      </>,
    );
    expect(html(container)).toBe(
      '<div class="biz-bar"><div class="segmented"><button type="button" aria-pressed="false">Hoy</button><button type="button" class="is-selected" aria-pressed="true">Este mes</button></div><span class="against"><b>Del 01/12 al 08/12</b></span></div>' +
        '<div class="biz-bar"><span class="fixed-note"><svg class="icon-s"></svg>Números de hoy</span><i></i></div>' +
        '<div class="biz-bar"><u>Mes</u></div>',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Hoy' }));
    expect(choose).toHaveBeenCalledWith('today');
  });

  it('StampHead: de qué hora son los números, con su reloj', () => {
    const { container } = render(<StampHead>Números de las 11:32</StampHead>);
    expect(html(container)).toBe(
      '<span class="stamp-head"><svg class="icon-s"></svg>Números de las 11:32</span>',
    );
  });

  it('Words: la primera frase a la vista y las demás plegadas, con la clase de cada dispositivo; sin más, sin desplegable', () => {
    desk();
    const { container, unmount } = render(
      <Words first="Se vendió más." more={['El efectivo, 45 %.']} moreLabel="1 más" />,
    );
    expect(html(container)).toBe(
      '<div class="words"><span class="ico"><svg class="icon-s"></svg></span><div class="grow"><div class="w-first">Se vendió más.</div><details class="disclosure"><summary>1 más</summary><div class="disclosure-body"><ul><li>El efectivo, 45 %.</li></ul></div></details></div></div>',
    );
    unmount();
    phone();
    expect(html(render(<Words first="Se vendió más." more={[]} moreLabel="" />).container)).toBe(
      '<div class="bz-words"><span class="ico"><svg class="icon-s"></svg></span><div class="grow"><div class="w-first">Se vendió más.</div></div></div>',
    );
  });

  it('BusinessLoading: lo que calcula y cuánto va, con el lugar de los números y las tarjetas de cada dispositivo', () => {
    desk();
    const { container, unmount } = render(<BusinessLoading text="Calculando…" part={0.46} />);
    expect(container.innerHTML).toBe(
      '<div class="loading-note" role="status"><span class="spinner" aria-hidden="true"></span><span class="grow">Calculando…</span><span class="meter" aria-hidden="true"><b style="width: 46%;"></b></span></div>' +
        `<div class="kpis">${'<div class="skeleton sk-kpi" aria-hidden="true"></div>'.repeat(4)}</div>` +
        `<div class="grid-2">${'<div class="skeleton sk-card" aria-hidden="true"></div>'.repeat(2)}</div>`,
    );
    unmount();
    phone();
    const block =
      '<div class="skeleton" style="height: 118px; border-radius: 16px;" aria-hidden="true"></div>';
    expect(render(<BusinessLoading text="Calculando…" part={0.46} />).container.innerHTML).toBe(
      '<div class="bz-loading" role="status"><span class="spinner" aria-hidden="true"></span><span class="grow">Calculando…</span></div>' +
        `<div class="kpis">${block}${block}</div>` +
        '<div class="skeleton" style="height: 220px; border-radius: 16px; margin-top: 12px;" aria-hidden="true"></div>',
    );
    expect(screen.getByRole('status').textContent).toBe('Calculando…');
  });
});
