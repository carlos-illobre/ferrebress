// Lo que cada vista pone igual en las piezas de la pantalla (ADR-019): los atributos de la llave de
// «Actualizar solo», cuántas nuevas esperan, el nombre de una persona, lo que dibuja la cinta y la capa
// que la contiene. Las vistas cambian la forma; esto no.
import type { AuditView, TargetView } from '@ferrebress/shared/contracts/audit-log';
import type { Live } from './live.ts';
import { initials } from './logic.ts';
import { useTapeSwipe } from './screen-hooks.ts';
import { foldLanes, type Lane, lanesFor, lanesOf } from './tape.ts';
import { texts } from './texts.ts';
import type { TapeState } from './useTape.ts';

// La llave de «Actualizar solo» (R4.6, R4.12): sin conexión no se toca; lo que gasta la describe.
export const liveSwitchProps = (live: Live, online: boolean) => ({
  type: 'button' as const,
  role: 'switch' as const,
  'aria-checked': live.on,
  'aria-label': texts.live,
  'aria-describedby': 'audit-live-rate',
  title: texts.live,
  'data-mark': '',
  disabled: !online,
  onClick: live.toggle,
});

// Las nuevas que esperan arriba de la lista: solo con «Actualizar solo» prendido y a la vista.
export const newOnesWaiting = (live: Live, newOnes: number) =>
  live.on && live.shown ? newOnes : 0;

// El nombre de una persona y, si cambió, el de hoy (el de la acción manda; sin él, el de hoy).
export const personLabel = (person: TargetView) => ({
  name: person.name ?? person.today ?? '',
  now: person.today && person.name ? texts.today(person.today) : undefined,
});

export type TapeBoardProps = {
  events: AuditView[];
  lanes: Lane[];
  current: AuditView | undefined;
  isolated: string | undefined;
  move: (id: string) => void;
  isolate: (id: string) => void;
  // Abre o junta «Otras N» (solo en el celular).
  toggleOthers: () => void;
  vertical: boolean;
};

// Lo que muestra la cinta del día: un aviso (demasiadas o ninguna), el tablero, o nada mientras llega.
export function tapeShows(tape: TapeState, wide: boolean): string | TapeBoardProps | undefined {
  const { day, events } = tape;
  if (day?.tooMany !== undefined) return texts.tooMany(day.tooMany);
  if (day?.events && events.length === 0) return texts.noActions;
  if (!day || events.length === 0) return undefined;
  return {
    events,
    lanes: wide ? lanesOf(events) : foldLanes(lanesOf(events), tape.othersOpen),
    current: tape.current,
    isolated: tape.isolated,
    move: tape.move,
    isolate: tape.isolate,
    toggleOthers: tape.toggleOthers,
    vertical: !wide,
  };
}

// El nombre de una fila de la cinta, que se toca: aísla a la persona (R4.11); «Otras N», en cambio, se
// abre y se vuelve a juntar (E63). Con alguien aislado, Escape primero lo suelta.
export function laneProps(lane: Lane, board: TapeBoardProps) {
  if (lane.members)
    return {
      'aria-label': lane.name,
      'aria-expanded': !!lane.open,
      'data-mark': '',
      onClick: board.toggleOthers,
    };
  const on = board.isolated === lane.id;
  return {
    'aria-label': texts.isolate(lane.name),
    'aria-pressed': on,
    'data-close': on ? '' : undefined,
    'data-mark': '',
    onClick: () => board.isolate(lane.id),
  };
}

// Lo que va en el redondel de una fila: sus iniciales o, en «Otras N», cuántas junta («+4»).
export const laneBadge = (lane: Lane) =>
  lane.members ? `+${lane.members.length}` : initials(lane.name);

// Las líneas de quién a quién: una por cada persona a la que le hicieron algo.
export const tapeLinks = (events: AuditView[]) =>
  events.flatMap((event) => {
    const { from, to } = lanesFor(event);
    return to.map((target) => ({ key: `${event.id}:${target}`, event, from, to: target }));
  });

// La capa de la cinta: un diálogo encima de todo, con las flechas para pasar; tocar fuera de «Play»
// lo para, y en el celular se pasa deslizando.
export function useTapeLayer(wide: boolean, tape: TapeState) {
  const swipe = useTapeSwipe(tape.go);
  return {
    role: 'dialog' as const,
    'aria-modal': true,
    'aria-label': texts.tapeTitle,
    'data-layer': '',
    'data-arrows': '',
    onPointerDownCapture: (event: PointerEvent) => {
      if (!(event.target as HTMLElement).closest('[data-play]')) tape.play.stop();
    },
    ...(!wide && swipe),
  };
}
