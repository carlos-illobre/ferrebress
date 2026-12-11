import { contractVersion } from '@ferrebress/shared/contracts/header/server-header';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, newVersion, online, permissionsHash, sessionClosed, updateRequired } from './api.ts';
import { serverNow } from './clock.ts';

const serverHeader = (version = 'app-test') => ({
  'X-Ferrebress': `v=${version}; e=testing`,
  'X-Ferrebress-Time': '1793102400000',
});

function answer(status: number, body: unknown, headers: Record<string, string> = serverHeader()) {
  const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status, headers }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('hablar con el servidor', () => {
  beforeEach(() => {
    for (const store of [newVersion, updateRequired]) store.set(false);
    sessionClosed.set(undefined);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('manda la versión del contrato y el dispositivo, y un cuerpo como JSON', async () => {
    const fetch = answer(200, { ok: true });
    expect(await api('/api/sign-out', {})).toEqual({ ok: true, data: { ok: true } });
    const [path, init] = fetch.mock.calls[0] as unknown as [
      string,
      RequestInit & { headers: Record<string, string> },
    ];
    expect(path).toBe('/api/sign-out');
    expect(init).toMatchObject({
      method: 'POST',
      body: '{}',
      headers: { 'X-App-Version': String(contractVersion), 'Content-Type': 'application/json' },
    });
    expect(init.headers['X-Device-Id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('reemplazar algo entero va con PUT, con el mismo cuerpo y las mismas cabeceras', async () => {
    const fetch = answer(200, {});
    await api('/api/me/shortcuts', { choices: [] }, undefined, {}, 'PUT');
    expect((fetch.mock.calls[0] as unknown as [string, RequestInit])[1]).toMatchObject({
      method: 'PUT',
      body: '{"choices":[]}',
    });
  });

  it('lee la hora del servidor y si hay una versión nueva', async () => {
    answer(200, {});
    await api('/api/start');
    expect(serverNow()?.getUTCFullYear()).toBe(2026);
    expect(newVersion.get()).toBe(false);
    answer(200, {}, serverHeader('otra'));
    await api('/api/start');
    expect(newVersion.get()).toBe(true);
    answer(200, {}, {});
    await api('/api/start');
  });

  it('la hora sale de X-Ferrebress-Time, no de X-Ferrebress (ADR-033)', async () => {
    answer(200, {}, { 'X-Ferrebress': 'v=app-test; t=1700000000000; e=testing' });
    await api('/api/start');
    expect(serverNow()?.getUTCFullYear()).not.toBe(2023);
    answer(200, {}, { ...serverHeader(), 'X-Ferrebress-Time': '1700000000000' });
    await api('/api/start');
    expect(serverNow()?.getUTCFullYear()).toBe(2023);
  });

  it('02 · R7.8: guarda la huella de los permisos que trae la cabecera', async () => {
    answer(200, {}, { 'X-Ferrebress': 'v=app-test; e=testing; p=0a1b2c3d' });
    await api('/api/users');
    expect(permissionsHash.get()).toBe('0a1b2c3d');
  });

  it('sin conexión lo anota, y con la próxima respuesta vuelve (lo que usan app-E24 y E26)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    expect(await api('/api/start')).toEqual({ ok: false, error: 'offline' });
    expect(online.get()).toBe(false);
    answer(200, {});
    await api('/api/start');
    expect(online.get()).toBe(true);
    dispatchEvent(new Event('offline'));
    expect(online.get()).toBe(false);
    dispatchEvent(new Event('online'));
    expect(online.get()).toBe(true);
  });

  it('traduce los errores, y avisa una sesión cerrada o una versión que ya no sirve', async () => {
    answer(403, { error: 'not-authorized', email: 'a@b.com' });
    expect(await api('/api/sign-in/google', {})).toEqual({
      ok: false,
      error: 'not-authorized',
      email: 'a@b.com',
    });
    answer(401, { error: 'session-closed', reason: 'idle' });
    await api('/api/start');
    expect(sessionClosed.get()).toBe('idle');
    answer(426, { error: 'update-required' });
    await api('/api/start');
    expect(updateRequired.get()).toBe(true);
  });

  it('app-E55: pide a la misma dirección de la que se bajó la aplicación', async () => {
    const fetch = vi.fn(async () => new Response('{}'));
    vi.stubGlobal('fetch', fetch);
    await api('/api/start');
    expect(String((fetch.mock.calls[0] as unknown[])[0])).toBe('/api/start');
  });

  it('se puede cancelar un pedido', async () => {
    const fetch = answer(200, {});
    const controller = new AbortController();
    await api('/api/start', undefined, controller.signal);
    expect((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].signal).toBe(
      controller.signal,
    );
  });
});
