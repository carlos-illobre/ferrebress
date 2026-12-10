// Lo que la pantalla hace con lo que se toca, igual en cada vista (ADR-019): si la lista está arriba
// de todo, a qué acción lleva un toque en la tira, dónde va cada cosa de la cinta, el cabezal que se
// arrastra y el deslizar del celular. Las vistas solo dibujan con esto.
import type { AuditView, StripMark } from '@ferrebress/shared/contracts/audit-log';
import { useEffect, useRef } from 'preact/hooks';
import { ledgerScroll } from './loading.ts';
import { nearestMark, stripScale } from './logic.ts';
import { auditLogSettings } from './settings.ts';
import { type Lane, nearest, swipeOf, timeline, visibleOf } from './tape.ts';

// La lista y todo lo que la contiene (en Usuarios se desplaza todo su contenido): le dice a la lógica
// si está arriba de todo y cómo volver (R4.6).
export function useLedgerScroll(list: { current: HTMLElement | null }) {
  useEffect(() => {
    const scrollers = () => {
      const found: HTMLElement[] = [];
      for (let el = list.current; el; el = el.parentElement) found.push(el);
      return found;
    };
    return ledgerScroll.set({
      atTop: () => scrollers().every((el) => el.scrollTop < auditLogSettings.live.topPx),
      toTop: () => {
        for (const el of scrollers()) el.scrollTop = 0;
      },
    });
  }, []);
}

// La tira entera se toca (R4.9, R4.11): la acción más cercana a donde se tocó, sobre `rail`; con el
// teclado (sin lugar), la más nueva.
export function stripPick(strip: StripMark[], event: MouseEvent, rail: Element): StripMark {
  if (!event.detail) return strip.at(-1) as StripMark;
  const box = rail.getBoundingClientRect();
  const { place } = stripScale(strip.map((mark) => mark.at));
  return nearestMark(strip, place, (event.clientX - box.left) / box.width);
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
  const follow = (event: PointerEvent) => {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const at = drag.vertical
      ? (event.clientY - box.top) / box.height
      : (event.clientX - box.left) / box.width;
    drag.move(nearest(visible, where, at).id);
  };
  return {
    onPointerDown(event: PointerEvent) {
      (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
      follow(event);
    },
    onPointerMove(event: PointerEvent) {
      if ((event.currentTarget as HTMLElement).hasPointerCapture?.(event.pointerId)) follow(event);
    },
  };
}

// Deslizar de lado en el celular pasa de a una (R4.11).
export function useTapeSwipe(go: (step: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number }>(undefined);
  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = { x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event: PointerEvent) => {
      if (!start.current) return;
      const step = swipeOf(event.clientX - start.current.x, event.clientY - start.current.y);
      start.current = undefined;
      if (step) go(step);
    },
  };
}
