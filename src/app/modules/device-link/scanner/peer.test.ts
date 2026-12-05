// El vínculo y el lector (03 · R9.5, R9.6; diseño de 07b1, § 5): el estado del otro dispositivo para
// el lector, con «Vincular el celular» y «Reanudar».
import { describe, expect, it, vi } from 'vitest';
import { scannerPeer } from '../../../platform/scanner/peer.ts';
import { createStore } from '../../../platform/store.ts';
import { detailOpen } from '../detail/open.ts';
import type { PairingState } from '../machine/types.ts';
import type { Runtime } from '../runtime.ts';
import { fillScannerPeer } from './peer.ts';

const pairing = { side: 'computer', other: { label: 'Celular de Ana' } } as never;

describe('el lector sabe cómo está el otro dispositivo', () => {
  it('device-link-R9.6: sin vincular ofrece vincular; en pausa, reanudar; conectado, nada', () => {
    const state = createStore<PairingState>({ kind: 'unpaired' });
    const dispatch = vi.fn();
    const stop = fillScannerPeer({ state, dispatch } as unknown as Runtime);
    expect(scannerPeer.get().kind).toBe('unlinked');
    scannerPeer.get().link?.();
    expect(detailOpen.get()).toBe(true);
    detailOpen.set(false);
    state.set({ kind: 'paused', pairing });
    expect(scannerPeer.get().kind).toBe('paused');
    scannerPeer.get().resume?.();
    expect(dispatch).toHaveBeenCalledWith({ type: 'resume', from: 'here' });
    state.set({ kind: 'away', pairing });
    expect(scannerPeer.get()).toEqual({ kind: 'away' });
    state.set({ kind: 'relayed', pairing, attempt: 'a' });
    expect(scannerPeer.get()).toEqual({ kind: 'connected' });
    // Sin el vínculo, el lector no ofrece otro dispositivo.
    stop();
    expect(scannerPeer.get()).toEqual({ kind: 'none' });
  });
});
