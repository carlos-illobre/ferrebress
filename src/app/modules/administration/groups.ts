// Administración por grupos, como la dibuja la 1.5 (administration.md § 13.5; 06 · R1.3, R1.8,
// R1.9): los grupos del registro en su orden, con su letra, y en cada uno sus ajustes que llegaron, cada
// uno con su nombre, su ayuda «?», su rango corto («1 a 365 días», 06 · E95) y su control; más
// los paneles que ponen otros módulos en ese grupo. Un grupo sin nada no va. Puro, sin pedidos.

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
import { settings as registry } from '@ferrebress/shared/contracts/settings/setting-registry/provided-settings';
import { numberSettings, numberUnits, shown, thousands } from './logic.ts';
import { zonePlace } from './panel-lines.ts';
import type { Preview } from './previews.ts';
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

// El rango corto y la unidad de los que se escriben (06 · R1.3).
const ranges: Partial<Record<SettingKey, { min: number; max: number; unit: string }>> = {
  ...Object.fromEntries(
    Object.entries(numberSettings).map(([key, range]) => [
      key,
      { ...range, unit: groupTexts.units[key] ?? numberUnits[key as keyof typeof numberUnits] },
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
  // La unidad de las opciones, después de ellas («horas»), si va aparte.
  suffix?: string | undefined;
  pick?: boolean;
  // Los cinco márgenes rápidos, cada uno con su caja y su tecla (06 · R4).
  margins?: { index: number; value: string; label: string; key: string }[];
  // Lo que se dice debajo de la fila: lo que no vale, el cambio de otro o un error (R2.2).
  said?: string;
  // Mientras se mira otra opción que la de ahora, lo que haría (previews.ts).
  effect?: string | undefined;
  // El desplegable con lo que haría cada opción, si el ajuste lo lleva.
  preview?: Preview | undefined;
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
    ...(key === 'quickMargins' &&
      value !== undefined && {
        margins: (value as number[]).map((margin, index) => ({
          index,
          value: String(margin),
          label: groupTexts.margin(index + 1),
          key: groupTexts.key(index + 1),
        })),
      }),
    ...(optionsOf[key] && {
      options: (optionsOf[key] as readonly number[]).map((option) => ({
        value: option,
        // Con la unidad aparte (las horas sin conexión, como la maqueta), solo el número.
        label: groupTexts.suffixes[key] ? String(option) : shown(key, option as Settings[K]),
        now: option === value,
      })),
      suffix: groupTexts.suffixes[key],
      // En el celular, de una lista desplegable (la maqueta: las horas sin conexión).
      pick: key === 'offlineHours',
    }),
  };
};

// La zona del negocio no es un ajuste: la ve cualquiera, en «El negocio», y no se toca (06 · R5).
export type ZoneRow = { name: string; help: string; place: string; clock: string };

// Los ajustes de un grupo, en paneles como la maqueta: el primero sin título y, después, los que llevan
// uno («Las fotos de los productos», «La entrada»), cada uno con su identificador.
export type SettingBlock = { id?: Block; title?: string; rows: SettingRow[] };

export type SettingGroup = {
  id: string;
  name: string;
  letter: string;
  // Los ajustes que van en filas, por panel; el del negocio no: va en su panel (`business`).
  blocks: SettingBlock[];
  // Lo que dice el grupo en la lista del celular: el valor de sus primeros ajustes.
  line: string;
  zone?: ZoneRow;
  // El ajuste de los datos del negocio, que va en su panel y no en una fila (06 · R16.2).
  business?: SettingRow;
  // Los paneles que ponen otros módulos en este grupo, por su identificador.
  panels: string[];
};

// El panel con título de cada ajuste que va en uno, como la maqueta (desktop/administration, GROUPS);
// los demás van en el primero, sin título (06 · pantalla 1: «en un panel «La entrada»»).
type Block = keyof typeof groupTexts.blocks;
const blockOf: Partial<Record<SettingKey, Block>> = {
  photoMaxMb: 'photos',
  maxFileMb: 'files',
  confirmRows: 'files',
  filesMb: 'files',
  unappliedFileDays: 'files',
  offlineHours: 'entry',
  googleAttempts: 'entry',
  passkeyAttempts: 'entry',
  failedAttempts: 'entry',
};
const blocksOf = (rows: SettingRow[]): SettingBlock[] => {
  const blocks = new Map<Block | undefined, SettingBlock>();
  for (const row of rows) {
    const id = blockOf[row.key];
    const block =
      blocks.get(id) ?? (id ? { id, title: groupTexts.blocks[id], rows: [] } : { rows: [] });
    block.rows.push(row);
    blocks.set(id, block);
  }
  return [...blocks.values()];
};

type Seen = {
  values: Partial<Settings>;
  zone: string;
  clock: string;
  panels: readonly { id: string; group: string }[];
};

// Lo que dice un grupo en la lista del celular, debajo de su nombre, como la maqueta (phone/administration):
// cada parte, solo si su ajuste llegó; el negocio, además, dónde está.
type Part = [SettingKey, (value: never) => string];
const t = groupTexts.lines;
const summaries: Record<string, Part[]> = {
  prices: [
    ['roundingStep', (step: number) => t.rounding(shown('roundingStep', step))],
    ['quickMargins', (margins: number[]) => t.margins(margins.join(', '))],
  ],
  lists: [['reviewPercent', t.review]],
  business: [
    [
      'business',
      (value: never) => (value ? shown('business', value) : groupTexts.business.missing),
    ],
  ],
  access: [
    ['sessionIdle', t.idle],
    ['offlineHours', t.offline],
  ],
};
const lineOf = (id: string, values: Partial<Settings>, zone: string) =>
  [
    ...(summaries[id] ?? [])
      .filter(([key]) => key in values)
      .map(([key, say]) => say(values[key] as never)),
    ...(id === 'business' ? [zonePlace(zone)] : []),
  ].join(' · ');

// Los grupos que se listan, en su orden, con lo que la persona ve; los vacíos no van.
export const settingGroups = ({ values, zone, clock, panels }: Seen): SettingGroup[] =>
  registry.listedGroups.flatMap((group) => {
    const all = registry.settings
      .filter((def) => def.group === group.id && def.id in values)
      .map((def) => rowOf(def.id, values[def.id]));
    const own = panels.filter((panel) => panel.group === group.id).map((panel) => panel.id);
    const hasZone = group.id === 'business';
    const business = all.find((row) => row.kind === 'business');
    if (all.length + own.length === 0 && !hasZone) return [];
    return [
      {
        id: group.id,
        name: group.name,
        letter: group.letter,
        blocks: blocksOf(all.filter((row) => row.kind !== 'business')),
        line: lineOf(group.id, values, zone),
        ...(hasZone && { zone: { ...groupTexts.zone, place: zonePlace(zone), clock } }),
        ...(business && { business }),
        panels: own,
      },
    ];
  });
