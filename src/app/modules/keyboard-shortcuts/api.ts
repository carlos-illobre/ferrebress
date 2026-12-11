// Las llamadas al servidor de los atajos elegidos, una sola vez (diseño de keyboard-shortcuts, § 3).
// Reemplazar la lista es un `PUT`, que api() no manda (solo `POST` con cuerpo): va con fetch, con las
// mismas cabeceras que cualquier pedido, y lo que vuelve se lee igual que en api.ts.
import type { MyShortcuts, ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';
import { type ApiResult, api, requestHeaders, settle } from '../../platform/server/api.ts';

const path = '/api/me/shortcuts';

export const shortcutsApi = {
  mine: () => api<MyShortcuts>(path),
  replace: async (choices: readonly ShortcutChoice[]): Promise<ApiResult<MyShortcuts>> =>
    settle<MyShortcuts>(
      await fetch(path, {
        method: 'PUT',
        body: JSON.stringify({ choices }),
        headers: { ...requestHeaders(path, true), 'Content-Type': 'application/json' },
      }).catch(() => undefined),
    ),
};
