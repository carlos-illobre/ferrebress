// Los atajos de un rol (02 · R7.13; 21 · R3.1): volver a la lista, duplicar, borrar, guardar y
// darle el rol a alguien. Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { rolesTexts } from '../roles/texts.ts';
import type { RoleScreenModel } from '../roles/useRole.ts';

const existing = (model: RoleScreenModel) => !!model.draft.id && model.online;

export const shortcuts = defineShortcuts<RoleScreenModel>('role', {
  back: { run: (model) => model.back(), name: rolesTexts.back },
  duplicate: {
    run: (model) => existing(model) && model.duplicate(),
    name: rolesTexts.duplicate,
  },
  remove: {
    run: (model) => existing(model) && !model.draft.system && model.remove(),
    name: rolesTexts.remove,
  },
  // Sin cambios o sin conexión, guardar no hace nada (y la tecla sigue de largo).
  save: { run: (model) => model.save(), name: rolesTexts.save },
  giveTo: { run: (model) => model.openPicker(), name: rolesTexts.giveTo },
});
