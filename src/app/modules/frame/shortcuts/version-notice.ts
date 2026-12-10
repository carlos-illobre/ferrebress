// Los atajos de «Hay una versión nueva» (00 · R5.3, R5.4): ahora no y actualizar. Las teclas de arranque están
// en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { useVersionNotice } from '../notices-model.ts';
import { texts } from '../texts.ts';

export const shortcuts = defineShortcuts<ReturnType<typeof useVersionNotice>>('version-notice', {
  later: { run: (model) => model.later(), name: texts.update.notNow },
  update: { run: (model) => model.update(), name: texts.update.now },
});
