// El paso de permisos (diseño de 02, §§ 17 y 21): el módulo que sabe de roles (users) da cómo se
// saben los permisos de alguien, y cualquier módulo pide lo suyo en sus rutas con `require(need)` (un
// permiso o una condición, ADR-027), después de la sesión. Sin el permiso, 403 con el que falta, sin cerrar la sesión (02 · R7.6), y
// se anota una vez por minuto por persona y permiso. Con cualquier sesión deja la huella de los
// permisos en el pedido, que la cabecera lleva para que la aplicación sepa que cambiaron (R7.8).
import type { Context, MiddlewareHandler } from 'hono';
import { missingPermission, type Need, permissionsHash } from '../../shared/contracts/can.ts';
import type { Clock } from './clock.ts';
import { fail } from './http.ts';
import type { RateLimiter } from './limits/rate-limit.ts';
import { type SessionGate, sessionOf } from './session.ts';
import type { AuditLog } from './storage/audit/write.ts';

type Resolve = (userId: string) => Promise<readonly string[]>;

const deniedAudit = { max: 1, windowMs: 60_000 };

export function createPermissionGate(
  {
    audit,
    clock,
    limiter,
  }: { audit: Pick<AuditLog, 'record'>; clock: Clock; limiter: RateLimiter },
  sessions: SessionGate,
) {
  let resolve: Resolve = async () => {
    throw new Error('Nadie dio cómo se saben los permisos');
  };
  sessions.onSession(async (c, session) => {
    const granted = await resolve(session.userId);
    c.set('permissions', granted);
    c.set('permissionsHash', permissionsHash(granted));
  });
  // Lo anota una vez por ventana, por persona y por permiso: una ruta o un tema del canal.
  const note = (c: Context, userId: string, permission: string, data: object) => {
    if (limiter.hit(`audit:permission.denied:${userId}:${permission}`, deniedAudit).allowed)
      audit.record({
        type: 'permission.denied',
        at: clock.now(),
        actor: { kind: 'person', userId },
        ipAddress: c.get('ipAddress') as string,
        data: { permission, ...data },
      });
  };
  const denied = (c: Context, permission: string) => {
    note(c, sessionOf(c).userId, permission, { path: c.req.path });
    return fail(c, 403, 'forbidden', { permission });
  };
  return {
    provide: (given: Resolve) => {
      resolve = given;
    },
    // Los permisos de una persona fuera de un pedido (un tema del canal que vuelve a mirarlos).
    of: (userId: string): Promise<readonly string[]> => resolve(userId),
    // Un tema del canal pedido sin el permiso: se anota como una ruta (`data` dice cuál).
    noteDenied: note,
    require: (need: Need): MiddlewareHandler => {
      const step: MiddlewareHandler = async (c, next) => {
        const missing = missingPermission({ permissions: permissionsOf(c) }, need);
        return missing === undefined ? await next() : denied(c, missing);
      };
      return Object.assign(step, { need });
    },
  };
}

export type PermissionGate = ReturnType<typeof createPermissionGate>;

// Lo que pide un paso de una ruta, si es el de permisos: la prueba de cerrado por defecto lo lee de cada
// ruta registrada.
export const needOf = (step: unknown): Need | undefined => (step as { need?: Need }).need;

// Los permisos de quien pregunta, que dejó la sesión del pedido.
export const permissionsOf = (c: Context): readonly string[] =>
  (c.get('permissions') as readonly string[] | undefined) ?? [];

// La huella para la cabecera; sin sesión, ninguna.
export const permissionsHashOf = (c: Context): string | undefined =>
  c.get('permissionsHash') as string | undefined;
