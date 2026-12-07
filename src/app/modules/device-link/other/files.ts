// El vínculo le da al pedido de foto cómo mandar y recibir archivos con el otro (diseño de 07b2b, § 4):
// llena el punto de enganche `peerFiles` mientras hay un vínculo, con el lado que es este dispositivo
// en él (no el navegador: pide la computadora del vínculo y saca la foto su celular).
import { peerFiles } from '../../../platform/peer/files.ts';
import type { PairingState } from '../machine/types.ts';
import type { Runtime } from '../runtime.ts';

const sideOf = (state: PairingState) => ('pairing' in state ? state.pairing.side : undefined);

export function fillPeerFiles(runtime: Runtime): () => void {
  const fill = (state: PairingState) => {
    const side = sideOf(state);
    if (side === peerFiles.get()?.side) return;
    peerFiles.set(side && { side, ...runtime.files });
  };
  fill(runtime.state.get());
  const stop = runtime.state.subscribe(fill);
  return () => {
    stop();
    runtime.files.expect(null);
    peerFiles.set(undefined);
  };
}
