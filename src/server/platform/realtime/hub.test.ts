// La central sin las rutas: los bordes que una pestaña de verdad no alcanza.
import { describe, expect, it } from 'vitest';
import * as z from 'zod/mini';
import { createChannel, type Owner } from './channel.ts';
import { createHub, parseToken } from './hub.ts';
import { createTopics } from './topics.ts';

const tabSession = {
  id: 's',
  userId: 'u',
  deviceId: 'd',
  deviceLabel: 'Chrome en Windows',
  isPhone: false,
  confirmedAt: null,
};
const session: Owner = { kind: 'session', session: tabSession };

function setup() {
  const topics = createTopics();
  let allow = true;
  topics.define({
    name: 'test.a',
    param: z.string(),
    event: z.number(),
    authorize: () => (allow ? { key: 'k' } : { key: 'otra' }),
  });
  topics.define({
    name: 'test.b',
    param: z.string(),
    event: z.number(),
    authorize: () => ({ key: 'k' }),
  });
  const hub = createHub(topics);
  const written: string[] = [];
  const channel = createChannel(
    'c',
    session,
    { write: async (t) => written.push(t), close: () => undefined },
    1e6,
  );
  hub.open(channel);
  return { hub, channel, written, deny: () => (allow = false) };
}

// Un canal de una sesión en ese dispositivo, con lo que se le escribe.
function tabOf(hub: ReturnType<typeof createHub>, id: string, deviceId: string) {
  const written: string[] = [];
  const mine = { ...tabSession, id, deviceId };
  const owner: Owner = { kind: 'session', session: mine };
  const channel = createChannel(
    id,
    owner,
    { write: async (t) => written.push(t), close: () => undefined },
    1e6,
  );
  hub.open(channel);
  const listen = async (token: string) => {
    const granted = await hub.authorize(owner, { session: mine }, token);
    if ('refused' in granted) throw new Error('debía pasar');
    await hub.attach(channel, token, granted);
  };
  return { channel, written, listen };
}

describe('quién escucha un tema y mandarle a uno solo', () => {
  it('listeners da cada dispositivo una vez, solo de canales con sesión abiertos', async () => {
    const { hub } = setup();
    const counter = tabOf(hub, 's1', 'caja-1');
    const again = tabOf(hub, 's2', 'caja-1');
    const other = tabOf(hub, 's3', 'caja-2');
    const elsewhere = tabOf(hub, 's4', 'caja-3');
    await counter.listen('test.a');
    await again.listen('test.a:x');
    await other.listen('test.a');
    await elsewhere.listen('test.b');
    const anonymous = createChannel(
      'anon',
      { kind: 'anonymous', network: '1.2.3' },
      { write: async () => 0, close: () => undefined },
      1e6,
    );
    hub.open(anonymous);
    const granted = await hub.authorize(session, {}, 'test.a');
    if (!('refused' in granted)) await hub.attach(anonymous, 'test.a', granted);
    expect(hub.devicesListening('test.a')).toEqual([
      { deviceId: 'caja-1', deviceLabel: 'Chrome en Windows' },
      { deviceId: 'caja-2', deviceLabel: 'Chrome en Windows' },
    ]);
    other.channel.close('client');
    expect(hub.devicesListening('test.a').map(({ deviceId }) => deviceId)).toEqual(['caja-1']);
  });

  it('listeners de un tema que no es del canal temporario falla', () => {
    const { hub } = setup();
    expect(() => hub.devicesListening('test.nada')).toThrow(/no está declarado/);
  });

  it('sendTo manda solo a las pestañas de ese dispositivo que escuchan ese tema', async () => {
    const { hub } = setup();
    const counter = tabOf(hub, 's1', 'caja-1');
    const other = tabOf(hub, 's2', 'caja-2');
    const elsewhere = tabOf(hub, 's3', 'caja-1');
    await counter.listen('test.a');
    await other.listen('test.a');
    await elsewhere.listen('test.b');
    expect(hub.sendTo('caja-1', 'test.a', 7)).toBe(1);
    expect(counter.written.at(-1)).toBe('event: test.a\ndata: 7\n\n');
    expect(other.written).toEqual([]);
    expect(elsewhere.written).toEqual([]);
    expect(hub.sendTo('caja-9', 'test.a', 7)).toBe(0);
    expect(() => hub.sendTo('caja-1', 'test.a', 'no es un número')).toThrow(/sin su forma/);
    expect(() => hub.sendTo('caja-1', 'test.nada', 7)).toThrow(/no está declarado/);
  });
});

describe('la central', () => {
  it('separa el tema de su parámetro', () => {
    expect(parseToken('a.b')).toEqual({ topic: 'a.b', raw: '' });
    expect(parseToken('a.b:x:y')).toEqual({ topic: 'a.b', raw: 'x:y' });
  });

  it('una clave nueva al volver a preguntar también suelta la suscripción', async () => {
    const { hub, channel, written, deny } = setup();
    for (const token of ['test.a', 'test.b']) {
      const granted = await hub.authorize(session, {}, token);
      if (!('refused' in granted)) await hub.attach(channel, token, granted);
    }
    deny();
    await hub.recheck('test.a');
    await hub.recheck('test.nada');
    expect(written.at(-1)).toContain('"code":"not-authorized"');
    expect([...channel.subscriptions.keys()]).toEqual(['test.b']);
  });

  it('no suma temas a un canal cerrado, ni dos veces el mismo; cerrar por sesión no toca a otra', async () => {
    const { hub, channel } = setup();
    const granted = await hub.authorize(session, {}, 'test.a');
    if ('refused' in granted) throw new Error('debía pasar');
    await hub.attach(channel, 'test.a', granted);
    await hub.attach(channel, 'test.a', granted);
    expect(hub.listeners('test.a', 'k')).toBe(1);
    hub.closeSession('otra');
    expect(channel.isClosed()).toBe(false);
    hub.closeSession('s');
    await hub.attach(channel, 'test.b', granted);
    expect(channel.subscriptions.size).toBe(0);
    expect(hub.channels.size).toBe(0);
  });
});
