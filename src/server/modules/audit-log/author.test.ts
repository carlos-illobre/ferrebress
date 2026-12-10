// El autor de lo anotado en Quién hizo qué (05 · E66, E67; Zócalo 05 · E57, E66 a E68; Zócalo 08 · E48):
// lo que pide una IA conectada queda de la persona, marcado «vía IA» con el nombre de la IA, y se
// filtra; mirar sin IA no se anota; lo hecho sin conexión lleva sus dos horas.
import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import type { Context } from 'hono';
import { beforeAll, describe, expect, it } from 'vitest';
import { doneOffline } from '../../platform/actor/offline.ts';
import { viaAi } from '../../platform/actor/via-ai.ts';
import { type Actor, actorOf } from '../../platform/actor.ts';
import { createGuards } from '../../platform/guards.ts';
import type { Platform } from '../../platform/modules.ts';
import { createRolesKit, minutes, type RolesKit } from '../../testing/users/roles-kit.ts';

const weekTotal = 1_234_567;

// Un registro de funciones como el que arma `mcp` (su registro llega con E9): cada una corre con el
// actor de la persona que conectó la IA, marcado «vía IA». Confirmar lo que pide la IA es de `mcp`.
function registerFakeMcp(platform: Platform) {
  const guards = createGuards(platform, { topic: 'mcp', window: { max: 5, windowMs: 1_000 } });
  const functions: Record<string, (actor: Actor, c: Context) => unknown> = {
    // Lo que consulta se anota con qué pidió, nunca con lo que le contestó la aplicación.
    'sales.week': (actor, c) => {
      guards.record(c, 'sales.week-queried', { actor, data: { range: 'week' } });
      return { total: weekTotal };
    },
    'quotes.create': (actor, c) => {
      guards.record(c, 'quotes.created', { actor, targets: [{ kind: 'quote', id: 'q-1' }] });
      return { id: 'q-1' };
    },
  };
  platform.http.post('/api/test-mcp/:name', platform.sessions.require, (c) => {
    const actor = viaAi(actorOf(c), { name: 'Claude', connectionId: 'c-1' });
    return c.json(functions[c.req.param('name')]?.(actor, c));
  });
  // Lo que aplicará `offline`: lo hecho a las 10:15, que llegó con el servidor en su hora.
  platform.http.post('/api/test-offline', platform.sessions.require, (c) => {
    const sentAt = platform.clock.now();
    const madeAt = new Date(sentAt.getTime() - minutes(145));
    const actor = doneOffline(actorOf(c), { madeAt, sentAt, timeUnconfirmed: false });
    guards.record(c, 'quotes.created', { actor, targets: [{ kind: 'quote', id: 'q-2' }] });
    return c.json({ id: 'q-2' });
  });
}

describe('Quién hizo qué: el autor, «vía IA» y lo hecho sin conexión', () => {
  let kit: RolesKit;
  let seller: Awaited<ReturnType<RolesKit['person']>>;

  beforeAll(async () => {
    kit = await createRolesKit({ testRoutes: registerFakeMcp });
    seller = await kit.person([await kit.role('Vende', ['users.view'])]);
  });

  const list = async (query: string) =>
    (await kit.admin.request(`/api/audit-log?${query}`)).body.events as AuditView[];
  const byType = async (type: string) =>
    (await list(`by=${seller.id}`)).filter((one) => one.type === type);

  it('Zócalo 05 · E66 y 05 · E66: lo que consulta una IA queda de la persona, vía IA, sin lo que contestó', async () => {
    const answer = await seller.device.request('/api/test-mcp/sales.week', {});
    expect(answer.body).toEqual({ total: weekTotal });
    const [queried] = kit.audited('sales.week-queried');
    expect(queried).toMatchObject({
      actor: { kind: 'person', userId: seller.id },
      via: { kind: 'ai', name: 'Claude', connectionId: 'c-1' },
      data: { range: 'week' },
    });
    expect(JSON.stringify(queried)).not.toContain(String(weekTotal));
    const [shown] = await byType('sales.week-queried');
    expect(shown).toMatchObject({
      actor: { kind: 'person', id: seller.id },
      via: { name: 'Claude' },
    });
    expect(JSON.stringify(shown)).not.toContain(String(weekTotal));
  });

  it('Zócalo 05 · E67 y 05 · E67: lo que arma una IA está, de esa persona, marcado «vía IA» con el nombre de la IA', async () => {
    await seller.device.request('/api/test-mcp/quotes.create', {});
    const [shown] = await byType('quotes.created');
    expect(shown).toMatchObject({
      actor: { kind: 'person', id: seller.id },
      via: { kind: 'ai', name: 'Claude' },
    });
    // Viaja solo lo que muestra la pantalla: la conexión no.
    expect(JSON.stringify(shown)).not.toContain('c-1');
  });

  it('el filtro «vía IA» trae solo lo que pidió una IA, y se combina con los demás', async () => {
    const viaAi = await list('via=ai');
    expect(viaAi.map((one) => one.type)).toEqual(['quotes.created', 'sales.week-queried']);
    expect(viaAi.every((one) => one.via?.name === 'Claude')).toBe(true);
    expect(await list(`via=ai&by=${seller.id}`)).toHaveLength(2);
    expect(await list(`via=ai&by=${kit.adminId}`)).toHaveLength(0);
    expect(await list('via=ai&group=users')).toHaveLength(0);
    expect((await kit.admin.request('/api/audit-log?via=human')).status).toBe(400);
  });

  it('Zócalo 05 · E68: mirar una ficha en la aplicación, sin IA, no se anota', async () => {
    const before = kit.server.platform.audit.read(2026).length;
    expect((await kit.admin.request(`/api/users`)).status).toBe(200);
    expect((await kit.admin.request(`/api/users/${seller.id}`)).status).toBeLessThan(500);
    expect(kit.server.platform.audit.read(2026)).toHaveLength(before);
  });

  it('Zócalo 05 · E57 y Zócalo 08 · E48 (lo de Quién hizo qué): lo hecho sin conexión 2 h 25 min antes de llegar se ve con las dos horas, sin «vía IA»', async () => {
    expect((await seller.device.request('/api/test-offline', {})).status).toBe(200);
    // La más vieja: va en la hora en que se hizo, no en la de llegada.
    const shown = (await byType('quotes.created')).at(-1);
    expect(shown).toMatchObject({
      targets: [{ kind: 'quote', id: 'q-2' }],
      at: '2026-10-31T06:35:00.000Z',
      arrivedAt: '2026-10-31T09:00:00.000Z',
      actor: { kind: 'person', id: seller.id },
    });
    expect(shown?.via).toBeUndefined();
    expect(shown?.deviceTime).toBeUndefined();
  });
});
