import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Check } from './check/Check.tsx';
import { Switch } from './check/Switch.tsx';
import { Qty } from './qty/Qty.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const box = (name: string) => screen.getByRole('textbox', { name }) as HTMLInputElement;

afterEach(() => {
  vi.unstubAllGlobals();
  shortcutHints.set({});
});

describe('la tilde, la llave y la cantidad de la 1.5 (C5, v15-components.md § 4.6)', () => {
  it('Check: la tilde y la opción, con el detalle debajo o sin texto; avisa si quedó tildada', () => {
    const onChange = vi.fn();
    render(
      <>
        <Check checked={false} onChange={onChange}>
          Hecho
        </Check>
        <Check checked radio name="sup" onChange={onChange} detail=" · compra N.º 12">
          Bulonera
        </Check>
        <Check checked={false} label="Tildar" className="tb-chk" disabled onChange={onChange} />
      </>,
    );
    const done = screen.getByRole('checkbox', { name: 'Hecho' });
    expect(classOf(done.parentElement)).toBe('check');
    fireEvent.click(done);
    expect(onChange).toHaveBeenCalledWith(true);
    const supplier = screen.getByRole('radio', { name: 'Bulonera · compra N.º 12' });
    expect((supplier as HTMLInputElement).checked).toBe(true);
    expect(classOf(screen.getByText('Bulonera'))).toBe('t-row');
    expect(classOf(screen.getByText('· compra N.º 12'))).toBe('t-detail');
    const tick = screen.getByRole('checkbox', { name: 'Tildar' });
    expect(classOf(tick.parentElement)).toBe('check tb-chk');
    expect((tick as HTMLInputElement).disabled).toBe(true);
  });

  it('Switch: la llave apretable con su nombre y su letra, o solo el dibujo dentro de otro botón', () => {
    shortcutHints.set({ devices: { motion: 'A' } });
    const onPress = vi.fn();
    const { container } = render(
      <>
        <Switch
          on
          label="Animaciones"
          shortcut={{ screen: 'devices', command: 'motion' }}
          onPress={onPress}
        />
        <Switch on={false} />
      </>,
    );
    const motion = screen.getByRole('switch', { name: 'Animaciones' });
    expect(classOf(motion)).toBe('switch is-on');
    expect(motion.getAttribute('aria-checked')).toBe('true');
    expect(motion.textContent).toBe('A');
    fireEvent.click(motion);
    expect(onPress).toHaveBeenCalledOnce();
    const drawn = container.querySelector('span.switch');
    expect(classOf(drawn)).toBe('switch');
    expect(drawn?.getAttribute('aria-hidden')).toBe('true');
  });

  it('Switch en el celular: sin la letra', () => {
    stubMedia(narrowOnly);
    shortcutHints.set({ devices: { motion: 'A' } });
    render(
      <Switch
        on={false}
        label="Animaciones"
        shortcut={{ screen: 'devices', command: 'motion' }}
        onPress={() => {}}
      />,
    );
    expect(screen.getByRole('switch', { name: 'Animaciones' }).textContent).toBe('');
  });

  it('Qty: «menos», la caja, la unidad y «más»; avisa cada uno, y lo escrito y lo que quedó', () => {
    const less = vi.fn();
    const more = vi.fn();
    const onInput = vi.fn();
    const onBlur = vi.fn();
    render(
      <Qty
        value="0,35"
        label="Cantidad"
        unit="kg"
        less={{ label: 'Uno menos', onPress: less }}
        more={{ label: 'Uno más', onPress: more }}
        invalid
        onInput={onInput}
        onBlur={onBlur}
      />,
    );
    const amount = box('Cantidad');
    expect(classOf(amount)).toBe('num');
    expect(amount.inputMode).toBe('decimal');
    expect(classOf(amount.parentElement)).toBe('qty is-invalid');
    expect(amount.parentElement?.localName).toBe('div');
    expect(classOf(screen.getByText('kg'))).toBe('unit');
    fireEvent.click(screen.getByRole('button', { name: 'Uno menos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Uno más' }));
    expect([less.mock.calls.length, more.mock.calls.length]).toEqual([1, 1]);
    fireEvent.input(amount, { target: { value: '1' } });
    expect(onInput).toHaveBeenCalledWith('1');
    fireEvent.blur(amount);
    expect(onBlur).toHaveBeenCalledWith('1');
  });

  it('Qty en una celda: el span, sin botones; apagada, no se toca', () => {
    render(
      <>
        <Qty value="3" label="Cuántos" inline inputMode="numeric" className="sa-fq" />
        <Qty
          value="2"
          label="Cuántas vuelven"
          disabled
          readOnly
          less={{ label: 'Menos', onPress: () => {} }}
        />
      </>,
    );
    const many = box('Cuántos');
    expect(classOf(many.parentElement)).toBe('qty sa-fq');
    expect(many.parentElement?.localName).toBe('span');
    expect(many.inputMode).toBe('numeric');
    fireEvent.input(many, { target: { value: '4' } });
    fireEvent.blur(many);
    expect(screen.queryAllByRole('button')).toHaveLength(1);
    expect(classOf(box('Cuántas vuelven').parentElement)).toBe('qty is-disabled');
    expect((screen.getByRole('button', { name: 'Menos' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});
