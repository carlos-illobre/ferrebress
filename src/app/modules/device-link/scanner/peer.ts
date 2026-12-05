// El vínculo le dice al lector cómo está el otro dispositivo (diseño de 07b1, § 5): llena el punto de
// enganche `scannerPeer` con su estado y sus acciones, «Vincular el celular» (abre el detalle del
// vínculo) y «Reanudar».
import { type ScannerPeer, scannerPeer } from '../../../platform/scanner/peer.ts';
import { linkActions } from '../actions.ts';
import { detailOpen } from '../detail/open.ts';
import type { PairingState } from '../machine/types.ts';
import type { Runtime } from '../runtime.ts';

const kinds: Record<PairingState['kind'], ScannerPeer['kind']> = {
  asleep: 'unlinked',
  unpaired: 'unlinked',
  waiting: 'away',
  meeting: 'away',
  away: 'away',
  offline: 'away',
  paused: 'paused',
  direct: 'connected',
  relayed: 'connected',
};

export function peerOf(state: PairingState, resume: () => void): ScannerPeer {
  const kind = kinds[state.kind];
  if (kind === 'unlinked') return { kind, link: () => detailOpen.set(true) };
  if (kind === 'paused') return { kind, resume };
  return { kind };
}

// Mientras el vínculo está vivo; al soltarlo, el lector vuelve a no saber de otro dispositivo.
export function fillScannerPeer(runtime: Runtime): () => void {
  const { resume } = linkActions(runtime);
  const fill = (state: PairingState) => scannerPeer.set(peerOf(state, resume));
  fill(runtime.state.get());
  const stop = runtime.state.subscribe(fill);
  return () => {
    stop();
    scannerPeer.set({ kind: 'none' });
  };
}
