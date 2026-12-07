// El pedido de foto con el vínculo de verdad (diseño de 07b2b, § 11, «La cámara»): abrir la cámara oculta
// el celular; la computadora sigue esperando y la foto sale cuando vuelven a estar conectados, por el
// directo dormido y por el servidor. Cada dispositivo tiene su pedido, con lo que le da su vínculo.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PeerFiles } from '../../platform/peer/files.ts';
import type { OtherDevice } from '../../platform/peer/other.ts';
import { createPhotoRequest } from '../../platform/photo-request/create.ts';
import { photoRequestView } from '../../platform/photo-request/view.ts';
import { platformSettings } from '../../platform/settings.ts';
import { createStore } from '../../platform/store.ts';
import { jpeg } from '../../testing/photo-sides.ts';
import { type Device, setupDevices, stopDevices, together } from '../../testing/two-devices.ts';
import type { PairingState } from './machine/types.ts';
import { peerOf } from './other/fill.ts';

const openWithinMs = platformSettings.direct.openWithinMs;
const stops: (() => void)[] = [];

afterEach(() => {
  platformSettings.direct.openWithinMs = openWithinMs;
  for (const stop of stops.splice(0)) stop();
  stopDevices();
  localStorage.clear();
});

// El pedido de un dispositivo, enganchado a su vínculo como en la aplicación (`other/`).
function withRequest(one: Device) {
  const other = createStore<OtherDevice>({ kind: 'none' });
  const files = createStore<PeerFiles | undefined>(undefined);
  const fill = (state: PairingState) => {
    other.set(peerOf(state, () => undefined));
    const side = 'pairing' in state ? state.pairing.side : undefined;
    if (side !== files.get()?.side) files.set(side && { side, ...one.runtime.files });
  };
  fill(one.runtime.ready.get());
  const request = createPhotoRequest({
    mirror: one.mirror,
    phone: () => files.get()?.side === 'phone',
    other,
    files,
    path: createStore({ path: '/catalogo' }),
    shrink: async () => ({ bytes: jpeg(platformSettings.photoRequest.partBytes * 2 + 10) }),
    now: Date.now,
  });
  stops.push(one.runtime.ready.subscribe(fill), request.start(createStore('ana')));
  return { request, view: () => photoRequestView(request.state.get(), other.get().kind) };
}

async function camera(kind: 'direct' | 'relayed') {
  const { pc, phone } = setupDevices();
  await together(pc, phone, kind);
  const asks = withRequest(pc);
  const takes = withRequest(phone);
  const got: File[] = [];
  asks.request.open({ what: 'de Martillo', maxSide: 1200 }, (file) => got.push(file));
  await vi.waitFor(() => expect(takes.view()).toMatchObject({ state: 'asked' }));
  // Abre la cámara: avisa y la página se oculta enseguida.
  takes.request.openingCamera();
  phone.runtime.dispatch({ type: 'tabAway', why: 'hidden' });
  await vi.waitFor(() => expect(phone.kind()).toBe('away'));
  await vi.waitFor(() => expect(asks.view()).toEqual({ state: 'remote' }));
  // Con la página oculta, elige la foto; sale al volver.
  await takes.request.picked(new File([jpeg(10)], 'foto.jpg', { type: 'image/jpeg' }));
  expect(takes.view()).toMatchObject({ state: 'connecting' });
  phone.runtime.dispatch({ type: 'tabBack' });
  await vi.waitFor(() => expect(got).toHaveLength(1), { timeout: 3000 });
  expect(asks.request.busy()).toBe(false);
  await vi.waitFor(() => expect(takes.view()).toEqual({ state: 'closed' }));
}

describe('el pedido de foto con el vínculo de verdad', () => {
  it('la cámara oculta el celular por el directo: queda dormido, la computadora espera y la foto llega', async () => {
    await camera('direct');
  });

  it('la cámara oculta el celular por el servidor: el aviso sale antes del adiós y la foto llega', async () => {
    platformSettings.direct.openWithinMs = 30;
    await relayedCamera();
  });
});

async function relayedCamera() {
  const { pc, phone, wifi } = setupDevices();
  wifi.isolate(true);
  await together(pc, phone, 'relayed');
  const asks = withRequest(pc);
  const takes = withRequest(phone);
  const got: File[] = [];
  asks.request.open({ what: 'de Martillo', maxSide: 1200 }, (file) => got.push(file));
  await vi.waitFor(() => expect(takes.view()).toMatchObject({ state: 'asked' }));
  takes.request.openingCamera();
  phone.runtime.dispatch({ type: 'tabAway', why: 'hidden' });
  await vi.waitFor(() => expect(phone.kind()).toBe('away'));
  // El aviso de la cámara llegó antes del adiós: no dice «Abrí Ferrebress en el celular».
  await vi.waitFor(() => expect(pc.kind()).not.toBe('relayed'));
  expect(asks.view()).toEqual({ state: 'remote' });
  await takes.request.picked(new File([jpeg(10)], 'foto.jpg', { type: 'image/jpeg' }));
  phone.runtime.dispatch({ type: 'tabBack' });
  await vi.waitFor(() => expect(got).toHaveLength(1), { timeout: 5000 });
}
