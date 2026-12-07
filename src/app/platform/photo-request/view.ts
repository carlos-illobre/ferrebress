// Qué muestra la hoja del pedido de foto (pantallas de 03, pantalla 3; diseño de 07b2b, § 4): en el
// celular, lo que pasa con la foto que pidió la computadora; en la computadora, lo que pasa con su
// pedido según cómo está el celular. Puro: lo usan el marco y sus pruebas.
import type { Refusal } from '../images/shrink.ts';
import type { OtherDevice } from '../peer/other.ts';
import type { PhotoRequestLocal, Progress } from './local.ts';

export type PhotoRequestState =
  | 'closed'
  | 'asked'
  | 'shrinking'
  | 'connecting'
  | 'sending'
  | 'failed'
  | 'refused'
  | 'remote'
  | 'waiting'
  | 'paused'
  | 'unlinked';

export type PhotoRequestView = {
  state: PhotoRequestState;
  // Para qué es la foto, en el celular.
  what?: string;
  // Cuánto llegó, de 0 a 100.
  percent?: number;
  refused?: Refusal;
};

const percentOf = (progress: Progress | undefined) =>
  progress && Math.floor((progress.parts / progress.of) * 100);

// La computadora, esperando, según cómo está el celular: oculto con la cámara abierta, sigue esperando.
function waitingFor(kind: OtherDevice['kind'], camera: boolean): PhotoRequestState {
  if (kind === 'connected') return 'remote';
  if (kind === 'away') return camera ? 'remote' : 'waiting';
  return kind === 'paused' ? 'paused' : 'unlinked';
}

export function photoRequestView(
  local: PhotoRequestLocal,
  kind: OtherDevice['kind'],
): PhotoRequestView {
  const { own, theirs } = local;
  if (theirs) {
    const view: PhotoRequestView = { state: theirs.stage, what: theirs.what };
    const percent = percentOf(theirs.progress);
    if (percent !== undefined) view.percent = percent;
    if (theirs.refused) view.refused = theirs.refused;
    return view;
  }
  if (!own) return { state: 'closed' };
  if (own.travel) return { state: 'sending', percent: percentOf(own.travel) as number };
  if (own.failed) return { state: 'failed' };
  return { state: waitingFor(kind, own.camera) };
}
