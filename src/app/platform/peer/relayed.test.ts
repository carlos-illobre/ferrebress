// El respaldo por el servidor (diseño de 03, § 4.3; diseño de 07b2b, § 4): juntar lo de 50 ms en
// lotes, uno por vez, recibir, reintentar con «muchos pedidos» y cerrar si el servidor no acepta.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { platformSettings } from '../settings.ts';
import { createRelayed } from './relayed.ts';
import { maxMessageBytes } from './transport.ts';

afterEach(() => vi.useRealTimers());

describe('por el servidor', () => {
  it('junta lo de 50 ms en un lote, recibe del canal, y si el servidor no acepta se cierra', async () => {
    vi.useFakeTimers();
    const batches: unknown[][] = [];
    let receive: (batch: unknown[]) => void = () => undefined;
    let accepts = true;
    const unsubscribed = vi.fn();
    const relayed = createRelayed({
      send: async (batch) => {
        batches.push(batch);
        return accepts;
      },
      subscribe: (r) => {
        receive = r as never;
        return unsubscribed;
      },
    });
    relayed.transport.send({ a: 1 });
    relayed.transport.send({ a: 2 });
    await vi.advanceTimersByTimeAsync(platformSettings.relayed.batchMs);
    expect(batches).toEqual([[{ a: 1 }, { a: 2 }]]);
    expect(relayed.roundTripMs()).toBe(0);
    const got = vi.fn();
    relayed.transport.onMessage(got);
    receive([{ b: 1 }, { b: 2 }]);
    expect(got).toHaveBeenCalledTimes(2);
    accepts = false;
    const reasons: string[] = [];
    relayed.transport.onClose((why) => reasons.push(why));
    relayed.transport.send({ a: 3 });
    await vi.advanceTimersByTimeAsync(platformSettings.relayed.batchMs);
    expect(reasons).toEqual(['lost']);
    expect(unsubscribed).toHaveBeenCalled();
  });

  it('al cerrarlo, lo que quedaba por mandar sale igual, salvo lo que se puede tirar', () => {
    const batches: unknown[][] = [];
    const relayed = createRelayed({
      send: async (batch) => Boolean(batches.push(batch)),
      subscribe: () => () => undefined,
      droppable: (message) => (message as { t?: string }).t === 'file',
    });
    relayed.transport.send({ t: 'file' });
    relayed.transport.send({ t: 'bye' });
    relayed.transport.send({ t: 'file' });
    relayed.transport.close('closed');
    expect(batches).toEqual([[{ t: 'bye' }]]);
  });

  it('con «muchos pedidos» espera lo que dice el servidor y manda el mismo lote; a la cuarta, se cierra', async () => {
    vi.useFakeTimers();
    const batches: unknown[][] = [];
    let answer: boolean | { retryInMs: number } = { retryInMs: 2000 };
    const relayed = createRelayed({
      send: async (batch) => {
        batches.push(batch);
        return answer;
      },
      subscribe: () => () => undefined,
    });
    const reasons: string[] = [];
    relayed.transport.onClose((why) => reasons.push(why));
    relayed.transport.send({ a: 1 });
    await vi.advanceTimersByTimeAsync(platformSettings.relayed.batchMs);
    expect(batches).toEqual([[{ a: 1 }]]);
    await vi.advanceTimersByTimeAsync(1999);
    expect(batches).toHaveLength(1);
    answer = true;
    await vi.advanceTimersByTimeAsync(1);
    expect(batches).toEqual([[{ a: 1 }], [{ a: 1 }]]);
    expect(reasons).toEqual([]);
    answer = { retryInMs: 1000 };
    relayed.transport.send({ a: 2 });
    await vi.advanceTimersByTimeAsync(platformSettings.relayed.batchMs + 3000);
    expect(batches).toHaveLength(6);
    expect(reasons).toEqual(['lost']);
  });

  it('cerrado mientras espera para reintentar, no lo manda de nuevo; lo pendiente sale', async () => {
    vi.useFakeTimers();
    const batches: unknown[][] = [];
    let deliver: (batch: unknown[]) => void = () => undefined;
    const tooBig = vi.fn();
    const relayed = createRelayed({
      send: async (batch) => {
        batches.push(batch);
        return { retryInMs: 1000 };
      },
      subscribe: (receive) => {
        deliver = receive as typeof deliver;
        return () => undefined;
      },
      tooBig,
    });
    relayed.transport.send({ a: 1 });
    await vi.advanceTimersByTimeAsync(platformSettings.relayed.batchMs);
    // Lo que llega de más de 64 KB tampoco se lee por el servidor.
    deliver(['x'.repeat(maxMessageBytes)]);
    expect(tooBig).toHaveBeenCalledOnce();
    relayed.transport.send({ a: 2 });
    relayed.transport.close('closed');
    await vi.advanceTimersByTimeAsync(2000);
    expect(batches).toEqual([[{ a: 1 }], [{ a: 2 }]]);
  });

  it('un lote por vez, y cada uno con hasta 100 mensajes y 60 KB (4.4)', async () => {
    vi.useFakeTimers();
    const batches: unknown[][] = [];
    const answers: (() => void)[] = [];
    const relayed = createRelayed({
      send: (batch) =>
        new Promise((done) => {
          batches.push(batch);
          answers.push(() => done(true));
        }),
      subscribe: () => () => undefined,
    });
    for (let i = 0; i < 150; i++) relayed.transport.send({ i });
    await vi.advanceTimersByTimeAsync(platformSettings.relayed.batchMs);
    // El segundo lote espera a que conteste el primero.
    expect(batches.map((batch) => batch.length)).toEqual([100]);
    relayed.transport.send({ i: 150 });
    answers.shift()?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(batches.map((batch) => batch.length)).toEqual([100, 51]);
    answers.shift()?.();
    await vi.advanceTimersByTimeAsync(0);
    const big = 'á'.repeat(20 * 1024);
    for (let i = 0; i < 3; i++) relayed.transport.send({ big });
    await vi.advanceTimersByTimeAsync(platformSettings.relayed.batchMs);
    answers.shift()?.();
    await vi.advanceTimersByTimeAsync(0);
    // Cada uno pesa 40 KB en bytes (la tilde son dos): uno por lote.
    expect(batches.slice(2).map((batch) => batch.length)).toEqual([1, 1]);
  });
});
