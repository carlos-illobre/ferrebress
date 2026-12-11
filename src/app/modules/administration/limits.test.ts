import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeServer } from '../../testing/fake-server.ts';
import { initial } from '../../views/basic/administration/kit.tsx';
import { listMaxMb, photoMaxMb } from './limits.ts';

describe('los topes de los archivos, para otros módulos', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('los dice con el ajuste a la vista', async () => {
    fakeServer({ '/api/administration': { body: initial } });
    expect(await listMaxMb()).toBe(30);
    expect(await photoMaxMb()).toBe(20);
  });

  it('06 · R23.4: sin «Administración completa» no llegan, así que no se saben y decide el servidor', async () => {
    const { roundingStep, quickMargins } = initial.settings;
    fakeServer({
      '/api/administration': { body: { ...initial, settings: { roundingStep, quickMargins } } },
    });
    expect(await listMaxMb()).toBeUndefined();
    expect(await photoMaxMb()).toBeUndefined();
  });
});
