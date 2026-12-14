import { fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../platform/view/shortcut-hints.ts';
import { narrowOnly, stubMedia } from '../../../testing/media.ts';
import { Chip, Chips } from './chip/Chip.tsx';
import { Field } from './field/Field.tsx';
import { PickButton } from './pick-button/PickButton.tsx';
import { Search } from './search/Search.tsx';
import { Segmented } from './segmented/Segmented.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');

afterEach(() => {
  vi.unstubAllGlobals();
  shortcutHints.set({});
});

describe('el buscador y los filtros de la 1.5 (C5, v15-components.md § 4.6)', () => {
  it('Search: la lupa, la caja con su nombre, la tecla que se ve y la letra; avisa lo escrito', () => {
    shortcutHints.set({ sale: { search: 'B' } });
    const onInput = vi.fn();
    render(
      <Search
        value=""
        label="Buscar un producto"
        placeholder="Buscá o escaneá un producto"
        size="lg"
        hint="Enter"
        shortcut={{ screen: 'sale', command: 'search' }}
        onInput={onInput}
      >
        <span class="copy-note">Copiado</span>
      </Search>,
    );
    const box = screen.getByRole('searchbox', { name: 'Buscar un producto' }) as HTMLInputElement;
    const search = box.parentElement as HTMLElement;
    expect(search.localName).toBe('label');
    expect(classOf(search)).toBe('search lg');
    expect(search.getAttribute('for')).toBe(box.id);
    expect([...search.children].map((child) => classOf(child))).toEqual([
      'icon',
      null,
      'hint',
      'copy-note',
      'key',
    ]);
    expect(box.placeholder).toBe('Buscá o escaneá un producto');
    fireEvent.input(box, { target: { value: 'martillo' } });
    expect(onInput).toHaveBeenCalledWith('martillo');
  });

  it('Search en el celular: la cruz solo con algo escrito y el botón de adentro, sin teclas; avisa cada uno', () => {
    stubMedia(narrowOnly);
    shortcutHints.set({ sale: { search: 'B' } });
    const clear = vi.fn();
    const photo = vi.fn();
    const props = {
      label: 'Buscá o escaneá',
      onInput: () => {},
      hint: 'Enter',
      shortcut: { screen: 'sale', command: 'search' },
      clear: { label: 'Borrar', onPress: clear },
      action: { icon: 'camera' as const, label: 'Buscar con una foto', onPress: photo, off: true },
    };
    const { rerender } = render(<Search {...props} value="" />);
    const box = screen.getByRole('searchbox', { name: 'Buscá o escaneá' }) as HTMLInputElement;
    expect(box.placeholder).toBe('Buscá o escaneá');
    expect(screen.queryByRole('button', { name: 'Borrar' })).toBeNull();
    expect(screen.queryByText('Enter')).toBeNull();
    expect(screen.queryByText('B')).toBeNull();
    const camera = screen.getByRole('button', { name: 'Buscar con una foto' });
    expect(classOf(camera)).toBe('in-btn is-off');
    fireEvent.click(camera);
    expect(photo).toHaveBeenCalledOnce();
    rerender(<Search {...props} value="tornillo" icon="search-x" iconSize="s" />);
    const cross = screen.getByRole('button', { name: 'Borrar' });
    expect(classOf(cross)).toBe('clear');
    fireEvent.click(cross);
    expect(clear).toHaveBeenCalledOnce();
    expect(classOf(box.previousElementSibling)).toBe('icon-s');
  });

  it('Search: lo buscado, privado, y las marcas del teclado (T196): el cursor al abrir, la / y Esc', () => {
    const props = { value: '', label: 'Buscar a una persona', onInput: () => {} };
    const { rerender } = render(<Search {...props} />);
    const box = screen.getByRole('searchbox', { name: 'Buscar a una persona' });
    const marks = () =>
      ['data-autofocus', 'data-slash', 'data-clear'].filter((one) => box.hasAttribute(one));
    expect(marks()).toEqual([]);
    expect(box.parentElement?.hasAttribute('data-private')).toBe(false);
    rerender(<Search {...props} private keys={{ autofocus: true, slash: true, clear: true }} />);
    expect(marks()).toEqual(['data-autofocus', 'data-slash', 'data-clear']);
    expect(box.parentElement?.hasAttribute('data-private')).toBe(true);
  });

  it('Search en el celular: el cursor no arranca en la caja, así el teclado no tapa la pantalla', () => {
    stubMedia(narrowOnly);
    render(
      <Search
        value=""
        label="Buscar a una persona"
        onInput={() => {}}
        keys={{ autofocus: true, slash: true }}
      />,
    );
    const box = screen.getByRole('searchbox', { name: 'Buscar a una persona' });
    expect(box.hasAttribute('data-autofocus')).toBe(false);
    expect(box.hasAttribute('data-slash')).toBe(true);
  });

  it('Chip y Chips: elegido, con el ícono, cuántos hay y la letra; avisa que se tocó', () => {
    shortcutHints.set({ stock: { low: 'J' } });
    const onPress = vi.fn();
    render(
      <Chips>
        <Chip selected count={48} onPress={onPress}>
          Todo
        </Chip>
        <Chip
          icon="clock"
          className="st-chip"
          shortcut={{ screen: 'stock', command: 'low' }}
          onPress={onPress}
        >
          Bajo
        </Chip>
      </Chips>,
    );
    const all = screen.getByRole('button', { name: 'Todo 48', pressed: true });
    expect(classOf(all)).toBe('chip is-selected');
    expect(classOf(all.parentElement)).toBe('chips');
    expect(classOf(screen.getByText('48'))).toBe('n');
    const low = screen.getByRole('button', { name: 'Bajo', pressed: false });
    expect(classOf(low)).toBe('chip st-chip');
    expect(classOf(low.firstElementChild)).toBe('icon-s');
    fireEvent.click(low);
    expect(onPress).toHaveBeenCalledOnce();
  });

  it('Chip en el celular: sin la letra', () => {
    stubMedia(narrowOnly);
    shortcutHints.set({ stock: { low: 'J' } });
    render(
      <Chip shortcut={{ screen: 'stock', command: 'low' }} onPress={() => {}}>
        Bajo
      </Chip>,
    );
    expect(screen.getByRole('button', { name: 'Bajo' })).toBeTruthy();
  });

  it('Segmented: la elegida, con su ícono, cuántos hay y su letra; avisa la que se elige y la que se mira', () => {
    shortcutHints.set({ tickets: { done: '2' } });
    const onChoose = vi.fn();
    const onLook = vi.fn();
    render(
      <Segmented
        block
        className="period-seg"
        options={[
          { value: 'todo', label: 'Por revisar', selected: true, count: 4 },
          {
            value: 'done',
            label: 'Revisados',
            selected: false,
            icon: 'check',
            shortcut: { screen: 'tickets', command: 'done' },
          },
        ]}
        onChoose={onChoose}
        onLook={onLook}
      />,
    );
    const todo = screen.getByRole('button', { name: 'Por revisar 4', pressed: true });
    expect(classOf(todo)).toBe('is-selected');
    expect(classOf(todo.parentElement)).toBe('segmented block period-seg');
    expect(classOf(screen.getByText('4'))).toBe('count');
    const done = screen.getByRole('button', { name: 'Revisados', pressed: false });
    expect(classOf(done)).toBeNull();
    expect(classOf(done.firstElementChild)).toBe('icon-s');
    fireEvent.mouseEnter(done);
    fireEvent.mouseLeave(done);
    fireEvent.focus(todo);
    fireEvent.blur(todo);
    expect(onLook.mock.calls).toEqual([['done'], [undefined], ['todo'], [undefined]]);
    fireEvent.click(done);
    expect(onChoose).toHaveBeenCalledWith('done');
  });

  it('Segmented sin poder cambiarlo, sin mirar y en el celular: apagado y sin letras', () => {
    stubMedia(narrowOnly);
    shortcutHints.set({ admin: { six: 'S' } });
    const onChoose = vi.fn();
    render(
      <Segmented
        disabled
        options={[
          { value: 6, label: '6', selected: true, shortcut: { screen: 'admin', command: 'six' } },
          { value: 8, label: '8', selected: false },
        ]}
        onChoose={onChoose}
      />,
    );
    const six = screen.getByRole('button', { name: '6' }) as HTMLButtonElement;
    expect(classOf(six.parentElement)).toBe('segmented');
    expect(six.disabled).toBe(true);
    fireEvent.mouseEnter(six);
  });

  it('PickButton: lo elegido con la flecha, nombrado por su rótulo; avisa que se tocó', () => {
    const onPress = vi.fn();
    render(
      <>
        <Field label="Redondeo" group>
          <PickButton icon="clock" onPress={onPress}>
            $ 1.000
          </PickButton>
        </Field>
        <PickButton size="sm" className="grow" disabled onPress={onPress}>
          24 horas
        </PickButton>
      </>,
    );
    const rounding = screen.getByRole('button', { name: 'Redondeo $ 1.000' });
    expect(classOf(rounding)).toBe('pick-btn');
    expect([...rounding.children].map((child) => classOf(child))).toEqual([
      'icon-s',
      'grow',
      'icon-s',
    ]);
    fireEvent.click(rounding);
    expect(onPress).toHaveBeenCalledOnce();
    const hours = screen.getByRole('button', { name: '24 horas' }) as HTMLButtonElement;
    expect(classOf(hours)).toBe('pick-btn sm grow');
    expect(hours.disabled).toBe(true);
    expect(hours.querySelectorAll('svg')).toHaveLength(0);
  });
});
