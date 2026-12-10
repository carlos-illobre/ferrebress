// Los atajos de Más → Configuración (04 · R1.9, R9.2; 00 · R2.8): las preferencias, volver a lo de
// arranque, el nombre del dispositivo y sus ideas. Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { countsOf } from '../mine/rules.ts';
import { mineTexts } from '../mine/texts.ts';
import { texts } from '../texts.ts';
import type { DeviceSettings } from '../useDeviceSettings.ts';

const naming = (model: DeviceSettings) => model.name.draft !== undefined;
const canName = (model: DeviceSettings) =>
  !!model.here && model.mine.state.status !== 'offline' && !naming(model);
// La idea de nombre de esa tecla, mientras se escribe el nombre.
const idea = (index: number) => ({
  run: (model: DeviceSettings) => {
    const chosen = model.name.ideas[index];
    return naming(model) && chosen !== undefined && model.name.type(chosen);
  },
  name: `Idea de nombre ${index + 1}`,
});

export const shortcuts = defineShortcuts<DeviceSettings>('device-settings', {
  animations: {
    run: (model) => model.settings.set({ animations: !model.settings.chosen.animations }),
    name: texts.animations.name,
  },
  otherTimeFormat: {
    run: (model) =>
      model.settings.set({
        timeFormat: model.settings.chosen.timeFormat === 'h24' ? 'h12' : 'h24',
      }),
    name: texts.time.name,
  },
  reset: {
    run: (model) => model.settings.changed && model.settings.reset(),
    name: texts.reset.long,
  },
  rename: { run: (model) => canName(model) && model.name.edit(), name: mineTexts.name.change },
  clearName: {
    run: (model) => canName(model) && !!model.name.current && model.name.clear(),
    name: mineTexts.name.clear,
  },
  install: {
    run: (model) => model.settings.install === 'button' && void model.install(),
    name: texts.install.name.long,
  },
  closeAll: {
    run: (model) =>
      model.mine.state.status === 'ready' &&
      countsOf(model.mine.state.data).sessions > 1 &&
      model.closingAll.ask(),
    name: mineTexts.closeAll,
  },
  idea1: idea(0),
  idea2: idea(1),
  idea3: idea(2),
});
