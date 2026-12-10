// Los atajos de lo que abre el indicador del vínculo (03 · R4.2, 00 · R2.8): las acciones del detalle
// según su estado, cerrar, volver desde el código y la confirmación de desvincular. Las teclas de
// arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { type Act, choicesOf } from '../detail/choices.ts';
import { detailTexts } from '../detail/texts.ts';
import type { LinkDetail } from '../detail/useLinkDetail.ts';
import { onPhone } from '../view.ts';

// Solo las acciones que el detalle muestra ahora; «Probar» no mientras se prueba.
const doIt = (act: Act) => (model: LinkDetail) =>
  choicesOf(model.view, onPhone(model.view)).some((one) => one.act === act) &&
  !(act === 'probe' && model.view.probe === 'trying') &&
  void model.act(act);

const { actions } = detailTexts;

export const shortcuts = defineShortcuts<LinkDetail>('link-detail', {
  probe: { run: doIt('probe'), name: actions.probe },
  pause: { run: doIt('pause'), name: actions.pause },
  resume: { run: doIt('resume'), name: actions.resume },
  pair: { run: doIt('pair'), name: actions.pairComputer },
  unpair: { run: doIt('unpair'), name: actions.unpair },
  close: { run: (model) => model.close(), name: detailTexts.detail.close },
});
