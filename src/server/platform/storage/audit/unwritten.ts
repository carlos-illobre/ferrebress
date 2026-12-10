// La tanda que todavía no se escribió, vista como va a quedar (diseño de 05, § 14.8): la historia de un
// dato la suma a lo escrito sin escribirla, así leer no agrega transacciones (§ 10). Cada acción lleva
// el número que le toca en su año: la aplicación solo agrega filas y nunca borra, así que SQLite le da
// la siguiente a la última, en el orden de la tanda.
import type { DatabaseSync } from 'node:sqlite';
import { decode, encode } from './codec.ts';
import type { AuditEvent, StoredEvent, ToneOf } from './event.ts';
import { type Known, withNames } from './names.ts';
import type { Latest } from './where.ts';

// Lo pendiente que se pidió y la foto de lo escrito: de cada año, su última fila.
export type Unwritten = { upTo: Latest; events: StoredEvent[] };

type Files = { years: Map<number, DatabaseSync>; known: Known };

const lastId = (file: DatabaseSync): number =>
  (file.prepare('select coalesce(max(id), 0) as n from events').get() as { n: number }).n;

function asStored(event: AuditEvent, year: number, id: number, known: Known, toneOf: ToneOf) {
  const named = withNames(event, known);
  const row = encode(named, toneOf(named));
  return decode({ ...row, id, actor_kind: row.actorKind, user_id: row.userId }, year);
}

export function unwrittenOf(
  files: Files,
  pending: readonly AuditEvent[],
  toneOf: ToneOf,
  matches: (event: AuditEvent) => boolean,
): Unwritten {
  const last = new Map([...files.years].map(([year, file]) => [year, lastId(file)]));
  // La foto se toma antes de numerar: un año que todavía no tiene archivo entra con 0.
  const upTo: Latest = [...last];
  const events: StoredEvent[] = [];
  for (const event of pending) {
    const year = event.at.getUTCFullYear();
    const id = (last.get(year) ?? 0) + 1;
    if (!last.has(year)) upTo.push([year, 0]);
    last.set(year, id);
    if (matches(event)) events.push(asStored(event, year, id, files.known, toneOf));
  }
  return { upTo, events };
}
