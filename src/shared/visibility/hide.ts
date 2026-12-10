// Lo tapado por permiso (ADR-033; diseño de 05, § 14.4): un valor que la persona no puede ver no viaja.
// Quien arma la respuesta lo cambia por la marca de tapado y la vista dibuja «$ •••» en su lugar. Una
// sola vez para Quién hizo qué, las anomalías y cualquier registro que declare `shownWith`.
import type { Need } from '../contracts/can.ts';

export type Hidden = { readonly hidden: true };
export const hidden: Hidden = Object.freeze({ hidden: true });

export const isHidden = (value: unknown): value is Hidden =>
  typeof value === 'object' && value !== null && (value as { hidden?: unknown }).hidden === true;

// El permiso que muestra cada campo, por su camino («data.total», «changes.cost.after»), o una
// función del valor entero que lo da: `undefined` si ese valor no se tapa (una venta de hoy).
export type ShownWith<T, Id extends string = string> = Readonly<
  Record<string, Need<Id> | ((value: T) => Need<Id> | undefined)>
>;

// El valor con cada campo que no puede ver cambiado por la marca. Copia solo el camino que cambia:
// lo demás es lo mismo, y sin nada que tapar devuelve el mismo valor. Sin consultas (§ 14.7).
export function hideFields<T, Id extends string>(
  value: T,
  shownWith: ShownWith<T, Id> | undefined,
  can: (need: Need<Id>) => boolean,
): T {
  let shown = value;
  for (const [path, rule] of Object.entries(shownWith ?? {})) {
    const need = typeof rule === 'function' ? rule(value) : rule;
    if (need !== undefined && !can(need)) shown = replaced(shown, path.split('.'));
  }
  return shown;
}

// Un camino que no está no agrega la marca: no hay nada que tapar.
function replaced<T>(value: T, [key, ...rest]: string[]): T {
  if (
    typeof value !== 'object' ||
    value === null ||
    key === undefined ||
    !Object.hasOwn(value, key)
  )
    return value;
  const copy = (Array.isArray(value) ? [...value] : { ...value }) as Record<string, unknown>;
  copy[key] = rest.length === 0 ? hidden : replaced(copy[key], rest);
  return copy as T;
}
