// El pedido de foto (03 · R10; diseño de 07b2b, § 4), un servicio de la plataforma: una pantalla de la
// computadora le pide una foto al celular vinculado y la recibe como un archivo elegido. No sabe de
// productos: solo «este lado», «el otro» y para qué es la foto, en palabras de la pantalla. Lo de cada
// lado está en computer.ts y phone.ts; lo de la aplicación (si este es el celular según el vínculo,
// cómo está el otro, cómo mandarle archivos y cómo achicar) lo recibe al crearlo; el de Ferrebress se
// arma en photo-request.ts.
import { mirrorByOwner } from '../mirror/by-owner.ts';
import { createStore } from '../store.ts';
import {
  type ComputerCtx,
  closeOwn,
  failTravel,
  leaveScreen,
  listen,
  type OnPhoto,
  openOwn,
  receiveFromPhone,
} from './computer.ts';
import { idle, type PhotoRequestDeps, type PhotoRequestLocal } from './local.ts';
import {
  cancelTheirs,
  dropTheirs,
  openingCamera,
  otherChanged,
  type PhoneCtx,
  picked,
  receiveFromComputer,
} from './phone.ts';
import { nothingShared, type Shared, sharedShape } from './shape.ts';

type Ctx = ComputerCtx & PhoneCtx;

// Quién usa la aplicación: otra persona cierra todo, sin entregar nada.
type Who = { subscribe(listener: (who: unknown) => void): () => void };

// Al cambiar el otro: en la computadora, lo que llegaba se corta; en el celular, sale lo que esperaba.
function onOther(ctx: Ctx) {
  if (ctx.deps.phone()) return otherChanged(ctx);
  if (ctx.own?.travel && ctx.deps.other.get().kind !== 'connected') failTravel(ctx);
}

function watch(ctx: Ctx, who: Who): () => void {
  const { path, other, files } = ctx.deps;
  let where = path.get().path;
  const stops = [
    path.subscribe(({ path: now }) => {
      if (now !== where && !ctx.deps.phone()) leaveScreen(ctx);
      where = now;
    }),
    other.subscribe(() => onOther(ctx)),
    files.subscribe(() => listen(ctx)),
    // El que avisa cambia solo si cambia la persona.
    who.subscribe(() => {
      closeOwn(ctx);
      dropTheirs(ctx);
    }),
  ];
  return () => {
    for (const stop of stops) stop();
  };
}

// Espeja con el otro, del lado que es este dispositivo.
function mirrorSide(ctx: Ctx, phone: boolean): () => void {
  return mirrorByOwner({
    key: 'photo-request',
    sides: phone ? { mine: 'phone', other: 'computer' } : { mine: 'computer', other: 'phone' },
    schema: sharedShape,
    nothing: nothingShared,
    source: ctx.shared,
    share: (now) => now,
    receive: (other: Shared) =>
      phone ? receiveFromComputer(ctx, other) : receiveFromPhone(ctx, other),
    ...(ctx.deps.mirror && { mirror: ctx.deps.mirror }),
  });
}

// Al arrancar la aplicación: espeja con el otro y mira la pantalla, el otro y la persona. El lado lo
// da el vínculo: si cambia (otro vínculo), lo de antes se cierra y se espeja del lado nuevo.
function start(ctx: Ctx, who: Who): () => void {
  let phone = ctx.deps.phone();
  let stopMirror = mirrorSide(ctx, phone);
  const stopSide = ctx.deps.files.subscribe(() => {
    if (ctx.deps.phone() === phone) return;
    closeOwn(ctx);
    dropTheirs(ctx);
    stopMirror();
    phone = ctx.deps.phone();
    stopMirror = mirrorSide(ctx, phone);
  });
  const stopWatching = watch(ctx, who);
  return () => {
    closeOwn(ctx);
    dropTheirs(ctx);
    stopWatching();
    stopSide();
    stopMirror();
  };
}

export function createPhotoRequest(deps: PhotoRequestDeps) {
  const ctx: Ctx = {
    deps,
    state: createStore<PhotoRequestLocal>(idle),
    shared: createStore<Shared>(nothingShared),
    own: undefined,
    theirs: undefined,
    done: new Set(),
    lastAttempt: 0,
  };
  const busy = () => ctx.own !== undefined;
  return {
    state: ctx.state,
    // En la computadora: pedir una foto, para qué es en palabras de la pantalla y su lado más largo;
    // `onPhoto` la recibe una vez, como un archivo JPEG. false si no se pudo (ya hay uno, R10.8).
    // Con la foto, las cabeceras del vínculo por el que llegó: la subida las lleva (`PeerFiles.vouch`).
    open: (ask: { what: string; maxSide: number }, onPhoto: OnPhoto) => openOwn(ctx, ask, onPhoto),
    busy,
    // Si una foto está llegando: lo demás de la foto espera (07 · R8.12).
    traveling: () => ctx.own?.travel !== undefined,
    // Cancelar o cerrar, en cualquiera de los dos.
    close: () => (ctx.own ? closeOwn(ctx) : cancelTheirs(ctx)),
    // En el celular: va a abrir la cámara o la galería, y la foto que se eligió.
    openingCamera: () => openingCamera(ctx),
    picked: (file: File) => picked(ctx, file),
    start: (who: Who) => start(ctx, who),
  };
}

export type PhotoRequest = ReturnType<typeof createPhotoRequest>;
