// Qué ve cada lado del lector (03 · R9; diseño de 07b1, § 5), sin pantallas: el estado, si hay caja
// para tipear y qué se ofrece. La cámara se prende siempre con un toque en el celular: un pedido de la
// computadora nunca la prende solo.
import type { ScannerPeer } from './peer.ts';

export type ScannerState =
  | 'closed'
  | 'camera'
  | 'asked'
  | 'remote'
  | 'watching'
  | 'waiting'
  | 'paused'
  | 'unlinked'
  | 'typing'
  | 'blocked';

export type ScannerAction = 'openCamera' | 'resume' | 'link';

export type ScannerView = { state: ScannerState; typing: boolean; actions: ScannerAction[] };

export type ScannerInput = {
  // Si este lado pidió, y si el otro.
  own: boolean;
  theirs: boolean;
  phone: boolean;
  peer: ScannerPeer;
  // Si en el celular ya se tocó «Abrir la cámara» para el pedido del otro, y si la cámara falló.
  camera: boolean;
  failed: boolean;
};

const shown = (state: ScannerState, actions: ScannerAction[] = []): ScannerView => ({
  state,
  typing: state !== 'closed' && state !== 'asked',
  actions,
});

function onPhone({ own, camera, failed }: ScannerInput): ScannerView {
  if (failed) return shown('blocked');
  return own || camera ? shown('camera') : shown('asked', ['openCamera']);
}

const computerStates: Record<ScannerPeer['kind'], ScannerState> = {
  connected: 'remote',
  away: 'waiting',
  paused: 'paused',
  unlinked: 'unlinked',
  none: 'typing',
};

function onComputer({ own, peer }: ScannerInput): ScannerView {
  if (!own) return shown('watching');
  const state = computerStates[peer.kind];
  if (state === 'paused' && peer.resume) return shown(state, ['resume']);
  if (state === 'unlinked' && peer.link) return shown(state, ['link']);
  return shown(state);
}

export function scannerView(input: ScannerInput): ScannerView {
  if (!input.own && !input.theirs) return shown('closed');
  return input.phone ? onPhone(input) : onComputer(input);
}
