import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { createDeviceNames } from './device-names.ts';
import { addressKey, createGuards } from './guards.ts';
import { createRateLimiter } from './limits/rate-limit.ts';
import type { Platform } from './modules.ts';
import type { RequestSession } from './session.ts';
import { platformSettings } from './settings.ts';
import type { AuditEvent } from './storage/audit/event.ts';

const session: RequestSession = {
  ...{ id: 's', userId: 'u', deviceId: 'd', deviceLabel: 'Chrome en Windows' },
  ...{ isPhone: false, confirmedAt: null },
};

// Una ruta que anota, con sesión o sin ella según el pedido.
function server() {
  const events: AuditEvent[] = [];
  const devices = createDeviceNames();
  devices.provide((deviceId) => (deviceId === 'd' ? 'Caja' : undefined));
  const platform = {
    audit: { record: (event: AuditEvent) => void events.push(event) },
    clock: { now: () => new Date(0) },
    devices,
  } as unknown as Platform;
  const guards = createGuards(platform, { topic: 'x', window: { max: 1, windowMs: 1000 } });
  const http = new Hono();
  http.use(async (c, next) => {
    c.set('ipAddress' as never, '1.2.3.4' as never);
    if (c.req.header('Cookie')) c.set('session' as never, session as never);
    await next();
  });
  http.post('/x', (c) => {
    guards.record(c, 'x.done');
    return c.body(null, 204);
  });
  return { http, events };
}

describe('lo que se anota del dispositivo', () => {
  it('device-settings-E52, E56: con sesión, el nombre de ese momento del dispositivo de la sesión; sin sesión, ninguno', async () => {
    const { http, events } = server();
    const agent = { 'User-Agent': 'Chrome/1 Windows' };
    await http.request('/x', { method: 'POST', headers: { ...agent, Cookie: 'a' } });
    await http.request('/x', { method: 'POST', headers: agent });
    expect(events.map((event) => event.device)).toEqual([
      { phone: false, browser: 'chrome', os: 'windows', name: 'Caja' },
      { phone: false, browser: 'chrome', os: 'windows' },
    ]);
  });
});

describe('la dirección en un límite', () => {
  it('una de IPv4 tal cual; una de IPv6, por su red /64', () => {
    expect(addressKey('190.1.2.3')).toBe('190.1.2.3');
    expect(addressKey('::ffff:190.1.2.3')).toBe('190.1.2.3');
    expect(addressKey('2001:db8:0:1:aaaa::1')).toBe('2001:db8:0:1::/64');
    expect(addressKey('2001:0DB8:0000:0001:ffff:ffff:ffff:ffff')).toBe('2001:db8:0:1::/64');
    expect(addressKey('2001:db8::7')).toBe('2001:db8:0:0::/64');
    expect(addressKey('::1')).toBe('0:0:0:0::/64');
  });
});

// Una ruta de prueba con el paso `reauth`, con una sesión que se confirmó `confirmedAgoMs` antes, o
// sin sesión.
function reauthServer(confirmedAgoMs: number | null | 'no-session') {
  const events: AuditEvent[] = [];
  const now = new Date(10 * 60_000);
  const clock = { now: () => now };
  const confirmedAt =
    typeof confirmedAgoMs === 'number' ? new Date(now.getTime() - confirmedAgoMs) : null;
  const platform = {
    audit: { record: (event: AuditEvent) => void events.push(event) },
    clock,
    devices: createDeviceNames(),
    limiter: createRateLimiter(clock),
  } as unknown as Platform;
  const guards = createGuards(platform, { topic: 'x', window: { max: 1, windowMs: 1000 } });
  const http = new Hono();
  http.use(async (c, next) => {
    c.set('ipAddress' as never, '1.2.3.4' as never);
    if (confirmedAgoMs !== 'no-session')
      c.set('session' as never, { ...session, confirmedAt } as never);
    await next();
  });
  http.post('/x', guards.reauth, (c) => c.body(null, 204));
  const send = () => http.request('/x', { method: 'POST' });
  return { send, events };
}

describe('el paso de ruta reauth', () => {
  const within = platformSettings.confirmWithinMs;

  it('sin la confirmación reciente, se rechaza con el motivo de Usuarios (confirm-first) y queda anotado', async () => {
    const { send, events } = reauthServer(null);
    const response = await send();
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: 'confirm-first' });
    expect(events).toMatchObject([
      {
        type: 'x.rejected',
        actor: { kind: 'person', userId: 'u' },
        data: { reason: 'confirm-first' },
      },
    ]);
  });

  it('con la confirmación de hace menos de 5 minutos (02 · R3.8), pasa', async () => {
    const { send, events } = reauthServer(within - 1);
    expect((await send()).status).toBe(204);
    expect(events).toEqual([]);
  });

  it('la de hace 5 minutos justos ya no alcanza', async () => {
    const { send } = reauthServer(within);
    expect((await send()).status).toBe(403);
  });

  it('quien insiste no llena la auditoría: el rechazo se anota una vez por ventana', async () => {
    const { send, events } = reauthServer(null);
    await send();
    expect((await send()).status).toBe(403);
    expect(events).toHaveLength(1);
  });

  it('sin sesión (la ruta no puso `sessions.require` antes) contesta como `sessions.require`: 401', async () => {
    const { send, events } = reauthServer('no-session');
    const response = await send();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'session-closed', reason: 'unknown' });
    expect(events).toEqual([]);
  });
});
