// Lo que haría cada opción antes de elegirla, en la 1.5 (administration.md § 13.5; 06 · R3.7, R6, R7):
// el día en el mostrador de los tiempos de la sesión, hasta cuándo dura un vínculo con su calendario y
// la línea corta que se ve debajo de una fila mientras se mira una opción que no es la de ahora. La 1.5
// lo pliega: el desplegable de cada uno y la línea solo mientras se mira. Puro, sin pedidos.
import {
  initialSettings,
  pairingDaysRange,
  type SettingKey,
  type Settings,
} from '@ferrebress/shared/contracts/administration';
import { counterDay, expiresOn, shown, weeks } from './logic.ts';
import { administrationSettings } from './settings.ts';
import { groupTexts, texts } from './texts.ts';

export type Looking = { key: SettingKey; value: number } | undefined;

// Qué desplegable va debajo de cada ajuste que lo tiene.
export type Preview = 'rounding' | 'day' | 'pairing';
export const previewOf: Partial<Record<SettingKey, Preview>> = {
  roundingStep: 'rounding',
  sessionMax: 'day',
  pairingDays: 'pairing',
};

const t = texts.session;
const initial = initialSettings();
const lookedAt = (looking: Looking, key: SettingKey) =>
  looking?.key === key ? looking.value : undefined;

// Un día en el mostrador con los dos tiempos que se miran (R6): la tira y lo que pasaría.
function dayOf(idle: number, max: number) {
  const day = counterDay(idle, max);
  return {
    // De 0 a 1 en la tira de 24 horas desde las 8:00.
    lunch: day.at.lunch,
    idleUntil: day.idleUntil,
    maxUntil: day.maxUntil,
    idleLine: day.closesAtLunch ? t.closesAtLunch(day.closesAtLunch) : t.staysAtLunch,
    maxLine: day.endsWhileOpen ? t.endsWhileOpen(day.endsAt) : t.endsAfterClosing(day.endsAt),
  };
}

// Hasta cuándo dura un vínculo de tantos días (R7), con el calendario de semanas para cada ancho.
function pairingOf(days: number, now: number) {
  const { wide, narrow } = administrationSettings.weeks;
  return {
    days,
    ...pairingDaysRange,
    label: texts.pairing.expires,
    expires: expiresOn(days, now),
    weeks: { wide: weeks(days, wide), narrow: weeks(days, narrow) },
    weeksNote: texts.pairing.weeks,
  };
}

// `values`, lo guardado; `looking`, la opción que se mira; `now`, la hora del servidor.
export function previewLines(values: Partial<Settings>, looking: Looking, now: number) {
  const idle = lookedAt(looking, 'sessionIdle') ?? values.sessionIdle ?? initial.sessionIdle;
  const max = lookedAt(looking, 'sessionMax') ?? values.sessionMax ?? initial.sessionMax;
  const day = dayOf(idle, max);
  return {
    titles: groupTexts.previews,
    day,
    pairing: pairingOf(
      lookedAt(looking, 'pairingDays') ?? values.pairingDays ?? initial.pairingDays,
      now,
    ),
    // La línea de una fila mientras se mira otra opción que la de ahora («Con 30 min: …»).
    effect: (key: SettingKey): string | undefined => {
      const value = lookedAt(looking, key);
      if (value === undefined || value === values[key]) return undefined;
      const said = { sessionIdle: day.idleLine, sessionMax: day.maxLine }[key as string];
      return said && groupTexts.effect(shown(key, value as never), said);
    },
  };
}

export type PreviewLines = ReturnType<typeof previewLines>;
