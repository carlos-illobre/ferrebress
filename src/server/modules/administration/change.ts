// Cambiar un ajuste (06 · R2, R3.4, R3.5; diseño de 06, § 3, § 13.3 y § 13.4): el valor se valida; uno
// que pide confirmar pregunta cuántos precios cambian y su dueño los cambia en la misma transacción; se
// guarda con la versión que se vio; y lo que provoca el evento corre recién después de confirmar.
import {
  type ConfirmPrices,
  type SaveSettingBody,
  type SaveSettingResponse,
  type SettingChanged,
  type SettingKey,
  settingList,
  settingValue,
} from '@ferrebress/shared/contracts/administration';
import type { Context } from 'hono';
import type { Kysely } from 'kysely';
import { fail, Refused } from '../../platform/http.ts';
import { sessionOf } from '../../platform/session.ts';
import type { SettingConfirmation } from './confirmations.ts';
import type { AdministrationContext } from './context.ts';
import { type AdministrationTables, administrationData } from './data.ts';
import { checkChange } from './rules.ts';

declare module '../../platform/events.ts' {
  interface ServerEvents {
    // Un ajuste cambió, ya confirmado (diseño de 06, § 13.4): lo escucha quien necesita enterarse sin
    // mirar en cada pedido (la IA, para cerrar las anomalías del tope al subirlo).
    'administration.setting-changed': { key: SettingKey; before: unknown; after: unknown };
  }
}

type Change = {
  key: SettingKey;
  value: unknown;
  before: unknown;
  version: number;
  prices: number;
  owner: SettingConfirmation | undefined;
};

export async function change(
  ctx: AdministrationContext,
  c: Context,
  key: SettingKey,
  { value: raw, version, confirmed }: SaveSettingBody,
) {
  const before = ctx.memory.states()[key];
  // Mientras el dueño de la confirmación no está, no se puede cambiar (arquitectura, «Los puertos»).
  const owner = ctx.confirmations[key];
  if ('confirm' in settingList[key] && !owner) return fail(c, 503, 'setting-unavailable');
  // Se cuenta solo un valor que vale: uno inválido no llega al dueño.
  const valid = settingValue(key, raw) !== undefined;
  const prices = owner && valid ? await owner.changesWith(raw) : 0;
  const check = checkChange(key, raw, before.value, prices, confirmed);
  if (check.kind === 'invalid') return fail(c, 400, 'invalid-setting', { key });
  if (check.kind === 'confirm')
    return c.json<ConfirmPrices & { error: string }>({ error: 'confirm-prices', prices }, 409);
  if (check.kind === 'same') return c.json<SaveSettingResponse>(before);
  const { userId } = sessionOf(c);
  const next = { key, value: check.value, before: before.value, version, prices, owner };
  const { saved, changed } = await saveIn(ctx, next, userId);
  if (saved === undefined) return changedBy(ctx, c, key);
  const after = { value: check.value, version: saved };
  ctx.memory.put(key, after);
  ctx.record(c, 'settings.changed', {
    changes: { value: { before: before.value, after: after.value } },
    // El paso se anota en centavos (T136): los anotados antes, en pesos, se leen distinto.
    data: {
      key,
      ...(owner && { prices: changed }),
      ...(key === 'roundingStep' && { cents: true }),
    },
  });
  return c.json<SaveSettingResponse>(after);
}

// Guarda con la versión que se vio y, si el ajuste tiene dueño, cambia los precios en la misma
// transacción: si falla, la transacción se deshace y no cambia nada (R3.5, E22); si cambiaron otros
// que los que se confirmaron (alguien cambió costos en el medio), también, y se vuelve a preguntar con
// el número de ahora (R3.4, E41). El evento sale dentro de ella, al final: lo que provoca corre solo si
// se confirma. Devuelve cuántos cambiaron de verdad, para Quién hizo qué.
function saveIn(
  ctx: AdministrationContext,
  { key, value, before, version, prices, owner }: Change,
  userId: string,
): Promise<{ saved: number | undefined; changed: number }> {
  const { db, events } = ctx.platform;
  return events.transaction(db, async (trx, publish) => {
    const data = administrationData(trx as Kysely<AdministrationTables>);
    const saved = await data.save(key, value, version, userId);
    if (saved === undefined) return { saved, changed: 0 };
    const changed = owner ? await applied(owner, value, trx) : 0;
    if (changed !== prices) throw new Refused(409, 'confirm-prices', { prices: changed });
    await publish('administration.setting-changed', { key, before, after: value });
    return { saved, changed };
  });
}

const applied = (owner: SettingConfirmation, value: unknown, trx: unknown) =>
  owner.apply(value, trx).catch((error: unknown) => {
    console.error(error);
    throw new Refused(503, 'recalc-failed');
  });

// Otro lo cambió antes (R2.3, E12): el valor de ahora, su versión y quién. Sin fila, nadie lo cambió
// y la versión que se mandó no era la de arranque.
async function changedBy(ctx: AdministrationContext, c: Context, key: SettingKey) {
  const now = ctx.memory.states()[key];
  const by = await ctx.data.changedBy(key);
  const name = by ? ((await ctx.nameOf(by)) ?? '') : '';
  return c.json<SettingChanged & { error: string }>(
    { error: 'setting-changed', ...now, by: name },
    409,
  );
}
