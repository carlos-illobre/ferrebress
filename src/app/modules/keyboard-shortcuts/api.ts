// Las llamadas al servidor de los atajos elegidos, una sola vez (diseño de keyboard-shortcuts, § 3).
// Reemplazar la lista es un `PUT`.
import type { MyShortcuts, ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { api } from '../../platform/server/api.ts';

const path = '/api/me/shortcuts';

export const shortcutsApi = {
  mine: () => api<MyShortcuts>(path),
  replace: (choices: readonly ShortcutChoice[]) =>
    api<MyShortcuts>(path, { choices }, undefined, {}, 'PUT'),
};
