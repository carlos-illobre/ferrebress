// Cómo se ordenan las opciones de «Otras cosas» (Zócalo 00 · R2.14): con más de un grupo y más de tres
// opciones, juntas por grupo, cada grupo con su título, en el orden en que aparece; si no, en una sola
// lista sin títulos. Lo decide el modelo de cada pantalla con esta función, así la pieza solo dibuja.
export type ActionGroup<Action> = { title: string; actions: Action[] };

export function groupActions<Action extends { group?: string }>(
  actions: readonly Action[],
): ActionGroup<Action>[] {
  const groupOf = (action: Action) => action.group ?? '';
  const titles = [...new Set(actions.map(groupOf))];
  if (titles.length < 2 || actions.length < 4) return [{ title: '', actions: [...actions] }];
  return titles.map((title) => ({
    title,
    actions: actions.filter((action) => groupOf(action) === title),
  }));
}
