// Las rutas de Administración (diseño de 06, § 3 y § 13.3): ver los ajustes, con sesión y sin permiso
// (R1.2), solo los que cada uno ve (R23.4); el panel de lo que cambia un ajuste que pide confirmar; y
// cambiar uno, con lo que pide ese ajuste. Un ajuste que la persona no ve no existe para ella (`404`), y
// pedir cambiarlo queda anotado como rechazado (06 · R23.4, E114).
import {
  type AdministrationResponse,
  type SettingKey,
  saveSettingBody,
  seeNeedOf,
  settingKeyOf,
  settingKeys,
  settingList,
} from '@ferrebress/shared/contracts/administration';
import { can } from '@ferrebress/shared/contracts/can';
import { businessTimeZone } from '@ferrebress/shared/time/business';
import type { Context, MiddlewareHandler } from 'hono';
import { bySchema, readBody } from '../../platform/guards.ts';
import { fail } from '../../platform/http.ts';
import { permissionsOf } from '../../platform/permissions.ts';
import { sessionOf } from '../../platform/session.ts';
import { change } from './change.ts';
import type { AdministrationContext } from './context.ts';
import { registerLogoRoute } from './logo.ts';
import { shownTo } from './rules.ts';
import { administrationSettings } from './settings.ts';
import { changeStep } from './steps.ts';

const personOf = (c: Context) => ({ permissions: permissionsOf(c) });
const keyOf = (c: Context) => settingKeyOf(c.req.param('key') as string) as SettingKey;

// La clave se busca en la lista fija, y solo si la persona la ve; otra no existe (§ 3, § 13.3). Un ajuste
// que existe y no ve contesta igual, pero el intento se anota, una vez por ventana y por persona: solo
// llega armando el pedido a mano (06 · R23.4, E114). Una clave inventada no se anota.
const visibleKey =
  (ctx: AdministrationContext): MiddlewareHandler =>
  async (c, next) => {
    const key = settingKeyOf(c.req.param('key') as string);
    if (key && can(personOf(c), seeNeedOf(key))) return next();
    if (key)
      ctx.recordOnce(
        c,
        `administration:not-visible:${sessionOf(c).userId}`,
        'administration.rejected',
        { data: { reason: 'not-visible' } },
      );
    return fail(c, 404, 'not-found');
  };

// Cambiar el redondeo recalcula todos los precios: además, su propio límite (diseño de 07, § 9).
const roundingLimit =
  (ctx: AdministrationContext): MiddlewareHandler =>
  async (c, next) =>
    c.req.param('key') === 'roundingStep'
      ? (ctx.throttle(
          c,
          [`rounding-change:session:${sessionOf(c).id}`],
          administrationSettings.rounding,
        ) ?? (await next()))
      : next();

// Lo que pide cambiar cada ajuste, armado una vez por clave.
function allowedToChange(ctx: AdministrationContext): MiddlewareHandler {
  const { require } = ctx.platform.permissions;
  const steps = new Map(
    settingKeys.map((key) => [key, changeStep(require, ctx.reauth, settingList[key])]),
  );
  return (c, next) => (steps.get(keyOf(c)) as MiddlewareHandler)(c, next);
}

export function registerRoutes(ctx: AdministrationContext) {
  const { http, sessions } = ctx.platform;
  const body = readBody(bySchema(saveSettingBody));
  const limited = ctx.limit(
    (c) => [`settings:session:${sessionOf(c).id}`],
    administrationSettings.changes,
  );

  http.get('/api/administration', sessions.require, (c) =>
    c.json<AdministrationResponse>({
      settings: shownTo(ctx.memory.states(), (key) => can(personOf(c), seeNeedOf(key))),
      businessTimeZone: businessTimeZone(),
    }),
  );

  // Lo que muestra el panel del redondeo lo decide su dueño, según lo que ve quien pide (R3.7). Con su
  // límite: cuenta en la base.
  http.get(
    '/api/administration/rounding',
    sessions.require,
    ctx.limit((c) => [`rounding:session:${sessionOf(c).id}`], administrationSettings.rounding),
    async (c) => {
      const owner = ctx.confirmations.roundingStep;
      if (!owner) return fail(c, 503, 'setting-unavailable');
      return c.json(await owner.preview((need) => can(personOf(c), need)));
    },
  );

  http.post(
    '/api/administration/settings/:key',
    sessions.require,
    visibleKey(ctx),
    allowedToChange(ctx),
    limited,
    roundingLimit(ctx),
    body.step,
    async (c) => change(ctx, c, keyOf(c), body.of(c)),
  );

  registerLogoRoute(ctx);
}
