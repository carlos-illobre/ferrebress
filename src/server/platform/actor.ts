// Quién hace una acción, como lo reciben las fachadas que escriben (ADR-033): la persona de la sesión,
// su dispositivo y su dirección, y, si corresponde, la IA conectada que la pidió (`via`) o cuándo se
// hizo sin conexión (`offline`). `guards.record` lo lleva tal cual a Quién hizo qué, así ningún módulo
// anota «vía IA» ni la hora por su cuenta. Nadie lo arma a mano: sale de la sesión con `actorOf`; `via`
// lo suma solo `mcp` (actor/via-ai.ts) y la hora sin conexión solo `offline` (actor/offline.ts), y
// `pnpm imports` no deja que nadie más los importe. Por eso una ruta con conexión nunca toma una hora
// del cuerpo (revisión de seguridad, hallazgo 3).
import type { Context } from 'hono';
import { sessionOf } from './session.ts';
import type { Via } from './storage/audit/event.ts';

export type { Via } from './storage/audit/event.ts';

// `madeAt`: la hora del servidor en que se hizo (Zócalo 08 · R7.6), o la del reloj del dispositivo con
// `timeUnconfirmed`; `sentAt`: cuándo llegó al servidor.
export type Offline = { madeAt: Date; sentAt: Date; timeUnconfirmed: boolean };

declare const actorBrand: unique symbol;
export type Actor = {
  userId: string;
  deviceId: string;
  ip: string;
  via?: Via;
  offline?: Offline;
  readonly [actorBrand]: true;
};

export const actorOf = (c: Context): Actor => {
  const { userId, deviceId } = sessionOf(c);
  return { userId, deviceId, ip: c.get('ipAddress') as string } as Actor;
};

// Las horas que se anotan (Zócalo 05 · R2.2): con conexión, la del servidor; sin conexión, cuándo se
// hizo, nunca después de que llegó, y cuándo llegó. Si no se pudo confirmar, la acción va en la de
// llegada y la del dispositivo queda aparte, marcada.
export function timesOf(actor: Actor | undefined, now: Date) {
  const offline = actor?.offline;
  if (!offline) return { at: now };
  const { madeAt, sentAt, timeUnconfirmed } = offline;
  if (timeUnconfirmed) return { at: sentAt, arrivedAt: sentAt, deviceTime: madeAt };
  return { at: new Date(Math.min(madeAt.getTime(), sentAt.getTime())), arrivedAt: sentAt };
}
