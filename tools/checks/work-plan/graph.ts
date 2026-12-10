// Las dependencias del plan de trabajo como un grafo: qué paquete espera a cuáles, con los rangos
// («E1a.05 a E1a.08») abiertos y el cierre de cada entrega esperando a todos los de su entrega.
import { type Delivery, deliveryOf, type Package, packageId, packageRank } from './read.ts';

export type Graph = {
  deliveries: Delivery[];
  packages: Map<string, Package>;
  deps: Map<string, string[]>;
  problems: string[];
};

const reference = new RegExp(`(${packageId})(?:\\s+a\\s+(${packageId}))?`, 'g');
export const isClose = (pkg: Package): boolean => /[Cc]ierre de la entrega/.test(pkg.title);
export const closesOf = (delivery: Delivery): Package[] => delivery.packages.filter(isClose);

export function buildGraph(deliveries: Delivery[]): Graph {
  const packages = new Map(deliveries.flatMap((d) => d.packages.map((p) => [p.id, p] as const)));
  const graph: Graph = { deliveries, packages, deps: new Map(), problems: [] };
  for (const delivery of deliveries)
    for (const pkg of delivery.packages) graph.deps.set(pkg.id, packageDeps(graph, delivery, pkg));
  return graph;
}

function packageDeps(graph: Graph, delivery: Delivery, pkg: Package): string[] {
  const named = references(graph, pkg.fields.get('Depende de') ?? '', pkg.id);
  if (!isClose(pkg)) return named;
  const others = delivery.packages.map((p) => p.id).filter((id) => id !== pkg.id);
  return [...new Set([...others, ...named])];
}

// Los paquetes que nombra un texto; lo que no existe va a los problemas del grafo.
export function references(graph: Graph, text: string, where: string): string[] {
  const ids = [...text.matchAll(reference)].flatMap(([, first, last]) =>
    span(graph, first as string, last, where),
  );
  return [...new Set(ids)];
}

function span(graph: Graph, first: string, last: string | undefined, where: string): string[] {
  const missing = [first, last].filter((id) => id !== undefined && !graph.packages.has(id));
  graph.problems.push(...missing.map((id) => `${where}: nombra ${id}, que no existe`));
  if (missing.length > 0) return [];
  if (last === undefined) return [first];
  const delivery = deliveryOf(first);
  const ids = [...graph.packages.keys()].filter((id) => deliveryOf(id) === delivery);
  const inRange = ids.filter(
    (id) => packageRank(id) >= packageRank(first) && packageRank(id) <= packageRank(last),
  );
  if (deliveryOf(last) !== delivery || inRange.length === 0)
    graph.problems.push(
      `${where}: el rango ${first} a ${last} no va en orden dentro de una entrega`,
    );
  return deliveryOf(last) === delivery
    ? inRange.sort((a, b) => packageRank(a) - packageRank(b))
    : [];
}

export function findCycles(deps: Map<string, string[]>): string[] {
  const state = new Map<string, 'open' | 'done'>();
  const cycles: string[] = [];
  const visit = (id: string, path: string[]) => {
    if (state.get(id) === 'open')
      cycles.push(`ciclo: ${[...path.slice(path.indexOf(id)), id].join(' → ')}`);
    if (state.has(id)) return;
    state.set(id, 'open');
    for (const dep of deps.get(id) as string[]) visit(dep, [...path, id]);
    state.set(id, 'done');
  };
  for (const id of deps.keys()) visit(id, []);
  return cycles;
}

// La cadena más larga de paquetes que termina en cada uno (el grafo no tiene ciclos).
export function longestChains(deps: Map<string, string[]>): Map<string, string[]> {
  const chains = new Map<string, string[]>();
  const chain = (id: string): string[] => {
    const known = chains.get(id);
    if (known) return known;
    const before = (deps.get(id) as string[])
      .map(chain)
      .reduce<string[]>((a, b) => (b.length > a.length ? b : a), []);
    chains.set(id, [...before, id]);
    return [...before, id];
  };
  for (const id of deps.keys()) chain(id);
  return chains;
}
