// El vínculo le dice al lector y al pedido de foto cómo está el otro dispositivo (diseños de 07b1, § 5, y 07b2b, § 4): llena el punto de
// enganche `otherDevice` con su estado y sus acciones, «Vincular el celular» (abre el detalle del
// vínculo) y «Reanudar».
import { type OtherDevice, otherDevice } from '../../../platform/peer/other.ts';
import { linkActions } from '../actions.ts';
import { detailOpen } from '../detail/open.ts';
import type { PairingState } from '../machine/types.ts';
import type { Runtime } from '../runtime.ts';

const kinds: Record<PairingState['kind'], OtherDevice['kind']> = {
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

export function peerOf(state: PairingState, resume: () => void): OtherDevice {
  const kind = kinds[state.kind];
  if (kind === 'unlinked') return { kind, link: () => detailOpen.set(true) };
  if (kind === 'paused') return { kind, resume };
  return { kind };
}

// Mientras el vínculo está vivo; al soltarlo, los dos vuelven a no saber de otro dispositivo.
export function fillOtherDevice(runtime: Runtime): () => void {
  const { resume } = linkActions(runtime);
  const fill = (state: PairingState) => otherDevice.set(peerOf(state, resume));
  fill(runtime.ready.get());
  // Después de los comandos: con «conectado», el espejo ya está enganchado y se puede mandar.
  const stop = runtime.ready.subscribe(fill);
  return () => {
    stop();
    otherDevice.set({ kind: 'none' });
  };
}
