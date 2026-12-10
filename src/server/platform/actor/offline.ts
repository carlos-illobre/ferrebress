// La hora de lo hecho sin conexión en el actor (ADR-033): solo `offline`, al aplicar lo que la persona
// hizo sin conexión. Lo importa solo `src/server/modules/offline/` (lo controla `pnpm imports`).
import type { Actor, Offline } from '../actor.ts';

export const doneOffline = (actor: Actor, offline: Offline): Actor =>
  ({ ...actor, offline }) as Actor;
