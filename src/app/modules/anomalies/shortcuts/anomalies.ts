// Los atajos de Anomalías (06 · pantalla 2): reintentar sin conexión y marcar revisada la elegida (se
// recorren con las flechas, la navegación). Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Anomalies } from '../anomalies.ts';
import { texts } from '../texts.ts';

export const shortcuts = defineShortcuts<Anomalies>('anomalies', {
  retry: {
    run: (model) => (model.failed || !(model.fresh && model.online)) && model.retry(),
    name: texts.retry,
  },
  review: {
    run: (model) =>
      !!model.chosenOne &&
      model.chosenOne.status === 'open' &&
      model.live &&
      void model.review(model.chosenOne),
    name: texts.review,
  },
});
