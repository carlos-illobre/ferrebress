// El pedido de foto entre la computadora y el celular (03 · R10, E59 a E67; diseño de 07b2b, § 4 y
// § 11), con dos espejos conectados y un cable de mentira para las partes.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { jpeg, photoSetup } from '../../testing/photo-sides.ts';
import type { FilePart } from '../peer/files.ts';
import { platformSettings } from '../settings.ts';
import { photoRequestView } from './view.ts';

let sides: ReturnType<typeof photoSetup> | undefined;
afterEach(() => {
  sides?.stop();
  sides = undefined;
  vi.useRealTimers();
});

const setup = () => {
  sides = photoSetup();
  return sides;
};

describe('el pedido de foto', () => {
  it('E59, E60: la computadora pide, el celular la saca, los dos ven el avance y llega', async () => {
    const { pc, phone, got, view, ask, photo, wire } = setup();
    expect(ask()).toBe(true);
    expect(view('pc')).toEqual({ state: 'remote' });
    expect(view('phone')).toEqual({ state: 'asked', what: 'de Martillo carpintero' });
    const big = jpeg(platformSettings.photoRequest.partBytes * 2 + 5);
    phone.shrinkTo({ bytes: big });
    // El cable deja pasar una parte: los dos van en el 33 %.
    wire.allow = 1;
    await phone.request.picked(photo);
    expect(phone.shrinks).toEqual([{ file: photo, maxSide: 1200 }]);
    expect(view('pc')).toEqual({ state: 'sending', percent: 33 });
    expect(view('phone')).toMatchObject({ state: 'sending', percent: 33 });
    expect(pc.request.traveling()).toBe(true);
    expect(got).toEqual([]);
    // Las otras dos llegan (las mismas, de nuevo, por el cable).
    for (const part of wire.sent.slice(1)) sides?.inject(part);
    expect(got).toHaveLength(1);
    expect(got[0]?.type).toBe('image/jpeg');
    expect(new Uint8Array(await (got[0] as File).arrayBuffer())).toEqual(big);
    expect(view('pc')).toEqual({ state: 'closed' });
    expect(view('phone')).toEqual({ state: 'closed' });
    expect(pc.request.busy()).toBe(false);
    expect(pc.request.traveling()).toBe(false);
  });

  it('R10.8: un pedido a la vez; el celular no pide; para qué, limpio y recortado', () => {
    const { pc, phone, view, ask } = setup();
    expect(phone.request.open({ what: 'x', maxSide: 1200 }, () => undefined)).toBe(false);
    expect(pc.request.open({ what: '   ', maxSide: 1200 }, () => undefined)).toBe(false);
    expect(ask(`<b>de‮ Tornillo</b> ${'x'.repeat(300)}`)).toBe(true);
    expect(pc.request.busy()).toBe(true);
    expect(ask()).toBe(false);
    const what = view('phone').what as string;
    expect(what.startsWith('<b>de Tornillo</b>')).toBe(true);
    expect([...what].length).toBe(platformSettings.photoRequest.whatMax);
    expect(what.endsWith('x…')).toBe(true);
    // Justo en el tope, entero y sin «…».
    pc.request.close();
    const exact = 'y'.repeat(platformSettings.photoRequest.whatMax);
    ask(exact);
    expect(view('phone').what).toBe(exact);
  });

  it('E62: una foto que no sirve lo dice en el celular y el pedido sigue; otra después llega', async () => {
    const { phone, got, view, ask, photo } = setup();
    ask();
    phone.shrinkTo({ refused: 'heic' });
    await phone.request.picked(photo);
    expect(view('phone')).toEqual({
      state: 'refused',
      what: 'de Martillo carpintero',
      refused: 'heic',
    });
    expect(view('pc')).toEqual({ state: 'remote' });
    phone.shrinkTo({ bytes: jpeg(50) });
    await phone.request.picked(photo);
    expect(got).toHaveLength(1);
  });

  it('E64, R10.7: cancelar en la computadora o en el celular lo cierra en los dos; lo que saque después no llega', async () => {
    const { pc, phone, got, view, ask, photo } = setup();
    ask();
    pc.request.close();
    expect(view('phone')).toEqual({ state: 'closed' });
    await phone.request.picked(photo);
    ask();
    phone.request.close();
    expect(view('pc')).toEqual({ state: 'closed' });
    expect(view('phone')).toEqual({ state: 'closed' });
    await phone.request.picked(photo);
    expect(got).toEqual([]);
  });

  it('R10.7: cancelar en el celular con la foto ya viajando: termina y llega', async () => {
    const { phone, got, ask, photo, wire } = setup();
    ask();
    phone.shrinkTo({ bytes: jpeg(platformSettings.photoRequest.partBytes + 1) });
    wire.allow = 1;
    await phone.request.picked(photo);
    phone.request.close();
    sides?.inject(wire.sent[1] as FilePart);
    expect(got).toHaveLength(1);
  });

  it('E63: si se corta en el camino, los dos dicen que no llegó y el pedido sigue; la segunda vez llega', async () => {
    const { pc, phone, got, view, ask, photo, wire } = setup();
    ask();
    phone.shrinkTo({ bytes: jpeg(platformSettings.photoRequest.partBytes + 1) });
    wire.allow = 1;
    await phone.request.picked(photo);
    pc.other.set({ kind: 'away' });
    phone.other.set({ kind: 'away' });
    expect(view('pc')).toEqual({ state: 'failed' });
    expect(view('phone')).toMatchObject({ state: 'failed' });
    pc.other.set({ kind: 'connected' });
    phone.other.set({ kind: 'connected' });
    wire.allow = Number.POSITIVE_INFINITY;
    await phone.request.picked(photo);
    expect(got).toHaveLength(1);
  });

  it('E63: sin una parte nueva en 20 s, o con el envío de más de 2 minutos, no llegó', async () => {
    vi.useFakeTimers();
    const { phone, view, ask, photo, wire, split, expected } = setup();
    ask();
    const { partBytes } = platformSettings.photoRequest;
    phone.shrinkTo({ bytes: jpeg(partBytes * 3) });
    wire.allow = 1;
    await phone.request.picked(photo);
    vi.advanceTimersByTime(platformSettings.photoRequest.quietMs);
    expect(view('pc')).toEqual({ state: 'failed' });
    expect(view('phone')).toMatchObject({ state: 'failed' });
    // Un envío que gotea una parte cada 15 s se corta a los 2 minutos.
    const parts = split(expected() as string, 9_999_999_999, jpeg(partBytes * 45));
    let at = 0;
    for (let s = 0; s < 120; s += 15) {
      sides?.inject(parts[at++] as FilePart);
      vi.advanceTimersByTime(15_000);
    }
    expect(view('pc')).toEqual({ state: 'failed' });
  });

  it('R10.7, 07 · E72, E73: cambiar de pantalla cierra el que espera; el que llega termina, y si falla, se cierra', async () => {
    const { pc, phone, got, view, ask, photo, wire } = setup();
    ask();
    pc.path.set({ path: '/otra' });
    expect(view('pc')).toEqual({ state: 'closed' });
    expect(view('phone')).toEqual({ state: 'closed' });
    // En el celular, cambiar de pantalla no lo cierra.
    ask();
    phone.path.set({ path: '/otra' });
    expect(view('phone')).toMatchObject({ state: 'asked' });
    phone.shrinkTo({ bytes: jpeg(platformSettings.photoRequest.partBytes + 1) });
    wire.allow = 1;
    await phone.request.picked(photo);
    pc.path.set({ path: '/catalogo' });
    expect(view('pc')).toMatchObject({ state: 'sending' });
    sides?.inject(wire.sent[1] as FilePart);
    expect(got).toHaveLength(1);
    // Y si la que llegaba falla, el pedido no queda abierto para otra pantalla.
    ask();
    wire.allow = 1;
    await phone.request.picked(photo);
    pc.path.set({ path: '/otra' });
    pc.other.set({ kind: 'away' });
    expect(view('pc')).toEqual({ state: 'closed' });
  });

  it('E66: vence a los 10 minutos sin foto; con una llegando, termina', async () => {
    vi.useFakeTimers();
    const { phone, got, view, ask, photo, wire } = setup();
    ask();
    vi.advanceTimersByTime(platformSettings.photoRequest.waitMs);
    expect(view('pc')).toEqual({ state: 'closed' });
    ask();
    vi.advanceTimersByTime(platformSettings.photoRequest.waitMs - 5000);
    phone.shrinkTo({ bytes: jpeg(platformSettings.photoRequest.partBytes + 1) });
    wire.allow = 1;
    await phone.request.picked(photo);
    vi.advanceTimersByTime(10_000);
    expect(view('pc')).toMatchObject({ state: 'sending' });
    sides?.inject(wire.sent.at(-1) as FilePart);
    expect(got).toHaveLength(1);
  });

  it('la cámara oculta el celular: la computadora sigue esperando y la foto sale al volver', async () => {
    const { pc, phone, got, view, ask, photo } = setup();
    ask();
    sides?.hide();
    expect(view('pc')).toEqual({ state: 'waiting' });
    sides?.back();
    phone.request.openingCamera();
    sides?.hide();
    expect(view('pc')).toEqual({ state: 'remote' });
    await phone.request.picked(photo);
    expect(view('phone')).toMatchObject({ state: 'connecting' });
    expect(got).toEqual([]);
    sides?.back();
    expect(got).toHaveLength(1);
    expect(pc.request.busy()).toBe(false);
  });

  it('E67: un celular que se arma de nuevo vuelve a mostrar el pedido de la foto del espejo', () => {
    const { view, ask } = setup();
    ask();
    sides?.hide();
    sides?.phone.stop();
    sides?.back();
    expect(view('pc')).toEqual({ state: 'remote' });
  });

  it('otra persona en la computadora o en el celular cierra el pedido, sin entregar nada', async () => {
    const { pc, phone, got, view, ask, photo } = setup();
    ask();
    pc.who.set('beto');
    expect(view('pc')).toEqual({ state: 'closed' });
    expect(view('phone')).toEqual({ state: 'closed' });
    ask();
    phone.who.set('beto');
    expect(view('phone')).toEqual({ state: 'closed' });
    await phone.request.picked(photo);
    expect(got).toEqual([]);
  });
});

describe('lo que muestra', () => {
  const own = { what: 'x', travel: undefined, failed: false, camera: false };
  it('la computadora, según cómo está el celular', () => {
    const local = { own, theirs: undefined };
    expect(photoRequestView(local, 'connected').state).toBe('remote');
    expect(photoRequestView(local, 'away').state).toBe('waiting');
    expect(photoRequestView({ ...local, own: { ...own, camera: true } }, 'away').state).toBe(
      'remote',
    );
    expect(photoRequestView(local, 'paused').state).toBe('paused');
    expect(photoRequestView(local, 'unlinked').state).toBe('unlinked');
    expect(photoRequestView(local, 'none').state).toBe('unlinked');
    expect(photoRequestView({ own: undefined, theirs: undefined }, 'connected').state).toBe(
      'closed',
    );
  });
});
