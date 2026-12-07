// El pedido de foto de Ferrebress arranca con quien usa la aplicación y se apaga (diseño de 07b2b, § 4).
// El lado lo da el vínculo, no el navegador.
import { expect, it } from 'vitest';
import { mirror } from '../mirror/registry.ts';
import { peerFiles } from '../peer/files.ts';
import { createStore } from '../store.ts';
import { photoRequest, watchPhotoRequest } from './photo-request.ts';

const files = (side: 'phone' | 'computer') => ({
  side,
  send: () => true,
  expect: () => undefined,
  vouch: () => ({}),
});

it('otra persona cierra el pedido; otro aviso de la misma, no', () => {
  const people = createStore({ userId: 'ana', name: 'Ana' });
  const stop = watchPhotoRequest(people, (person) => person.userId);
  expect(photoRequest.open({ what: 'de Martillo', maxSide: 1200 }, () => undefined)).toBe(true);
  people.set({ userId: 'ana', name: 'Ana María' });
  expect(photoRequest.busy()).toBe(true);
  people.set({ userId: 'beto', name: 'Beto' });
  expect(photoRequest.busy()).toBe(false);
  stop();
});

it('seguridad: el lado sale del vínculo; si cambia, lo de antes se cierra y espeja del lado nuevo', () => {
  peerFiles.set(files('computer'));
  const stop = watchPhotoRequest(createStore('ana'), (who) => who);
  // Como computadora pide; el celular del vínculo no.
  expect(photoRequest.open({ what: 'de Martillo', maxSide: 1200 }, () => undefined)).toBe(true);
  peerFiles.set(files('phone'));
  expect(photoRequest.busy()).toBe(false);
  expect(photoRequest.open({ what: 'de Martillo', maxSide: 1200 }, () => undefined)).toBe(false);
  // Ahora lee el pedido que espeja la computadora.
  const ask = { nonce: 'a1b2c3d4e5f6g7h8', what: 'de Pinza', maxSide: 1200 };
  const nothing = { ask: null, got: null, failed: null, camera: null, cancel: null };
  mirror.receive([{ k: 'photo-request.computer', v: { ...nothing, ask }, c: 99, l: true }]);
  expect(photoRequest.state.get().theirs).toMatchObject({ what: 'de Pinza', stage: 'asked' });
  // Otro aviso del mismo lado no cambia nada.
  peerFiles.set({ ...files('phone') });
  expect(photoRequest.state.get().theirs).toMatchObject({ stage: 'asked' });
  stop();
  peerFiles.set(undefined);
});

it('seguridad: la computadora no muestra un pedido que venga del celular', () => {
  peerFiles.set(files('computer'));
  const stop = watchPhotoRequest(createStore('ana'), (who) => who);
  const ask = { nonce: 'b2c3d4e5f6g7h8i9', what: 'de Pinza', maxSide: 1200 };
  const nothing = { ask: null, got: null, failed: null, camera: null, cancel: null };
  mirror.receive([{ k: 'photo-request.phone', v: { ...nothing, ask }, c: 98, l: true }]);
  expect(photoRequest.state.get().theirs).toBeUndefined();
  expect(photoRequest.state.get().own).toBeUndefined();
  stop();
  peerFiles.set(undefined);
});
