// El atajo de «Hay que actualizar para seguir» (00 · R5.5): actualizar. La tecla de arranque está en
// keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { useUpdateRequired } from '../notices-model.ts';
import { texts } from '../texts.ts';

export const shortcuts = defineShortcuts<ReturnType<typeof useUpdateRequired>>('update-required', {
  update: { run: (model) => model.update(), name: texts.update.now },
});
