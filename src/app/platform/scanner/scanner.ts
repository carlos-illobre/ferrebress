// El lector de códigos (03 · R9; diseño de 07b1, § 5), un servicio de la plataforma: una pantalla pide
// un código para un lugar suyo y el lector se lo da, leído con la cámara o tipeado, de este lado o del
// otro dispositivo, por el espejo. No sabe de productos ni de ferreterías: solo «este lado» y «el otro».
//
// El pedido abierto vive en la memoria de quien pide, no en el espejo: una respuesta del otro se usa
// solo si trae su número, una vez. Así el otro no puede hacer que se use un código que nadie pidió.
// Un solo pedido por dispositivo: uno nuevo cierra el anterior; cambiar de pantalla cierra el propio y
// el del otro (R9.6), y uno que espera vence a los 10 minutos.
import { isProductCode } from '../camera/accept.ts';
import { isPhone } from '../device/device.ts';
import { mirrorByOwner } from '../mirror/by-owner.ts';
import type { Mirror } from '../mirror/registry.ts';
import { route } from '../router.ts';
import { platformSettings } from '../settings.ts';
import { createStore, type Store } from '../store.ts';
import { scannerPeer } from './peer.ts';
import { newNonce, nothingShared, placeShape, type Shared, scannerShape } from './shape.ts';

type Asked = { nonce: string; place: string };

// Lo que muestra el lector: el pedido propio, el del otro y la cámara del celular.
export type ScannerLocal = {
  own: Asked | undefined;
  theirs: Asked | undefined;
  // La cámara del celular está prendida (al pedir desde el celular, o con «Abrir la cámara» para el
  // pedido del otro; al ocultarse la pestaña se apaga y el pedido sigue); no se pudo abrir.
  camera: boolean;
  failed: boolean;
};

const idle: ScannerLocal = { own: undefined, theirs: undefined, camera: false, failed: false };

// Lo de un lector: lo que muestra, lo que espeja, los pedidos del otro ya contestados o cerrados (si
// vuelven a llegar, no se muestran) y el pedido propio, con quién recibe el código.
type Ctx = {
  state: Store<ScannerLocal>;
  shared: Store<Shared>;
  done: Set<string>;
  own: (Asked & { onCode: (code: string) => void }) | undefined;
  timer: ReturnType<typeof setTimeout> | undefined;
  phone: () => boolean;
  connected: () => boolean;
};

function change(ctx: Ctx, patch: Partial<ScannerLocal>) {
  const next = { ...ctx.state.get(), ...patch };
  // Sin nada abierto, la cámara vuelve a empezar.
  ctx.state.set(next.own || next.theirs ? next : idle);
}
const share = (ctx: Ctx, patch: Partial<Shared>) =>
  ctx.shared.set({ ...ctx.shared.get(), ...patch });

function closeOwn(ctx: Ctx) {
  if (!ctx.own) return;
  clearTimeout(ctx.timer);
  ctx.own = undefined;
  share(ctx, { ask: null });
  change(ctx, { own: undefined });
}

function openOwn(ctx: Ctx, place: string, onCode: (code: string) => void) {
  if (!placeShape.safeParse(place).success) return;
  closeOwn(ctx);
  const nonce = newNonce();
  ctx.own = { nonce, place, onCode };
  share(ctx, { ask: { nonce, place } });
  change(ctx, { own: { nonce, place }, camera: ctx.phone(), failed: false });
  ctx.timer = setTimeout(() => closeOwn(ctx), platformSettings.scanner.waitMs);
}

function useOwn(ctx: Ctx, code: string) {
  const onCode = (ctx.own as { onCode: (code: string) => void }).onCode;
  closeOwn(ctx);
  onCode(code);
}

// Deja el pedido del otro: contestado, o cerrado desde acá (y entonces se le avisa).
function leaveTheirs(ctx: Ctx, answer?: string) {
  const theirs = ctx.state.get().theirs;
  if (!theirs) return;
  ctx.done.add(theirs.nonce);
  if (answer === undefined) share(ctx, { cancel: theirs.nonce });
  else share(ctx, { answer: { nonce: theirs.nonce, code: answer } });
  change(ctx, { theirs: undefined, camera: false, failed: false });
}

// Lo leído o tipeado: para el pedido propio, sin pasar por el espejo; si no, para el del otro.
function answer(ctx: Ctx, text: string): boolean {
  const code = text.trim();
  if (!code || !isProductCode(code)) return false;
  if (ctx.own) useOwn(ctx, code);
  else if (ctx.state.get().theirs) leaveTheirs(ctx, code);
  else return false;
  return true;
}

// Lo que llegó del otro: la respuesta a un pedido propio, si lo cerró, y lo que pide él. La respuesta
// se usa solo con el vínculo conectado: un celular cortado que todavía espeja no elige el código.
function receive(ctx: Ctx, other: Shared) {
  const nonce = ctx.own?.nonce;
  if (nonce && other.answer?.nonce === nonce && ctx.connected()) useOwn(ctx, other.answer.code);
  else if (nonce && other.cancel === nonce) closeOwn(ctx);
  const ask = other.ask && !ctx.done.has(other.ask.nonce) ? other.ask : undefined;
  if (ask?.nonce !== ctx.state.get().theirs?.nonce)
    change(ctx, { theirs: ask, camera: false, failed: false });
}

type Deps = {
  mirror?: Mirror;
  phone?: () => boolean;
  connected?: () => boolean;
  path?: Store<{ path: string }>;
};

// Al arrancar la aplicación: espeja con el otro y cierra el pedido al cambiar de pantalla.
function start(ctx: Ctx, { mirror, path = route }: Deps): () => void {
  const sides = ctx.phone()
    ? { mine: 'phone', other: 'computer' }
    : { mine: 'computer', other: 'phone' };
  const stopMirror = mirrorByOwner({
    key: 'scanner',
    sides,
    schema: scannerShape,
    nothing: nothingShared,
    source: ctx.shared,
    share: (now) => now,
    receive: (other) => receive(ctx, other),
    ...(mirror && { mirror }),
  });
  let where = path.get().path;
  const stopPath = path.subscribe(({ path: now }) => {
    if (now !== where) {
      closeOwn(ctx);
      leaveTheirs(ctx);
    }
    where = now;
  });
  return () => {
    closeOwn(ctx);
    stopMirror();
    stopPath();
  };
}

export function createScanner(deps: Deps = {}) {
  const ctx: Ctx = {
    state: createStore<ScannerLocal>(idle),
    shared: createStore<Shared>(nothingShared),
    done: new Set(),
    own: undefined,
    timer: undefined,
    phone: deps.phone ?? isPhone,
    connected: deps.connected ?? (() => scannerPeer.get().kind === 'connected'),
  };
  return {
    state: ctx.state,
    // Pedir un código para un lugar de la pantalla; `onCode` lo recibe una vez.
    open: (place: string, onCode: (code: string) => void) => openOwn(ctx, place, onCode),
    // Cerrar: el pedido propio o, si no hay, el del otro.
    close: () => (ctx.own ? closeOwn(ctx) : leaveTheirs(ctx)),
    answer: (text: string) => answer(ctx, text),
    openCamera() {
      if (ctx.state.get().own || ctx.state.get().theirs)
        change(ctx, { camera: true, failed: false });
    },
    // La pestaña se ocultó: la cámara se apaga y el pedido sigue, para volver a abrirla.
    cameraOff: () => change(ctx, { camera: false }),
    cameraFailed() {
      if (ctx.state.get().own || ctx.state.get().theirs) change(ctx, { failed: true });
    },
    start: () => start(ctx, deps),
  };
}

export type Scanner = ReturnType<typeof createScanner>;

// El de la aplicación: arranca una sola vez, con ella.
export const scanner = createScanner();
export const watchScanner = () => scanner.start();
