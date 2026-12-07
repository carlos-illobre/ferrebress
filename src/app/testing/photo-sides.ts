// Los dos lados de un pedido de foto, conectados (diseño de 07b2b, § 11): cada uno con su espejo, su
// otro dispositivo, su dirección y su persona; el celular le manda las partes a la computadora como lo
// hace el vínculo, en partes de 44 KB, y se puede cortar a la mitad.

import type { Shrunk } from '../platform/images/shrink.ts';
import { createMirror, type Mirror } from '../platform/mirror/registry.ts';
import type { FilePart, PeerFiles } from '../platform/peer/files.ts';
import type { OtherDevice } from '../platform/peer/other.ts';
import { createPhotoRequest } from '../platform/photo-request/create.ts';
import { photoRequestView } from '../platform/photo-request/view.ts';
import { platformSettings } from '../platform/settings.ts';
import { createStore } from '../platform/store.ts';

// Una JPEG de mentira de tantos bytes.
export const jpeg = (size: number) =>
  Uint8Array.from(
    { length: size },
    (_, at) => (at < 3 ? [0xff, 0xd8, 0xff][at] : at % 251) as number,
  );

// Partir unos bytes como el vínculo.
function split(nonce: string, attempt: number, bytes: Uint8Array): FilePart[] {
  const size = platformSettings.photoRequest.partBytes;
  const of = Math.max(1, Math.ceil(bytes.length / size));
  return Array.from({ length: of }, (_, part) => ({
    nonce,
    attempt,
    part,
    of,
    bytes: bytes.slice(part * size, (part + 1) * size),
  }));
}

type Expected = { nonce: string; listener: (part: FilePart) => void } | undefined;

// El cable: cuántas partes deja pasar (para cortarlo a la mitad) y lo que pasó; `refuse`: el vínculo no
// la manda; `during`: lo que pasa mientras sale.
function createWire(connected: () => boolean) {
  let expected: Expected;
  const wire = {
    allow: Number.POSITIVE_INFINITY,
    sent: [] as FilePart[],
    refuse: false,
    during: undefined as (() => void) | undefined,
  };
  const deliver = (part: FilePart) => {
    wire.sent.push(part);
    if (wire.allow-- > 0 && expected?.nonce === part.nonce) expected.listener(part);
  };
  const vouch = () => ({ 'X-Pairing': 'p1' });
  const pcFiles: PeerFiles = {
    side: 'computer',
    send: () => false,
    expect(nonce, listener) {
      expected = nonce && listener ? { nonce, listener } : undefined;
    },
    vouch,
  };
  const phoneFiles: PeerFiles = {
    side: 'phone',
    vouch,
    send(nonce, attempt, bytes) {
      wire.during?.();
      if (wire.refuse || !connected()) return false;
      for (const part of split(nonce, attempt, bytes)) deliver(part);
      return true;
    },
    expect: () => undefined,
  };
  return { wire, pcFiles, phoneFiles, expected: () => expected };
}

// Un lado: su pedido, el otro dispositivo, la dirección, la persona y cómo achica.
function side(phone: boolean, mirror: Mirror, files: PeerFiles, now: () => number) {
  const other = createStore<OtherDevice>({ kind: 'connected' });
  const path = createStore({ path: '/catalogo' });
  const who = createStore<string | undefined>('ana');
  const shrinks: { file: File; maxSide: number }[] = [];
  let shrunk: Shrunk = { bytes: jpeg(100) };
  const filesStore = createStore<PeerFiles | undefined>(files);
  const request = createPhotoRequest({
    mirror,
    phone: () => phone,
    other,
    files: filesStore,
    path,
    shrink: async (file, maxSide) => {
      shrinks.push({ file, maxSide });
      return shrunk;
    },
    now,
  });
  const stop = request.start(who);
  const shrinkTo = (next: Shrunk) => {
    shrunk = next;
  };
  return { request, other, path, who, shrinks, files: filesStore, stop, shrinkTo };
}

// Los dos espejos, conectados como por el directo; el del celular se puede cambiar por uno nuevo.
function mirrors() {
  const left = createMirror();
  const pair = { left, right: createMirror() };
  const connect = () => {
    left.attach({ leader: true, over: 'direct', send: (p) => pair.right.receive(p) });
    pair.right.attach({ leader: false, over: 'direct', send: (p) => left.receive(p) });
  };
  connect();
  return {
    pair,
    connect,
    detach() {
      left.detach();
      pair.right.detach();
    },
    // Otro espejo para el celular, vacío y sin conectar.
    renew() {
      pair.right.detach();
      pair.right = createMirror();
      return pair.right;
    },
    // La computadora le pasa su foto del espejo al celular, como al reconectar.
    reconnect() {
      connect();
      pair.right.adopt(left.snapshot(pair.right.highestClock(), false));
    },
  };
}

export function photoSides() {
  const both = mirrors();
  const clock = () => 1_800_000_000_000;
  const cable = createWire(() => phoneSide.other.get().kind === 'connected');
  const pc = side(false, both.pair.left, cable.pcFiles, clock);
  const phoneSide = side(true, both.pair.right, cable.phoneFiles, clock);
  const away = (kind: OtherDevice['kind']) => {
    pc.other.set({ kind } as OtherDevice);
    phoneSide.other.set({ kind } as OtherDevice);
  };
  return {
    pc,
    phone: phoneSide,
    wire: cable.wire,
    // Inyectar una parte en la computadora, como si llegara del celular.
    inject: (part: FilePart) => cable.expected()?.listener(part),
    expected: () => cable.expected()?.nonce,
    split,
    // El celular se oculta: los dos dejan de espejar y cada uno ve al otro lejos.
    hide() {
      both.detach();
      away('away');
    },
    // El celular recarga la página o se abre de nuevo: otro pedido sobre otro espejo, vacío, que no
    // espeja hasta volver (`back`). Los mismos objetos, así lo que tiene la prueba sigue valiendo.
    fresh() {
      phoneSide.stop();
      Object.assign(phoneSide, side(true, both.renew(), cable.phoneFiles, clock));
      phoneSide.other.set({ kind: 'away' });
    },
    // Vuelven a conectarse.
    back() {
      both.reconnect();
      away('connected');
    },
    stop() {
      pc.stop();
      phoneSide.stop();
    },
  };
}

// Para las pruebas: los dos lados, lo que recibe la computadora, qué muestra cada uno, pedir y una foto.
export function photoSetup() {
  const sides = photoSides();
  const got: File[] = [];
  const view = (which: 'pc' | 'phone') =>
    photoRequestView(sides[which].request.state.get(), sides[which].other.get().kind);
  const ask = (what = 'de Martillo carpintero') =>
    sides.pc.request.open({ what, maxSide: 1200 }, (file) => got.push(file));
  const photo = new File([jpeg(10)], 'foto.jpg', { type: 'image/jpeg' });
  return { ...sides, got, view, ask, photo };
}
