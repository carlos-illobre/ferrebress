// Cada acción de Quién hizo qué (05 · R4.7, R4.10), resuelta para cualquier vista: su ícono, su texto
// en trozos (con los nombres de las personas), «vía IA» con el nombre de la IA, la hora y, si no es de
// hoy, la fecha, con la marca de lo hecho sin conexión y, si la tiene, la de la hora sin confirmar;
// los días de la lista con cuántas acciones tiene cada uno; y la paginación.
import { entryOf, type Piece } from '@ferrebress/shared/audit-log/index';
import type { AuditPage, AuditView } from '@ferrebress/shared/contracts/audit-log';
import { type Hidden, isHidden } from '@ferrebress/shared/visibility/hide';
import { type HiddenValue, hiddenLabel } from './hidden-label.ts';
import { businessDay, byDay, dayTitle, shortDateOf, timeOf } from './logic.ts';
import { texts } from './texts.ts';

// Un trozo del texto; el tapado, con el permiso con que se ve.
export type SaidPiece = Exclude<Piece, Hidden> | HiddenValue;

// El valor de un camino («changes.cost.after»).
const valueAt = (event: AuditView, path: string): unknown =>
  path.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown>)?.[key], event);

// Lo tapado de la acción dice con qué permiso se ve: el del primer campo tapado de su `shownWith`. Solo
// un tipo con `shownWith` llega con algo tapado.
function hiddenOf(event: AuditView): HiddenValue {
  const { shownWith } = entryOf(event.type);
  const path = Object.keys(shownWith as object).find((one) => isHidden(valueAt(event, one)));
  return { hidden: hiddenLabel(shownWith, event, path as string) };
}

// El texto en trozos; `afterName`: va después de quién lo hizo, así que empieza en minúscula («Ana le
// sacó…»).
export function saidOf(event: AuditView, afterName = false): SaidPiece[] {
  return entryOf(event.type)
    .says(event)
    .map((piece, index) =>
      isHidden(piece)
        ? hiddenOf(event)
        : afterName && index === 0 && 'text' in piece
          ? { text: piece.text.charAt(0).toLowerCase() + piece.text.slice(1) }
          : piece,
    );
}

export const iconOf = (event: AuditView) => entryOf(event.type).icon;

// Lo que pidió una IA conectada, con su nombre (Zócalo 05 · E67).
export const viaOf = (event: AuditView) => event.via && texts.byAi(event.via.name);

export function rowLines(event: AuditView, today: string) {
  return {
    event,
    icon: iconOf(event),
    said: saidOf(event),
    time: timeOf(event.deviceTime ?? event.at),
    // De otro día, la fecha al lado de la hora.
    date: businessDay(event.at) !== today ? shortDateOf(event.at) : undefined,
    // Lo hecho sin conexión (Zócalo 05 · E57) y, si su hora es la del celular, además esa marca (E09;
    // Zócalo 05 · R2.2, E59).
    note: event.deviceTime
      ? `${texts.doneOffline} · ${texts.deviceTime}`
      : event.arrivedAt
        ? texts.doneOffline
        : undefined,
    via: viaOf(event),
    device: event.device && {
      phone: event.device.phone,
      title: event.device.phone ? texts.phone : texts.computer,
    },
  };
}

export type RowLines = ReturnType<typeof rowLines>;

export const ledgerDays = (page: AuditPage) =>
  byDay(page.events).map((day) => ({
    date: day.date,
    title: dayTitle(day.date, page.today),
    count: texts.actions(page.days[day.date] as number),
    rows: day.events.map((event) => rowLines(event, page.today)),
  }));

// «45 acciones · página 1 de 3», con anterior y siguiente (sin nada, no se muestra).
export const pagerOf = (page: AuditPage | undefined) =>
  page && page.total > 0
    ? {
        total: texts.actions(page.total),
        of: texts.pageOf(page.page, page.pages),
        page: page.page,
        first: page.page === 1,
        last: page.page === page.pages,
      }
    : undefined;
