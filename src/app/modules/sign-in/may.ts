// Lo que puede ver o hacer quien está ahora, para las pantallas (02 · R7.7). Con la sesión cerrada
// (venció o la cerraron desde otro lado), la entrada va encima de lo que había sin borrarlo (R3.4):
// lo que pide «Ver costos» deja de estar en la página en ese momento, así quien se sienta después no
// lo lee debajo de la entrada; vuelve al entrar de nuevo.

import { can } from '@ferrebress/shared/contracts/can';
import type { PermissionId } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import { sessionClosed } from '../../platform/server/api.ts';
import { useStore } from '../../platform/store.ts';
import { person } from './session.ts';

// «Ver costos» y «Cambiar márgenes», que muestra los márgenes y sus precios.
const showCosts: ReadonlySet<PermissionId> = new Set<PermissionId>([
  'price-lists.costs',
  'catalog.margins',
]);

export function useMay(): (id: PermissionId) => boolean {
  const who = useStore(person);
  const closed = useStore(sessionClosed) !== undefined;
  return (id) => can(who, id) && !(closed && showCosts.has(id));
}
