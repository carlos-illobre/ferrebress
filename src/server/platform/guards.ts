// Los pasos que una ruta declara antes de lo suyo, iguales para cualquier módulo: leer y validar
// el cuerpo, frenar por límite de pedidos (anotándolo en la auditoría una vez por ventana) y anotar
// en la auditoría con lo que trae cada pedido (diseño de 05, § 2): quién (el actor que recibió la
// fachada, la persona de la sesión o la recién probada; si no, alguien sin entrar), «vía IA», la hora
// de lo hecho sin conexión, el dispositivo y la dirección, y pedir haberse
// identificado hace poco (`reauth`, diseño de 01, § 18.4). Así la ruta queda solo con su regla:
//
//   http.post('/api/x', body.step, guards.limit(keys, window), (c) => hacer(body.of(c)))
import type { Context, MiddlewareHandler } from 'hono';
import { type Actor, timesOf } from './actor.ts';
import { deviceCodes } from './device.ts';
import { fail } from './http.ts';
import type { Window } from './limits/rate-limit.ts';
import type { Platform } from './modules.ts';
import { type RequestSession, sessionOf } from './session.ts';
import { platformSettings } from './settings.ts';
import type { AuditEvent, Actor as Author } from './storage/audit/event.ts';

// El tema que se anota cuando un pedido se frena, y cada cuánto como mucho por clave.
export type ThrottledAudit = { topic: string; window: Window };

// Una persona que el pedido acaba de probar (un pase de Google, una firma de huella verificados),
// todavía sin sesión. Solo la arman esas verificaciones: así un intento fallido nunca queda a nombre
// de la persona que se intentó usar (revisión de seguridad de 05, punto 1).
declare const provenBrand: unique symbol;
export type Proven = {
  userId: string;
  name?: string;
  email?: string;
  readonly [provenBrand]: true;
};
export const provenPerson = (
  userId: string,
  person: { name: string; email: string } | undefined = undefined,
): Proven => ({ userId, ...person }) as Proven;

// Lo que pone el módulo; quién, cuándo, el dispositivo y la dirección los pone el paso.
export type RecordFields = Pick<
  AuditEvent,
  'targets' | 'changes' | 'data' | 'people' | 'deviceTime'
> & {
  proven?: Proven;
  // El correo que usó alguien sin entrar.
  email?: string;
  // Quién la hizo, como lo recibió la fachada (ADR-033): con «vía IA» o la hora sin conexión.
  actor?: Actor;
};

function authorOf(c: Context, { proven, email, actor }: RecordFields): Author {
  if (actor) return { kind: 'person', userId: actor.userId };
  const session = c.get('session') as RequestSession | undefined;
  if (session) return { kind: 'person', userId: session.userId };
  if (proven)
    return { kind: 'person', userId: proven.userId, ...(proven.name && { name: proven.name }) };
  return { kind: 'outsider', ...(email && { email }) };
}

// Quien entra trae su nombre y su correo de hoy: así figura en los filtros desde su primera vez.
const provenNow = (proven: Proven | undefined) =>
  proven?.name && proven.email
    ? [{ userId: proven.userId, name: proven.name, email: proven.email, state: 'active' as const }]
    : [];

// Anotar con lo que trae el pedido: quién, cuándo, el dispositivo y la dirección. La hora, la del
// servidor, salvo la de lo hecho sin conexión, que llega solo en el actor; nunca del cuerpo.
// El nombre, el del dispositivo del actor o de la sesión, no el que diga la cabecera: sin sesión no hay
// nombre.
const recorder =
  ({ audit, clock, devices }: Pick<Platform, 'audit' | 'clock' | 'devices'>) =>
  (c: Context, type: string, fields: RecordFields = {}) => {
    const { proven, email: _email, actor, ...rest } = fields;
    const people = [...provenNow(proven), ...(rest.people ?? [])];
    const session = c.get('session') as RequestSession | undefined;
    const deviceId = actor?.deviceId ?? session?.deviceId;
    const name = deviceId && devices.nameOf(deviceId);
    audit.record({
      type,
      ...timesOf(actor, clock.now()),
      actor: authorOf(c, fields),
      ...(actor?.via && { via: actor.via }),
      device: { ...deviceCodes((header) => c.req.header(header)), ...(name && { name }) },
      ipAddress: actor?.ip ?? (c.get('ipAddress') as string),
      ...rest,
      ...(people.length > 0 && { people }),
    });
  };

// Si quien pregunta pasó por Google o la huella hace poco (02 · R3.8): la única regla para Usuarios,
// los ajustes que piden volver a identificarse y cualquier ruta con el paso `reauth`.
export function confirmedRecently({ clock }: Pick<Platform, 'clock'>, c: Context): boolean {
  const at = sessionOf(c).confirmedAt;
  return !!at && clock.now().getTime() - at.getTime() < platformSettings.confirmWithinMs;
}

export function createGuards(platform: Platform, throttled: ThrottledAudit) {
  const { limiter } = platform;
  const record = recorder(platform);
  const tooMany = (c: Context, retryAfterMs: number) =>
    fail(c, 429, 'too-many-attempts', { retryAfterSeconds: Math.ceil(retryAfterMs / 1000) });
  // Lo que se anota una sola vez por ventana con esa clave (un rechazo repetido, un pedido frenado):
  // quien insiste no llena la auditoría.
  const recordOnce = (c: Context, key: string, type: string, fields: RecordFields = {}) => {
    if (limiter.hit(`audit:${key}`, throttled.window).allowed) record(c, type, fields);
  };

  // Cuenta el pedido contra `window` con cada clave, en orden; en la primera que se pasó, frena y
  // lo anota una vez por ventana. Las demás ya no se cuentan: con la dirección primero, una
  // dirección frenada no agrega claves de dispositivos inventados.
  const throttle = (c: Context, keys: string[], window: Window): Response | undefined => {
    for (const key of keys) {
      const hit = limiter.hit(key, window);
      if (hit.allowed) continue;
      // Se anota el tema y por qué se frenó, nunca la clave: lleva correos y dispositivos (§ 2.2).
      recordOnce(c, key, 'request.throttled', {
        data: { topic: throttled.topic, by: key.split(':')[1] },
      });
      return tooMany(c, hit.retryAfterMs);
    }
    return undefined;
  };

  // El límite como paso de la ruta: las claves salen del pedido (la dirección, el dispositivo).
  const limit =
    (keysOf: (c: Context) => string[], window: Window): MiddlewareHandler =>
    async (c, next) =>
      throttle(c, keysOf(c), window) ?? (await next());

  // El paso de una ruta que pide haberse identificado hace poco, después de `sessions.require` (sin
  // sesión, contesta como él): si no, `confirm-first`, anotado como los rechazos de Usuarios
  // (`<tema>.rejected` con el motivo), una vez por ventana y por persona.
  const reauth: MiddlewareHandler = async (c, next) => {
    if (!c.get('session')) return fail(c, 401, 'session-closed', { reason: 'unknown' });
    if (confirmedRecently(platform, c)) return await next();
    const { topic } = throttled;
    recordOnce(c, `${topic}:confirm-first:${sessionOf(c).userId}`, `${topic}.rejected`, {
      data: { reason: 'confirm-first' },
    });
    return fail(c, 403, 'confirm-first');
  };

  return { record, recordOnce, throttle, tooMany, limit, reauth };
}

export type Guards = ReturnType<typeof createGuards>;

// El cuerpo como paso de la ruta: `read` lo valida y lo convierte; si no sirve, 400. Lo leído queda
// para la ruta en `of(c)`, con su tipo.
export function readBody<T>(read: (raw: unknown) => T | undefined) {
  const key = Symbol('body');
  const step: MiddlewareHandler = async (c, next) => {
    const data = read(await c.req.json());
    if (data === undefined) return fail(c, 400, 'bad-request');
    c.set(key as never, data as never);
    await next();
  };
  return { step, of: (c: Context) => c.get(key as never) as T };
}

// Un cuerpo que solo tiene que cumplir su esquema.
export const bySchema =
  <T>(schema: { safeParse(raw: unknown): { success: true; data: T } | { success: false } }) =>
  (raw: unknown): T | undefined => {
    const parsed = schema.safeParse(raw);
    return parsed.success ? parsed.data : undefined;
  };

// La dirección como se cuenta en un límite: una de IPv6, por su red (/64), que es lo que tiene una casa
// o un local entero; si no, cambiar los últimos números daría intentos nuevos sin fin.
export function addressKey(ip: string): string {
  const plain = ip.replace(/^::ffff:/i, '');
  if (!plain.includes(':')) return plain;
  const [head = '', tail = ''] = plain.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const zeros = plain.includes('::') ? 8 - left.length - right.length : 0;
  const groups = [...left, ...Array<string>(zeros).fill('0'), ...right];
  return `${groups
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ''))
    .join(':')}::/64`;
}

// Las claves de siempre: la dirección, con un prefijo por tema.
export const byAddress = (prefix: string) => (c: Context) => [
  `${prefix}:ip:${addressKey(c.get('ipAddress') as string)}`,
];
