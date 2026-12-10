// Los atajos de la confirmación del redondeo (06 · R3.4): cambiar los precios o cancelar; si el
// recálculo falló, reintentar o dejarlo para después.
import { defineShortcuts } from '@ferrebress/keyboard';
import { texts } from '../texts.ts';
import type { Administration } from '../useAdministration.ts';

const failed = (model: Administration) => !!model.asked?.failed;

export const shortcuts = defineShortcuts<Administration>('administration-confirm', {
  confirm: { run: (model) => !failed(model) && model.confirmStep(), name: 'Cambiar los precios' },
  cancel: { run: (model) => !failed(model) && model.cancel(), name: texts.rounding.cancel },
  retry: { run: (model) => failed(model) && model.confirmStep(), name: texts.retry },
  later: { run: (model) => failed(model) && model.cancel(), name: texts.rounding.later },
});
