// Lo que la pantalla hace con lo que se toca, igual en cada vista (ADR-019): si la lista está arriba de
// todo, a qué acción lleva un toque en la tira, dónde va cada cosa de la cinta, el cabezal que se arrastra
// y el deslizar del celular. Acá solo las reglas (`nearest`, `nearestMark`, `swipeOf`); lo que mide y toca
// la página son piezas genéricas de `platform/view/` (`touch/pointer.ts`, `touch/scroll-chain.ts`).
import type { AuditView, StripMark } from '@ferrebress/shared/contracts/audit-log';
import { dragAlong, useSwipe } from '../../platform/view/touch/pointer.ts';
import { useScrollChain } from '../../platform/view/touch/scroll-chain.ts';
import { ledgerScroll } from './loading.ts';
import { nearestMark, stripScale } from './logic.ts';
import { auditLogSettings } from './settings.ts';
import { type Lane, nearest, swipeOf, timeline, visibleOf } from './tape.ts';

// La lista y todo lo que la contiene (en Usuarios se desplaza todo su contenido): le dice a la lógica
// si está arriba de todo y cómo volver (R4.6).
export function useLedgerScroll(list: { current: HTMLElement | null }) {
  useScrollChain(list, auditLogSettings.live.topPx, ledgerScroll.set);
}

// La tira entera se toca (R4.9, R4.11): la acción más cercana al lugar tocado, de 0 a 1 (`placeOn`); con
// el teclado, sin lugar, la más nueva.
export function stripPick(strip: StripMark[], at: number | undefined): StripMark {
  if (at === undefined) return strip.at(-1) as StripMark;
  const { place } = stripScale(strip.map((mark) => mark.at));
  return nearestMark(strip, place, at);
}

// Dónde va cada cosa en la cinta: el tiempo de 0 a 1 y la fila de 0 a 1.
export function tapeGeometry(events: AuditView[], lanes: Lane[]) {
  const where = timeline(events);
  const lane = (id: string) => (lanes.findIndex((one) => one.id === id) + 0.5) / lanes.length;
  return { where, lane };
}

type Drag = {
  events: AuditView[];
  isolated: string | undefined;
  vertical: boolean;
  move: (id: string) => void;
};

// El cabezal se arrastra sobre la pista y se pega a la acción más cercana de las que se ven.
export function tapeDragging(drag: Drag, where: (event: AuditView) => number) {
  const visible = visibleOf(drag.events, drag.isolated);
  return dragAlong(drag.vertical, (at) => drag.move(nearest(visible, where, at).id));
}

// Deslizar de lado en el celular pasa de a una (R4.11).
export function useTapeSwipe(go: (step: 1 | -1) => void) {
  return useSwipe((dx, dy) => {
    const step = swipeOf(dx, dy);
    if (step) go(step);
  });
}
