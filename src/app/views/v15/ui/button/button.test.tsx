import { act, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutHints } from '../../../../platform/view/shortcut-hints.ts';
import { later } from '../../../../testing/later.ts';
import { narrowOnly, stubMedia } from '../../../../testing/media.ts';
import { Hint } from '../key/Hint.tsx';
import { Key } from '../key/Key.tsx';
import { Button } from './Button.tsx';

const none = () => {};
const classOf = (element: Element | null | undefined) => element?.getAttribute('class');
const button = (name: string) => screen.getByRole('button', { name });

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  shortcutHints.set({});
});

describe('el botón y las teclas de la 1.5 (C1, v15-components.md § 4.1)', () => {
  it('Key: la letra con Alt, fuera del nombre de lo que marca, con su alcance; sin letra, nada', () => {
    const { container } = render(
      <>
        <Key letter="c" />
        <Key letter="V" scope="menu" />
        <Key letter="R" scope="groups" />
        <Key letter={undefined} />
      </>,
    );
    const keys = [...container.querySelectorAll('span')];
    expect(keys.map((key) => [classOf(key), key.dataset.scope, key.textContent])).toEqual([
      ['key', 'screen', 'C'],
      ['key', 'menu', 'V'],
      ['key', 'groups', 'R'],
    ]);
    expect(keys.every((key) => key.getAttribute('aria-hidden') === 'true')).toBe(true);
  });
  it('Hint: la tecla que se ve siempre, con el texto que le dan', () => {
    render(<Hint>Esc</Hint>);
    expect(classOf(screen.getByText('Esc'))).toBe('hint');
  });
  it('Button: el aspecto, el tamaño y lo que suma la maqueta, como clases de la maqueta', () => {
    render(
      <>
        <Button doing="Cobrando" onPress={none} look="primary" size="lg" icon="banknote">
          Cobrar
        </Button>
        <Button doing="Escaneando" onPress={none} look="dark" block>
          Escanear
        </Button>
        <Button doing="Borrando" onPress={none} look="danger-strong" size="sm" className="grow">
          Borrar
        </Button>
        <Button doing="Quitando" onPress={none} look="soft" wrap sub="Sigue debiendo">
          Quitar
        </Button>
        <Button doing="Guardando" onPress={none}>
          Guardar
        </Button>
      </>,
    );
    expect(classOf(button('Cobrar'))).toBe('btn btn-primary lg');
    expect(button('Cobrar').hasAttribute('data-primary')).toBe(true);
    expect(classOf(button('Cobrar').querySelector('svg'))).toBe('icon-s');
    expect(classOf(button('Escanear'))).toBe('btn btn-dark block');
    expect(classOf(button('Borrar'))).toBe('btn btn-danger strong sm grow');
    expect(classOf(button('Quitar Sigue debiendo'))).toBe('btn btn-soft wrap');
    expect(classOf(screen.getByText('Sigue debiendo'))).toBe('sub');
    expect(classOf(button('Guardar'))).toBe('btn');
    expect(button('Guardar').hasAttribute('data-primary')).toBe(false);
  });
  it('Button: solo el ícono lleva su nombre; avisa que se tocó, cierra su capa y se apaga', () => {
    const onPress = vi.fn();
    render(
      <>
        <Button doing="Abriendo" onPress={onPress} icon="ellipsis" label="Más" />
        <Button doing="Abriendo" onPress={none} icon="ellipsis" label="Menos" size="sm" />
        <Button doing="Cerrando" onPress={none} look="plain" closes>
          Cancelar
        </Button>
        <Button doing="Borrando" onPress={none} disabled>
          Apagado
        </Button>
      </>,
    );
    expect(classOf(button('Más'))).toBe('btn btn-icon');
    expect(classOf(button('Más').querySelector('svg'))).toBe('icon');
    expect(classOf(button('Menos').querySelector('svg'))).toBe('icon-s');
    fireEvent.click(button('Más'));
    expect(onPress).toHaveBeenCalledOnce();
    expect(button('Cancelar').hasAttribute('data-close')).toBe(true);
    expect((button('Apagado') as HTMLButtonElement).disabled).toBe(true);
  });
  it('Button, 00 · R7.2, E41: pasados 300 ms muestra la ruedita y no se vuelve a tocar', async () => {
    vi.useFakeTimers();
    const onPress = vi.fn(() => new Promise((resolve) => setTimeout(resolve, 1000)));
    render(
      <Button doing="Mandando" onPress={onPress}>
        Mandar
      </Button>,
    );
    fireEvent.click(button('Mandar'));
    await later(300);
    expect(classOf(button('Mandar'))).toBe('btn is-busy');
    expect(button('Mandar').getAttribute('aria-busy')).toBe('true');
    expect(classOf(button('Mandar').lastElementChild)).toBe('spinner');
    fireEvent.click(button('Mandar'));
    await later(700);
    expect(onPress).toHaveBeenCalledOnce();
    expect(classOf(button('Mandar'))).toBe('btn');
    expect(button('Mandar').querySelector('.spinner')).toBeNull();
  });
  it('Button, 00 · R7.3, E42: pasado un segundo dice al lado qué hace y, al terminar, «Listo» un instante', async () => {
    vi.useFakeTimers();
    let finish = () => {};
    const { container } = render(
      <Button doing="Mandando" onPress={() => new Promise<void>((resolve) => (finish = resolve))}>
        Mandar
      </Button>,
    );
    fireEvent.click(button('Mandar'));
    await later(999);
    expect(screen.queryByRole('status')).toBeNull();
    await later(1);
    const note = button('Mandar').nextElementSibling;
    expect([classOf(note), note?.getAttribute('role'), note?.textContent]).toEqual([
      'progress-note fade-in',
      'status',
      'Mandando',
    ]);
    expect(classOf(note?.firstElementChild)).toBe('spinner');
    await act(async () => finish());
    await later(0);
    expect(screen.getByRole('status').textContent).toBe('Listo');
    expect(classOf(screen.getByRole('status').firstElementChild)).toBe('icon-s');
    await later(700);
    expect(container.querySelector('.progress-note')).toBeNull();
  });
  it('Button: la letra del atajo, solo si la capa de los atajos la puso, y la tecla que se ve siempre', () => {
    const shortcut = { screen: 'stock', command: 'adjust' };
    const shown = () => (
      <Button doing="Ajustando" onPress={none} shortcut={shortcut} hint="Enter">
        Ajustar
      </Button>
    );
    const { rerender } = render(shown());
    expect(button('Ajustar').querySelector('.key')).toBeNull();
    shortcutHints.set({ stock: { adjust: 'J' } });
    rerender(shown());
    const key = button('Ajustar').querySelector('.key') as HTMLElement;
    expect([key.textContent, key.dataset.scope]).toEqual(['J', 'screen']);
    expect(button('Ajustar').querySelector('.hint')?.textContent).toBe('Enter');
  });
  it('Button, 00 · R2: en el celular no dibuja teclas y el ícono es el de 20', () => {
    stubMedia(narrowOnly);
    shortcutHints.set({ stock: { adjust: 'J' } });
    render(
      <Button
        doing="Ajustando"
        onPress={none}
        icon="plus"
        shortcut={{ screen: 'stock', command: 'adjust' }}
        hint="Enter"
      >
        Ajustar
      </Button>,
    );
    expect(button('Ajustar').querySelector('.key, .hint')).toBeNull();
    expect(classOf(button('Ajustar').querySelector('svg'))).toBe('icon');
  });
});
