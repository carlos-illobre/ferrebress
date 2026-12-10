// Lo que vale para todos los pedidos de /api (diseño de 01, § 4 y § 13): la cabecera con la
// versión y la hora, la dirección real, y el rechazo de lo que no viene de la aplicación.

import type { IncomingMessage } from 'node:http';
import { isIP } from 'node:net';
import type { ErrorCode } from '@ferrebress/shared/contracts/errors';
import { headerLetters } from '@ferrebress/shared/contracts/header/header-fields';
import {
  appVersionHeaderName,
  automaticHeaderName,
  deviceIdHeaderName,
  type Environment,
  formatServerHeader,
  formatServerTime,
  serverHeaderName,
  serverTimeHeaderName,
  timeApartSince,
} from '@ferrebress/shared/contracts/header/server-header';
import { type Context, Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { Clock } from './clock.ts';
import type { HeaderFields } from './header-fields.ts';
import type { RateLimiter } from './limits/rate-limit.ts';
import type { RequestChecks } from './request-checks.ts';
import { platformSettings } from './settings.ts';
import type { AuditLog } from './storage/audit/write.ts';

export type HttpVariables = { ipAddress: string; deviceId: string | undefined };
type Handler = MiddlewareHandler<{ Variables: HttpVariables }>;
export type Http = Hono<{ Variables: HttpVariables }> & {
  // La única excepción a «el cuerpo es JSON de hasta 64 KB»: un camino que recibe un archivo como
  // cuerpo crudo (`application/octet-stream`), del tamaño que decide la ruta, que lo lee como flujo
  // con su tope (08, diseño § 3). Lo demás (el origen, el dispositivo, la versión) sigue igual.
  upload(path: string, ...handlers: Handler[]): void;
};

export type HttpOptions = {
  environment: Environment;
  version: string;
  publicOrigin: string;
  trustedProxy: string;
  clock: Clock;
  audit: AuditLog;
  limiter: RateLimiter;
  remoteAddress?: (c: Context) => string | undefined;
  // Lo que suma cada módulo a la cabecera (diseño de 03, § 3.5).
  fields?: HeaderFields;
  // Lo que suma cada módulo antes de cualquier ruta (diseño de 03, § 7.2).
  checks?: RequestChecks;
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// En el servidor de Node, la dirección de la conexión; fuera de él (las pruebas), ninguna.
const nodeRemoteAddress = (c: Context): string | undefined =>
  (c.env as { incoming?: IncomingMessage } | undefined)?.incoming?.socket.remoteAddress;

export const fail = (c: Context, status: ContentfulStatusCode, error: ErrorCode, extra = {}) =>
  c.json({ error, ...extra }, status);

// Lo que una pantalla pide sola, sin que nadie la toque (05 · R4.6): solo una lectura (GET) lo puede
// decir. No cuenta como uso de la sesión (01 · R3.3) y cada ruta que lo acepta decide qué más cambia.
export const isAutomatic = (c: Context): boolean =>
  c.req.method === 'GET' && c.req.header(automaticHeaderName) === '1';

// Los identificadores de la dirección tienen forma de UUID: si no, no existe (404), sin llegar a la
// base, que con otra forma daría un error (diseño de 02, § 9).
export const uuidParams =
  (...names: string[]): MiddlewareHandler =>
  async (c, next) =>
    names.every((name) => uuid.test(String(c.req.param(name))))
      ? next()
      : fail(c, 404, 'not-found');

// Un rechazo que se decide en el fondo de un camino (abrir una sesión de alguien que dieron de baja
// mientras entraba): se lanza y la plataforma lo contesta, sin repetir la rama en cada ruta.
export class Refused extends Error {
  readonly status: ContentfulStatusCode;
  readonly code: ErrorCode;
  readonly extra: object;

  constructor(status: ContentfulStatusCode, code: ErrorCode, extra: object = {}) {
    super(code);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

// Un camino de Hono, con sus parámetros (`/api/catalog/products/:id/photo`), como expresión: cada
// parámetro es un tramo entero, sin barras.
const pattern = (path: string) =>
  new RegExp(`^${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:\w+/g, '[^/]+')}$`);

export function createHttp(options: HttpOptions): Http {
  const uploads: RegExp[] = [];
  const isUpload = (c: Context) =>
    c.req.method === 'POST' && uploads.some((upload) => upload.test(c.req.path));
  const http = Object.assign(new Hono<{ Variables: HttpVariables }>(), {
    upload(path: string, ...handlers: Handler[]) {
      uploads.push(pattern(path));
      http.post(path, ...(handlers as [Handler]));
    },
  });
  const reject = rejecter(options);
  const limit = bodyLimit({
    maxSize: platformSettings.bodyLimitBytes,
    onError: (c) => reject(c, 'size'),
  });
  http.use('/api/*', identify(options), stamp(options));
  http.use('/api/*', (c, next) => (isUpload(c) ? next() : limit(c, next)));
  http.use('/api/*', guard(options.publicOrigin, reject, isUpload));
  http.use('/api/*', async (c, next) => (await options.checks?.run(c)) ?? (await next()));
  http.notFound((c) => fail(c, 404, 'not-found'));
  http.onError((error, c) => {
    // Un cuerpo que no es JSON es un pedido mal hecho, no una falla: sin traza en el registro.
    if (error instanceof SyntaxError) return reject(c, 'body');
    if (error instanceof Refused) return fail(c, error.status, error.code, error.extra);
    console.error(error);
    return fail(c, 500, 'unexpected');
  });
  return http;
}

// Una IPv4 que llega por un socket IPv6 viene escrita «::ffff:172.30.0.10»: se la deja como IPv4,
// así se la puede comparar con la de Caddy.
const plain = (address: string) => address.replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/, '');

// La dirección real la resuelve Caddy y la pasa en X-Real-IP, una sola; solo se le cree si el
// pedido viene de él y si es una dirección.
function identify({
  trustedProxy,
  remoteAddress = nodeRemoteAddress,
}: HttpOptions): MiddlewareHandler {
  return async (c, next) => {
    const remote = plain(remoteAddress(c) ?? 'desconocida');
    const real = c.req.header('X-Real-IP')?.trim();
    const fromCaddy = remote === trustedProxy && real !== undefined && isIP(real) !== 0;
    c.set('ipAddress', fromCaddy ? plain(real) : remote);
    const deviceId = c.req.header(deviceIdHeaderName);
    c.set('deviceId', deviceId && uuid.test(deviceId) ? deviceId : undefined);
    await next();
  };
}

// La aplicación de antes de la hora aparte (ADR-033, la transición).
const readsTimeInHeader = (c: Context) =>
  Number(c.req.header(appVersionHeaderName)) < timeApartSince;

function stamp({ version, environment, clock, fields }: HttpOptions): MiddlewareHandler {
  return async (c, next) => {
    await next();
    const permissions = c.get('permissionsHash') as string | undefined;
    const extra = fields?.collect(c) ?? {};
    const header = { version, environment, ...(permissions && { permissions }) };
    const sent = formatServerHeader(
      Object.keys(extra).length > 0 ? { ...header, fields: extra } : header,
    );
    const time = formatServerTime(clock.now().getTime());
    c.header(
      serverHeaderName,
      readsTimeInHeader(c) ? `${sent}; ${headerLetters.time}=${time}` : sent,
    );
    c.header(serverTimeHeaderName, time);
    c.header('Cache-Control', 'no-store');
  };
}

type Reason = 'size' | 'origin' | 'content-type' | 'device' | 'contract' | 'version' | 'body';

function guard(
  publicOrigin: string,
  reject: (c: Context, reason: Reason) => Response,
  isUpload: (c: Context) => boolean,
): MiddlewareHandler {
  return async (c, next) => {
    const reason = rejectionReason(c, publicOrigin, isUpload(c));
    if (reason) return reject(c, reason);
    await next();
  };
}

// Todo pedido trae el dispositivo (un UUID) y la versión del contrato (un entero); sin ellos no
// viene de la aplicación. Solo /api/health, que miran el despliegue y Docker, no los pide.
function rejectionReason(c: Context, publicOrigin: string, upload: boolean): Reason | undefined {
  if (c.req.path === '/api/health') return undefined;
  if (!c.get('deviceId')) return 'device';
  const contract = Number(c.req.header(appVersionHeaderName) || Number.NaN);
  if (!Number.isInteger(contract)) return 'contract';
  if (contract < platformSettings.minContractVersion) return 'version';
  if (c.req.method === 'GET' || c.req.method === 'HEAD') return undefined;
  if (c.req.header('Origin') !== publicOrigin) return 'origin';
  const type = upload ? 'application/octet-stream' : 'application/json';
  if (c.req.header('Content-Type')?.split(';')[0] !== type) return 'content-type';
  return undefined;
}

function rejecter({ audit, limiter, clock }: HttpOptions) {
  return (c: Context, reason: Reason): Response => {
    const ipAddress = c.get('ipAddress') as string;
    const hit = limiter.hit(
      `rejected:${reason}:${ipAddress}`,
      platformSettings.rejectedAuditWindow,
    );
    if (hit.allowed) {
      const repeated = (hit.previousCount ?? 1) - 1;
      // El camino lo elige quien manda el pedido: se corta, así no infla la auditoría (05, punto 15).
      const data = {
        reason,
        path: c.req.path.slice(0, 200),
        ...(repeated > 0 && { repeatedBefore: repeated }),
      };
      audit.record({
        type: 'request.rejected',
        at: clock.now(),
        actor: { kind: 'outsider' },
        ipAddress,
        data,
      });
    }
    return reason === 'version' ? fail(c, 426, 'update-required') : fail(c, 400, 'bad-request');
  };
}
