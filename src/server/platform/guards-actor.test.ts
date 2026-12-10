import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { doneOffline } from './actor/offline.ts';
import { viaAi } from './actor/via-ai.ts';
import { type Actor, actorOf } from './actor.ts';
import { createDeviceNames } from './device-names.ts';
import { createGuards } from './guards.ts';
import type { Platform } from './modules.ts';
import type { AuditEvent } from './storage/audit/event.ts';

const at = (time: string) => new Date(`2026-11-04T${time}:00-03:00`);
const session = { id: 's', userId: 'u-ana', deviceId: 'd-caja', deviceLabel: 'Chrome en Windows' };

// Una ruta con la sesión de Ana que anota con el actor que le arma `as` (como lo harán `mcp` y
// `offline` al llamar a la fachada de un módulo); el servidor marca las 13:40.
function server(as: (actor: Actor) => Actor) {
  const events: AuditEvent[] = [];
  const devices = createDeviceNames();
  devices.provide((deviceId) => (deviceId === 'd-caja' ? 'Caja' : undefined));
  const platform = {
    audit: { record: (event: AuditEvent) => void events.push(event) },
    clock: { now: () => at('13:40') },
    devices,
  } as unknown as Platform;
  const guards = createGuards(platform, { topic: 'x', window: { max: 1, windowMs: 1000 } });
  const http = new Hono();
  http.use(async (c, next) => {
    c.set('ipAddress' as never, '190.1.2.3' as never);
    c.set('session' as never, session as never);
    await next();
  });
  http.post('/x', (c) => {
    guards.record(c, 'x.done', { actor: as(actorOf(c)), data: { n: 1 } });
    return c.body(null, 204);
  });
  http.post('/plain', async (c) => {
    await c.req.json();
    guards.record(c, 'x.done');
    return c.body(null, 204);
  });
  const send = async (path = '/x', body: unknown = {}) =>
    void (await http.request(path, { method: 'POST', body: JSON.stringify(body) }));
  return { send, events };
}

const offline =
  (madeAt: Date, timeUnconfirmed = false) =>
  (actor: Actor) =>
    doneOffline(actor, { madeAt, sentAt: at('13:40'), timeUnconfirmed });

describe('el autor de lo anotado, desde el actor que recibe la fachada (ADR-033)', () => {
  it('Zócalo 05 · E67: lo pedido por una IA queda de la persona, marcado «vía IA» con el nombre de la IA', async () => {
    const { send, events } = server((actor) =>
      viaAi(actor, { name: 'Claude', connectionId: 'c1' }),
    );
    await send();
    expect(events).toEqual([
      {
        type: 'x.done',
        at: at('13:40'),
        actor: { kind: 'person', userId: 'u-ana' },
        via: { kind: 'ai', name: 'Claude', connectionId: 'c1' },
        device: { phone: false, name: 'Caja' },
        ipAddress: '190.1.2.3',
        data: { n: 1 },
      },
    ]);
  });

  it('Zócalo 05 · E57: lo hecho sin conexión lleva la hora en que se hizo y la de llegada', async () => {
    const { send, events } = server(offline(at('10:15')));
    await send();
    expect(events[0]).toMatchObject({ at: at('10:15'), arrivedAt: at('13:40') });
    expect(events[0]?.deviceTime).toBeUndefined();
    expect(events[0]?.via).toBeUndefined();
  });

  it('Zócalo 05 · E59: con la hora no confirmada, la del dispositivo va marcada y la acción, en la de llegada', async () => {
    const { send, events } = server(offline(at('08:55'), true));
    await send();
    expect(events[0]).toMatchObject({
      at: at('13:40'),
      arrivedAt: at('13:40'),
      deviceTime: at('08:55'),
    });
  });

  it('la hora en que se hizo nunca es posterior a la llegada (diseño de 05, § 2)', async () => {
    const { send, events } = server(offline(at('16:30')));
    await send();
    expect(events[0]).toMatchObject({ at: at('13:40'), arrivedAt: at('13:40') });
  });

  it('una ruta con conexión no toma del cuerpo ni la IA ni una hora: va la del servidor, sin marcas', async () => {
    const { send, events } = server((actor) => actor);
    const forged = { via: { kind: 'ai', name: 'Falsa' }, at: at('09:00'), madeAt: at('09:00') };
    await send('/plain', forged);
    await send('/x', forged);
    for (const event of events) {
      expect(event.at).toEqual(at('13:40'));
      expect(event.via).toBeUndefined();
      expect(event.arrivedAt).toBeUndefined();
    }
  });
});
