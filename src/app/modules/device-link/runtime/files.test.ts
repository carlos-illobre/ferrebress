// Archivos con el otro, pieza por pieza, con un `Live` de mentira (diseño de 07b2b, § 4): una parte que
// el transporte no toma se anota, y una que llega cuando ya no se espera su pedido no se entrega.
import { describe, expect, it, vi } from 'vitest';
import { fakeLink, fakeLive } from '../../../testing/live.ts';
import { pc, phone } from '../../../testing/pairing.ts';
import { deliverFile, expectFiles, sendFile, vouchFiles } from './files.ts';

describe('archivos, pieza por pieza', () => {
  it('una parte que el transporte no toma se anota, sin su contenido', () => {
    const { live, notes } = fakeLive({ kind: 'direct', pairing: phone, attempt: 'a' });
    const { link, sent } = fakeLink(live);
    live.current = link;
    live.deps.mirror.attach({ leader: false, over: 'direct', send: vi.fn() });
    link.transport.close('lost');
    expect(sendFile(live, 'abcdefgh12345678', 1, new Uint8Array([1, 2, 3]))).toBe(true);
    expect(notes).toEqual(['transport-closed', 'not-sent', 'file-sent']);
    expect(sent).toEqual([]);
  });

  it('una parte de un pedido que ya no se espera no se entrega', () => {
    const { live } = fakeLive({ kind: 'direct', pairing: pc, attempt: 'a' });
    const got = vi.fn();
    const part = { t: 'file' as const, nonce: 'abcdefgh12345678', attempt: 1, part: 0, of: 1 };
    expectFiles(live, part.nonce, got);
    expectFiles(live, null);
    deliverFile(live, { ...part, data: 'AQID' });
    expect(got).not.toHaveBeenCalled();
  });

  it('el vínculo de ahora va en las cabeceras de lo que llegó por él; sin vínculo, ninguna', () => {
    expect(vouchFiles(fakeLive({ kind: 'direct', pairing: pc, attempt: 'a' }).live)).toEqual({
      'X-Pairing': pc.id,
    });
    expect(vouchFiles(fakeLive({ kind: 'unpaired' }).live)).toEqual({});
  });
});
