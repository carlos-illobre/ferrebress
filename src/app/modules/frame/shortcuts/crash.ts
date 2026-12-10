// Los atajos de «Algo salió mal» (00 · R9.5): seguir sin avisar y avisar y seguir. Las teclas de
// arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { useCrash } from '../notices-model.ts';
import { texts } from '../texts.ts';

export const shortcuts = defineShortcuts<ReturnType<typeof useCrash>>('crash', {
  goOn: { run: (model) => model.close(), name: texts.crash.goOn },
  report: { run: (model) => model.report(), name: texts.crash.report },
});
