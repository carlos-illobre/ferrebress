// Los atajos de la confirmación de desvincular (03 · R5): cancelar o desvincular.
import { defineShortcuts } from '@ferrebress/keyboard';
import { detailTexts } from '../detail/texts.ts';
import type { LinkDetail } from '../detail/useLinkDetail.ts';

export const shortcuts = defineShortcuts<LinkDetail>('link-unpair', {
  cancel: { run: (model) => model.cancelUnpair(), name: detailTexts.unpair.cancel },
  unpair: { run: (model) => void model.unpair(), name: detailTexts.unpair.yes },
});
