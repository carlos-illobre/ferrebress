import { act, renderHook } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSettled } from './settled.ts';

describe('un valor cuando deja de cambiar', () => {
  afterEach(() => vi.useRealTimers());

  it('cambia recién cuando pasa el rato sin cambios', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useSettled(value, 150), {
      initialProps: { value: '' },
    });
    rerender({ value: 't' });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    rerender({ value: 'to' });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe('');
    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(result.current).toBe('to');
  });
});
