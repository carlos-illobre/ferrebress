// Lee el plan de trabajo de la construcción (docs/project/work-plan/): de cada entrega, la tabla de
// arriba y los paquetes con sus campos. Lo usan el control del plan y su ruta crítica (pnpm plan).
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readText } from '../../files.ts';

export const planDir = 'docs/project/work-plan';
export const packageId = 'E(?:1a|1b|\\d+)\\.\\d+[a-z]?';
const heading = new RegExp(`^###\\s+(${packageId})\\s*·\\s*(.*)$`);
const field = /^- \*\*([^*]+):\*\*\s*(.*)$/;
// | Paquete | Qué hace | Ola | Depende de | Estado | Esfuerzo |: la ola, las dependencias y el esfuerzo se
// toman desde el final, por si el «Qué hace» tuviera una barra.
const row = new RegExp(
  `^\\|\\s*(${packageId})\\s*\\|.*\\|\\s*([^|]*?)\\s*\\|\\s*([^|]*?)\\s*\\|[^|]*\\|\\s*([^|]*?)\\s*\\|\\s*$`,
);

export type Package = { id: string; title: string; fields: Map<string, string> };
export type Row = { id: string; wave: string; deps: string; effort: string };
export type Delivery = { id: string; packages: Package[]; rows: Row[] };

// Un número y una letra que puede faltar, en orden: E1a antes que E1b y las dos antes que E2; E17.05b
// antes que E17.06a.
function rank(number: string, letter: string): number {
  return Number(number) * 100 + (letter ? (letter.codePointAt(0) as number) - 96 : 0);
}

export function deliveryRank(id: string): number {
  const [, number, letter] = /^E(\d+)([a-z]?)/.exec(id) as RegExpExecArray;
  return rank(number as string, letter as string);
}

export const deliveryOf = (id: string): string => id.split('.')[0] as string;

export function packageRank(id: string): number {
  const [, number, letter] = /\.(\d+)([a-z]?)$/.exec(id) as RegExpExecArray;
  return deliveryRank(id) * 100_000 + rank(number as string, letter as string);
}

export function readWorkPlan(root: string): Delivery[] {
  return readdirSync(join(root, planDir))
    .flatMap((name) => /^(E(?:1a|1b|\d+))\.md$/.exec(name)?.slice(1, 2) ?? [])
    .sort((a, b) => deliveryRank(a) - deliveryRank(b))
    .map((id) => readDelivery(id, readText(root, join(planDir, `${id}.md`))));
}

function readDelivery(id: string, text: string): Delivery {
  const lines = text.split('\n');
  const rows = lines.flatMap((line) => {
    const [, rowId, wave, deps, effort] = row.exec(line) ?? [];
    return rowId
      ? [{ id: rowId, wave: wave as string, deps: deps as string, effort: effort as string }]
      : [];
  });
  return { id, rows, packages: splitPackages(lines).map(readPackage) };
}

// Cada paquete va desde su «### Exx.nn ·» hasta el siguiente título.
function splitPackages(lines: string[]): string[][] {
  const blocks: string[][] = [];
  let current: string[] = [];
  for (const line of lines) {
    if (heading.test(line)) {
      current = [line];
      blocks.push(current);
    } else if (line.startsWith('#')) current = [];
    else current.push(line);
  }
  return blocks;
}

function readPackage([title, ...lines]: string[]): Package {
  const [, id, name] = heading.exec(title as string) as RegExpExecArray;
  return { id: id as string, title: name as string, fields: readFields(lines) };
}

// «- **Campo:** texto», con las líneas con sangría que siguen.
function readFields(lines: string[]): Map<string, string> {
  const fields = new Map<string, string>();
  let last: string | undefined;
  for (const line of lines) {
    const [, name, text] = field.exec(line) ?? [];
    if (name) {
      last = name;
      fields.set(name, text as string);
    } else if (last && /^\s+\S/.test(line)) fields.set(last, `${fields.get(last)} ${line.trim()}`);
    else last = undefined;
  }
  return fields;
}
