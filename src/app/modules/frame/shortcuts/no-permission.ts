// El atajo de «Sin permiso» (02 · R7.7): copiar el pedido. La tecla de arranque está en
// keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { words } from '../no-permission-texts.ts';
import type { NoPermissionModel } from '../permission.ts';

export const shortcuts = defineShortcuts<NoPermissionModel>('no-permission', {
  copy: { run: (model) => model.copy(), name: words.copy },
});
