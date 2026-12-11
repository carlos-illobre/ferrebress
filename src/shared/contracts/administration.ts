// Los ajustes para todos (06 · R1 a R12; diseño de 06, § 2 y § 3): lo que entra y sale de sus rutas, y
// la lista de hoy sacada del registro, donde cada módulo declara los suyos (settings/<module>.ts), con su
// valor de arranque, sus opciones o su rango. La comparten el servidor, que valida y guarda, y la
// aplicación, que muestra y valida antes de mandar.
import * as z from 'zod/mini';
import type { Need } from './can.ts';
import type { SettingDef } from './settings/setting-registry/create-setting-registry.ts';
import { type SettingKey, settings } from './settings/setting-registry/provided-settings.ts';
import { sessionMaxOptions } from './settings/sign-in.ts';

export {
  type Business,
  businessNameMax,
  businessOf,
  businessShown,
  businessTextMax,
  vatConditions,
} from './settings/administration.ts';
export {
  noRounding,
  photoMaxMbRange,
  quickMarginRange,
  roundingSteps,
} from './settings/catalog.ts';
export { pairingDaysRange } from './settings/device-link.ts';
export {
  confirmRowsRange,
  filesMbRange,
  goneWarnPercentRange,
  maxFileMbRange,
  megabyte,
  reviewPercentRange,
  unappliedFileDaysRange,
} from './settings/price-lists.ts';
export {
  attemptsPerMinuteRange,
  failedPerHourRange,
  offlineHoursOptions,
  sessionIdleOptions,
  sessionMaxOptions,
} from './settings/sign-in.ts';
export type { SettingKey };

type Def = (typeof settings.settings)[number];

// Cada ajuste por su clave, como lo declaró su módulo.
export const settingList = Object.fromEntries(settings.settings.map((one) => [one.id, one])) as {
  [D in Def as D['id']]: D;
};

export type Settings = { -readonly [D in Def as D['id']]: z.output<D['schema']> };

export const settingKeys = settings.settings.map((one) => one.id) as SettingKey[];

export const settingKeyOf = (raw: string): SettingKey | undefined => settings.keyOf(raw);

// Lo de la versión completa pide además «Administración completa», para verlo y para cambiarlo
// (06 · R23.4, R23.2).
const withEdition = (need: Need<string>, edition: SettingDef['edition']): Need => {
  if (edition === 'simple') return need as Need;
  const { all = [], any } = typeof need === 'string' ? { all: [need] } : need;
  return { all: [...all, 'administration.full'], ...(any && { any }) } as Need;
};
// Quién ve un ajuste y quién lo cambia (diseño de 06, § 13.3): los usan la ruta, Quién hizo qué y la
// pantalla, así deciden igual.
export const seeNeedOf = (key: SettingKey): Need =>
  withEdition(settingList[key].see, settingList[key].edition);
export const changeNeed = (def: Pick<SettingDef, 'change' | 'edition'>): Need =>
  withEdition(def.change, def.edition);
export const changeNeedOf = (key: SettingKey): Need => changeNeed(settingList[key]);

// Una copia de los valores de arranque: quien la cambia no cambia el registro.
export const initialSettings = (): Settings =>
  Object.fromEntries(
    settingKeys.map((key) => [key, structuredClone(settings.initialOf(key))]),
  ) as Settings;

// Solo los valores, sin las versiones, de los ajustes que llegaron.
export const valuesOf = (settings: AdministrationResponse['settings']): Partial<Settings> =>
  Object.fromEntries(
    Object.entries(settings).map(([key, state]) => [key, (state as SettingState).value]),
  );

// El valor tal cual se guarda: los márgenes, de mayor a menor (R4.2). `undefined` si no vale.
export function settingValue<K extends SettingKey>(key: K, raw: unknown): Settings[K] | undefined {
  const parsed = settings.valueOf(key, raw);
  if (!parsed) return undefined;
  const value = parsed.value as Settings[K];
  return (Array.isArray(value) ? [...value].sort((a, b) => b - a) : value) as Settings[K];
}

// La cookie de la sesión dura lo que la opción más larga del tope: quien cierra la sesión es el
// servidor (diseño de 06, § 5).
export const longestSessionHours = Math.max(...sessionMaxOptions);

export const saveSettingBody = z.strictObject({
  value: z.unknown(),
  version: z.int().check(z.minimum(0), z.maximum(2 ** 31 - 1)),
  // Cuántos precios cambian, como los vio quien confirma (R3.4, E41).
  confirmed: z.optional(z.int().check(z.minimum(0), z.maximum(2 ** 31 - 1))),
});
export type SaveSettingBody = z.infer<typeof saveSettingBody>;

export type SettingState<K extends SettingKey = SettingKey> = {
  value: Settings[K];
  version: number;
};
export type SettingStates = { [K in SettingKey]: SettingState<K> };
// Solo los ajustes que la persona ve (06 · R23.4): uno de la versión completa no llega sin
// «Administración completa».
export type AdministrationResponse = {
  settings: Partial<SettingStates>;
  businessTimeZone: string;
};

// Lo que muestra el panel del redondeo: cuántos precios hay, cuántos cambian con cada paso y unos
// ejemplos. Sin catálogo, no hay precios.
// `calculated`: el precio sin redondear, en centavos, como texto (un número grande pierde precisión).
export type RoundingExample = { name: string; calculated: string };
// Los ejemplos para quien no tiene «Ver costos» (R3.7): inventados, con el precio sin redondear en
// centavos.
export const inventedExamples: RoundingExample[] = [
  { name: 'Un producto de ejemplo', calculated: '1500100' },
  { name: 'Otro de ejemplo', calculated: '843700' },
  { name: 'Un tercero', calculated: '1264050' },
];
export type RoundingResponse = {
  total: number;
  changes: Record<string, number>;
  examples: RoundingExample[];
};

export type SaveSettingResponse = SettingState;

// Las respuestas de error con lo que la pantalla necesita para decirlo.
export type SettingChanged = SettingState & { by: string };
export type ConfirmPrices = { prices: number };
