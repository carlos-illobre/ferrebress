import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { type Actor, actorOf, doneOffline, viaAi } from './actor.ts';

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

  it('nadie lo arma a mano: un objeto con la forma no es un actor', () => {
    // @ts-expect-error: solo actorOf, viaAi y doneOffline dan un Actor.
    const forged: Actor = { userId: 'u-victima', deviceId: 'd', ip: '1.1.1.1' };
    expect(forged.userId).toBe('u-victima');
  });
});

// Dónde se puede llamar a cada una: `via` lo pone solo `mcp` al correr una función de su registro, y
// la hora de lo hecho sin conexión, solo `offline` al aplicarlo (diseño de 05, § 14.2; ADR-033).
const allowed = { viaAi: 'modules/mcp/', doneOffline: 'modules/offline/' } as const;
const serverRoot = join(import.meta.dirname, '..');

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : sources(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

describe('«vía IA» y la hora sin conexión no las pone cualquiera (diseño de 05, § 14.6)', () => {
  it('fuera de mcp nadie llama a viaAi, y fuera de offline nadie llama a doneOffline', () => {
    const misplaced = sources(serverRoot).flatMap((file) => {
      const path = relative(serverRoot, file);
      if (path === 'platform/actor.ts') return [];
      const text = readFileSync(file, 'utf8');
      return Object.entries(allowed)
        .filter(([name, where]) => text.includes(`${name}(`) && !path.startsWith(where))
        .map(([name]) => `${path}: ${name}`);
    });
    expect(misplaced).toEqual([]);
  });
});
