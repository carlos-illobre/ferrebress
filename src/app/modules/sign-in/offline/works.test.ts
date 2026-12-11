import { act, renderHook } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { ana } from '../sign-in-test-kit.ts';
import { disableOffline, enableOffline } from './option.ts';
import { useWorksOffline } from './works.ts';

describe('si este dispositivo trabaja sin conexión para quien entró (frame.md § 7.2)', () => {
  afterEach(() => disableOffline());

  it('sí con «Trabajar sin conexión» prendido y suyo; no apagado, de otra persona o sin nadie', () => {
    const shown = renderHook(({ who }) => useWorksOffline(who), { initialProps: { who: ana } });
    expect(shown.result.current).toBe(false);
    act(() => enableOffline(ana));
    expect(shown.result.current).toBe(true);
    shown.rerender({ who: { ...ana, userId: 'u2' } });
    expect(shown.result.current).toBe(false);
    shown.rerender({ who: undefined as unknown as typeof ana });
    expect(shown.result.current).toBe(false);
  });
});
