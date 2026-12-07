// Los transportes (diseño de 03, § 4): lo común (el tope, cerrar una vez, lo que no es JSON), el
// directo con un WebRTC de mentira (ofrecer, responder, abrir a tiempo o no, cortarse) y el respaldo
// por el servidor (juntar lo de 50 ms, recibir, cerrar si el servidor no acepta).
import { filterCandidates, fingerprintOf } from '@ferrebress/shared/peer/candidates';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeRtc } from '../../testing/fake-rtc.ts';
import { platformSettings } from '../settings.ts';
import { createDirect } from './direct.ts';
import { createRelayed } from './relayed.ts';
import { createTransport, maxMessageBytes } from './transport.ts';

afterEach(() => vi.useRealTimers());

const sdp = [
  'v=0',
  'a=fingerprint:sha-256 AA:BB',
  'a=candidate:1 1 udp 1 abc.local 5000 typ host',
  'a=candidate:2 1 udp 1 2800:810::1 5001 typ host',
  'a=candidate:3 1 tcp 1 192.168.0.2 9 typ host',
].join('\r\n');

describe('lo común de un transporte', () => {
  it('rechaza lo de más de 64 KB, no escribe cerrado, cierra una vez y no entrega lo que no es JSON', () => {
    const written: string[] = [];
    const shut = vi.fn();
    const { transport, deliver } = createTransport('direct', (t) => written.push(t), shut);
    const got = vi.fn();
    const stopGot = transport.onMessage(got);
    const reasons: string[] = [];
    const stopClose = transport.onClose((why) => reasons.push(why));
    expect(transport.send({ a: 1 })).toBe(true);
    expect(transport.send('x'.repeat(maxMessageBytes))).toBe(false);
    deliver('{"b":2}');
    deliver('no es json');
    expect(got).toHaveBeenCalledTimes(1);
    stopGot();
    transport.close('closed');
    transport.close('lost');
    deliver('{"b":3}');
    expect(transport.send({ a: 2 })).toBe(false);
    expect(written).toEqual(['{"a":1}']);
    expect(reasons).toEqual(['closed']);
    expect(shut).toHaveBeenCalledTimes(1);
    stopClose();
  });

  it('lo que llega de más de 64 KB no se lee: se tira y se avisa (diseño de 07b2b, § 4)', () => {
    const tooBig = vi.fn();
    const { transport, deliver } = createTransport('direct', () => undefined, vi.fn(), tooBig);
    const got = vi.fn();
    transport.onMessage(got);
    deliver(JSON.stringify({ a: 'x'.repeat(maxMessageBytes) }));
    expect(got).not.toHaveBeenCalled();
    expect(tooBig).toHaveBeenCalledTimes(1);
    // Medido en bytes, no en letras: una tilde son dos.
    deliver(JSON.stringify({ a: 'á'.repeat(maxMessageBytes / 2) }));
    expect(tooBig).toHaveBeenCalledTimes(2);
    deliver('{"a":1}');
    expect(got).toHaveBeenCalledTimes(1);
  });

  it('el filtro deja solo las direcciones del Wi-Fi en UDP, y la huella sale de la descripción', () => {
    const kept = filterCandidates(sdp);
    expect(kept).toContain('abc.local');
    expect(kept).not.toContain('2800:810');
    expect(kept).not.toContain('tcp');
    const withDefault = filterCandidates(
      'm=application 50000 UDP/DTLS/SCTP x\r\nc=IN IP4 181.1.2.3',
    );
    expect(withDefault).toBe('m=application 9 UDP/DTLS/SCTP x\r\nc=IN IP4 0.0.0.0\r\n');
    expect(fingerprintOf(sdp)).toBe('sha-256 AA:BB');
    expect(fingerprintOf('v=0')).toBeUndefined();
  });
});

describe('directo', () => {
  it('la computadora ofrece filtrado; abre, viajan mensajes y se corta si ICE falla', async () => {
    const pc = fakeRtc(sdp);
    const signals: string[] = [];
    const direct = createDirect({
      connection: pc.connection,
      signal: async (kind, text) =>
        void signals.push(`${kind}:${text.includes('2800') ? 'mal' : 'bien'}`),
    });
    const offered = direct.offer();
    await Promise.resolve();
    await Promise.resolve();
    pc.channel.open();
    expect(await offered).toBe(true);
    expect(signals).toEqual(['offer:bien']);
    const got = vi.fn();
    direct.transport.onMessage(got);
    pc.channel.receive('{"t":"hello"}');
    expect(got).toHaveBeenCalledWith({ t: 'hello' });
    direct.transport.send({ t: 'snap' });
    expect(pc.channel.sent).toEqual(['{"t":"snap"}']);
    expect(direct.fingerprint()).toBe('sha-256 AA:BB');
    expect(await direct.roundTripMs()).toBe(8);
    await direct.accept('respuesta');
    const reasons: string[] = [];
    direct.transport.onClose((why) => reasons.push(why));
    expect(direct.ice()).toBe('new');
    pc.state('failed');
    expect(direct.ice()).toBe('failed');
    expect(reasons).toEqual(['lost']);
    expect(pc.closed()).toBe(1);
  });

  it('si el canal no abre en 5 s, falla; cortado más de 5 s, se pierde; reconectado antes, sigue', async () => {
    vi.useFakeTimers();
    const pc = fakeRtc(sdp);
    const direct = createDirect({ connection: pc.connection, signal: async () => undefined });
    const offered = direct.offer();
    await vi.advanceTimersByTimeAsync(platformSettings.direct.openWithinMs);
    expect(await offered).toBe(false);
    const phone = fakeRtc(sdp);
    const answering = createDirect({ connection: phone.connection, signal: async () => undefined });
    const answered = answering.answer('oferta');
    await vi.advanceTimersByTimeAsync(0);
    phone.channel.open();
    expect(await answered).toBe(true);
    const reasons: string[] = [];
    answering.transport.onClose((why) => reasons.push(why));
    phone.state('disconnected');
    phone.state('connected');
    await vi.advanceTimersByTimeAsync(platformSettings.direct.lostAfterMs);
    expect(reasons).toEqual([]);
    phone.state('disconnected');
    await vi.advanceTimersByTimeAsync(platformSettings.direct.lostAfterMs);
    expect(reasons).toEqual(['lost']);
    phone.channel.close();
  });
});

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
