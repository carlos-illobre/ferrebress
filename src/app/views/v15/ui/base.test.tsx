import { formatExact } from '@ferrebress/shared/money/format';
import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Avatar, Avatars } from './figure/Avatar.tsx';
import { Meter } from './figure/Meter.tsx';
import { Thumb } from './figure/Thumb.tsx';
import { Tile } from './figure/Tile.tsx';
import { TypeIco } from './figure/TypeIco.tsx';
import { Icon } from './icon/Icon.tsx';
import { ProgressNote } from './loading/ProgressNote.tsx';
import { Skeleton } from './loading/Skeleton.tsx';
import { Spinner } from './loading/Spinner.tsx';
import { Money } from './money/Money.tsx';
import { Count } from './pill/Count.tsx';
import { Dot } from './pill/Dot.tsx';
import { Pill, Pills } from './pill/Pill.tsx';
import { Soon } from './pill/Soon.tsx';

const classOf = (element: Element | null | undefined) => element?.getAttribute('class');

describe('la base de la biblioteca de la 1.5 (C1, v15-components.md § 4.1)', () => {
  it('Icon: el <svg> de la maqueta, decorativo, con la clase de su tamaño y la que le suma la maqueta', () => {
    const { container } = render(
      <>
        <Icon name="check" />
        <Icon name="check" size="m" />
        <Icon name="check" size="s" />
        <Icon name="check" size="xl" className="chev" />
      </>,
    );
    const svgs = [...container.querySelectorAll('svg')];
    expect(svgs.map(classOf)).toEqual(['icon', 'icon', 'icon-s', 'icon-xl chev']);
    expect(svgs.every((svg) => svg.getAttribute('aria-hidden') === 'true')).toBe(true);
  });
  it('Pill y Pills: el tono, el tamaño, el ícono chico y lo que suma la maqueta', () => {
    render(
      <Pills>
        <Pill>Neutra</Pill>
        <Pill tone="outline" icon="cloud-off" className="unsent">
          Sin mandar
        </Pill>
        <Pill tone="urgent" size="sm">
          En revisión
        </Pill>
      </Pills>,
    );
    expect(classOf(screen.getByText('Neutra'))).toBe('pill');
    expect(classOf(screen.getByText('Neutra').parentElement)).toBe('pills');
    expect(screen.getByText('Neutra').parentElement?.localName).toBe('div');
    expect(classOf(screen.getByText('Sin mandar'))).toBe('pill outline unsent');
    expect(classOf(screen.getByText('Sin mandar').querySelector('svg'))).toBe('icon-s');
    expect(classOf(screen.getByText('En revisión'))).toBe('pill urgent sm');
  });
  it('Pills en un renglón del celular: un span', () => {
    render(
      <Pills inline>
        <Pill tone="error">Stock bajo</Pill>
      </Pills>,
    );
    expect(screen.getByText('Stock bajo').parentElement?.localName).toBe('span');
  });
  it('Count, Dot y Soon: el número, la luz y «Pronto»', () => {
    const { container } = render(
      <>
        <Count>12</Count>
        <Count strong>4</Count>
        <Dot />
        <Dot tone="success" live />
        <Soon>Pronto</Soon>
      </>,
    );
    expect(classOf(screen.getByText('12'))).toBe('count');
    expect(classOf(screen.getByText('4'))).toBe('count strong');
    const dots = [...container.querySelectorAll('[aria-hidden]')];
    expect(dots.map(classOf)).toEqual(['dot', 'dot success live']);
    expect(classOf(screen.getByText('Pronto'))).toBe('soon');
  });
  it('Thumb: la foto o, sin foto, el ícono; Avatar: las iniciales o el ícono, juntos en Avatars', () => {
    const { container } = render(
      <>
        <Thumb photo="/martillo.webp" size="lg" />
        <Thumb />
        <Thumb icon="tag" size="sm" />
        <Avatars>
          <Avatar initials="CR" size="xs" tone="pine" name="Carlos Ruiz" />
          <Avatar icon="users" />
        </Avatars>
      </>,
    );
    const thumbs = [...container.querySelectorAll('.thumb')];
    expect(thumbs.map(classOf)).toEqual(['thumb lg', 'thumb', 'thumb sm']);
    expect(thumbs[0]?.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(thumbs[1]?.querySelector('svg')).toBeTruthy();
    const avatars = container.querySelector('.avatars') as HTMLElement;
    expect([...avatars.children].map(classOf)).toEqual(['avatar xs pine', 'avatar']);
    expect(avatars.children[0]?.textContent).toBe('CR');
    // El nombre entero, al pasar el mouse; sin nombre, nada.
    expect(avatars.children[0]?.getAttribute('title')).toBe('Carlos Ruiz');
    expect(avatars.children[1]?.hasAttribute('title')).toBe(false);
    expect(classOf(avatars.children[1]?.querySelector('svg'))).toBe('icon-s');
  });
  it('Tile, TypeIco y Meter: el ícono en su cuadro, el del tipo y la barra que llena el modelo', () => {
    const { container } = render(
      <>
        <Tile icon="users" />
        <Tile icon="shield" size="lg" tone="danger" iconSize="l" />
        <TypeIco icon="pencil" />
        <TypeIco icon="pencil" large tone="amber" iconSize="s" />
        <Meter part={0.623} />
        <Meter part={1} tone="urgent" inline />
      </>,
    );
    const shown = [...container.children];
    expect(shown.map(classOf)).toEqual([
      'tile',
      'tile lg danger',
      'type-ico',
      'type-ico lg amber',
      'meter',
      'meter urgent',
    ]);
    expect(classOf(shown[1]?.querySelector('svg'))).toBe('icon-l');
    expect(classOf(shown[3]?.querySelector('svg'))).toBe('icon-s');
    expect(shown[4]?.localName).toBe('div');
    expect(shown[4]?.querySelector('b')?.getAttribute('style')).toContain('width: 62%');
    expect(shown[5]?.localName).toBe('span');
    expect(shown[5]?.querySelector('b')?.getAttribute('style')).toContain('width: 100%');
  });
  it('Skeleton, Spinner y ProgressNote: lo que carga, la ruedita y lo que se está haciendo', () => {
    const { container } = render(
      <>
        <Skeleton height="18px" width="60%" />
        <Skeleton height="60px" radius="16px" inline />
        <Spinner />
        <ProgressNote>Buscando en el padrón…</ProgressNote>
      </>,
    );
    const [block, line, spinner] = [...container.children] as HTMLElement[];
    expect([block?.localName, classOf(block)]).toEqual(['div', 'skeleton']);
    expect([block?.style.height, block?.style.width]).toEqual(['18px', '60%']);
    expect([line?.localName, line?.style.borderRadius]).toEqual(['span', '16px']);
    expect([classOf(spinner), spinner?.style.width]).toEqual(['spinner', '']);
    const note = screen.getByRole('status');
    expect(note.textContent).toBe('Buscando en el padrón…');
    expect(classOf(note)).toBe('progress-note fade-in');
    expect((note.querySelector('.spinner') as HTMLElement).style.width).toBe('14px');
  });
  it('Money: las cifras, el «$» chico en los grandes, y lo sensible y lo privado como Amount', () => {
    const { container } = render(
      <>
        <Money amount={{ cents: 1250000n, sensitive: false }} format={formatExact} />
        <Money amount={{ cents: -84530000n, sensitive: false }} format={formatExact} big />
        <Money amount={{ cents: 830000n, sensitive: true }} format={formatExact} big private />
        <Money amount={undefined} format={formatExact} />
      </>,
    );
    const [plain, big, hidden, more] = [...container.children] as HTMLElement[];
    expect(more).toBeUndefined();
    expect([classOf(plain), plain?.textContent]).toEqual(['num', '$ 12.500,00']);
    expect(big?.textContent).toBe('− $845.300,00');
    expect(classOf(big?.querySelector('.peso'))).toBe('peso');
    expect(classOf(hidden)).toBe('num amount');
    expect(hidden?.hasAttribute('data-sensitive')).toBe(true);
    expect(hidden?.hasAttribute('data-private')).toBe(true);
    expect(hidden?.querySelector('.amount-value')?.textContent).toBe('$8.300,00');
    expect(hidden?.querySelector('.amount-mask')?.textContent).toBe('$••••');
  });
});
