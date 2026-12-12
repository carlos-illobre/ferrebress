import { fireEvent, render, screen, within } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { describe, expect, it, vi } from 'vitest';
import { appForEachTest, pressEscape } from '../../../../testing/layers.ts';
import { AskQty } from './AskQty.tsx';
import { Choose } from './Choose.tsx';
import { MenuSheet } from './MenuSheet.tsx';
import { PickFrom } from './PickFrom.tsx';

const items = ['Caja 1', 'Caja 2', 'Caja 3'].map((label, index) => ({
  value: String(index + 1),
  label,
}));

describe('los menús del celular (C2, v15-components.md § 4.3)', () => {
  appForEachTest();

  it('MenuSheet: elegir una opción cierra la hoja y hace lo suyo; la apagada dice por qué', () => {
    const onClose = vi.fn();
    const share = vi.fn();
    render(
      <MenuSheet
        title="Juan Pérez"
        subtitle="11 5555-1234"
        icon="user-round"
        onClose={onClose}
        items={[
          { label: 'Mandar por WhatsApp', icon: 'send', run: share },
          'sep',
          { label: 'Borrar', danger: true, disabled: true, small: 'Tiene ventas', run: () => {} },
        ]}
      />,
    );
    const menu = within(screen.getByRole('dialog', { name: 'Juan Pérez' })).getByRole('menu');
    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Mandar por WhatsApp' }));
    expect([onClose.mock.calls.length, share.mock.calls.length]).toEqual([1, 1]);
    const off = within(menu).getByRole('menuitem', { name: /Borrar/ }) as HTMLButtonElement;
    expect([off.disabled, within(off).getByText('Tiene ventas').localName]).toEqual([
      true,
      'small',
    ]);
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('PickFrom: la línea que explica, el buscador y la lista con «El de ahora»; elegir avisa cuál', () => {
    const onPick = vi.fn();
    const onClose = vi.fn();
    function Pick() {
      const [query, setQuery] = useState(''); // vista: lo escrito, en la prueba
      return (
        <PickFrom
          title="¿Qué caja?"
          intro="La caja donde entra la plata"
          search={{ placeholder: 'Buscá la caja', query, onQuery: setQuery }}
          items={items.filter((item) => item.label.includes(query))}
          nothing={`Nada con «${query}».`}
          current="2"
          currentLabel="El de ahora"
          onPick={onPick}
          onClose={onClose}
        />
      );
    }
    render(<Pick />);
    const sheet = screen.getByRole('dialog', { name: '¿Qué caja?' });
    expect(sheet.className).toBe('sheet');
    expect(within(sheet).getByText('La caja donde entra la plata').className).toBe('t-body');
    expect(within(sheet).getByRole('menuitem', { name: /Caja 2/ }).textContent).toBe(
      'Caja 2El de ahora',
    );
    const box = within(sheet).getByPlaceholderText('Buscá la caja');
    expect(box.parentElement?.className).toBe('search');
    fireEvent.input(box, { target: { value: 'Mostrador' } });
    expect(within(sheet).getByText('Nada con «Mostrador».').className).toBe('t-detail');
    fireEvent.input(box, { target: { value: '3' } });
    fireEvent.click(within(sheet).getByRole('menuitem', { name: 'Caja 3' }));
    expect([onClose.mock.calls.length, onPick.mock.calls]).toEqual([1, [['3']]]);
  });

  it('PickFrom con muchas, sin buscador: más alta', () => {
    const many = Array.from({ length: 8 }, (_, index) => ({
      value: `${index}`,
      label: `Lista ${index}`,
      small: 'Mayorista',
      icon: 'list' as const,
      end: <span>›</span>,
    }));
    render(<PickFrom title="Lista" items={many} nothing="" onPick={() => {}} onClose={() => {}} />);
    expect(screen.getByRole('dialog').className).toBe('sheet tall');
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('Choose: la de ahora con «Ahora»; otra avisa su valor, la de ahora solo cierra', () => {
    const onPick = vi.fn();
    const onClose = vi.fn();
    render(
      <Choose
        title="Redondeo"
        options={[
          { value: '10', label: 'A $ 10' },
          { value: '100', label: 'A $ 100', small: 'Lo de siempre' },
        ]}
        current="10"
        currentLabel="Ahora"
        onPick={onPick}
        onClose={onClose}
      />,
    );
    const now = screen.getByRole('menuitem', { name: /Ahora/ });
    expect(now.querySelector('.pill')?.className).toBe('pill pine');
    fireEvent.click(now);
    fireEvent.click(screen.getByRole('menuitem', { name: /A \$ 100/ }));
    expect([onClose.mock.calls.length, onPick.mock.calls]).toEqual([2, [['100']]]);
  });

  it('AskQty: el número grande con su unidad, el error en el lugar, la cuenta, y «Cancelar» y la acción', () => {
    const onInput = vi.fn();
    const onOk = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(
      <AskQty
        title="Cantidad"
        subtitle="Clavo 2″"
        top={<p>Hay 40</p>}
        label="Cuántos"
        unit="un."
        whole
        value="3"
        onInput={onInput}
        help="Hasta 40"
        calc={<p>$ 300</p>}
        extra={<p>Lo de abajo</p>}
        ok="Agregar 3"
        cancel="Cancelar"
        onOk={onOk}
        onClose={onClose}
      />,
    );
    const box = screen.getByRole('textbox', { name: 'Cuántos' });
    expect([box.className, box.getAttribute('inputmode')]).toEqual(['input num', 'numeric']);
    expect(box.nextElementSibling?.className).toBe('unit');
    expect(screen.getByText('Hasta 40').className).toBe('help');
    fireEvent.input(box, { target: { value: '50' } });
    expect(onInput).toHaveBeenCalledWith('50');
    rerender(
      <AskQty
        title="Peso"
        icon="scale"
        tone="urgent"
        label="Cuántos kilos"
        unit="kg"
        value="50"
        onInput={onInput}
        error="Hay 40"
        ok="Agregar"
        cancel="Cancelar"
        onOk={onOk}
        onClose={onClose}
      />,
    );
    const kilos = screen.getByRole('textbox', { name: 'Cuántos kilos' });
    expect([kilos.className, kilos.getAttribute('inputmode')]).toEqual([
      'input num is-invalid',
      'decimal',
    ]);
    expect(screen.getByRole('alert').className).toBe('error-text');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect([onOk.mock.calls.length, onClose.mock.calls.length]).toEqual([1, 1]);
  });
});
