// Los atajos del manual (00 · R6, R2.8): el dispositivo, «Volver», el clip, «Todos los pasos», pasar
// de paso y un número por paso, del 1 al 9. Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import type { Device } from '@ferrebress/shared/contracts/manual';
import { type Action, tasksOf } from '../state.ts';
import { texts } from '../texts.ts';
import type { ManualScreen } from '../useManualScreen.ts';
import type { View } from '../view.ts';

const act = (model: ManualScreen, action: Action) => !!model.view && model.view.act(action);
const device = (chosen: Device) => (model: ManualScreen) =>
  act(model, { type: 'chooseDevice', device: chosen, first: !model.view?.narrow });
const reading = (model: ManualScreen) => model.view?.task;
// En el primer paso de la primera tarea no hay anterior (el botón está apagado).
function first(view: View): boolean {
  const { state } = view;
  return tasksOf(view.index, state.chapter, state.device)[0]?.id === state.task && state.step === 0;
}
const step = (at: number) => (model: ManualScreen) =>
  (reading(model)?.steps.length ?? 0) > at && act(model, { type: 'goToStep', step: at });

export const shortcuts = defineShortcuts<ManualScreen>('manual', {
  computer: { run: device('computer'), name: texts.computer },
  phone: { run: device('phone'), name: texts.phone },
  back: { run: (model) => model.goBack(), name: 'Volver' },
  clip: {
    run: (model) => !!reading(model)?.clip && act(model, { type: 'playClip' }),
    name: texts.seeClip,
  },
  allSteps: {
    run: (model) => !!reading(model) && act(model, { type: 'openAllSteps' }),
    name: texts.allSteps,
  },
  previous: {
    run: (model) => !!model.view?.task && !first(model.view) && act(model, { type: 'previous' }),
    name: texts.previous,
  },
  next: { run: (model) => !!reading(model) && act(model, { type: 'next' }), name: texts.next },
  ...Object.fromEntries(
    Array.from({ length: 9 }, (_, at) => [
      `step${at + 1}`,
      { run: step(at), name: `Paso ${at + 1}` },
    ]),
  ),
});
