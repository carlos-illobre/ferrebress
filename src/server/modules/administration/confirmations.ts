// El puerto de los ajustes que piden confirmar lo que cambian antes de guardarse (06 · R2.1; diseño de
// 06, § 13.3): el dueño de cada uno (el catálogo, el redondeo; las listas, la cotización del dólar) lo
// llena al armarse. Mientras el dueño no está, el ajuste no se puede cambiar (arquitectura, «Los
// puertos»). Sin nada que cambie, se guarda sin preguntar (E21).
import type { SettingKey } from '@ferrebress/shared/contracts/administration';
import type { Need } from '@ferrebress/shared/contracts/can';

export type SettingConfirmation = {
  // Lo que muestra su panel (en el redondeo, cuántos cambian con cada paso y unos ejemplos); el dueño
  // decide qué muestra según lo que puede ver quien pregunta (R3.7).
  preview(can: (need: Need) => boolean): Promise<unknown>;
  // Cuántos cambian con ese valor.
  changesWith(value: unknown): Promise<number>;
  // Los cambia con ese valor dentro de la transacción del cambio: si falla, no cambia nada. Devuelve
  // cuántos cambiaron de verdad.
  apply(value: unknown, trx: unknown): Promise<number>;
};

export type SettingConfirmations = Partial<Record<SettingKey, SettingConfirmation>>;
