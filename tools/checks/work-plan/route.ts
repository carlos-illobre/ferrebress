// La ruta crítica del plan de trabajo (pnpm plan --route): la cadena más larga de paquetes y cuántos
// pasos hay hasta el cierre de cada entrega. Sirve a quien muda o parte paquetes; no es un control.
import { buildGraph, closesOf, findCycles, longestChains } from './graph.ts';
import { readWorkPlan } from './read.ts';

export function workPlanRoute(root: string): string[] {
  const graph = buildGraph(readWorkPlan(root));
  if (findCycles(graph.deps).length > 0) return ['El plan tiene ciclos: pnpm plan dice cuáles.'];
  const chains = longestChains(graph.deps);
  const route = [...chains.values()].reduce<string[]>((a, b) => (b.length > a.length ? b : a), []);
  return [
    `Ruta crítica (${route.length} pasos): ${route.join(' → ')}`,
    ...graph.deliveries.flatMap((delivery) =>
      closesOf(delivery).map(
        (close) =>
          `  hasta el cierre de ${delivery.id} (${close.id}): ${(chains.get(close.id) as string[]).length} pasos`,
      ),
    ),
  ];
}
