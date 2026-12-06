// Lo que llega en el cuerpo de una subida: pasa de a partes, guarda los primeros 16 bytes y se corta
// sin datos por un rato o pasado el tiempo total.
import { describe, expect, it } from 'vitest';
import { type Head, incoming, type Limits } from './receive.ts';

// Un cuerpo que manda cada parte después de `everyMs`.
const dripping = (parts: number[][], everyMs = 0) =>
  new ReadableStream<Uint8Array>({
    async pull(controller) {
      const part = parts.shift();
      if (!part) return controller.close();
      await new Promise((resolve) => setTimeout(resolve, everyMs));
      controller.enqueue(new Uint8Array(part));
    },
  });

const all = async (body: ReadableStream<Uint8Array>, limits: Limits, head: Head) => {
  const parts: number[] = [];
  for await (const part of incoming(body, limits, head)) parts.push(...part);
  return parts;
};

describe('lo que llega en una subida', () => {
  it('pasa entero y guarda los primeros 16 bytes, aunque lleguen en partes', async () => {
    const head = { bytes: new Uint8Array() };
    const bytes = Array.from({ length: 30 }, (_, at) => at);
    const parts = [bytes.slice(0, 3), bytes.slice(3, 20), bytes.slice(20)];
    expect(await all(dripping(parts), { idleMs: 1000 }, head)).toEqual(bytes);
    expect([...head.bytes]).toEqual(bytes.slice(0, 16));
  });

  it('sin datos por un rato, se corta', async () => {
    const head = { bytes: new Uint8Array() };
    await expect(all(dripping([[1], [2]], 50), { idleMs: 20 }, head)).rejects.toThrow('sin datos');
  });

  it('pasado el tiempo total, se corta aunque siga llegando de a poco', async () => {
    const head = { bytes: new Uint8Array() };
    const parts = Array.from({ length: 20 }, () => [1]);
    const limits = { idleMs: 1000, totalMs: 60 };
    await expect(all(dripping(parts, 10), limits, head)).rejects.toThrow('sin datos');
  });
});
