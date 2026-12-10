// La acción con nombre que el modelo da a «Otras cosas» (Zócalo 00 · R2.14, R2.15): la misma que hace
// su botón, con sus reglas ya resueltas por el modelo (si la persona no tiene el permiso no llega; si no
// anda sin conexión llega apagada; si pide confirmar, `run` abre la confirmación). La pieza no decide.
import type { IconName } from '../../../../platform/view/icon-name.ts';

export type NamedAction = {
  id: string;
  label: string;
  run: () => void;
  icon?: IconName;
  // Su grupo, con su título («Filtros», «Acciones»); las que no lo dicen van juntas, sin título.
  group?: string;
  disabled?: boolean;
  danger?: boolean;
  // Se ve además a la vista: una acción, como botón menos destacado; un filtro, como interruptor.
  alsoShown?: boolean;
  // Un filtro de un toque: si está puesto. Sin `on`, es una acción.
  on?: boolean;
};

// Con más de un grupo y más de tres opciones, las opciones van juntas por grupo, cada grupo con su
// título, en el orden en que aparece (R2.14); si no, en una sola lista sin títulos.
export function grouped(
  actions: readonly NamedAction[],
): { title: string; actions: NamedAction[] }[] {
  const groupOf = (action: NamedAction) => action.group ?? '';
  const titles = [...new Set(actions.map(groupOf))];
  if (titles.length < 2 || actions.length < 4) return [{ title: '', actions: [...actions] }];
  return titles.map((title) => ({
    title,
    actions: actions.filter((action) => groupOf(action) === title),
  }));
}
