// Lo que se toca, medido sobre la página (piezas genéricas): dónde cayó un toque, arrastrar a lo largo
// de un elemento, deslizar, y una lista con todo lo que la contiene, arriba de todo o no.
import { act, fireEvent, render } from '@testing-library/preact';
import { useRef } from 'preact/hooks';
import { describe, expect, it, vi } from 'vitest';
import { dragAlong, placeOn, useSwipe } from './pointer.ts';
import { useScrollChain } from './scroll-chain.ts';

// Un elemento de 200 × 100 a partir de (100, 50).
const boxed = () => {
  const element = document.createElement('div');
  element.getBoundingClientRect = () =>
    ({ left: 100, top: 50, width: 200, height: 100 }) as DOMRect;
  return element;
};

describe('lo que se toca', () => {
  it('dónde cayó un toque, de 0 a 1 a lo ancho o a lo alto; con el teclado, en ningún lugar', () => {
    const element = boxed();
    const click = (init: MouseEventInit) => new MouseEvent('click', { detail: 1, ...init });
    expect(placeOn(click({ clientX: 150 }), element)).toBe(0.25);
    expect(placeOn(click({ clientY: 125 }), element, true)).toBe(0.75);
    expect(placeOn(new MouseEvent('click', { detail: 0 }), element)).toBeUndefined();
  });

  it('arrastrar avisa al tocar y mientras se mueve apretado; suelto, no', () => {
    const element = boxed();
    const report = vi.fn();
    const drag = dragAlong(false, report);
    let captured = false;
    element.setPointerCapture = () => {
      captured = true;
    };
    element.hasPointerCapture = () => captured;
    const at = (x: number) =>
      ({ currentTarget: element, clientX: x, clientY: 0, pointerId: 1 }) as unknown as PointerEvent;
    drag.onPointerMove(at(300));
    expect(report).not.toHaveBeenCalled();
    drag.onPointerDown(at(200));
    drag.onPointerMove(at(300));
    expect(report.mock.calls).toEqual([[0.5], [1]]);
    // Hacia abajo, a lo alto.
    const down = vi.fn();
    dragAlong(true, down).onPointerDown({
      ...at(0),
      clientY: 100,
    } as PointerEvent);
    expect(down).toHaveBeenCalledWith(0.5);
  });

  it('deslizar avisa cuánto se movió al soltar; soltar sin haber tocado no avisa', () => {
    const report = vi.fn();
    function Area() {
      const swipe = useSwipe(report);
      return <div data-testid="area" {...swipe} />;
    }
    const { getByTestId } = render(<Area />);
    const area = getByTestId('area');
    fireEvent.pointerUp(area, { clientX: 10, clientY: 10 });
    expect(report).not.toHaveBeenCalled();
    fireEvent.pointerDown(area, { clientX: 100, clientY: 40 });
    fireEvent.pointerUp(area, { clientX: 30, clientY: 50 });
    expect(report).toHaveBeenCalledWith(-70, 10);
  });

  it('una lista y lo que la contiene: arriba de todo si todos lo están, y volver los lleva arriba', () => {
    let chain: { atTop: () => boolean; toTop: () => void } | undefined;
    const stop = vi.fn();
    function List() {
      const ref = useRef<HTMLDivElement>(null);
      useScrollChain(ref, 8, (one) => {
        chain = one;
        return stop;
      });
      return (
        <div data-testid="outer">
          <div ref={ref} data-testid="list" />
        </div>
      );
    }
    const { getByTestId, unmount } = render(<List />);
    const outer = getByTestId('outer');
    const list = getByTestId('list');
    expect(chain?.atTop()).toBe(true);
    outer.scrollTop = 20;
    expect(chain?.atTop()).toBe(false);
    list.scrollTop = 5;
    chain?.toTop();
    expect([outer.scrollTop, list.scrollTop]).toEqual([0, 0]);
    act(() => unmount());
    expect(stop).toHaveBeenCalled();
  });
});
