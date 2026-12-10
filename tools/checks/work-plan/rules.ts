// Que el plan de trabajo de la construcción sea coherente (pnpm plan): la tabla de cada entrega y
// sus paquetes dicen lo mismo, cada paquete tiene sus campos y dice con qué modelo se programa (el
// cierre, con Opus), las dependencias existen, van hacia
// atrás y a una ola anterior, no hay ciclos y lo de E10 en adelante espera el cierre de E9. Solo lo
// que se decide sin dudar: los escenarios repetidos y el código común que se pisa los mira quien
// muda paquetes, porque leerlos del texto da falsos avisos.
import { buildGraph, closesOf, findCycles, type Graph, isClose, references } from './graph.ts';
import {
  type Delivery,
  deliveryOf,
  deliveryRank,
  type Package,
  type Row,
  readWorkPlan,
} from './read.ts';

export const requiredFields = [
  'Diseño',
  'Depende de',
  'Ola',
  'Código común',
  'Modelo',
  'Leer',
  'Entrega',
  'Terminado cuando',
];
// Las entregas que van a la vez pueden esperarse entre sí: E2 a E4, E6 a E8 y E10 a E18.
// El modelo con que se programa el paquete: la primera palabra del campo «Modelo».
const modelOf = (pkg: Package): string | undefined =>
  /^(Sonnet|Opus)\b/.exec(pkg.fields.get('Modelo') ?? '')?.[1];

const together: [number, number][] = [
  [2, 4],
  [6, 8],
  [10, Number.POSITIVE_INFINITY],
];

export function findWorkPlanProblems(root: string): string[] {
  const deliveries = readWorkPlan(root);
  const graph = buildGraph(deliveries);
  const waves = new Map(
    [...graph.packages.values()].map((p) => [p.id, Number.parseInt(p.fields.get('Ola') ?? '', 10)]),
  );
  const problems = [
    ...deliveries.flatMap((delivery, i) => deliveryProblems(graph, delivery, i === 0, waves)),
    ...dependencyProblems(graph, waves),
  ];
  const cycles = findCycles(graph.deps);
  if (cycles.length === 0) problems.push(...lateWithoutE9(graph));
  return [...new Set([...graph.problems, ...problems, ...cycles])];
}

function deliveryProblems(
  graph: Graph,
  delivery: Delivery,
  first: boolean,
  waves: Map<string, number>,
): string[] {
  const ids = delivery.packages.map((p) => p.id);
  const rowIds = delivery.rows.map((r) => r.id);
  const closes = closesOf(delivery).map((p) => p.id);
  return [
    ...ids
      .filter((id) => deliveryOf(id) !== delivery.id)
      .map((id) => `${delivery.id}: ${id} es de otra entrega`),
    ...rowIds
      .filter((id) => !ids.includes(id))
      .map((id) => `${id}: está en la tabla y no tiene paquete`),
    ...ids
      .filter((id) => !rowIds.includes(id))
      .map((id) => `${id}: no está en la tabla de ${delivery.id}`),
    ...(closes.length === 1
      ? []
      : [`${delivery.id}: tiene que tener un cierre de la entrega y tiene ${closes.length}`]),
    ...delivery.packages.flatMap((pkg) => packageProblems(pkg, delivery.id, first, waves)),
    ...tableProblems(graph, delivery, waves),
  ];
}

function packageProblems(
  pkg: Package,
  delivery: string,
  first: boolean,
  waves: Map<string, number>,
): string[] {
  const deps = pkg.fields.get('Depende de') ?? '';
  const missing = requiredFields.filter((name) => !pkg.fields.has(name));
  const problems = missing.map((name) => `${pkg.id}: falta «${name}»`);
  if (Number.isNaN(waves.get(pkg.id))) problems.push(`${pkg.id}: la ola no empieza con su número`);
  problems.push(...modelProblems(pkg));
  if (isClose(pkg)) {
    if (!deps.startsWith(`todos los paquetes de ${delivery}`))
      problems.push(`${pkg.id}: el cierre depende de «todos los paquetes de ${delivery}»`);
    return problems;
  }
  for (const [, alone] of deps.matchAll(/\b(E(?:1a|1b|\d+))\b(?!\.\d)/g))
    problems.push(`${pkg.id}: depende de ${alone} sin decir de qué paquete`);
  if (/\btareas? \d/.test(deps))
    problems.push(`${pkg.id}: depende de una tarea del diseño, no de un paquete`);
  if (!first && !/E(?:1a|1b|\d+)\.\d/.test(deps))
    problems.push(`${pkg.id}: no depende de ningún paquete y no es de la primera entrega`);
  return problems;
}

// «Modelo» empieza con «Sonnet» u «Opus», y el del cierre de la entrega es Opus.
function modelProblems(pkg: Package): string[] {
  const model = modelOf(pkg);
  if (!pkg.fields.has('Modelo')) return [];
  if (!model) return [`${pkg.id}: el modelo empieza con «Sonnet» u «Opus»`];
  return isClose(pkg) && model !== 'Opus' ? [`${pkg.id}: el cierre de la entrega va con Opus`] : [];
}

// La fila de cada paquete dice la misma ola, el mismo modelo y las mismas dependencias que el
// paquete. La del cierre dice «Todos los anteriores».
function tableProblems(graph: Graph, delivery: Delivery, waves: Map<string, number>): string[] {
  return delivery.rows.flatMap((row) => {
    const pkg = graph.packages.get(row.id);
    if (!pkg || deliveryOf(row.id) !== delivery.id) return [];
    const problems = rowFieldProblems(row, pkg, waves);
    if (isClose(pkg)) return problems;
    const inTable = references(graph, row.deps, `${row.id} (tabla)`).sort();
    const inPackage = [...(graph.deps.get(row.id) as string[])].sort();
    if (inTable.join() !== inPackage.join())
      problems.push(
        `${row.id}: la tabla dice que depende de ${list(inTable)} y el paquete, de ${list(inPackage)}`,
      );
    return problems;
  });
}

// La ola y el modelo de la fila, contra los del paquete (si el paquete los dice bien).
function rowFieldProblems(row: Row, pkg: Package, waves: Map<string, number>): string[] {
  const problems: string[] = [];
  const wave = waves.get(row.id) as number;
  if (!Number.isNaN(wave) && String(wave) !== row.wave)
    problems.push(`${row.id}: la tabla dice ola ${row.wave} y el paquete, ${wave}`);
  const model = modelOf(pkg);
  if (model && model !== row.model)
    problems.push(`${row.id}: la tabla dice modelo ${row.model || '—'} y el paquete, ${model}`);
  return problems;
}

const list = (ids: string[]) => (ids.length > 0 ? ids.join(', ') : '—');

function sameTime(a: string, b: string): boolean {
  const numbers = [a, b].map((id) => Number((/^E(\d+)/.exec(id) as RegExpExecArray)[1]));
  return together.some(([from, to]) => numbers.every((n) => n >= from && n <= to));
}

function dependencyProblems(graph: Graph, waves: Map<string, number>): string[] {
  return [...graph.deps].flatMap(([id, deps]) =>
    deps.flatMap((dep) => dependencyProblem(id, dep, waves) ?? []),
  );
}

function dependencyProblem(
  id: string,
  dep: string,
  waves: Map<string, number>,
): string | undefined {
  const [mine, theirs] = [deliveryOf(id), deliveryOf(dep)];
  const [wave, depWave] = [waves.get(id) as number, waves.get(dep) as number];
  if (dep === id) return `${id}: depende de sí mismo`;
  if (deliveryRank(theirs) > deliveryRank(mine) && !sameTime(mine, theirs))
    return `${id}: depende de ${dep}, de una entrega posterior`;
  if (mine === theirs && depWave >= wave)
    return `${id} (ola ${wave}) depende de ${dep} (ola ${depWave}): tiene que ir en una ola mayor`;
}

// Lo de E10 en adelante es la segunda versión: empieza con todo lo anterior aprobado (el cierre de E9).
function lateWithoutE9(graph: Graph): string[] {
  const e9 = graph.deliveries.find((d) => d.id === 'E9');
  const close = e9 && closesOf(e9).length === 1 ? (closesOf(e9)[0] as Package).id : undefined;
  if (!close) return [];
  const waits = new Map<string, boolean>();
  const waitsForClose = (id: string): boolean => {
    if (!waits.has(id))
      waits.set(
        id,
        (graph.deps.get(id) as string[]).some((d) => d === close || waitsForClose(d)),
      );
    return waits.get(id) as boolean;
  };
  return [...graph.packages.keys()]
    .filter((id) => deliveryRank(id) >= deliveryRank('E10') && !waitsForClose(id))
    .map((id) => `${id}: es de E10 en adelante y no espera al cierre de E9 (${close})`);
}
