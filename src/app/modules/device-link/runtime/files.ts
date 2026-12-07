// Archivos con el otro (diseño de 07b2b, § 4): el celular parte lo que manda en partes de 44 KB y las
// manda por la conexión que espeja, cada una por la confirmación, como un parche. La computadora usa
// solo las partes del pedido que espera: las demás se tiran antes de la confirmación, así no se
// retienen. El diario anota cuántas partes salieron, nunca su contenido ni su pedido.

import { pairingHeaderName } from '@ferrebress/shared/contracts/pairing';
import { fromBase64, toBase64 } from '../../../platform/bytes.ts';
import type { FilePart } from '../../../platform/peer/files.ts';
import { platformSettings } from '../../../platform/settings.ts';
import type { WireMessage } from '../wire.ts';
import { isComputerHere, type Link, type Live } from './live.ts';

type FileMessage = Extract<WireMessage, { t: 'file' }>;

// Con qué vínculo se está ahora: lo que llegó por él lo lleva al guardarse (`X-Pairing`, § 7.2).
export function vouchFiles(live: Live): Record<string, string> {
  const state = live.state();
  return 'pairing' in state ? { [pairingHeaderName]: state.pairing.id } : {};
}

// Qué pedido se espera, y quién recibe sus partes; `null`, ninguno.
export function expectFiles(
  live: Live,
  nonce: string | null,
  listener?: (part: FilePart) => void,
): void {
  live.files = nonce && listener ? { nonce, listener } : undefined;
}

// Mandar desde el celular por la conexión que espeja; false si no hay o si no entra.
export function sendFile(live: Live, nonce: string, attempt: number, bytes: Uint8Array): boolean {
  const link = live.current;
  const { partBytes, maxParts } = platformSettings.photoRequest;
  const of = Math.max(1, Math.ceil(bytes.length / partBytes));
  if (!link || !live.deps.mirror.port() || isComputerHere(live) || of > maxParts) return false;
  for (let part = 0; part < of; part++) {
    const data = toBase64(bytes.subarray(part * partBytes, (part + 1) * partBytes));
    const message: FileMessage = { t: 'file', nonce, attempt, part, of, data };
    live.confirm.gate(() => sendPart(live, link, message));
  }
  live.deps.journal.note('file-sent', { of });
  return true;
}

function sendPart(live: Live, link: Link, message: FileMessage): void {
  if (!link.transport.send(message)) live.deps.journal.note('not-sent', { t: 'file' });
}

// Una parte que llegó: solo en la computadora y del pedido que espera; si no, se tira enseguida.
export function wantedFile(live: Live, message: FileMessage): boolean {
  const wanted = isComputerHere(live) && live.files?.nonce === message.nonce;
  if (!wanted) live.deps.journal.note('ignored', { why: 'file-unexpected' });
  return wanted;
}

// Entregarla, ya confirmada, si todavía se espera ese pedido.
export function deliverFile(live: Live, message: FileMessage): void {
  const files = live.files;
  if (files?.nonce !== message.nonce) return;
  const { nonce, attempt, part, of } = message;
  files.listener({ nonce, attempt, part, of, bytes: fromBase64(message.data) });
}
