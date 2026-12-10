// Los atajos de la lista de roles (02 · R7.12, 00 · R2.8): un rol nuevo. La tecla de arranque está en
// keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { rolesTexts } from '../roles/texts.ts';
import type { RoleListModel } from '../roles/useRoles.ts';

export const shortcuts = defineShortcuts<RoleListModel>('users-roles', {
  newRole: { run: (model) => model.online && model.openNew(), name: rolesTexts.newRole },
});
