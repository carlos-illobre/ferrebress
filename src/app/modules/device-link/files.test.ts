// Archivos entre los dos vinculados (diseño de 07b2b, § 4): el celular manda una foto en partes, por el
// directo y por el servidor, y la computadora recibe solo las del pedido que espera, en orden y por la
// conexión que espeja. El celular no recibe, la computadora no manda, y el diario no guarda el
// contenido ni el pedido.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { type FilePart, peerFiles } from '../../platform/peer/files.ts';
import { platformSettings } from '../../platform/settings.ts';
import { pause, setupDevices as setup, stopDevices, together } from '../../testing/two-devices.ts';
import { fillPeerFiles } from './other/files.ts';

const openWithinMs = platformSettings.direct.openWithinMs;

afterEach(() => {
  platformSettings.direct.openWithinMs = openWithinMs;
  stopDevices();
  localStorage.clear();
});

const nonce = 'abcdefgh12345678';
const photo = (size: number) => Uint8Array.from({ length: size }, (_, at) => at % 251);

function joined(parts: FilePart[]) {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.bytes.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part.bytes, at);
    at += part.bytes.length;
  }
  return all;
}

describe('archivos entre los vinculados', () => {
  it('03 · E60: por el directo llega en partes, en orden, y entera', async () => {
    const { pc, phone } = setup();
    await together(pc, phone);
    const got: FilePart[] = [];
    pc.runtime.files.expect(nonce, (part) => got.push(part));
    const bytes = photo(100_000);
    expect(phone.runtime.files.send(nonce, 1, bytes)).toBe(true);
    await vi.waitFor(() => expect(got).toHaveLength(3));
    expect(got.map((part) => [part.attempt, part.part, part.of])).toEqual([
      [1, 0, 3],
      [1, 1, 3],
      [1, 2, 3],
    ]);
    expect(joined(got)).toEqual(bytes);
    const diary = JSON.stringify([...pc.journal.entries(), ...phone.journal.entries()]);
    expect(diary).not.toContain(nonce);
    expect(diary).toContain('file-sent');
  });

  it('03 · E61: por el servidor llega igual, de a un lote por vez', async () => {
    platformSettings.direct.openWithinMs = 30;
    const { pc, phone, wifi, server } = setup();
    wifi.isolate(true);
    await together(pc, phone, 'relayed');
    const got: FilePart[] = [];
    pc.runtime.files.expect(nonce, (part) => got.push(part));
    const { partBytes, maxParts } = platformSettings.photoRequest;
    const bytes = photo(partBytes * 4 + 10);
    phone.runtime.files.send(nonce, 2, bytes);
    await vi.waitFor(() => expect(got).toHaveLength(5));
    expect(joined(got)).toEqual(bytes);
    // Cada parte grande va en su lote (la última, chica, entra con la anterior).
    expect(
      server.world.calls.filter((call) => call === 'phone:relay').length,
    ).toBeGreaterThanOrEqual(4);
    // Más de 45 partes no sale.
    expect(phone.runtime.files.send(nonce, 3, photo(partBytes * maxParts + 1))).toBe(false);
  });

  it('seguridad: sin pedido, de otro pedido, en el celular o desde la computadora, nada llega', async () => {
    const { pc, phone } = setup();
    await together(pc, phone);
    const got = vi.fn();
    phone.runtime.files.send(nonce, 1, photo(10));
    pc.runtime.files.expect('otropedido123456', got);
    phone.runtime.files.send(nonce, 1, photo(10));
    // La computadora no manda; el celular no recibe.
    phone.runtime.files.expect(nonce, got);
    expect(pc.runtime.files.send(nonce, 1, photo(10))).toBe(false);
    pc.runtime.files.expect(null);
    phone.runtime.files.send(nonce, 1, photo(10));
    await vi.waitFor(() =>
      expect(pc.notes().filter((note) => note === 'ignored').length).toBeGreaterThanOrEqual(3),
    );
    await pause(50);
    expect(got).not.toHaveBeenCalled();
  });

  it('sin conexión con el otro no sale nada', () => {
    const { phone } = setup();
    expect(phone.runtime.files.send(nonce, 1, photo(10))).toBe(false);
  });

  it('el punto de enganche: con el lado del vínculo mientras hay uno, y nada al soltarlo', async () => {
    const { pc, phone } = setup();
    const stop = fillPeerFiles(pc.runtime);
    expect(peerFiles.get()).toBeUndefined();
    await together(pc, phone);
    expect(peerFiles.get()?.side).toBe('computer');
    stop();
    expect(peerFiles.get()).toBeUndefined();
  });
});
