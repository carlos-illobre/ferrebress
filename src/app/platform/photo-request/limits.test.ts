// Los topes del pedido de foto en la computadora (diseño de 07b2b, § 4 y § 9): lo que manda un celular
// que no se porta bien no la deja esperando para siempre ni le hace guardar de más.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { jpeg, photoSetup } from '../../testing/photo-sides.ts';
import type { FilePart } from '../peer/files.ts';
import { platformSettings } from '../settings.ts';

let sides: ReturnType<typeof photoSetup> | undefined;
afterEach(() => {
  sides?.stop();
  sides = undefined;
  vi.useRealTimers();
});

const setup = () => {
  sides = photoSetup();
  return sides;
};

describe('los topes del pedido de foto', () => {
  it('seguridad: los 2 minutos son del pedido, no del envío: cambiar de envío cada 15 s no los reinicia', async () => {
    vi.useFakeTimers();
    const { view, ask, split, expected } = setup();
    ask();
    const big = jpeg(platformSettings.photoRequest.partBytes * 2);
    let failedAt: number | undefined;
    for (let s = 0; s < 150 && failedAt === undefined; s += 15) {
      // Un envío nuevo por vez, con su primera parte sola: nunca termina.
      sides?.inject(split(expected() as string, s + 1, big)[0] as FilePart);
      vi.advanceTimersByTime(15_000);
      if (view('pc').state === 'failed') failedAt = s + 15;
    }
    expect(failedAt).toBe(120);
  });

  it('seguridad: una parte más grande que una parte hace fallar el envío', () => {
    const { view, ask, expected } = setup();
    ask();
    const { partBytes } = platformSettings.photoRequest;
    const nonce = expected() as string;
    sides?.inject({ nonce, attempt: 1, part: 0, of: 2, bytes: jpeg(partBytes + 1) });
    expect(view('pc')).toEqual({ state: 'failed' });
  });
});
