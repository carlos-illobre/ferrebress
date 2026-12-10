// Que el plan de trabajo de la construcción sea coherente (pnpm plan): la tabla de cada entrega y
// sus paquetes dicen lo mismo, cada paquete tiene sus campos y dice con qué esfuerzo se programa (el
// cierre, con `alto`), las dependencias existen, van hacia atrás y a una ola anterior, no hay ciclos,
// lo de E10 en adelante espera el cierre de E9 y nada fuera de E10 y E15 espera a E10 o E15. Solo lo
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
  'Esfuerzo',
  'Leer',
  'Entrega',
  'Terminado cuando',
];
// El esfuerzo con que se programa el paquete (todos con Opus): la primera palabra del campo
// «Esfuerzo».
const effortOf = (pkg: Package): string | undefined =>
  /^(medio|alto)\b/.exec(pkg.fields.get('Esfuerzo') ?? '')?.[1];

// Las entregas que van a la vez pueden esperarse entre sí: E2 a E4, E6 a E8 y E10 a E18.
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
  problems.push(...waitsForAi(graph));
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
  problems.push(...effortProblems(pkg));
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

// «Esfuerzo» empieza con «medio» o «alto», y el del cierre de la entrega es «alto».
function effortProblems(pkg: Package): string[] {
  const effort = effortOf(pkg);
  if (!pkg.fields.has('Esfuerzo')) return [];
  if (!effort) return [`${pkg.id}: el esfuerzo empieza con «medio» o «alto»`];
  return isClose(pkg) && effort !== 'alto'
    ? [`${pkg.id}: el cierre de la entrega va con esfuerzo alto`]
    : [];
}

// La fila de cada paquete dice la misma ola, el mismo esfuerzo y las mismas dependencias que el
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

// La ola y el esfuerzo de la fila, contra los del paquete (si el paquete los dice bien).
function rowFieldProblems(row: Row, pkg: Package, waves: Map<string, number>): string[] {
  const problems: string[] = [];
  const wave = waves.get(row.id) as number;
  if (!Number.isNaN(wave) && String(wave) !== row.wave)
    problems.push(`${row.id}: la tabla dice ola ${row.wave} y el paquete, ${wave}`);
  const effort = effortOf(pkg);
  if (effort && effort !== row.effort)
    problems.push(`${row.id}: la tabla dice esfuerzo ${row.effort || '—'} y el paquete, ${effort}`);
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

// E10 y E15 son lo que necesita la clave de IA y van al final: nada fuera de ellas las espera.
const aiDeliveries = ['E10', 'E15'];

function waitsForAi(graph: Graph): string[] {
  return [...graph.deps].flatMap(([id, deps]) =>
    aiDeliveries.includes(deliveryOf(id))
      ? []
      : deps
          .filter((dep) => aiDeliveries.includes(deliveryOf(dep)))
          .map(
            (dep) =>
              `${id}: depende de ${dep}, y E10 y E15 van al final (necesitan la clave de IA)`,
          ),
  );
}
