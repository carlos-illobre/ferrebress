// El pedido de foto en el celular, el que la saca (03 · R10; diseño de 07b2b, § 4). Muestra el pedido
// de su computadora y avisa que lo vio; antes de abrir la cámara o la galería avisa que la abrió (la
// página se oculta y el vínculo se corta un momento). La foto elegida se achica y espera en memoria a
// que los dos estén conectados; recién ahí sale, con un envío nuevo. El avance es lo que dice la
// computadora que llegó; si se corta, o no avanza en 20 s, o la computadora dice que no llegó, el
// celular lo dice solo y el pedido sigue. Cambiar de pantalla en el celular no lo cierra: el pedido es
// de la computadora, que lo cierra al llegar la foto, al cancelar o al cambiar de pantalla.

import type { Refusal } from '../images/shrink.ts';
import { platformSettings } from '../settings.ts';
import { type Common, type PhotoRequestDeps, type Progress, type Stage, share } from './local.ts';
import type { Ask, Shared } from './shape.ts';

type Theirs = Ask & {
  stage: Stage;
  refused: Refusal | undefined;
  bytes: Uint8Array | undefined;
  attempt: number;
  progress: Progress | undefined;
  quiet: ReturnType<typeof setTimeout> | undefined;
};
export type PhoneCtx = Common & {
  deps: PhotoRequestDeps;
  theirs: Theirs | undefined;
  // Los pedidos que ya terminaron acá: si vuelven a llegar, no se muestran.
  done: Set<string>;
  lastAttempt: number;
};

const settings = platformSettings.photoRequest;

function show(ctx: PhoneCtx) {
  const t = ctx.theirs;
  ctx.state.set({
    ...ctx.state.get(),
    theirs: t && { what: t.what, stage: t.stage, refused: t.refused, progress: t.progress },
  });
}

function to(ctx: PhoneCtx, stage: Stage, patch: Partial<Theirs> = {}) {
  const t = ctx.theirs as Theirs;
  if (stage !== 'sending') clearTimeout(t.quiet);
  Object.assign(t, { stage, ...patch });
  show(ctx);
}
const failed = (ctx: PhoneCtx) => to(ctx, 'failed', { bytes: undefined, progress: undefined });

// Sin avance en 20 s, no llegó.
function quietFrom(ctx: PhoneCtx, t: Theirs) {
  clearTimeout(t.quiet);
  // Se apaga al cerrar el pedido o al dejar de salir (`to`, `drop`).
  t.quiet = setTimeout(() => failed(ctx), settings.quietMs);
}

function drop(ctx: PhoneCtx) {
  const t = ctx.theirs;
  if (!t) return;
  clearTimeout(t.quiet);
  ctx.done.add(t.nonce);
  ctx.theirs = undefined;
  share(ctx, { seen: null, camera: null });
  show(ctx);
}

function take(ctx: PhoneCtx, ask: Ask) {
  ctx.theirs = {
    ...ask,
    stage: 'asked',
    refused: undefined,
    bytes: undefined,
    attempt: 0,
    progress: undefined,
    quiet: undefined,
  };
  share(ctx, { seen: ask.nonce, camera: null, cancel: null });
  show(ctx);
}

// Lo que dice la computadora del envío de ahora: cuánto llegó, o que no llegó.
function progressFrom(ctx: PhoneCtx, t: Theirs, computer: Shared) {
  if (t.stage !== 'sending') return;
  const mine = <T extends { nonce: string; attempt: number }>(sent: T | null): sent is T =>
    sent?.nonce === t.nonce && sent.attempt === t.attempt;
  if (mine(computer.failed)) return failed(ctx);
  const got = computer.got;
  if (!mine(got) || got.parts <= (t.progress as Progress).parts) return;
  quietFrom(ctx, t);
  to(ctx, 'sending', { progress: { parts: got.parts, of: got.of } });
}

export function receiveFromComputer(ctx: PhoneCtx, computer: Shared) {
  const ask = computer.ask;
  const t = ctx.theirs;
  if (t && ask?.nonce === t.nonce) return progressFrom(ctx, t, computer);
  drop(ctx);
  if (ask && !ctx.done.has(ask.nonce)) take(ctx, ask);
}

// Sale si los dos están conectados; si no, espera a que lo estén.
export function trySend(ctx: PhoneCtx) {
  const t = ctx.theirs;
  if (!t?.bytes || ctx.deps.other.get().kind !== 'connected') return;
  // Un envío más nuevo que cualquiera de antes, también de antes de recargar la página.
  const attempt = Math.max(ctx.lastAttempt + 1, Math.floor(ctx.deps.now() / 1000));
  ctx.lastAttempt = attempt;
  const bytes = t.bytes;
  const of = Math.max(1, Math.ceil(bytes.length / settings.partBytes));
  // Antes de mandar: lo que conteste la computadora mientras sale ya es de este envío.
  to(ctx, 'sending', { bytes: undefined, attempt, progress: { parts: 0, of } });
  quietFrom(ctx, t);
  const sent = ctx.deps.files.get()?.send(t.nonce, attempt, bytes);
  if (!sent && ctx.theirs === t) failed(ctx);
}

// El otro dejó de estar conectado: lo que salía no llega; lo que esperaba, sale al volver.
export function otherChanged(ctx: PhoneCtx) {
  const t = ctx.theirs;
  if (!t) return;
  if (ctx.deps.other.get().kind === 'connected') trySend(ctx);
  else if (t.stage === 'sending') failed(ctx);
  else if (t.stage === 'connecting') show(ctx);
}

export function openingCamera(ctx: PhoneCtx) {
  if (ctx.theirs) share(ctx, { camera: ctx.theirs.nonce });
}

export async function picked(ctx: PhoneCtx, file: File) {
  const t = ctx.theirs;
  if (!t || t.stage === 'sending' || t.stage === 'shrinking') return;
  to(ctx, 'shrinking', { refused: undefined });
  const shrunk = await ctx.deps.shrink(file, t.maxSide);
  if (ctx.theirs !== t) return;
  if ('refused' in shrunk) return to(ctx, 'refused', { refused: shrunk.refused });
  to(ctx, 'connecting', { bytes: shrunk.bytes });
  trySend(ctx);
}

export function cancelTheirs(ctx: PhoneCtx) {
  const t = ctx.theirs;
  if (!t) return;
  share(ctx, { cancel: t.nonce });
  drop(ctx);
}

export const dropTheirs = drop;
