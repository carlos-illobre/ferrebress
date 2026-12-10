// El atajo de «¿Descartar los cambios del rol?» (02 · R7.13, E64): descartar. «Seguir editando» es
// Esc, de la navegación. La tecla de arranque está en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { rolesTexts } from '../roles/texts.ts';
import type { RoleScreenModel } from '../roles/useRole.ts';

export const shortcuts = defineShortcuts<RoleScreenModel>('role-discard', {
  discard: { run: (model) => model.leave(), name: rolesTexts.discard },
});
