// «Vía IA» en el actor (ADR-033): solo `mcp`, al correr una función de su registro en nombre de la
// persona. Lo importa solo `src/server/modules/mcp/` (lo controla `pnpm imports`).
import type { Actor, Via } from '../actor.ts';

export const viaAi = (actor: Actor, ai: Omit<Via, 'kind'>): Actor =>
  ({ ...actor, via: { kind: 'ai', ...ai } }) as Actor;
