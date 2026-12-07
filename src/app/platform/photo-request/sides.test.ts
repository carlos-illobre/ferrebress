// El pedido de foto, lo de cada lado que no se ve en el recorrido (03 · R10; diseño de 07b2b, § 4 y
// § 11): las partes que no cuentan, el celular sin pedido o sin la computadora, y el vínculo tarde.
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

describe('el pedido de foto, en los bordes', () => {
  it('la computadora no manda archivos y el celular no los recibe', () => {
    const { pc, phone } = setup();
    expect(pc.files.get()?.send('abcdefgh12345678', 1, new Uint8Array(1))).toBe(false);
    expect(() => phone.files.get()?.expect(null)).not.toThrow();
  });

  it('seguridad: partes de otro pedido, de un envío viejo, repetidas, fuera de rango, de otro tamaño, que no son JPEG o sin el otro conectado no llegan', async () => {
    const { pc, got, view, ask, split, expected } = setup();
    ask();
    const nonce = expected() as string;
    const { partBytes } = platformSettings.photoRequest;
    const two = (attempt: number, bytes = jpeg(partBytes + 1)) => split(nonce, attempt, bytes);
    sides?.inject({ ...(two(5)[0] as FilePart), nonce: 'otropedido123456' });
    expect(view('pc')).toEqual({ state: 'remote' });
    // Repetida: cuenta una vez.
    sides?.inject(two(5)[0] as FilePart);
    sides?.inject(two(5)[0] as FilePart);
    expect(view('pc')).toEqual({ state: 'sending', percent: 50 });
    // Un envío más viejo no cuenta.
    sides?.inject(two(4)[1] as FilePart);
    expect(got).toEqual([]);
    // Otro tamaño: el envío falla, y sus partes de después tampoco cuentan.
    sides?.inject({ ...(two(5)[1] as FilePart), of: 3 });
    expect(view('pc')).toEqual({ state: 'failed' });
    sides?.inject(two(5)[1] as FilePart);
    expect(got).toEqual([]);
    // Fuera de rango.
    sides?.inject({ ...(two(6)[0] as FilePart), part: 7 });
    expect(view('pc')).toEqual({ state: 'failed' });
    // No es una JPEG.
    const notJpeg = split(nonce, 7, new Uint8Array([1, 2, 3]));
    sides?.inject(notJpeg[0] as FilePart);
    expect(view('pc')).toEqual({ state: 'failed' });
    // Sin el otro conectado.
    pc.other.set({ kind: 'away' });
    sides?.inject(split(nonce, 8, jpeg(5))[0] as FilePart);
    expect(got).toEqual([]);
  });

  it('el celular: sin pedido no hace nada; una foto por vez; la que termina de achicar tarde no sale', async () => {
    const { pc, phone, got, view, ask, photo } = setup();
    // Sin pedido: ni elegir ni cancelar hacen nada.
    await phone.request.picked(photo);
    phone.request.close();
    phone.request.openingCamera();
    expect(phone.shrinks).toEqual([]);
    ask();
    // Mientras achica, otra foto no entra; si se cancela mientras tanto, no sale.
    const first = phone.request.picked(photo);
    const second = phone.request.picked(photo);
    pc.request.close();
    await Promise.all([first, second]);
    expect(phone.shrinks).toHaveLength(1);
    expect(view('phone')).toEqual({ state: 'closed' });
    expect(got).toEqual([]);
  });

  it('el celular: con el otro pausado espera y sale al volver; si se corta mientras sale, no llegó', async () => {
    const { phone, got, view, ask, photo, wire } = setup();
    ask();
    phone.other.set({ kind: 'paused' });
    phone.shrinkTo({ bytes: jpeg(platformSettings.photoRequest.partBytes + 1) });
    await phone.request.picked(photo);
    expect(view('phone')).toMatchObject({ state: 'connecting' });
    phone.other.set({ kind: 'away' });
    expect(view('phone')).toMatchObject({ state: 'connecting' });
    wire.allow = 1;
    phone.other.set({ kind: 'connected' });
    expect(view('phone')).toMatchObject({ state: 'sending', percent: 50 });
    phone.other.set({ kind: 'away' });
    expect(view('phone')).toMatchObject({ state: 'failed' });
    phone.other.set({ kind: 'connected' });
    expect(view('phone')).toMatchObject({ state: 'failed' });
    expect(got).toEqual([]);
  });

  it('el vínculo que llega después recibe las partes; sin vínculo, el celular no la manda', async () => {
    const { pc, phone, got, view, ask, photo, wire } = setup();
    phone.other.set({ kind: 'away' });
    phone.other.set({ kind: 'connected' });
    const link = pc.files.get();
    pc.files.set(undefined);
    pc.files.set(link);
    ask();
    pc.files.set(undefined);
    pc.files.set(link);
    // El otro cambia sin una foto saliendo: sigue el pedido.
    phone.other.set({ kind: 'away' });
    phone.other.set({ kind: 'connected' });
    expect(view('phone')).toMatchObject({ state: 'asked' });
    const phoneLink = phone.files.get();
    phone.files.set(undefined);
    await phone.request.picked(photo);
    expect(view('phone')).toMatchObject({ state: 'failed' });
    phone.files.set(phoneLink);
    // El vínculo no la manda: no llegó.
    wire.refuse = true;
    await phone.request.picked(photo);
    expect(view('phone')).toMatchObject({ state: 'failed' });
    // Se cancela mientras sale: no queda nada.
    wire.during = () => pc.request.close();
    await phone.request.picked(photo);
    expect(view('phone')).toEqual({ state: 'closed' });
    expect(got).toEqual([]);
  });

  it('E63: el celular sin noticias de la computadora en 20 s dice que no llegó', async () => {
    vi.useFakeTimers();
    const { phone, view, ask, photo, wire } = setup();
    ask();
    wire.allow = 0;
    await phone.request.picked(photo);
    expect(view('phone')).toMatchObject({ state: 'sending' });
    vi.advanceTimersByTime(platformSettings.photoRequest.quietMs);
    expect(view('phone')).toMatchObject({ state: 'failed' });
  });
});
