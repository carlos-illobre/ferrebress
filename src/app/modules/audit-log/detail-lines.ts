// El detalle de una acción (05 · R4.7, R2.6), resuelto para cualquier vista: su marca, cuándo pasó
// (con la hora del dispositivo si la trajo, o las dos horas de lo hecho sin conexión), «vía IA», a
// quiénes, qué cambió en palabras y desde dónde.

import { entryOf } from '@ferrebress/shared/audit-log/index';
import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import { catalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import { isHidden } from '@ferrebress/shared/visibility/hide';
import { hiddenLabel } from './hidden-label.ts';
import { browserOf, businessDay, dayTitle, timeOf } from './logic.ts';
import { iconOf, saidOf, viaOf } from './row-lines.ts';
import { texts } from './texts.ts';

export { type HiddenValue, hiddenLabel } from './hidden-label.ts';

// Un valor de antes o de después, en palabras: los permisos, por su nombre.
function shown(field: string, value: unknown): string {
  if (value === null || value === undefined || (Array.isArray(value) && value.length === 0))
    return texts.nothing;
  if (!Array.isArray(value)) return String(value);
  const named =
    field === 'permissions'
      ? value.map((id) => (catalog.isPermission(id) ? catalog.permissionOf(id).name : id))
      : value;
  return named.join(', ');
}

function whenOf(event: AuditView, today: string) {
  if (event.deviceTime)
    return `${dayTitle(businessDay(event.deviceTime), today)} · ${timeOf(event.deviceTime)} · ${texts.doneOffline} · ${texts.deviceTime} · ${texts.arrived(timeOf(event.at))}`;
  if (event.arrivedAt)
    return `${dayTitle(businessDay(event.at), today)} · ${timeOf(event.at)} · ${texts.doneOffline} · ${texts.arrived(timeOf(event.arrivedAt))}`;
  return `${dayTitle(businessDay(event.at), today)} · ${timeOf(event.at)} · ${texts.serverTime}`;
}

// Desde dónde: el tipo de dispositivo, su nombre de ese momento, el navegador y la dirección.
function whereOf(event: AuditView) {
  const browser = browserOf(event.device);
  return [
    event.device && [texts.device, event.device.phone ? texts.phone : texts.computer],
    event.device?.name && [texts.deviceName, event.device.name],
    browser && [texts.browser, browser],
    event.ipAddress && [texts.address, event.ipAddress],
  ].filter((row): row is [string, string] => !!row);
}

const sideValue = (event: AuditView, field: string, side: 'before' | 'after', value: unknown) =>
  isHidden(value)
    ? { hidden: hiddenLabel(entryOf(event.type).shownWith, event, `changes.${field}.${side}`) }
    : shown(field, value);

export function detailLines(event: AuditView, today: string) {
  return {
    event,
    icon: iconOf(event),
    said: saidOf(event, true),
    via: viaOf(event),
    pill: event.tone === 'plain' ? undefined : event.tone === 'red' ? texts.red : texts.amber,
    when: whenOf(event, today),
    targets: event.targets,
    changes: Object.entries(event.changes).map(([field, change]) => ({
      field,
      label: texts.fields[field] ?? field,
      before: sideValue(event, field, 'before', change.before),
      after: sideValue(event, field, 'after', change.after),
    })),
    where: whereOf(event),
    browserNote: !!event.device,
  };
}

export type DetailLines = ReturnType<typeof detailLines>;
