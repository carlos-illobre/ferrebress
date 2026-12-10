// La historia de un dato en lo ya escrito (diseño de 05, § 14.8): las acciones que nombran a unos datos
// de una clase, de la más nueva a la más vieja en el orden de escritura, por el índice
// `targets (target_id, event_id)` de cada año. Corre en el hilo de lectura, con la foto `upTo`.
import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import { decode, type EventRow } from './codec.ts';
import type { StoredEvent } from './event.ts';
import { type Latest, where } from './where.ts';

// Los años que hay, del más nuevo al más viejo, y el archivo de cada uno (la `Source` de query.ts).
type Years = { years(): number[]; file(year: number): DatabaseSync | undefined };

// Los datos de una clase: un producto y los que se unieron en él, una compra…
export type Things = { kind: string; ids: string[] };

// `after`: la última acción de la página anterior; la página sigue con las más viejas.
export type ByTarget = {
  things: Things;
  types?: string[];
  after?: string;
  limit: number;
  upTo: Latest;
};

type Position = [year: number, id: number];

// «2026:15», el id de una acción guardada, como año y fila.
export const positionOf = (id: string): Position => id.split(':').map(Number) as Position;

// Si `a` va antes que `b` en la historia: el año más nuevo primero y, adentro, la última escrita.
export const isNewer = ([yearA, idA]: Position, [yearB, idB]: Position): boolean =>
  yearA > yearB || (yearA === yearB && idA > idB);

// La consulta de un año, con todo como parámetro. Una acción que nombra a dos de los datos sale una vez.
export function historySql(
  request: Omit<ByTarget, 'after'>,
  year: number,
  before = Number.MAX_SAFE_INTEGER,
): { sql: string; params: SQLInputValue[] } {
  const { things, types, limit, upTo } = request;
  const filter = where({ upTo, ...(types && { types }) }, year);
  return {
    sql: `select e.* from targets t join events e on e.id = t.event_id
      where t.target_id in (${things.ids.map(() => '?').join(', ')}) and t.kind = ?
      and t.event_id < ? and ${filter.sql}
      group by e.id order by e.id desc limit ?`,
    params: [...things.ids, things.kind, before, ...filter.params, limit],
  };
}

export function byTarget(source: Years, request: ByTarget): StoredEvent[] {
  const cursor = request.after === undefined ? undefined : positionOf(request.after);
  const found: StoredEvent[] = [];
  for (const year of source.years()) {
    if (found.length === request.limit) break;
    if (cursor && year > cursor[0]) continue;
    const before = cursor?.[0] === year ? cursor[1] : undefined;
    const { sql, params } = historySql(
      { ...request, limit: request.limit - found.length },
      year,
      before,
    );
    const rows = (source.file(year) as DatabaseSync).prepare(sql).all(...params) as EventRow[];
    found.push(...rows.map((row) => decode(row, year)));
  }
  return found;
}
