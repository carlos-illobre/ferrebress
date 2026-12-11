// Un importe que la persona no puede ver (05 · R3.1, R3.2; diseño de 05, § 14.5): la vista dibuja
// «$ •••» y quien no ve la pantalla oye con qué permiso se ve. Lo usan la lista y el detalle.

import type { AuditView } from '@ferrebress/shared/contracts/audit-log';
import type { Need } from '@ferrebress/shared/contracts/can';
import { catalog } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { ShownWith } from '@ferrebress/shared/visibility/hide';
import { texts } from './texts.ts';

export type HiddenValue = { hidden: string };

const nameOf = (need: Need<string> | undefined) => {
  const id = typeof need === 'string' ? need : (need?.all?.[0] ?? need?.any?.[0]);
  return id && catalog.isPermission(id) ? catalog.permissionOf(id).name : undefined;
};

// El permiso del campo, por su camino en `shownWith` («changes.cost.after»).
export function hiddenLabel(
  shownWith: ShownWith<AuditView, string> | undefined,
  event: AuditView,
  path: string,
): string {
  const rule = shownWith?.[path];
  const name = nameOf(typeof rule === 'function' ? rule(event) : rule);
  return name ? texts.hiddenWith(name) : texts.hiddenLabel;
}
