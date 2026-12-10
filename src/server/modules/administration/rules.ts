// La regla de un cambio de ajuste (06 · R2.2, R3.4): si el valor vale y, en uno que pide confirmar, si
// hace falta confirmar cuántos precios cambian; y qué ajustes se le muestran a cada uno (06 · R23).
// Sin tecnología: recibe lo que necesita.
import {
  type SettingKey,
  type Settings,
  settingValue,
} from '@ferrebress/shared/contracts/administration';

export type ChangeCheck<K extends SettingKey> =
  | { kind: 'invalid' }
  | { kind: 'same' }
  | { kind: 'confirm'; prices: number }
  | { kind: 'save'; value: Settings[K]; prices: number };

// `prices` es cuántos precios cambian con el valor nuevo (solo el redondeo cambia precios); se
// aplica sin preguntar si no cambia ninguno, y si cambian, solo con el mismo número que vio quien
// confirma (E18, E21, E41).
export function checkChange<K extends SettingKey>(
  key: K,
  raw: unknown,
  current: Settings[K],
  prices: number,
  confirmed: number | undefined,
): ChangeCheck<K> {
  const value = settingValue(key, raw);
  if (value === undefined) return { kind: 'invalid' };
  if (JSON.stringify(value) === JSON.stringify(current)) return { kind: 'same' };
  if (prices > 0 && confirmed !== prices) return { kind: 'confirm', prices };
  return { kind: 'save', value, prices };
}

// Solo los que la persona ve (06 · R23.4, R23.6): el resto no viaja, no es solo que la pantalla lo
// esconda. Sin consultas: los ajustes están en memoria (diseño de 06, § 13.7).
export const shownTo = <S extends Record<string, unknown>>(
  states: S,
  sees: (key: keyof S & string) => boolean,
): Partial<S> =>
  Object.fromEntries(Object.entries(states).filter(([key]) => sees(key))) as Partial<S>;
