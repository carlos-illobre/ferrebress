// El catálogo de Quién hizo qué (diseño de 05, § 4): junta los tipos de acción de cada módulo. Cada
// archivo es del módulo que nombra; este, del código común.
import type { AuditView, ToneName } from '../contracts/audit-log.ts';
import type { Need } from '../contracts/can.ts';
import { hideFields } from '../visibility/hide.ts';
import { administrationTypes } from './administration.ts';
import { anomaliesTypes } from './anomalies.ts';
import { auditLogTypes } from './audit-log.ts';
import { deviceLinkTypes } from './device-link.ts';
import { deviceSettingsTypes } from './device-settings.ts';
import { type Entry, type Group, groups, type ToneInput, text } from './kinds.ts';
import { offlineTypes } from './offline.ts';
import { platformTypes } from './platform.ts';
import { priceListsTypes } from './price-lists.ts';
import { productsTypes } from './products.ts';
import { rolesTypes } from './roles.ts';
import { signInTypes } from './sign-in.ts';
import { usersTypes } from './users.ts';

export type { Entry, Group, Piece, ToneInput } from './kinds.ts';
export { groups } from './kinds.ts';

export const catalog: Record<string, Entry> = {
  ...signInTypes,
  ...usersTypes,
  ...rolesTypes,
  ...offlineTypes,
  ...deviceLinkTypes,
  ...deviceSettingsTypes,
  ...administrationTypes,
  ...anomaliesTypes,
  ...priceListsTypes,
  ...productsTypes,
  ...platformTypes,
  ...auditLogTypes,
};

// Un tipo que no está (de una versión más nueva, o uno que se dejó de usar): genérico, en «Otros».
const unknown: Entry = {
  group: 'other',
  tone: 'plain',
  icon: 'circle-help',
  name: 'Otra acción',
  shows: [],
  says: () => [text('Hizo una acción que esta versión no conoce')],
};

export const entryOf = (type: string): Entry =>
  Object.hasOwn(catalog, type) ? (catalog[type] as Entry) : unknown;

// El color de una acción, al anotarla.
export function toneOf(type: string, event: ToneInput): ToneName {
  const { tone } = entryOf(type);
  return typeof tone === 'function' ? tone(event) : tone;
}

// Los tipos de un grupo, para filtrar.
export const typesOf = (group: Group): string[] =>
  Object.keys(catalog).filter((type) => catalog[type]?.group === group);

export const isGroup = (name: string): name is Group => Object.hasOwn(groups, name);

// Solo los datos que el tipo dice que se muestran (§ 2.2): lo demás no sale del servidor.
export function shownData(type: string, data: Record<string, unknown> = {}) {
  const { shows } = entryOf(type);
  return Object.fromEntries(Object.entries(data).filter(([key]) => shows.includes(key)));
}

const none: readonly string[] = [];

// Los datos personales de un tipo, que la auditoría saca al anotar: se los da `audit-log` al
// arrancar, porque la plataforma no conoce el catálogo (05 · R2.5; diseño de 05, § 14.3).
export const privateFieldsOf = (type: string): readonly string[] =>
  entryOf(type).privateFields ?? none;

// La acción como la puede ver quien pide: cada importe sin su permiso, tapado (05 · R3.1, R3.2).
export const hiddenFor = (view: AuditView, can: (need: Need) => boolean): AuditView =>
  hideFields(view, entryOf(view.type).shownWith, can);

export type { AuditView };
