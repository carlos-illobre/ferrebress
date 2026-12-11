// La acción con nombre que el modelo da a «Otras cosas» (00 · R2.14, R2.15): la misma que hace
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
  // Su letra sola para el teclado (21 · R2.9), que elige `groupActions`.
  letter?: string;
};

// Un grupo de opciones, con su título o sin él: cómo se agrupan lo decide el modelo con `groupActions`
// del marco (R2.14).
export type NamedActionGroup = { title: string; actions: readonly NamedAction[] };
