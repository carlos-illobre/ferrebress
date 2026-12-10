import type { AddressInfo } from 'node:net';
import { parseServerHeader } from '@ferrebress/shared/contracts/header/server-header';
import { serve } from '@hono/node-server';
import type { Context } from 'hono';
import { describe, expect, it, vi } from 'vitest';
import { appHeaders } from '../testing/config.ts';
import { createHttp } from './http.ts';
import { createRateLimiter } from './limits/rate-limit.ts';
import { inMemoryAudit, openAuditLog } from './storage/audit/write.ts';

const origin = 'https://ferrebress-pruebas.duckdns.org';
const now = new Date('2026-10-27T12:00:00Z');

function setUp(remote: string | null = '172.20.0.2') {
  const audit = openAuditLog(inMemoryAudit);
  const clock = { now: () => now };
  const http = createHttp({
    environment: 'testing',
    version: 'abc123',
    publicOrigin: origin,
    trustedProxy: '172.20.0.2',
    clock,
    audit,
    limiter: createRateLimiter(clock),
    remoteAddress: () => remote ?? undefined,
  });
  http.get('/api/echo', (c) =>
    c.json({ ip: c.get('ipAddress'), device: c.get('deviceId') ?? null }),
  );
  http.post('/api/echo', async (c) => c.json(await c.req.json()));
  http.get('/api/boom', () => {
    throw new Error('se rompió');
  });
  const rejected = () => audit.read(2026).filter((event) => event.type === 'request.rejected');
  return { http, rejected };
}

// Como pide la aplicación: con su dispositivo y su versión, más lo que agregue cada prueba.
const get = (headers: Record<string, string> = {}) => ({
  headers: { ...appHeaders(), ...headers },
});
const post = (body: unknown, headers: Record<string, string> = {}) => ({
  method: 'POST',
  body: JSON.stringify(body),
  headers: { ...appHeaders(), Origin: origin, 'Content-Type': 'application/json', ...headers },
});

describe('todo pedido de /api', () => {
  it('lleva la versión, la hora del servidor y el ambiente, y no se guarda en caché', async () => {
    const response = await setUp().http.request('/api/echo', get());
    expect(parseServerHeader(response.headers.get('X-Ferrebress'))).toEqual({
      version: 'abc123',
      environment: 'testing',
    });
    expect(response.headers.get('X-Ferrebress-Time')).toBe(String(now.getTime()));
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('toma la dirección real de la cabecera solo si el pedido viene de Caddy', async () => {
    const headers = { 'X-Real-IP': '190.1.2.3' };
    const fromCaddy = await setUp().http.request('/api/echo', get(headers));
    expect(await fromCaddy.json()).toMatchObject({ ip: '190.1.2.3' });
    // Caddy por un socket IPv6, con su dirección IPv4 escrita como IPv6 (revisión de seguridad, 24).
    const mapped = await setUp('::ffff:172.20.0.2').http.request('/api/echo', get(headers));
    expect(await mapped.json()).toMatchObject({ ip: '190.1.2.3' });
    const invented = await setUp().http.request('/api/echo', get({ 'X-Real-IP': 'cualquiera' }));
    expect(await invented.json()).toMatchObject({ ip: '172.20.0.2' });
    const list = await setUp().http.request(
      '/api/echo',
      get({ 'X-Forwarded-For': '6.6.6.6', 'X-Real-IP': '190.1.2.3' }),
    );
    expect(await list.json()).toMatchObject({ ip: '190.1.2.3' });
    const direct = await setUp('10.9.9.9').http.request('/api/echo', get(headers));
    expect(await direct.json()).toMatchObject({ ip: '10.9.9.9' });
    const unknown = await setUp('172.20.0.2').http.request('/api/echo', get());
    expect(await unknown.json()).toMatchObject({ ip: '172.20.0.2' });
  });

  it('un cuerpo que no es JSON es un pedido mal hecho, sin traza en el registro', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await setUp().http.request('/api/echo', { ...post({}), body: '{' });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'bad-request' });
    expect(logged).not.toHaveBeenCalled();
    logged.mockRestore();
  });

  it('acepta un pedido que cambia algo desde la propia aplicación', async () => {
    const response = await setUp().http.request('/api/echo', post({ hola: 1 }));
    expect(await response.json()).toEqual({ hola: 1 });
  });

  it.each([
    ['otro origen', post({}, { Origin: 'https://malo.example' })],
    [
      'sin origen',
      { method: 'POST', headers: { ...appHeaders(), 'Content-Type': 'application/json' } },
    ],
    ['sin cuerpo ni tipo', { method: 'POST', headers: { ...appHeaders(), Origin: origin } }],
    ['otro tipo', post({}, { 'Content-Type': 'text/plain' })],
    ['un dispositivo que no es un UUID', post({}, { 'X-Device-Id': 'x' })],
    ['sin dispositivo', { headers: { 'X-App-Version': '1' } }],
    ['sin versión', { headers: { 'X-Device-Id': appHeaders()['X-Device-Id'] } }],
    ['una versión que no es un número', get({ 'X-App-Version': 'abc' })],
    ['un cuerpo de más de 64 KB', post({ texto: 'x'.repeat(65 * 1024) })],
  ])('sign-in-E42: rechaza %s y lo anota', async (_, init) => {
    const { http, rejected } = setUp();
    const response = await http.request('/api/echo', init);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'bad-request' });
    expect(rejected()).toHaveLength(1);
  });

  it('pide actualizar a una aplicación con un contrato viejo', async () => {
    const response = await setUp().http.request('/api/echo', get({ 'X-App-Version': '0' }));
    expect(response.status).toBe(426);
    expect(await response.json()).toEqual({ error: 'update-required' });
  });

  it('anota un rechazo por ventana y en la siguiente cuántos se repitieron', async () => {
    let time = now.getTime();
    const audit = openAuditLog(inMemoryAudit);
    const clock = { now: () => new Date(time) };
    const http = createHttp({
      environment: 'testing',
      version: 'v',
      publicOrigin: origin,
      trustedProxy: 'x',
      clock,
      audit,
      limiter: createRateLimiter(clock),
      remoteAddress: () => '1.1.1.1',
    });
    const bad = post({}, { Origin: 'https://malo.example' });
    for (let i = 0; i < 5; i++) await http.request('/api/echo', bad);
    time += 60_000;
    await http.request('/api/echo', bad);
    const data = audit.read(2026).map((event) => event.data);
    expect(data).toEqual([
      { reason: 'origin', path: '/api/echo' },
      { reason: 'origin', path: '/api/echo', repeatedBefore: 4 },
    ]);
  });

  it('acepta un dispositivo bien identificado', async () => {
    const id = '0192d3a4-1b2c-7d3e-8f40-123456789abc';
    const response = await setUp().http.request('/api/echo', get({ 'X-Device-Id': id }));
    expect(await response.json()).toMatchObject({ device: id });
  });

  it('lo que no existe es not-found y un error inesperado no muestra el detalle', async () => {
    const { http } = setUp();
    expect(await (await http.request('/api/nada', get())).json()).toEqual({ error: 'not-found' });
    const boom = await http.request('/api/boom', get());
    expect(boom.status).toBe(500);
    expect(await boom.json()).toEqual({ error: 'unexpected' });
  });

  it('/api/health no pide las cabeceras de la aplicación: lo miran el despliegue y Docker', async () => {
    const { http } = setUp();
    http.get('/api/health', (c) => c.json({ ok: true }));
    expect((await http.request('/api/health')).status).toBe(200);
  });

  it('sin dirección conocida la anota como desconocida', async () => {
    const response = await setUp(null).http.request('/api/echo', get());
    expect(await response.json()).toMatchObject({ ip: 'desconocida' });
  });

  it('en un servidor de verdad toma la dirección de la conexión', async () => {
    const audit = openAuditLog(inMemoryAudit);
    const clock = { now: () => now };
    const http = createHttp({
      ...{ environment: 'testing', version: 'v', publicOrigin: origin, trustedProxy: 'x' },
      ...{ clock, audit, limiter: createRateLimiter(clock) },
    });
    http.get('/api/echo', (c) => c.json({ ip: c.get('ipAddress') }));
    const server = serve({ fetch: http.fetch, port: 0, hostname: '127.0.0.1' });
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${port}/api/echo`, get());
    expect(await response.json()).toEqual({ ip: '127.0.0.1' });
    server.close();
  });
});

describe('el camino para subir un archivo (08, diseño § 3)', () => {
  const raw = (bytes: number, type = 'application/octet-stream') => ({
    method: 'POST',
    body: new Uint8Array(bytes),
    headers: { ...appHeaders(), Origin: origin, 'Content-Type': type },
  });

  function withUpload() {
    const set = setUp();
    set.http.upload('/api/upload', async (c) =>
      c.json({ size: (await c.req.arrayBuffer()).byteLength }),
    );
    return set;
  }

  it('acepta un cuerpo crudo de más de 64 KB, y solo ahí', async () => {
    const { http } = withUpload();
    const response = await http.request('/api/upload', raw(200 * 1024));
    expect(await response.json()).toEqual({ size: 200 * 1024 });
    expect((await http.request('/api/echo', raw(10))).status).toBe(400);
  });

  it('en ese camino no acepta JSON, y en los demás el tope de 64 KB sigue', async () => {
    const { http, rejected } = withUpload();
    expect((await http.request('/api/upload', raw(10, 'application/json'))).status).toBe(400);
    const big = post({ text: 'x'.repeat(70 * 1024) });
    expect((await http.request('/api/echo', big)).status).toBe(400);
    expect(rejected().map((event) => event.data?.reason)).toEqual(['content-type', 'size']);
  });

  it('sin el origen de la aplicación, tampoco', async () => {
    const { http } = withUpload();
    const request = raw(10);
    request.headers.Origin = 'https://otro.example';
    expect((await http.request('/api/upload', request)).status).toBe(400);
  });

  it('un camino con parámetros recibe crudo solo con un tramo en cada uno; sus vecinos siguen en 64 KB', async () => {
    const { http, rejected } = setUp();
    const size = async (c: Context) => c.json({ size: (await c.req.arrayBuffer()).byteLength });
    http.upload('/api/items/:id/photo', size);
    http.post('/api/items/:id/photo/choose', size);
    http.post('/api/items/:id/*', size);
    const sizeOf = async (path: string) => (await http.request(path, raw(200 * 1024))).status;
    expect(await sizeOf('/api/items/a1/photo')).toBe(200);
    expect(await sizeOf('/api/items/a1/photo/choose')).toBe(400);
    expect(await sizeOf('/api/items/a/b/photo')).toBe(400);
    expect(await sizeOf('/api/items//photo')).toBe(400);
    const json = post({ text: 'x'.repeat(70 * 1024) });
    expect((await http.request('/api/items/a1/photo/choose', json)).status).toBe(400);
    // Lo que no es el camino de subida pasa por el tope de 64 KB (un rechazo por ventana).
    expect(rejected().map((event) => event.data?.reason)).toEqual(['size']);
  });
});
