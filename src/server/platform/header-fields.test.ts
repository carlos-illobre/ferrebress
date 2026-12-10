// Los campos que suman los módulos a la cabecera (diseño de 03, § 3.5).
import { headerLetters } from '@ferrebress/shared/contracts/header/header-fields';
import {
  appVersionHeaderName,
  timeApartSince,
} from '@ferrebress/shared/contracts/header/server-header';
import { describe, expect, it } from 'vitest';
import { appHeaders, testConfig } from '../testing/config.ts';
import { createHeaderFields } from './header-fields.ts';
import { createHttp } from './http.ts';
import { createRateLimiter } from './limits/rate-limit.ts';

function serverWith(
  fields: ReturnType<typeof createHeaderFields>,
  { version = 'v1', environment = 'testing' as const, now = (): number => 5 } = {},
) {
  const clock = { now: () => new Date(now()) };
  const http = createHttp({
    ...{ environment, version, publicOrigin: testConfig.PUBLIC_ORIGIN },
    ...{ trustedProxy: testConfig.TRUSTED_PROXY, clock, audit: {} as never },
    ...{ limiter: createRateLimiter(clock), fields },
  });
  http.get('/api/x', (c) => c.json({}));
  return http;
}

describe('los campos de la cabecera', () => {
  it('cada módulo suma el suyo, y el que no tiene valor para este pedido no va', async () => {
    const fields = createHeaderFields();
    fields.contribute('l', (c) => (c.req.header('X-Con') ? '0a1b2c3d' : undefined));
    const http = serverWith(fields);
    const withField = await http.request('/api/x', { headers: { ...appHeaders(), 'X-Con': '1' } });
    expect(withField.headers.get('X-Ferrebress')).toBe('v=v1; e=testing; l=0a1b2c3d');
    expect(withField.headers.get('X-Ferrebress-Time')).toBe('5');
    const without = await http.request('/api/x', { headers: appHeaders() });
    expect(without.headers.get('X-Ferrebress')).toBe('v=v1; e=testing');
  });

  it('a una aplicación abierta desde antes de que la hora fuera aparte, le sigue mandando la hora en la cabecera', async () => {
    const fields = createHeaderFields();
    fields.contribute('l', () => '0a1b2c3d');
    const http = serverWith(fields);
    const before = String(timeApartSince - 1);
    const old = await http.request('/api/x', {
      headers: { ...appHeaders(), [appVersionHeaderName]: before },
    });
    // El lector viejo pedía `t=` y, sin ella, descartaba toda la cabecera.
    expect(old.headers.get('X-Ferrebress')).toBe('v=v1; e=testing; l=0a1b2c3d; t=5');
    const now = await http.request('/api/x', { headers: appHeaders() });
    expect(now.headers.get('X-Ferrebress')).toBe('v=v1; e=testing; l=0a1b2c3d');
  });

  it('el arranque falla con una letra de la cabecera, repetida o que no es una letra', () => {
    const fields = createHeaderFields();
    fields.contribute('l', () => undefined);
    for (const letter of ['v', 't', 'e', 'p', 'l', 'ab', '1'])
      expect(() => fields.contribute(letter, () => undefined)).toThrow('no está libre');
  });

  it('un valor sin forma de campo es un error de programación', async () => {
    const fields = createHeaderFields();
    fields.contribute('m', () => 'con espacio');
    const response = await serverWith(fields).request('/api/x', { headers: appHeaders() });
    expect(response.status).toBe(500);
  });
});

describe('la meta de la cabecera X-Ferrebress (revisión de performance, M1)', () => {
  // Todos los campos genéricos y los de la ferretería, con valores del largo que tienen de verdad.
  function everyField() {
    const fields = createHeaderFields();
    const values: Record<string, string> = {
      a: '12',
      h: '24',
      l: '0a1b2c3d',
      k: '0a1b2c3d',
      n: '3',
      m: '2',
      w: '0a1b2c3d',
      d: '120',
      s: '1500',
      o: '45',
    };
    for (const [letter, value] of Object.entries(values)) fields.contribute(letter, () => value);
    return fields;
  }

  it('sin cambios, queda igual entre dos respuestas: la hora va aparte', async () => {
    let at = 1_793_102_400_000;
    const http = serverWith(everyField(), { now: () => at++ });
    const first = await http.request('/api/x', { headers: appHeaders() });
    const second = await http.request('/api/x', { headers: appHeaders() });
    expect(second.headers.get('X-Ferrebress')).toBe(first.headers.get('X-Ferrebress'));
    expect(second.headers.get('X-Ferrebress-Time')).not.toBe(
      first.headers.get('X-Ferrebress-Time'),
    );
  });

  it('pesa menos de 150 bytes con todos los campos, la versión del commit y la huella', async () => {
    const version = 'f'.repeat(40);
    const fields = everyField();
    const http = serverWith(fields, { version, environment: 'production' as never });
    http.get('/api/with-session', (c) => {
      c.set('permissionsHash' as never, '0a1b2c3d' as never);
      return c.json({});
    });
    const response = await http.request('/api/with-session', { headers: appHeaders() });
    const header = response.headers.get('X-Ferrebress') ?? '';
    expect(header).toContain('; p=0a1b2c3d');
    expect(header).toContain(`; ${headerLetters.offline}=`);
    expect(Buffer.byteLength(header)).toBeLessThan(150);
  });
});
