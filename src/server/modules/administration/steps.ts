// El paso que deja cambiar un ajuste (diseño de 06, § 13.3 y § 13.6): su `change` y, si es de la
// versión completa, «Administración completa» (sin eso, `403` anotado); y si pide volver a
// identificarse, la confirmación reciente (sin ella, `403 confirm-first`, anotado como
// `administration.rejected`). El paso de permisos va primero: quien no puede cambiarlo no llega a
// que se le pida confirmar.
import { changeNeed } from '@ferrebress/shared/contracts/administration';
import type { Need } from '@ferrebress/shared/contracts/can';
import type { SettingDef } from '@ferrebress/shared/contracts/settings/setting-registry/create-setting-registry';
import type { MiddlewareHandler } from 'hono';

export function changeStep(
  require: (need: Need) => MiddlewareHandler,
  reauth: MiddlewareHandler,
  def: Pick<SettingDef, 'change' | 'edition' | 'reauth'>,
): MiddlewareHandler {
  const allowed = require(changeNeed(def));
  if (!def.reauth) return allowed;
  return (c, next) =>
    allowed(c, async () => {
      // Si no pasa, su respuesta; si pasa, lo que sigue ya dejó la suya.
      const refused = await reauth(c, next);
      if (refused instanceof Response) c.res = refused;
    });
}
