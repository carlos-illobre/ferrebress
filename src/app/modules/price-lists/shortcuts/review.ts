// Los atajos de ver qué cambia (08 · pantalla 3): aplicar, descartar, cancelar mientras se aplica y
// reintentar sin conexión. ↑ ↓
// recorren el detalle y Enter abre la cuenta del costo elegido (la navegación).
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Review } from '../review/review.ts';
import { reviewTexts } from '../review/texts.ts';

export const shortcuts = defineShortcuts<Review>('price-lists-review', {
  retry: {
    run: (model) => (model.failed || !model.live) && model.retry(),
    name: reviewTexts.retry,
  },
  apply: { run: (model) => model.canApply && void model.apply(), name: 'Aplicar' },
  discard: { run: (model) => model.canDiscard && void model.discard(), name: reviewTexts.discard },
  cancel: { run: (model) => model.canCancel && void model.cancel(), name: reviewTexts.cancel },
});
