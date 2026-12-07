// El pedido de foto en la computadora, la que pide (03 · R10; diseño de 07b2b, § 4). El pedido abierto
// vive acá, con quién recibe la foto: el otro no puede hacer llegar una foto que nadie pidió. Una parte
// cuenta solo si es de este pedido, con el otro conectado, y de su envío: uno más nuevo tira el
// anterior. Armada, tiene que ser una JPEG del tope; si no, o si se corta, o no llega nada en 20 s, o pasan
// 2 minutos desde la primera parte (aunque cambie de envío), no llegó: se dice y el pedido sigue. Cambiar de pantalla cierra el pedido
// que espera; uno que ya llega termina y va a quien lo pidió.
import { sniff } from '@ferrebress/shared/images/sniff';
import { cleanText } from '@ferrebress/shared/text/clean';
import { newNonce } from '../mirror/nonce.ts';
import type { FilePart, PeerFiles } from '../peer/files.ts';
import { platformSettings } from '../settings.ts';
import { type Common, type PhotoRequestDeps, share } from './local.ts';
import { nothingShared, type Shared } from './shape.ts';

export type OnPhoto = (file: File, vouch: Record<string, string>) => void;
type Travel = {
  attempt: number;
  of: number;
  parts: Map<number, Uint8Array>;
  quiet: ReturnType<typeof setTimeout> | undefined;
};
type Own = {
  nonce: string;
  what: string;
  onPhoto: OnPhoto;
  wait: ReturnType<typeof setTimeout>;
  // Se cambió de pantalla o venció con una foto llegando: termina esa y se cierra.
  left: boolean;
  // El envío más nuevo que empezó; uno igual o más viejo ya no cuenta.
  attempt: number;
  travel: Travel | undefined;
  // Los 2 minutos, desde la primera parte que llegó después de abrirse o de fallar: un envío nuevo no
  // los reinicia, así uno que cambia de envío sin terminar nunca falla igual.
  max: ReturnType<typeof setTimeout> | undefined;
  failed: boolean;
  camera: boolean;
};
export type ComputerCtx = Common & { deps: PhotoRequestDeps; own: Own | undefined };

const settings = platformSettings.photoRequest;

function show(ctx: ComputerCtx) {
  const own = ctx.own;
  const travel = own?.travel && { parts: own.travel.parts.size, of: own.travel.of };
  ctx.state.set({
    ...ctx.state.get(),
    own: own && { what: own.what, travel, failed: own.failed, camera: own.camera },
  });
}

function stopTravel(own: Own) {
  clearTimeout(own.travel?.quiet);
  own.travel = undefined;
}

function stopMax(own: Own) {
  clearTimeout(own.max);
  own.max = undefined;
}

export function closeOwn(ctx: ComputerCtx) {
  const own = ctx.own;
  if (!own) return;
  stopTravel(own);
  stopMax(own);
  clearTimeout(own.wait);
  ctx.own = undefined;
  ctx.deps.files.get()?.expect(null);
  share(ctx, { ask: null, got: null, failed: null });
  show(ctx);
}

// Que el vínculo le dé a este pedido las partes que lleguen (también si el vínculo llega después).
export function listen(ctx: ComputerCtx) {
  const own = ctx.own;
  if (own) ctx.deps.files.get()?.expect(own.nonce, (part) => receivePart(ctx, part));
}

// Esperando, se cierra; con una foto llegando, termina esa y después se cierra.
function leave(ctx: ComputerCtx) {
  if (ctx.own?.travel) ctx.own.left = true;
  else closeOwn(ctx);
}
export const leaveScreen = leave;

// Para qué, en a lo sumo 160 letras: si no entra, 159 y «…».
function shortened(text: string | null): string | null {
  const letters = [...(text ?? '')];
  if (letters.length <= settings.whatMax) return text;
  return `${letters.slice(0, settings.whatMax - 1).join('')}…`;
}

export function openOwn(
  ctx: ComputerCtx,
  ask: { what: string; maxSide: number },
  onPhoto: OnPhoto,
): boolean {
  const what = shortened(cleanText(ask.what, Number.POSITIVE_INFINITY));
  if (ctx.own || ctx.deps.phone() || !what) return false;
  const { min, max } = settings.side;
  const maxSide = Math.round(Math.min(max, Math.max(min, ask.maxSide)));
  const nonce = newNonce();
  const wait = setTimeout(() => ctx.own?.nonce === nonce && leave(ctx), settings.waitMs);
  ctx.own = {
    nonce,
    what,
    onPhoto,
    wait,
    left: false,
    attempt: 0,
    travel: undefined,
    max: undefined,
    failed: false,
    camera: false,
  };
  listen(ctx);
  share(ctx, { ...nothingShared, ask: { nonce, what, maxSide } });
  show(ctx);
  return true;
}

// Solo con una foto llegando: quien llama lo mira, y los relojes del envío se apagan con él.
function fail(ctx: ComputerCtx) {
  const own = ctx.own as Own;
  stopTravel(own);
  stopMax(own);
  own.failed = true;
  if (own.left) return closeOwn(ctx);
  share(ctx, { got: null, failed: { nonce: own.nonce, attempt: own.attempt } });
  show(ctx);
}
export const failTravel = fail;

function startTravel(ctx: ComputerCtx, own: Own, part: FilePart): Travel {
  stopTravel(own);
  own.attempt = part.attempt;
  own.failed = false;
  own.max ??= setTimeout(() => fail(ctx), settings.travelMaxMs);
  own.travel = { attempt: part.attempt, of: part.of, parts: new Map(), quiet: undefined };
  share(ctx, { failed: null });
  return own.travel;
}

// El envío de esta parte: el de ahora, uno nuevo, o ninguno (uno viejo, o el que ya falló).
function travelOf(ctx: ComputerCtx, own: Own, part: FilePart): Travel | undefined {
  if (part.attempt > own.attempt) return startTravel(ctx, own, part);
  return part.attempt === own.attempt ? own.travel : undefined;
}

function receivePart(ctx: ComputerCtx, part: FilePart) {
  const own = ctx.own;
  if (!own || part.nonce !== own.nonce || ctx.deps.other.get().kind !== 'connected') return;
  const travel = travelOf(ctx, own, part);
  if (!travel || travel.parts.has(part.part)) return;
  // Una parte rara hace fallar el envío entero: otro total, fuera de rango, más partes que el tope o
  // más grande que una parte (el vínculo ya lo controla, pero quien llene `peerFiles` no tiene por qué).
  const odd =
    part.of !== travel.of ||
    part.part >= travel.of ||
    travel.of > settings.maxParts ||
    part.bytes.length > settings.partBytes;
  if (odd) return fail(ctx);
  travel.parts.set(part.part, part.bytes);
  clearTimeout(travel.quiet);
  travel.quiet = setTimeout(() => fail(ctx), settings.quietMs);
  const got = {
    nonce: own.nonce,
    attempt: travel.attempt,
    parts: travel.parts.size,
    of: travel.of,
  };
  share(ctx, { got });
  if (travel.parts.size === travel.of) arrive(ctx, own, travel);
  else show(ctx);
}

function joined(travel: Travel): Uint8Array<ArrayBuffer> {
  const parts = Array.from({ length: travel.of }, (_, at) => travel.parts.get(at) as Uint8Array);
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

function arrive(ctx: ComputerCtx, own: Own, travel: Travel) {
  // Cada parte trae a lo sumo 44 KB y son a lo sumo 45 (`receivePart`): el tope ya está.
  const bytes = joined(travel);
  if (sniff(bytes) !== 'jpeg') return fail(ctx);
  // Con qué vínculo llegó, ahora: la subida lo lleva aunque después se corte. Las partes llegan por
  // `peerFiles`, así que está.
  const vouch = (ctx.deps.files.get() as PeerFiles).vouch();
  closeOwn(ctx);
  own.onPhoto(new File([bytes], 'celular.jpg', { type: 'image/jpeg' }), vouch);
}

// Lo que dice el celular de este pedido: que lo canceló (una foto que ya llega termina igual, R10.7), o
// que abrió la cámara.
export function receiveFromPhone(ctx: ComputerCtx, phone: Shared) {
  const own = ctx.own;
  if (!own) return;
  if (phone.cancel === own.nonce) return leave(ctx);
  own.camera = phone.camera === own.nonce;
  show(ctx);
}
