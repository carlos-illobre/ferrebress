import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Abc, AbcSplit } from './Abc.tsx';
import { AccountLines } from './AccountLines.tsx';
import { DepotActionBar } from './DepotActionBar.tsx';
import { DepotGroup } from './DepotGroup.tsx';
import { DepotHero } from './DepotHero.tsx';
import { DepotProduct } from './DepotProduct.tsx';
import { DepotQty } from './DepotQty.tsx';
import { SelectionBar } from './SelectionBar.tsx';

// El HTML dibujado, con cada ícono sin su dibujo: se compara con el de la maqueta.
const html = (container: Element) =>
  container.innerHTML.replace(
    /<svg[^>]*class="([^"]*)"[^>]*>.*?<\/svg>/g,
    '<svg class="$1"></svg>',
  );
const desk = () => stubMedia(() => false);
const phone = () => stubMedia(narrowOnly);

afterEach(() => vi.unstubAllGlobals());

describe('la familia del depósito de la 1.5 (C9a, v15-components.md § 4.12)', () => {
  it('DepotGroup: en la computadora, la cabecera con el título, su línea y lo de los costados, y la tabla debajo, sin pie', () => {
    desk();
    const { container } = render(
      <DepotGroup
        title="Sanitarios del Parque"
        detail="3 un. para reclamar"
        lead={<i />}
        end={<b>Su cuenta</b>}
        foot={<u />}
      >
        <p>tabla</p>
      </DepotGroup>,
    );
    expect(html(container)).toBe(
      '<section class="dp-group"><div class="dp-group-head"><i></i><div class="grow"><div class="t-section" role="heading" aria-level="3">Sanitarios del Parque</div><div class="quieter">3 un. para reclamar</div></div><b>Su cuenta</b></div><p>tabla</p></section>',
    );
    expect(screen.getByRole('heading', { name: 'Sanitarios del Parque' })).toBeTruthy();
  });

  it('DepotGroup: en el celular, la tarjeta con su cabecera, los renglones y el pie; sin línea, solo el título', () => {
    phone();
    const { container } = render(
      <DepotGroup title="Bulonera Centro" foot={<u>Llamar</u>}>
        <p>renglones</p>
      </DepotGroup>,
    );
    expect(html(container)).toBe(
      '<section class="dp-group card"><div class="dp-ghead"><div class="grow"><div class="t-section" role="heading" aria-level="3">Bulonera Centro</div></div></div><p>renglones</p><div class="dp-gfoot"><u>Llamar</u></div></section>',
    );
  });

  it('DepotProduct y DepotQty: el producto con su foto o su ícono, y la cantidad con lo de abajo en cada dibujo', () => {
    desk();
    const { container, unmount } = render(
      <>
        <DepotProduct name="Martillo" meta="Bahco · BAH-428" photo="/hammer.webp" />
        <DepotProduct name="Canilla" meta="FV · FV-411" icon="truck" />
        <DepotQty value="2 un." sub="ya se cerró 1 un." />
        <DepotQty value="1 un." />
      </>,
    );
    expect(html(container)).toBe(
      '<div class="dp-prod"><span class="thumb"><img src="/hammer.webp" alt=""></span><div class="txt"><div class="name">Martillo</div><div class="meta">Bahco · BAH-428</div></div></div>' +
        '<div class="dp-prod"><span class="thumb"><svg class="icon"></svg></span><div class="txt"><div class="name">Canilla</div><div class="meta">FV · FV-411</div></div></div>' +
        '<span class="dp-qty num">2 un.</span><small class="quieter" style="display: block;">ya se cerró 1 un.</small><span class="dp-qty num">1 un.</span>',
    );
    unmount();
    phone();
    const phoneQty = render(<DepotQty value="2 un." sub="ya se cerró 1 un." />);
    expect(phoneQty.container.innerHTML).toBe(
      '<b class="dp-q num">2 un.</b><small>ya se cerró 1 un.</small>',
    );
    phoneQty.unmount();
    expect(render(<DepotQty value="1 un." />).container.innerHTML).toBe(
      '<b class="dp-q num">1 un.</b>',
    );
  });

  it('SelectionBar: lo tildado y sus botones, con el ícono en la computadora y en la barra de abajo en el celular', () => {
    desk();
    const press = vi.fn();
    const button = (
      <button type="button" onClick={press}>
        Armar
      </button>
    );
    const { container, unmount } = render(
      <SelectionBar icon="list-checks" text="5 renglones tildados">
        {button}
      </SelectionBar>,
    );
    expect(html(container)).toBe(
      '<div class="dp-selbar"><svg class="icon"></svg><span class="grow">5 renglones tildados</span><button type="button">Armar</button></div>',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Armar' }));
    expect(press).toHaveBeenCalledOnce();
    unmount();
    phone();
    const bar = render(
      <DepotActionBar>
        <SelectionBar icon="list-checks" text="2 tildados">
          {button}
        </SelectionBar>
      </DepotActionBar>,
    );
    expect(bar.container.innerHTML).toBe(
      '<div class="dp-ab"><div class="dp-ab-sel"><span class="grow">2 tildados</span><button type="button">Armar</button></div></div>',
    );
  });

  it('DepotActionBar: el buscador con lo de al lado arriba y los botones abajo', () => {
    phone();
    const { container } = render(
      <DepotActionBar find={<input aria-label="Buscá" />} actions={<b>Recibir</b>} />,
    );
    expect(container.innerHTML).toBe(
      '<div class="dp-ab"><div class="dp-ab-find"><input aria-label="Buscá"></div><div class="dp-ab-acts"><b>Recibir</b></div></div>',
    );
  });

  it('DepotHero: el número grande con su rótulo, el chico de una fila, y el del celular', () => {
    desk();
    const { container, unmount } = render(
      <>
        <DepotHero label="Se debe" value="$ 681.496,00" />
        <DepotHero value="17" small />
      </>,
    );
    expect(container.innerHTML).toBe(
      '<div class="t-label">Se debe</div><div class="dp-hero-n num">$ 681.496,00</div><span class="dp-hero-n sm">17</span>',
    );
    unmount();
    phone();
    expect(render(<DepotHero label="Se le debe" value="$ 235.200,00" />).container.innerHTML).toBe(
      '<div class="dp-hero"><div class="t-label">Se le debe</div><div class="n num">$ 235.200,00</div></div>',
    );
  });

  it('AccountLines: cada importe con su rótulo, el total con su raya y el que se escribe sin «num»', () => {
    const { container } = render(
      <AccountLines
        lines={[
          { label: 'Neto', value: '$ 200.400,00' },
          { label: 'Descuento al pie', value: <input aria-label="Descuento" />, field: true },
          { label: 'Total de la factura', value: '$ 248.496,00', total: true },
        ]}
      />,
    );
    expect(container.innerHTML).toBe(
      '<div class="acc"><div class="acc-line"><span>Neto</span><span class="v num">$ 200.400,00</span></div><div class="acc-line"><span>Descuento al pie</span><span class="v"><input aria-label="Descuento"></span></div><div class="acc-line tot"><span>Total de la factura</span><span class="v num">$ 248.496,00</span></div></div>',
    );
  });

  it('Abc y AbcSplit: la letra de cada producto y cuántos hay de cada una', () => {
    const { container } = render(
      <>
        <Abc letter="C" />
        <AbcSplit
          counts={[
            ['A', 8],
            ['B', 21],
          ]}
        />
      </>,
    );
    expect(container.innerHTML).toBe(
      '<span class="abc">C</span><span class="abc-split"><span class="abc a">A</span><b class="num">8</b><span class="abc b">B</span><b class="num">21</b></span>',
    );
  });
});
