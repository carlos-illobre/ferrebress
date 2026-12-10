import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { workPlanRoute } from './checks/work-plan/route.ts';
import { findWorkPlanProblems, requiredFields } from './checks/work-plan/rules.ts';

type Spec = {
  id: string;
  deps: string;
  wave: number | string;
  title?: string;
  model?: string;
  row?: { wave?: string; deps?: string; model?: string } | null;
  omit?: string[];
};
type Plan = Record<string, Spec[]>;

const close = (id: string, deps: string, wave: number): Spec => ({
  id,
  deps,
  wave,
  title: 'Cierre de la entrega',
  model: 'Opus: el cierre.',
  row: { deps: 'Todos los anteriores' },
});

// Un plan sano y chico: E2 espera a E3, que va a la vez; E9 espera los cierres de antes y E10, el de E9.
const healthy = (): Plan => ({
  E1a: [
    { id: 'E1a.01', deps: 'nada.', wave: 1 },
    { id: 'E1a.02', deps: 'E1a.01.', wave: '2 (va sola)' },
    close('E1a.03', 'todos los paquetes de E1a.', 3),
  ],
  E2: [
    { id: 'E2.01', deps: 'E1a.03.', wave: 1 },
    { id: 'E2.02a', deps: 'E2.01; E3.01.', wave: 2 },
    { id: 'E2.02b', deps: 'E2.01.', wave: 2 },
    { id: 'E2.03', deps: 'E2.01 a E2.02b.', wave: 3 },
    close('E2.04', 'todos los paquetes de E2.', 4),
  ],
  E3: [{ id: 'E3.01', deps: 'E1a.03.', wave: 1 }, close('E3.02', 'todos los paquetes de E3.', 2)],
  E9: [
    { id: 'E9.01', deps: 'E2.04.', wave: 1 },
    close('E9.02', 'todos los paquetes de E9 y los cierres de antes (E2.04 y E3.02).', 2),
  ],
  E10: [
    { id: 'E10.01', deps: 'E9.02.', wave: 1 },
    close('E10.02', 'todos los paquetes de E10.', 2),
  ],
});

function packageText(spec: Spec): string {
  const text: Record<string, string> = {
    Diseño: '`x.md`, tarea 1.',
    // El texto sigue en la línea de abajo, con sangría, como en el plan.
    'Depende de': spec.deps.replace(/ /, '\n  '),
    Ola: String(spec.wave),
    'Código común': 'ninguno.',
    Modelo: spec.model ?? 'Sonnet.',
    Leer: '\n  1. La constitución.\n  2. El glosario.',
    Entrega: 'lo suyo.',
    'Terminado cuando': '09 · E01 y E02.',
  };
  const lines = requiredFields
    .filter((name) => !spec.omit?.includes(name))
    .map((name) => `- **${name}:** ${text[name]}`);
  return `### ${spec.id} · ${spec.title ?? 'Algo'}\n\n${lines.join('\n')}\n\n  suelto\n`;
}

function rowText(spec: Spec): string {
  const wave = spec.row?.wave ?? /^\d+/.exec(String(spec.wave))?.[0];
  const model = spec.row?.model ?? /^\w+/.exec(spec.model ?? 'Sonnet')?.[0];
  return `| ${spec.id} | Lo que hace, con \`a|b\` | ${wave} | ${spec.row?.deps ?? spec.deps} | Libre | ${model} |`;
}

function project(plan: Plan): string {
  const root = mkdtempSync(join(tmpdir(), 'ferrebress-plan-'));
  const dir = join(root, 'docs/project/work-plan');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'README.md'), '| E1a.01 | no cuenta | 1 | — | Libre |');
  for (const [id, specs] of Object.entries(plan)) {
    const rows = specs.filter((s) => s.row !== null).map(rowText);
    const table = [
      '| Paquete | Qué hace | Ola | Depende de | Estado | Modelo |',
      '|---|---|---|---|---|---|',
    ];
    writeFileSync(
      join(dir, `${id}.md`),
      [`# ${id} · Algo`, '', ...table, ...rows, '', '## Ola 1', '', ...specs.map(packageText)].join(
        '\n',
      ),
    );
  }
  return root;
}

// El plan sano con un cambio en un paquete.
function broken(id: string, change: Partial<Spec>): string {
  const plan = healthy();
  const specs = plan[id.split('.')[0] as string] as Spec[];
  const i = specs.findIndex((s) => s.id === id);
  specs[i] = { ...(specs[i] as Spec), ...change };
  return project(plan);
}

const found = (id: string, change: Partial<Spec>) => findWorkPlanProblems(broken(id, change));

describe('findWorkPlanProblems', () => {
  it('no avisa nada en un plan sano', () => {
    expect(findWorkPlanProblems(project(healthy()))).toEqual([]);
  });

  it('avisa la tabla y los paquetes que no coinciden', () => {
    const plan = healthy();
    plan.E2?.push({ id: 'E3.05', deps: 'E1a.03.', wave: 1 });
    plan.E3?.unshift({ id: 'E3.09', deps: 'E1a.03.', wave: 1, row: null });
    const root = project(plan);
    writeFileSync(
      join(root, 'docs/project/work-plan/E3.md'),
      `| E3.07 | Sin paquete | 1 | E3.01 | Libre | Sonnet |\n`,
      { flag: 'a' },
    );
    expect(findWorkPlanProblems(root)).toEqual([
      'E2: E3.05 es de otra entrega',
      'E3.07: está en la tabla y no tiene paquete',
      'E3.09: no está en la tabla de E3',
    ]);
  });

  it('avisa la ola, el modelo y las dependencias de la tabla que no son las del paquete', () => {
    const row = { wave: '5', deps: 'E2.01', model: 'Opus' };
    expect(findWorkPlanProblems(broken('E2.03', { row }))).toEqual([
      'E2.03: la tabla dice ola 5 y el paquete, 3',
      'E2.03: la tabla dice modelo Opus y el paquete, Sonnet',
      'E2.03: la tabla dice que depende de E2.01 y el paquete, de E2.01, E2.02a, E2.02b',
    ]);
  });

  it('avisa los campos que faltan', () => {
    const omit = ['Depende de', 'Ola', 'Leer'];
    expect(found('E2.01', { omit, row: { deps: '—' } })).toEqual([
      'E2.01: falta «Depende de»',
      'E2.01: falta «Ola»',
      'E2.01: falta «Leer»',
      'E2.01: la ola no empieza con su número',
      'E2.01: no depende de ningún paquete y no es de la primera entrega',
    ]);
  });

  it('pide el modelo de cada paquete, Opus en el cierre, y que la tabla diga el mismo', () => {
    expect(found('E2.01', { omit: ['Modelo'] })).toEqual(['E2.01: falta «Modelo»']);
    expect(found('E2.01', { model: 'Haiku.' })).toEqual([
      'E2.01: el modelo empieza con «Sonnet» u «Opus»',
    ]);
    expect(found('E2.04', { model: 'Sonnet.' })).toEqual([
      'E2.04: el cierre de la entrega va con Opus',
    ]);
    expect(found('E2.01', { model: 'Opus: el contrato.', row: { model: '' } })).toEqual([
      'E2.01: la tabla dice modelo — y el paquete, Opus',
    ]);
  });

  it('pide un solo cierre por entrega, que dependa de todos los de su entrega', () => {
    const says = ['E3.02: el cierre depende de «todos los paquetes de E3»'];
    expect(found('E3.02', { deps: 'E3.01.' })).toEqual(says);
    const plan = healthy();
    plan.E3?.push(close('E3.03', 'todos los paquetes de E3.', 3));
    expect(findWorkPlanProblems(project(plan))).toEqual([
      'E3: tiene que tener un cierre de la entrega y tiene 2',
      'E3.02 (ola 2) depende de E3.03 (ola 3): tiene que ir en una ola mayor',
      'ciclo: E3.02 → E3.03 → E3.02',
    ]);
    expect(found('E3.02', { title: 'Lo último', deps: 'E3.01.', row: null })).toEqual([
      'E3.02: no está en la tabla de E3',
      'E3: tiene que tener un cierre de la entrega y tiene 0',
    ]);
  });

  it('avisa las dependencias que no nombran un paquete que existe', () => {
    const named = (deps: string) =>
      findWorkPlanProblems(broken('E2.03', { deps, row: { deps: 'E2.01' } }));
    expect(named('E2.01 y E1a.09.')).toEqual(['E2.03: nombra E1a.09, que no existe']);
    expect(named('E2.01 a E2.07.')).toEqual([
      'E2.03: nombra E2.07, que no existe',
      'E2.03: la tabla dice que depende de E2.01 y el paquete, de —',
    ]);
    expect(named('E2.01 y E2.02b a E2.02a.')).toEqual([
      'E2.03: el rango E2.02b a E2.02a no va en orden dentro de una entrega',
    ]);
    expect(named('E2.01 y E1a.01 a E2.02a.')).toEqual([
      'E2.03: el rango E1a.01 a E2.02a no va en orden dentro de una entrega',
    ]);
    expect(named('E2.01 y lo de E1b.')).toEqual(['E2.03: depende de E1b sin decir de qué paquete']);
    expect(named('E2.01 y la tarea 3 del diseño.')).toEqual([
      'E2.03: depende de una tarea del diseño, no de un paquete',
    ]);
  });

  it('avisa quien depende de sí mismo, de una entrega posterior o de una ola que no es anterior', () => {
    expect(findWorkPlanProblems(broken('E2.02b', { deps: 'E2.01 y E2.02b.' }))).toEqual([
      'E2.02b: depende de sí mismo',
      'ciclo: E2.02b → E2.02b',
    ]);
    expect(findWorkPlanProblems(broken('E2.02b', { deps: 'E2.01 y E9.01.' }))).toEqual([
      'E2.02b: depende de E9.01, de una entrega posterior',
      'ciclo: E2.02b → E9.01 → E2.04 → E2.02b',
      'ciclo: E2.02b → E9.01 → E2.04 → E2.03 → E2.02b',
    ]);
    expect(findWorkPlanProblems(broken('E2.02b', { deps: 'E2.02a.' }))).toEqual([
      'E2.02b (ola 2) depende de E2.02a (ola 2): tiene que ir en una ola mayor',
    ]);
  });

  it('pide que lo de E10 en adelante espere al cierre de E9, si E9 tiene cierre', () => {
    expect(findWorkPlanProblems(broken('E10.01', { deps: 'E3.02.' }))).toEqual([
      'E10.01: es de E10 en adelante y no espera al cierre de E9 (E9.02)',
      'E10.02: es de E10 en adelante y no espera al cierre de E9 (E9.02)',
    ]);
    const plan = healthy();
    plan.E9 = [{ id: 'E9.01', deps: 'E2.04.', wave: 1 }];
    plan.E10 = [
      { id: 'E10.01', deps: 'E3.02.', wave: 1 },
      close('E10.02', 'todos los paquetes de E10.', 2),
    ];
    expect(findWorkPlanProblems(project(plan))).toEqual([
      'E9: tiene que tener un cierre de la entrega y tiene 0',
    ]);
  });
});

describe('workPlanRoute', () => {
  it('muestra la cadena más larga y los pasos hasta el cierre de cada entrega', () => {
    expect(workPlanRoute(project(healthy()))).toEqual([
      'Ruta crítica (11 pasos): E1a.01 → E1a.02 → E1a.03 → E2.01 → E2.02a → E2.03 → E2.04 → E9.01 → E9.02 → E10.01 → E10.02',
      '  hasta el cierre de E1a (E1a.03): 3 pasos',
      '  hasta el cierre de E2 (E2.04): 7 pasos',
      '  hasta el cierre de E3 (E3.02): 5 pasos',
      '  hasta el cierre de E9 (E9.02): 9 pasos',
      '  hasta el cierre de E10 (E10.02): 11 pasos',
    ]);
  });

  it('con ciclos, no calcula la ruta', () => {
    expect(workPlanRoute(broken('E2.02b', { deps: 'E2.01 y E2.02b.' }))).toEqual([
      'El plan tiene ciclos: pnpm plan dice cuáles.',
    ]);
  });
});
