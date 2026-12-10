// Un plan de trabajo de prueba, escrito en archivos como el de verdad, para las pruebas de pnpm plan.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findWorkPlanProblems, requiredFields } from './checks/work-plan/rules.ts';

export type Spec = {
  id: string;
  deps: string;
  wave: number | string;
  title?: string;
  effort?: string;
  row?: { wave?: string; deps?: string; effort?: string } | null;
  omit?: string[];
};
export type Plan = Record<string, Spec[]>;

export const close = (id: string, deps: string, wave: number): Spec => ({
  id,
  deps,
  wave,
  title: 'Cierre de la entrega',
  effort: 'alto: el cierre.',
  row: { deps: 'Todos los anteriores' },
});

// Un plan sano y chico: E2 espera a E3, que va a la vez; E9 espera los cierres de antes y E10, el de E9.
export const healthy = (): Plan => ({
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

export function packageText(spec: Spec): string {
  const text: Record<string, string> = {
    Diseño: '`x.md`, tarea 1.',
    // El texto sigue en la línea de abajo, con sangría, como en el plan.
    'Depende de': spec.deps.replace(/ /, '\n  '),
    Ola: String(spec.wave),
    'Código común': 'ninguno.',
    Esfuerzo: spec.effort ?? 'medio.',
    Leer: '\n  1. La constitución.\n  2. El glosario.',
    Entrega: 'lo suyo.',
    'Terminado cuando': '09 · E01 y E02.',
  };
  const lines = requiredFields
    .filter((name) => !spec.omit?.includes(name))
    .map((name) => `- **${name}:** ${text[name]}`);
  return `### ${spec.id} · ${spec.title ?? 'Algo'}\n\n${lines.join('\n')}\n\n  suelto\n`;
}

export function rowText(spec: Spec): string {
  const wave = spec.row?.wave ?? /^\d+/.exec(String(spec.wave))?.[0];
  const effort = spec.row?.effort ?? /^\w+/.exec(spec.effort ?? 'medio')?.[0];
  return `| ${spec.id} | Lo que hace, con \`a|b\` | ${wave} | ${spec.row?.deps ?? spec.deps} | Libre | ${effort} |`;
}

export function project(plan: Plan): string {
  const root = mkdtempSync(join(tmpdir(), 'ferrebress-plan-'));
  const dir = join(root, 'docs/project/work-plan');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'README.md'), '| E1a.01 | no cuenta | 1 | — | Libre |');
  for (const [id, specs] of Object.entries(plan)) {
    const rows = specs.filter((s) => s.row !== null).map(rowText);
    const table = [
      '| Paquete | Qué hace | Ola | Depende de | Estado | Esfuerzo |',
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
export function broken(id: string, change: Partial<Spec>): string {
  const plan = healthy();
  const specs = plan[id.split('.')[0] as string] as Spec[];
  const i = specs.findIndex((s) => s.id === id);
  specs[i] = { ...(specs[i] as Spec), ...change };
  return project(plan);
}

export const found = (id: string, change: Partial<Spec>) =>
  findWorkPlanProblems(broken(id, change));
