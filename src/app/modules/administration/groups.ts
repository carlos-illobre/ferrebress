// Administración por grupos, como la dibuja la 1.5 (administration.md § 13.5; Zócalo 06 · R1.3, R1.8,
// R1.9): los grupos del registro en su orden, con su letra, y en cada uno sus ajustes que llegaron, cada
// uno con su nombre, su ayuda «?», su rango corto («1 a 365 días», Zócalo 06 · E95) y su control; más
// los paneles que ponen otros módulos en ese grupo. Un grupo sin nada no va. Puro, sin pedidos.
import { settings as registry } from '@ferrebress/shared/assembly/settings';
import {
  offlineHoursOptions,
  pairingDaysRange,
  quickMarginRange,
  roundingSteps,
  type SettingKey,
  type Settings,
  sessionIdleOptions,
  sessionMaxOptions,
  settingList,
} from '@ferrebress/shared/contracts/administration';
import { numberSettings, numberUnits, shown, thousands } from './logic.ts';
import { zonePlace } from './panel-lines.ts';
import { groupTexts } from './texts.ts';

// Cómo se cambia cada ajuste: el tipo obliga a decirlo cuando un módulo suma uno.
type Kind = 'select' | 'choice' | 'number' | 'margins' | 'business';
const kinds: Record<SettingKey, Kind> = {
  roundingStep: 'select',
  quickMargins: 'margins',
  sessionIdle: 'choice',
  sessionMax: 'choice',
  offlineHours: 'choice',
  business: 'business',
  pairingDays: 'number',
  reviewPercent: 'number',
  goneWarnPercent: 'number',
  maxFileMb: 'number',
  confirmRows: 'number',
  filesMb: 'number',
  unappliedFileDays: 'number',
  googleAttempts: 'number',
  passkeyAttempts: 'number',
  failedAttempts: 'number',
  photoMaxMb: 'number',
};

// Las opciones de los que se eligen de una lista.
const optionsOf: Partial<Record<SettingKey, readonly number[]>> = {
  roundingStep: roundingSteps,
  sessionIdle: sessionIdleOptions,
  sessionMax: sessionMaxOptions,
  offlineHours: offlineHoursOptions,
};

// El rango corto y la unidad de los que se escriben (Zócalo 06 · R1.3).
const ranges: Partial<Record<SettingKey, { min: number; max: number; unit: string }>> = {
  ...Object.fromEntries(
    Object.entries(numberSettings).map(([key, range]) => [
      key,
      { ...range, unit: numberUnits[key as keyof typeof numberUnits] },
    ]),
  ),
  pairingDays: { ...pairingDaysRange, unit: 'días' },
  quickMargins: { ...quickMarginRange, unit: '%' },
};
const rangeText = ({ min, max, unit }: { min: number; max: number; unit: string }) =>
  `${thousands(min)} a ${thousands(max)} ${unit}`;

export type SettingRow = {
  key: SettingKey;
  name: string;
  help: string;
  kind: Kind;
  // El valor como se escribe; sin cargar, ninguno (06 · E67).
  value: string | undefined;
  range?: string;
  unit?: string;
  options?: { value: number; label: string; now: boolean }[];
};

const rowOf = <K extends SettingKey>(key: K, value: Settings[K] | undefined): SettingRow => {
  const range = ranges[key];
  return {
    key,
    name: settingList[key].name,
    help: settingList[key].help,
    kind: kinds[key],
    value: value === undefined ? undefined : shown(key, value),
    ...(range && { range: rangeText(range), unit: range.unit }),
    ...(optionsOf[key] && {
      options: (optionsOf[key] as readonly number[]).map((option) => ({
        value: option,
        label: shown(key, option as Settings[K]),
        now: option === value,
      })),
    }),
  };
};

// La zona del negocio no es un ajuste: la ve cualquiera, en «El negocio», y no se toca (Zócalo 06 · R5).
export type ZoneRow = { name: string; help: string; place: string; clock: string };

export type SettingGroup = {
  id: string;
  name: string;
  letter: string;
  rows: SettingRow[];
  zone?: ZoneRow;
  // Los paneles que ponen otros módulos en este grupo, por su identificador.
  panels: string[];
};

type Seen = {
  values: Partial<Settings>;
  zone: string;
  clock: string;
  panels: readonly { id: string; group: string }[];
};

// Los grupos que se listan, en su orden, con lo que la persona ve; los vacíos no van.
export const settingGroups = ({ values, zone, clock, panels }: Seen): SettingGroup[] =>
  registry.listedGroups
    .map((group) => ({
      id: group.id,
      name: group.name,
      letter: group.letter,
      rows: registry.settings
        .filter((def) => def.group === group.id && def.id in values)
        .map((def) => rowOf(def.id, values[def.id])),
      ...(group.id === 'business' && {
        zone: { ...groupTexts.zone, place: zonePlace(zone), clock },
      }),
      panels: panels.filter((panel) => panel.group === group.id).map((panel) => panel.id),
    }))
    .filter((group) => group.rows.length + group.panels.length > 0 || group.zone);

// Lo que dice un grupo en la lista del celular, debajo de su nombre: el valor de sus primeros ajustes.
export const groupLine = (group: SettingGroup) =>
  group.rows
    .flatMap((row) => row.value ?? [])
    .slice(0, 2)
    .join(' · ');
