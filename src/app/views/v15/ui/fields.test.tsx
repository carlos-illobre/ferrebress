import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Field } from './field/Field.tsx';
import { Input } from './field/Input.tsx';
import { InputGroup } from './field/InputGroup.tsx';
import { Select } from './field/Select.tsx';
import { Textarea } from './field/Textarea.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const box = (name: string) => screen.getByRole('textbox', { name }) as HTMLInputElement;

afterEach(() => {
  vi.unstubAllGlobals();
  shortcutHints.set({});
});

describe('los campos de la 1.5 (C5, v15-components.md § 4.6)', () => {
  it('Field: el rótulo nombra la caja, con «(opcional)», la letra con Alt, la ayuda y el error en el lugar', () => {
    shortcutHints.set({ product: { name: 'D' } });
    render(
      <Field
        label="Precio"
        optional="(opcional)"
        shortcut={{ screen: 'product', command: 'name' }}
        help="Como lo cobra el que vende."
        error="Va un número, por ejemplo 4.500"
      >
        <Input value="abc" numeric />
      </Field>,
    );
    const price = box('Precio (opcional)');
    const field = price.parentElement as HTMLElement;
    expect(classOf(field)).toBe('field');
    expect(classOf(price)).toBe('input num is-invalid');
    expect(price.getAttribute('aria-invalid')).toBe('true');
    expect(classOf(screen.getByText('(opcional)'))).toBe('optional');
    expect(classOf(screen.getByText('D'))).toBe('key');
    expect(screen.getByText('Como lo cobra el que vende.').id).toBe(
      price.getAttribute('aria-describedby')?.split(' ')[0],
    );
    const error = screen.getByText('Va un número, por ejemplo 4.500');
    expect(classOf(error)).toBe('error-text');
    expect(classOf(error.querySelector('svg'))).toBe('icon-s');
    expect(price.getAttribute('aria-describedby')?.split(' ')[1]).toBe(error.id);
  });

  it('Field: sin ayuda ni error, la caja no dice nada de más; en el celular no lleva la letra', () => {
    stubMedia(narrowOnly);
    shortcutHints.set({ product: { name: 'D' } });
    render(
      <Field label="Descripción" shortcut={{ screen: 'product', command: 'name' }}>
        <Input value="" />
      </Field>,
    );
    const name = box('Descripción');
    expect(name.getAttribute('aria-describedby')).toBeNull();
    expect(name.getAttribute('aria-invalid')).toBeNull();
    expect(screen.queryByText('D')).toBeNull();
  });

  it('Field de un grupo: el rótulo es un span.label, no el de una caja', () => {
    render(
      <Field label="Logo" group>
        <button type="button">Elegir</button>
      </Field>,
    );
    expect(screen.getByText('Logo').localName).toBe('span');
    expect(classOf(screen.getByText('Logo'))).toBe('label');
  });

  it('Input: suelta se nombra sola, con su tamaño y lo que le suma la maqueta; avisa lo escrito y lo que quedó', () => {
    const onInput = vi.fn();
    const onBlur = vi.fn();
    render(
      <Input
        value="30"
        label="Días para recordar"
        size="lg"
        className="wide"
        inputMode="numeric"
        commit
        onInput={onInput}
        onBlur={onBlur}
      />,
    );
    const days = box('Días para recordar');
    expect(classOf(days)).toBe('input lg wide');
    expect(days.dataset.commit).toBe('');
    fireEvent.input(days, { target: { value: '45' } });
    expect(onInput).toHaveBeenCalledWith('45');
    fireEvent.blur(days);
    expect(onBlur).toHaveBeenCalledWith('45');
  });

  it('Input: lo que no vale, en rojo también suelta; de solo leer y sin avisos, no se rompe', () => {
    render(<Input value="hola" label="WhatsApp de" invalid readOnly />);
    const phone = box('WhatsApp de');
    expect(classOf(phone)).toBe('input is-invalid');
    expect(phone.readOnly).toBe(true);
    fireEvent.input(phone, { target: { value: 'x' } });
    fireEvent.blur(phone);
  });

  it('InputGroup: «$» antes, «%» después, y el rojo y el tamaño en el grupo; avisa como la caja', () => {
    const onInput = vi.fn();
    render(
      <>
        <Field label="Precio" error="Va un número">
          <InputGroup value="abc" affix="$" numeric size="lg" wide onInput={onInput} />
        </Field>
        <InputGroup value="25" affixEnd="%" label="Margen" />
      </>,
    );
    const price = box('Precio');
    expect(classOf(price)).toBe('input num');
    expect(classOf(price.parentElement)).toBe('input-group lg wide is-invalid');
    expect(classOf(price.previousElementSibling)).toBe('affix');
    expect(price.getAttribute('aria-invalid')).toBe('true');
    fireEvent.input(price, { target: { value: '4500' } });
    expect(onInput).toHaveBeenCalledWith('4500');
    const margin = box('Margen');
    expect(classOf(margin)).toBe('input');
    expect(classOf(margin.parentElement)).toBe('input-group');
    expect(classOf(margin.nextElementSibling)).toBe('affix end');
  });

  it('Select: las opciones del modelo, la elegida y, sin ninguna, la primera vacía; avisa la que se elige', () => {
    const onChange = vi.fn();
    const options = [
      { value: 'ri', label: 'Responsable inscripto' },
      { value: 'mt', label: 'Monotributo' },
    ];
    const { rerender } = render(
      <Field label="Condición frente al IVA">
        <Select options={options} value={undefined} placeholder="Elegila" onChange={onChange} />
      </Field>,
    );
    const vat = screen.getByRole('combobox', {
      name: 'Condición frente al IVA',
    }) as HTMLSelectElement;
    expect(classOf(vat)).toBe('select');
    expect(vat.options[0]?.text).toBe('Elegila');
    fireEvent.change(vat, { target: { value: 'mt' } });
    expect(onChange).toHaveBeenCalledWith('mt');
    rerender(<Select options={options} value="ri" label="IVA" disabled onChange={onChange} />);
    const chosen = screen.getByRole('combobox', { name: 'IVA' }) as HTMLSelectElement;
    expect([...chosen.options].map((option) => option.text)).toEqual([
      'Responsable inscripto',
      'Monotributo',
    ]);
    expect(chosen.value).toBe('ri');
    expect(chosen.disabled).toBe(true);
  });

  it('Textarea: el texto largo, en rojo si no vale; avisa lo escrito y lo que quedó', () => {
    const onInput = vi.fn();
    const onBlur = vi.fn();
    render(
      <>
        <Field label="Qué pasó" error="Contalo en una línea por lo menos">
          <Textarea value="" onInput={onInput} onBlur={onBlur} />
        </Field>
        <Textarea value="Nota" label="Nota" readOnly />
      </>,
    );
    const what = box('Qué pasó');
    expect(classOf(what)).toBe('textarea is-invalid');
    fireEvent.input(what, { target: { value: 'Se rompió' } });
    expect(onInput).toHaveBeenCalledWith('Se rompió');
    fireEvent.blur(what);
    expect(onBlur).toHaveBeenCalledWith('Se rompió');
    const note = box('Nota');
    expect(classOf(note)).toBe('textarea');
    fireEvent.input(note, { target: { value: 'x' } });
    fireEvent.blur(note);
  });
});
