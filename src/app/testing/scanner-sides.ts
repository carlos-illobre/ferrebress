// Dos lectores con dos espejos conectados, como las pruebas del espejo: la computadora y el celular,
// cada uno con su dirección y lo que recibió.
import { createMirror, type Mirror } from '../platform/mirror/registry.ts';
import { createScanner } from '../platform/scanner/create.ts';
import { appScannerDeps } from '../platform/scanner/scanner.ts';
import { createStore } from '../platform/store.ts';

// Dos espejos que se pueden conectar y desconectar.
export function link() {
  const computer = createMirror();
  const phone = createMirror();
  const connect = () => {
    computer.attach({ leader: true, over: 'direct', send: (p) => phone.receive(p) });
    phone.attach({ leader: false, over: 'direct', send: (p) => computer.receive(p) });
  };
  return { computer, phone, connect };
}

export function side(mirror: Mirror, phone: boolean, connected = { now: true }) {
  const path = createStore({ path: '/catalog' });
  const scanner = createScanner({
    ...appScannerDeps,
    mirror,
    phone: () => phone,
    path,
    connected: () => connected.now,
  });
  const stop = scanner.start();
  const got: string[] = [];
  return { scanner, path, stop, got, onCode: (code: string) => got.push(code) };
}

export function two() {
  const mirrors = link();
  mirrors.connect();
  const connected = { now: true };
  const pc = side(mirrors.computer, false, connected);
  return { pc, cel: side(mirrors.phone, true), mirrors, connected };
}
