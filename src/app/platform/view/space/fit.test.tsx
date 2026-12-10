import { act, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFit } from './fit.ts';

// happy-dom no mide: cada elemento dice el ancho que le pone la prueba, y el observador lo dispara ella.
const widths = new Map<string, number>();
const observers: { changed: () => void; stopped: boolean }[] = [];
const sized = (name: string) =>
  Object.defineProperty(HTMLElement.prototype, name, {
    configurable: true,
    get(this: HTMLElement) {
      return widths.get(`${name}:${this.dataset.name}`) ?? 0;
    },
  });

let draws = 0;
function Strip({ tabs }: { tabs: string[] }) {
  draws++;
  const { ref, room, widths: measured } = useFit<HTMLDivElement>([tabs.join()]);
  return (
    <div>
      <div ref={ref} data-name="strip">
        {tabs.map((tab) => (
          <span key={tab} data-name={tab}>
            {tab}
          </span>
        ))}
      </div>
      <p>{`${room}: ${measured.join(' ')}`}</p>
    </div>
  );
}

describe('cuánto entra (useFit)', () => {
  afterEach(() => {
    widths.clear();
    observers.length = 0;
    vi.unstubAllGlobals();
  });

  function setUp() {
    sized('clientWidth');
    sized('offsetWidth');
    vi.stubGlobal(
      'ResizeObserver',
      class {
        entry: { changed: () => void; stopped: boolean };
        constructor(callback: () => void) {
          this.entry = { changed: callback, stopped: false };
          observers.push(this.entry);
        }
        observe() {}
        disconnect() {
          this.entry.stopped = true;
        }
      },
    );
    widths.set('clientWidth:strip', 300);
    for (const [tab, width] of [
      ['Stock', 80],
      ['Fallados', 100],
      ['Conteos', 90],
    ] as const)
      widths.set(`offsetWidth:${tab}`, width);
  }

  it('mide el lugar y el ancho de cada pestaña al dibujarse', () => {
    setUp();
    render(<Strip tabs={['Stock', 'Fallados', 'Conteos']} />);
    expect(screen.getByText('300: 80 100 90')).toBeTruthy();
  });

  it('vuelve a medir cuando cambia el ancho, sin temporizador, y deja de mirar al irse', () => {
    setUp();
    const { unmount } = render(<Strip tabs={['Stock', 'Fallados']} />);
    widths.set('clientWidth:strip', 180);
    act(() => {
      for (const observer of observers) observer.changed();
    });
    expect(screen.getByText('180: 80 100')).toBeTruthy();
    unmount();
    expect(observers.every((observer) => observer.stopped)).toBe(true);
  });

  it('vuelve a medir cuando cambian las pestañas', () => {
    setUp();
    const { rerender } = render(<Strip tabs={['Stock']} />);
    expect(screen.getByText('300: 80')).toBeTruthy();
    rerender(<Strip tabs={['Stock', 'Conteos']} />);
    expect(screen.getByText('300: 80 90')).toBeTruthy();
  });

  it('si nada cambió, no vuelve a dibujar; sin elemento, no mide', () => {
    setUp();
    render(<Strip tabs={['Stock']} />);
    const before = draws;
    act(() => {
      for (const observer of observers) observer.changed();
    });
    expect(draws).toBe(before);
    function Unattached() {
      const { room } = useFit();
      return <p>{`sin lugar: ${room}`}</p>;
    }
    render(<Unattached />);
    expect(screen.getByText('sin lugar: 0')).toBeTruthy();
  });
});
