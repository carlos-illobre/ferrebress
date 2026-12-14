import { fireEvent, render, screen, within } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { ListTopBar } from './list-top-bar/ListTopBar.tsx';
import { SettingRow } from './settings/SettingRow.tsx';
import { Settings, SettingsGroup } from './settings/Settings.tsx';
import { DetailPane, type DetailPaneProps } from './split/DetailPane.tsx';
import { Split } from './split/Split.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const kids = (element: Element | null | undefined) => [...(element?.children ?? [])].map(classOf);

afterEach(() => shortcutHints.set({}));

const hammer = {
  id: 'hammer',
  title: 'Martillo carpintero',
  line: 'Bahco · BAH-428',
  end: <span class="pill">Hay</span>,
  body: <p>Ocho unidades</p>,
  foot: <button type="button">Vender</button>,
};
const empty = { icon: 'mouse-pointer-2', text: 'Elegí una acción' } as const;

describe('cómo se arma una lista de la 1.5 (C8, v15-components.md § 4.10)', () => {
  it('ListTopBar (I3): la clase de su familia, lo de la izquierda y, después del espacio, lo de la derecha', () => {
    const { container, rerender } = render(
      <ListTopBar look="dp-top" end={<span class="quiet">11 un.</span>}>
        <input aria-label="Buscá" />
      </ListTopBar>,
    );
    const bar = container.firstElementChild;
    expect(classOf(bar)).toBe('dp-top');
    expect(kids(bar)).toEqual([null, 'spacer', 'quiet']);
    rerender(
      <ListTopBar look="filters" className="cash-list-head">
        <input aria-label="Desde" />
      </ListTopBar>,
    );
    expect(classOf(container.firstElementChild)).toBe('filters cash-list-head');
    expect(kids(container.firstElementChild)).toEqual([null]);
  });

  it('Split (I4): la lista en `list-col` y el detalle al lado, o sola', () => {
    const { container, rerender } = render(
      <Split list={<p>La lista</p>} className="audit-split">
        <aside>El detalle</aside>
      </Split>,
    );
    expect(classOf(container.firstElementChild)).toBe('split audit-split');
    expect(kids(container.firstElementChild)).toEqual(['list-col', null]);
    expect(screen.getByText('La lista').parentElement?.getAttribute('class')).toBe('list-col');
    rerender(<Split list={<p>La lista</p>} />);
    expect(kids(container.firstElementChild)).toEqual(['list-col']);
  });

  it('DetailPane `pane` (I4): `detail-pane` con cabecera, cuerpo y pie; al cambiar de elegido entra con `dp-swap`; sin nada, el vacío', () => {
    const props: DetailPaneProps = {
      look: 'pane',
      label: 'La acción',
      empty,
      shown: { ...hammer, lead: <span class="type-ico lg" /> },
    };
    const { rerender } = render(<DetailPane {...props} />);
    const pane = screen.getByRole('complementary', { name: 'La acción' });
    expect(classOf(pane)).toBe('detail-pane');
    expect(pane.getAttribute('aria-live')).toBe('polite');
    expect(kids(pane)).toEqual(['dp-head', 'dp-body', 'dp-foot']);
    const head = pane.firstElementChild as HTMLElement;
    expect(kids(head)).toEqual(['type-ico lg', null, 'pill']);
    expect(kids(head.children[1])).toEqual(['t-row', 't-detail']);
    expect(within(head).getByText('Martillo carpintero')).toBeTruthy();
    rerender(
      <DetailPane {...props} shown={{ ...hammer, id: 'tape', title: 'Cinta', foot: undefined }} />,
    );
    expect(kids(pane)).toEqual(['dp-head dp-swap', 'dp-body dp-swap']);
    rerender(<DetailPane {...props} shown={undefined} />);
    const nothing = pane.firstElementChild as HTMLElement;
    expect(classOf(nothing)).toBe('empty');
    expect(nothing.style.height).toBe('100%');
    expect(screen.getByRole('heading', { name: 'Elegí una acción' })).toBeTruthy();
  });

  it('DetailPane `card` (I4): la tarjeta `detail` con su título, lo demás de la cabecera y `enter`; sin nada, `detail-empty`', () => {
    const { rerender } = render(
      <DetailPane
        look="card"
        empty={empty}
        shown={{ ...hammer, more: <div class="customer">Héctor</div> }}
      />,
    );
    const card = screen.getByRole('complementary');
    expect(classOf(card)).toBe('card raised detail');
    expect(kids(card)).toEqual(['detail-head enter', 'detail-body enter', 'detail-foot']);
    const head = card.firstElementChild as HTMLElement;
    expect(kids(head)).toEqual(['top', 'customer']);
    expect(kids(head.firstElementChild)).toEqual(['grow', 'pill']);
    const title = screen.getByRole('heading', { name: 'Martillo carpintero' });
    expect(classOf(title)).toBe('t-section');
    expect(kids(title.parentElement)).toEqual(['t-section', 't-detail']);
    rerender(
      <DetailPane
        look="card"
        empty={empty}
        shown={{ ...hammer, line: undefined, end: undefined, foot: undefined }}
      />,
    );
    expect(kids(card)).toEqual(['detail-head enter', 'detail-body enter']);
    expect(kids(card.firstElementChild?.firstElementChild)).toEqual(['grow']);
    rerender(<DetailPane look="card" empty={empty} />);
    expect(kids(card)).toEqual(['detail-empty']);
    expect(within(card).getByText('Elegí una acción').getAttribute('class')).toBe('t-body');
  });

  it('SettingRow: el nombre con su «?», lo que es, el rango antes del control, el error y su estado', () => {
    const { container, rerender } = render(
      <SettingRow
        name="Días de un costo viejo"
        help={<button type="button" class="help-q" aria-label="Qué cambia" />}
        range="7 a 730 días"
        error="Tiene que ser de 7 a 730"
        readOnly
        saved
        below={<div class="pay-grid" />}
      >
        <input aria-label="Días" />
      </SettingRow>,
    );
    const row = container.firstElementChild;
    expect(classOf(row)).toBe('setting is-readonly saved-flash');
    expect(kids(row)).toEqual(['s-name', 's-what', 's-ctl', 's-msg', 'pay-grid']);
    expect(kids(row?.children[0])).toEqual(['help-q']);
    expect(kids(row?.children[2])).toEqual(['s-range', null]);
    const said = within(row?.children[3] as HTMLElement).getByText('Tiene que ser de 7 a 730');
    expect(classOf(said)).toBe('error-text');
    expect(said.querySelector('svg')).toBeTruthy();
    rerender(
      <SettingRow
        name="Tope por mes"
        what="Para las cinco juntas"
        range="Entero de 1 a 500"
        stacked
      >
        <input aria-label="Tope" />
      </SettingRow>,
    );
    expect(classOf(container.firstElementChild)).toBe('setting');
    expect(kids(container.firstElementChild)).toEqual(['s-name', 's-ctl', 's-msg']);
    const control = container.firstElementChild?.children[1] as HTMLElement;
    expect([control.style.gridRow, control.style.gridColumn]).toEqual(['auto', '1']);
    expect(kids(control)).toEqual([null, 's-range']);
    expect(container.firstElementChild?.children[2]?.childElementCount).toBe(0);
  });

  it('Settings: la lista de los grupos con su letra, la elegida, «Grupos» con su tecla y el cuerpo; avisa cuál se elige', () => {
    shortcutHints.set({ administration: { groups: 'G' } });
    const choose = vi.fn();
    const toGroups = vi.fn();
    const { container } = render(
      <Settings
        label="Temas"
        head={{
          label: 'Grupos',
          icon: 'list',
          shortcut: { screen: 'administration', command: 'groups' },
          onPress: toGroups,
        }}
        groups={[
          { id: 'prices', name: 'Precios', icon: 'tag', letter: 'R', current: true },
          { id: 'lists', name: 'Listas de precios', icon: 'file-spreadsheet', letter: 'L' },
        ]}
        onChoose={choose}
      >
        <SettingsGroup name="Precios" icon="tag">
          <div class="panel" />
        </SettingsGroup>
      </Settings>,
    );
    expect(classOf(container.firstElementChild)).toBe('settings');
    expect(kids(container.firstElementChild)).toEqual(['group-nav', 'settings-body']);
    const nav = screen.getByRole('navigation', { name: 'Temas' });
    expect(nav.hasAttribute('data-letters')).toBe(true);
    const [head, prices, lists] = within(nav).getAllByRole('button');
    expect(classOf(head)).toBe('group-head');
    expect(kids(head)).toEqual(['icon-s', 'grow', 'key']);
    fireEvent.click(head as HTMLElement);
    expect(toGroups).toHaveBeenCalled();
    expect(classOf(prices)).toBe('is-current');
    expect(prices?.getAttribute('aria-current')).toBe('true');
    expect(prices?.getAttribute('data-key')).toBe('r');
    expect(prices?.querySelector('.key')?.getAttribute('data-scope')).toBe('groups');
    expect(lists?.hasAttribute('class')).toBe(false);
    fireEvent.click(lists as HTMLElement);
    expect(choose).toHaveBeenCalledWith('lists');
    const group = screen.getByRole('region', { name: 'Precios' });
    expect(classOf(group)).toBe('settings-group');
    expect(kids(group)).toEqual(['t-section', 'panel']);
  });

  it('Settings: sin «Grupos» ni letras, solo los grupos', () => {
    render(
      <Settings
        label="Temas"
        groups={[{ id: 'ai', name: 'IA', icon: 'sparkles' }]}
        onChoose={vi.fn()}
      >
        <p>Cuerpo</p>
      </Settings>,
    );
    const [only] = within(screen.getByRole('navigation')).getAllByRole('button');
    expect(only?.hasAttribute('data-key')).toBe(false);
    expect(kids(only)).toEqual(['icon-s', 'grow']);
  });

  it('SettingRow: con `mark`, la recorren ↑ ↓; sin él, no', () => {
    const { container, rerender } = render(
      <SettingRow name="Redondeo" mark>
        <span />
      </SettingRow>,
    );
    expect(container.firstElementChild?.hasAttribute('data-mark')).toBe(true);
    rerender(
      <SettingRow name="Redondeo">
        <span />
      </SettingRow>,
    );
    expect(container.firstElementChild?.hasAttribute('data-mark')).toBe(false);
  });
});
