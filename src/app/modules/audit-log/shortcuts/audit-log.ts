// Los atajos de Quién hizo qué (05 · R4.5, R4.6): cada filtro, «Vía IA» si está (R7.4), sacar los
// filtros, «Actualizar solo» y «3 nuevas». Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Which } from '../filter-options.ts';
import { hasFilters } from '../logic.ts';
import type { AuditLogState } from '../state.ts';
import { texts } from '../texts.ts';

// Los filtros se ven con la lista ya traída.
const filter = (which: Which) => ({
  run: (log: AuditLogState) => !!log.page && log.toggleFilter(which),
  name: texts[which],
});

export const shortcuts = defineShortcuts<AuditLogState>('audit-log', {
  by: filter('by'),
  to: filter('to'),
  // La fecha va en botones: la tecla abre el desde y el hasta (R4.5).
  dates: { run: (log) => !!log.page && log.chooseDates('pick'), name: texts.dates },
  kind: filter('kind'),
  viaAi: { run: (log) => !!log.page && !!log.viaAi && log.viaAi.toggle(), name: texts.viaAi },
  clearFilters: {
    run: (log) => !!log.page && hasFilters(log.filters) && void log.clear(),
    name: texts.clearFilters,
  },
  live: { run: (log) => log.live.shown && log.online && log.live.toggle(), name: texts.live },
  newOnes: {
    run: (log) => log.live.on && log.live.shown && log.newOnes > 0 && log.showNew(),
    name: texts.newOnesHint,
  },
});
