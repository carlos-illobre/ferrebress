// El pedido de foto con el celular lejos (03 · E65 y E67; diseño de 07b2b, § 4 y § 11): sin Ferrebress
// abierto, con la cámara abierta o con la página cargada de nuevo, la computadora espera y el celular
// vuelve a mostrar el pedido al conectarse.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { jpeg, photoSetup } from '../../testing/photo-sides.ts';
import type { FilePart } from '../peer/files.ts';
import { platformSettings } from '../settings.ts';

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

describe('el pedido de foto con el celular lejos', () => {
  it('E65: sin el celular abierto espera; al abrirlo lo muestra; a los 10 minutos sin foto vence', async () => {
    vi.useFakeTimers();
    const { phone, got, view, ask, photo, wire } = setup();
    // El celular no tiene Ferrebress abierto: la computadora lo dice y espera.
    sides?.hide();
    sides?.fresh();
    ask();
    expect(view('pc')).toEqual({ state: 'waiting' });
    expect(view('phone')).toEqual({ state: 'closed' });
    // Al abrirlo, muestra el pedido.
    sides?.back();
    expect(view('phone')).toEqual({ state: 'asked', what: 'de Martillo carpintero' });
    vi.advanceTimersByTime(platformSettings.photoRequest.waitMs);
    expect(view('pc')).toEqual({ state: 'closed' });
    expect(view('phone')).toEqual({ state: 'closed' });
    // Con una llegando, el vencimiento no la corta: termina.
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

  it('E67: el celular que recarga la página al volver de la cámara vuelve a mostrar el pedido', async () => {
    const { phone, got, view, ask, photo } = setup();
    ask();
    phone.request.openingCamera();
    sides?.hide();
    // Al volver de la cámara, la página se carga de nuevo: un celular nuevo, sin nada.
    sides?.fresh();
    expect(view('phone')).toEqual({ state: 'closed' });
    sides?.back();
    expect(view('phone')).toEqual({ state: 'asked', what: 'de Martillo carpintero' });
    expect(view('pc')).toEqual({ state: 'remote' });
    // Y la foto que saca llega.
    await phone.request.picked(photo);
    expect(got).toHaveLength(1);
  });
});
