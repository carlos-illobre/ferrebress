import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { doneOffline } from './actor/offline.ts';
import { viaAi } from './actor/via-ai.ts';
import { type Actor, actorOf } from './actor.ts';

const session = { id: 's', userId: 'u-ana', deviceId: 'd-caja', deviceLabel: 'Chrome en Windows' };

// El actor que arma una ruta con la sesión de la persona.
async function actorFromRequest(): Promise<Actor> {
  let found: Actor | undefined;
  const http = new Hono();
  http.use(async (c, next) => {
    c.set('ipAddress' as never, '190.1.2.3' as never);
    c.set('session' as never, session as never);
    await next();
  });
  http.post('/x', (c) => {
    found = actorOf(c);
    return c.body(null, 204);
  });
  await http.request('/x', { method: 'POST' });
  return found as Actor;
}

describe('quién hace una acción (ADR-033)', () => {
  it('sale de la sesión del pedido: la persona, su dispositivo y la dirección, sin IA ni hora', async () => {
    expect(await actorFromRequest()).toEqual({
      userId: 'u-ana',
      deviceId: 'd-caja',
      ip: '190.1.2.3',
    });
  });

  it('«vía IA» y lo hecho sin conexión se suman al de la sesión, sin cambiar quién es', async () => {
    const actor = await actorFromRequest();
    expect(viaAi(actor, { name: 'Claude', connectionId: 'c1' })).toEqual({
      ...actor,
      via: { kind: 'ai', name: 'Claude', connectionId: 'c1' },
    });
    const offline = { madeAt: new Date(1), sentAt: new Date(2), timeUnconfirmed: false };
    expect(doneOffline(actor, offline)).toEqual({ ...actor, offline });
  });

  // Nadie lo arma a mano: un objeto con la forma no es un actor. Lo controlan los tipos (`pnpm types`),
  // no la prueba al correr; dónde se llama a viaAi y doneOffline, `pnpm imports`.
  it('un objeto con la forma no es un actor', () => {
    // @ts-expect-error: solo actorOf, viaAi y doneOffline dan un Actor.
    const forged: Actor = { userId: 'u-victima', deviceId: 'd', ip: '1.1.1.1' };
    expect(forged).toBeDefined();
  });
});
