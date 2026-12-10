// La historia de un dato y lo último que le pasó (diseño de 05, § 14.8; ADR-061, ADR-073, ADR-092):
// lo que los demás módulos leen de Quién hizo qué. Suma la tanda que todavía no se escribió, sin
// escribirla, así lo recién hecho entra y la escritura sigue siendo una por segundo (§ 10). Con `can`,
// cada acción sale con lo que la persona no puede ver tapado según `shownWith`; sin `can`, entera: solo
// para lo que calcula el servidor, nunca para una respuesta.
import type { Need } from '@ferrebress/shared/contracts/can';
import { hideFields, type ShownWith } from '@ferrebress/shared/visibility/hide';
import { isNewer, positionOf, type Things } from './by-target.ts';
import type { StoredEvent } from './event.ts';
import type { AuditReader } from './reader.ts';
import type { AuditLog } from './write.ts';

export type { Things } from './by-target.ts';

// `after`: la última acción de la página anterior.
export type HistoryPage = { types?: string[]; after?: string; limit: number };

// Un dato afectado, y el tipo que se busca como módulo y acción («purchases», «purchase-corrected»).
export type Subject = { kind: string; id: string };
export type LatestOf = { module: string; action: string; subject: Subject };

// El permiso que muestra cada campo de un tipo: lo da quien conoce los tipos, como el color.
export type ShownWithOf = (type: string) => ShownWith<StoredEvent, string> | undefined;
export type Can = (need: Need<string>) => boolean;

const newestFirst = (a: StoredEvent, b: StoredEvent) =>
  isNewer(positionOf(a.id), positionOf(b.id)) ? -1 : 1;

export function auditHistory(reader: AuditReader, audit: AuditLog, shownWithOf: ShownWithOf) {
  const shown = (events: StoredEvent[], can?: Can) =>
    can ? events.map((event) => hideFields(event, shownWithOf(event.type), can)) : events;

  async function history(things: Things, page: HistoryPage, can?: Can): Promise<StoredEvent[]> {
    if (things.ids.length === 0) return [];
    const ids = new Set(things.ids);
    const { upTo, events } = audit.unwritten(
      (event) =>
        (page.types?.includes(event.type) ?? true) &&
        (event.targets ?? []).some((target) => target.kind === things.kind && ids.has(target.id)),
    );
    const cursor = page.after === undefined ? undefined : positionOf(page.after);
    const fresh = events.filter((event) => !cursor || isNewer(cursor, positionOf(event.id)));
    const written = (await reader.ask({ op: 'history', things, ...page, upTo })) as StoredEvent[];
    return shown([...fresh, ...written].sort(newestFirst).slice(0, page.limit), can);
  }

  // La última acción de un tipo para un dato: la misma lectura, con el mismo índice.
  async function latest({ module, action, subject }: LatestOf, can?: Can) {
    const things = { kind: subject.kind, ids: [subject.id] };
    const [last] = await history(things, { types: [`${module}.${action}`], limit: 1 }, can);
    return last;
  }

  return { history, latest };
}

export type AuditHistory = ReturnType<typeof auditHistory>;
