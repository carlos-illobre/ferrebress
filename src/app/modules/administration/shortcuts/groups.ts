// Los atajos de Administración en la 1.5 (Zócalo 06 · R1.8): Alt + G lleva la marca a la lista de los
// grupos, donde la letra de cada grupo, sola, lo elige (las letras no cuentan en las 8 de la pantalla);
// y «Reintentar». Las teclas de arranque están en keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { texts } from '../texts.ts';
import type { AdministrationGroups } from '../useGroups.ts';

// «Reintentar» está solo si lo que se ve no está al día (sin conexión, o falló el pedido).
const stale = (model: AdministrationGroups) => model.failed || !(model.fresh && model.online);

export const shortcuts = defineShortcuts<AdministrationGroups>('administration-groups', {
  retry: { run: (model) => stale(model) && model.retry(), name: texts.retry },
  groups: { run: (model) => model.groups.length > 0 && model.markGroups(), name: texts.groups },
});
