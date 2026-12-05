// El lector entre dos dispositivos (03 · R9; diseño de 07b1, § 5): el pedido, la respuesta solo para
// quien pidió y con su número, cerrar de cualquiera de los dos lados, cambiar de pantalla y el tope
// de tiempo. Con dos espejos conectados, como las pruebas del espejo.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMirror, type Mirror } from '../mirror/registry.ts';
import { platformSettings } from '../settings.ts';
import { createStore } from '../store.ts';
import { createScanner, scanner, watchScanner } from './scanner.ts';

// Dos espejos que se pueden conectar y desconectar.
function link() {
  const computer = createMirror();
  const phone = createMirror();
  const connect = () => {
    computer.attach({ leader: true, over: 'direct', send: (p) => phone.receive(p) });
    phone.attach({ leader: false, over: 'direct', send: (p) => computer.receive(p) });
  };
  return { computer, phone, connect };
}

function side(mirror: Mirror, phone: boolean) {
  const path = createStore({ path: '/catalog' });
  const scanner = createScanner({ mirror, phone: () => phone, path });
  const stop = scanner.start();
  const got: string[] = [];
  return { scanner, path, stop, got, onCode: (code: string) => got.push(code) };
}

function two() {
  const mirrors = link();
  mirrors.connect();
  return { pc: side(mirrors.computer, false), cel: side(mirrors.phone, true), mirrors };
}

describe('el lector entre los dos dispositivos', () => {
  afterEach(() => vi.useRealTimers());

  it('device-link-E52: lo que lee el celular queda en el lugar que pidió la computadora', () => {
    const { pc, cel } = two();
    pc.scanner.open('catalog.search', pc.onCode);
    expect(pc.scanner.state.get().own?.place).toBe('catalog.search');
    expect(cel.scanner.state.get().theirs?.place).toBe('catalog.search');
    cel.scanner.openCamera();
    expect(cel.scanner.state.get().camera).toBe(true);
    expect(cel.scanner.answer(' 7790001000017 ')).toBe(true);
    expect(pc.got).toEqual(['7790001000017']);
    expect(cel.got).toEqual([]);
    // Se cierra en los dos.
    expect(pc.scanner.state.get().own).toBeUndefined();
    expect(cel.scanner.state.get()).toMatchObject({ theirs: undefined, camera: false });
  });

  it('device-link-E49: lo tipeado del mismo lado no pasa por el espejo', () => {
    const { pc, cel } = two();
    pc.scanner.open('catalog.search', pc.onCode);
    expect(pc.scanner.answer('abc 1')).toBe(true);
    expect(pc.got).toEqual(['abc 1']);
    expect(cel.scanner.state.get().theirs).toBeUndefined();
    // Sin pedido, o con algo que no es un código, no hace nada.
    expect(pc.scanner.answer('7790001000017')).toBe(false);
    pc.scanner.open('catalog.search', pc.onCode);
    expect(pc.scanner.answer('  ')).toBe(false);
    expect(pc.scanner.answer('a‮b')).toBe(false);
    expect(pc.scanner.answer('x'.repeat(65))).toBe(false);
    expect(pc.got).toEqual(['abc 1']);
  });

  it('la computadora le tipea el código a un pedido del celular', () => {
    const { pc, cel } = two();
    cel.scanner.open('catalog.search', cel.onCode);
    expect(pc.scanner.state.get().theirs?.place).toBe('catalog.search');
    pc.scanner.answer('7790001000017');
    expect(cel.got).toEqual(['7790001000017']);
    expect(pc.scanner.state.get().theirs).toBeUndefined();
  });

  it('device-link-E55: cerrar de cualquier lado lo cierra en los dos, y lo que llega después no se usa', () => {
    const { pc, cel } = two();
    pc.scanner.open('catalog.search', pc.onCode);
    pc.scanner.close();
    expect(cel.scanner.state.get().theirs).toBeUndefined();
    expect(cel.scanner.answer('7790001000017')).toBe(false);
    pc.scanner.open('catalog.search', pc.onCode);
    cel.scanner.close();
    expect(pc.scanner.state.get().own).toBeUndefined();
    // El mismo pedido no vuelve a mostrarse en el celular.
    expect(cel.scanner.state.get().theirs).toBeUndefined();
    expect(pc.got).toEqual([]);
  });

  it('una respuesta de otro pedido, o de una pantalla anterior, no se usa', () => {
    const { pc, cel, mirrors } = two();
    pc.scanner.open('catalog.search', pc.onCode);
    const old = cel.scanner.state.get().theirs?.nonce as string;
    // Cambiar de pantalla cierra el pedido; el de la pantalla nueva tiene otro número.
    pc.path.set({ path: '/catalog/products/1' });
    expect(pc.scanner.state.get().own).toBeUndefined();
    pc.path.set({ path: '/catalog/products/1' });
    pc.scanner.open('catalog.search', pc.onCode);
    // El otro contesta tarde el pedido viejo.
    const stale = { ask: null, answer: { nonce: old, code: '7790001000017' }, cancel: old };
    mirrors.computer.receive([{ k: 'scanner.phone', v: stale, c: 9999, l: false }]);
    expect(pc.got).toEqual([]);
    expect(pc.scanner.state.get().own?.place).toBe('catalog.search');
  });

  it('device-link-E58: un pedido que espera al celular vence a los 10 minutos', () => {
    vi.useFakeTimers();
    const mirrors = link();
    const pc = side(mirrors.computer, false);
    pc.scanner.open('catalog.search', pc.onCode);
    vi.advanceTimersByTime(platformSettings.scanner.waitMs - 1);
    expect(pc.scanner.state.get().own).toBeDefined();
    vi.advanceTimersByTime(1);
    expect(pc.scanner.state.get().own).toBeUndefined();
    // Al conectarse, el celular no lo ve.
    const cel = side(mirrors.phone, true);
    mirrors.connect();
    expect(cel.scanner.state.get().theirs).toBeUndefined();
  });

  it('device-link-E54: un pedido que espera llega al celular cuando se conecta', () => {
    const mirrors = link();
    const pc = side(mirrors.computer, false);
    pc.scanner.open('catalog.search', pc.onCode);
    const cel = side(mirrors.phone, true);
    mirrors.connect();
    // La foto del espejo al conectarse (diseño de 03, § 5.3).
    mirrors.phone.receive(mirrors.computer.snapshot(0, false));
    expect(cel.scanner.state.get().theirs?.place).toBe('catalog.search');
  });

  it('un pedido nuevo cierra el anterior; un lugar sin su forma no se pide', () => {
    const { pc } = two();
    const first: string[] = [];
    pc.scanner.open('catalog.search', (code) => first.push(code));
    pc.scanner.open('catalog.barcode:1', pc.onCode);
    pc.scanner.open('<script>', pc.onCode);
    pc.scanner.answer('7790001000017');
    expect(first).toEqual([]);
    expect(pc.got).toEqual(['7790001000017']);
  });

  it('device-link-E50: si la cámara falla, lo dice hasta cerrar; sin pedido no cambia nada', () => {
    const { cel } = two();
    cel.scanner.cameraFailed();
    cel.scanner.openCamera();
    expect(cel.scanner.state.get()).toMatchObject({ failed: false, camera: false });
    cel.scanner.open('catalog.search', cel.onCode);
    cel.scanner.cameraFailed();
    expect(cel.scanner.state.get().failed).toBe(true);
    cel.scanner.close();
    expect(cel.scanner.state.get().failed).toBe(false);
    // Cerrar sin nada abierto no hace nada.
    cel.scanner.close();
  });

  it('al apagarse deja de espejar y cierra su pedido', () => {
    const { pc, cel } = two();
    pc.scanner.open('catalog.search', pc.onCode);
    pc.stop();
    expect(pc.scanner.state.get().own).toBeUndefined();
    cel.stop();
  });

  it('el de la aplicación arranca con el espejo y la dirección de la aplicación', () => {
    const stop = watchScanner();
    scanner.open('catalog.search', () => undefined);
    expect(scanner.state.get().own?.place).toBe('catalog.search');
    stop();
    expect(scanner.state.get().own).toBeUndefined();
  });
});
