// Cómo se ordenan las opciones de «Otras cosas» (00 · R2.14): con más de un grupo y más de tres
// opciones, juntas por grupo, cada grupo con su título, en el orden en que aparece; si no, en una sola
// lista sin títulos. Cada opción lleva su letra sola para el teclado (21 · R2.9), elegida en el orden en
// que se ve. Lo decide el modelo de cada pantalla con esta función, así la pieza solo dibuja.
import { pickLetters } from './letters.ts';

type Lettered<Action> = Action & { letter: string };
export type ActionGroup<Action> = { title: string; actions: Lettered<Action>[] };

type Named = { group?: string; label: string };

function grouped<Action extends Named>(actions: readonly Action[]) {
  const groupOf = (action: Action) => action.group ?? '';
  const titles = [...new Set(actions.map(groupOf))];
  if (titles.length < 2 || actions.length < 4) return [{ title: '', actions: [...actions] }];
  return titles.map((title) => ({
    title,
    actions: actions.filter((action) => groupOf(action) === title),
  }));
}

export function groupActions<Action extends Named>(
  actions: readonly Action[],
): ActionGroup<Action>[] {
  const groups = grouped(actions);
  const letters = pickLetters(
    groups.flatMap((group) => group.actions.map((one) => ({ name: one.label }))),
  );
  let next = 0;
  return groups.map((group) => ({
    title: group.title,
    actions: group.actions.map((action) => ({ ...action, letter: letters[next++] as string })),
  }));
}
