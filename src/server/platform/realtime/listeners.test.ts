import { describe, expect, it } from 'vitest';
import * as z from 'zod/mini';
import { createRealtimeServer } from '../../testing/realtime.ts';

describe('quién espera un tema y mandarle a un solo dispositivo (ADR-033)', () => {
  it('listeners da los dispositivos con su nombre, y sendTo le manda a uno', async () => {
    const server = createRealtimeServer();
    server.realtime.topic({
      name: 'test.counter',
      param: z.string(),
      event: z.object({ count: z.number() }),
      authorize: ({ session }) => ({ key: session?.userId as string }),
      onSubscribe: (_key, send) => send({ count: 0 }),
    });
    const [counter, other] = ['caja', 'beto'].map((id) => {
      server.signIn(id);
      return server.tab({ 'X-Test-Session': id });
    }) as [ReturnType<typeof server.tab>, ReturnType<typeof server.tab>];
    await counter.open('s=test.counter');
    await other.open('s=test.counter');
    expect(server.realtime.listeners('test.counter')).toEqual([
      { deviceId: 'd-caja', name: 'Caja 1', deviceLabel: 'Chrome en Windows' },
      { deviceId: 'd-beto', name: null, deviceLabel: 'Chrome en Windows' },
    ]);
    expect(server.realtime.sendTo('d-caja', 'test.counter', { count: 9 })).toBe(1);
    await counter.settle();
    expect(counter.received.at(-1)?.data).toEqual({ count: 9 });
    expect(other.received.at(-1)?.data).toEqual({ count: 0 });
    await counter.close();
    await other.close();
    expect(server.realtime.listeners('test.counter')).toEqual([]);
  });
});
