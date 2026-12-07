// El protocolo del vínculo (diseño de 03, § 4.4): lo que tiene su forma pasa tipado; lo demás vuelve
// como desconocido, sin tirar; la foto se corta por bytes y se vuelve a juntar en orden.
import { describe, expect, it } from 'vitest';
import { base64Length } from '../../platform/bytes.ts';
import type { Patch } from '../../platform/mirror/registry.ts';
import { platformSettings } from '../../platform/settings.ts';
import { createSnapAssembler, read, type Snap, snapParts } from './wire.ts';

describe('los mensajes del vínculo', () => {
  it('pasan los que tienen su forma', () => {
    for (const message of [
      { t: 'hello', v: 1, app: 'abc', clock: 3 },
      { t: 'bye', why: 'handover' },
      { t: 'give-up' },
      { t: 'patch', p: [{ k: 'a', v: { x: [1] }, c: 2, l: true }] },
      { t: 'snap', p: [], part: 0, of: 1 },
      { t: 'file', nonce: 'abcdefgh12345678', attempt: 1, part: 0, of: 1, data: 'AAAA' },
    ])
      expect(read(message)).toEqual({ ok: true, message });
  });

  it('lo demás vuelve como desconocido, con su tipo y sin el contenido', () => {
    expect(read({ t: 'hello', v: 2, app: 'x' })).toEqual({ ok: false, kind: 'hello' });
    expect(read({ t: 'bye', why: 'porque sí' })).toEqual({ ok: false, kind: 'bye' });
    expect(read({ t: 'x'.repeat(50) })).toEqual({ ok: false, kind: 'x'.repeat(20) });
    expect(read([1])).toEqual({ ok: false, kind: 'object' });
    expect(read('hola')).toEqual({ ok: false, kind: 'string' });
    expect(read(null)).toEqual({ ok: false, kind: 'object' });
  });

  it('una parte de un archivo: con su pedido, su envío, en rango y de hasta 44 KB (diseño de 07b2b, § 4)', () => {
    const ok = { t: 'file', nonce: 'abcdefgh12345678', attempt: 1, part: 44, of: 45, data: 'AAAA' };
    expect(read(ok).ok).toBe(true);
    const { partBytes, maxParts } = platformSettings.photoRequest;
    const full = 'A'.repeat(base64Length(partBytes));
    expect(read({ ...ok, data: full }).ok).toBe(true);
    for (const bad of [
      { ...ok, data: `${full}AAAA` },
      { ...ok, data: 'no es base64' },
      // Pasa la forma de las letras pero no se puede leer: tiraría al armar la parte.
      { ...ok, data: 'A' },
      { ...ok, data: 'AAAAA' },
      { ...ok, data: '' },
      { ...ok, nonce: 'CORTO' },
      { ...ok, attempt: 0 },
      { ...ok, part: 45 },
      { ...ok, part: -1 },
      { ...ok, of: maxParts + 1 },
      { ...ok, extra: 1 },
    ])
      expect(read(bad)).toEqual({ ok: false, kind: 'file' });
  });

  it('la parte más grande, con el sobre, entra en un lote del respaldo y en el cuerpo de 64 KB', () => {
    const { partBytes, maxParts } = platformSettings.photoRequest;
    const biggest = {
      t: 'file',
      nonce: 'abcdefgh12345678',
      attempt: 999_999,
      part: maxParts - 1,
      of: maxParts,
      data: 'A'.repeat(base64Length(partBytes)),
    };
    const message = new TextEncoder().encode(JSON.stringify(biggest)).length;
    expect(message).toBeLessThanOrEqual(platformSettings.relayed.maxBytes);
    const body = new TextEncoder().encode(JSON.stringify({ messages: [biggest] })).length;
    expect(body).toBeLessThanOrEqual(64_000);
  });
});

describe('la foto en partes', () => {
  const photo: Patch[] = Array.from({ length: 10 }, (_, i) => ({
    k: `k${i}`,
    v: 'x'.repeat(40),
    c: 1,
    l: true,
  }));

  it('se corta por bytes y se junta igual', () => {
    const parts = snapParts(photo, 200);
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) expect(JSON.stringify(part).length).toBeLessThan(400);
    const join = createSnapAssembler();
    const results = parts.map((part) => join(part));
    expect(results.slice(0, -1).every((r) => r === undefined)).toBe(true);
    expect(results.at(-1)).toEqual(photo);
  });

  it('una foto vacía es una parte; una parte fuera de orden se descarta y otra foto empieza de cero', () => {
    expect(snapParts([], 100)).toEqual([{ t: 'snap', p: [], part: 0, of: 1 }]);
    const join = createSnapAssembler();
    const [first, second] = snapParts(photo, 200) as [Snap, Snap];
    expect(join(second)).toBeUndefined();
    join(first);
    expect(join(first)).toBeUndefined();
    expect(join(second)).toBeUndefined();
  });
});
