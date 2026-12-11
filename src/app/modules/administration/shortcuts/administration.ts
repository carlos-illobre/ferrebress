// Los atajos de Administración (06 · pantalla 1): elegir cada ajuste y reintentar. Las teclas de
// arranque están en keys.ts. Un ajuste que no llegó (06 · R23.4) no se elige. La entrada no tiene
// letra: Alt + E es escanear en toda la aplicación (Zócalo 13 · R3.5), y con ella la pantalla pasaría
// de ocho (R3.1); se alcanza con las flechas o Tab.
import { defineShortcuts } from '@ferrebress/keyboard';
import { names, texts } from '../texts.ts';
import type { Administration } from '../useAdministration.ts';

// «Reintentar» está solo si lo que se ve no está al día (sin conexión, o falló el pedido).
const stale = (model: Administration) => model.failed || !(model.fresh && model.online);

const choose = (panel: Parameters<Administration['choose']>[0], name: string) => ({
  run: (model: Administration) => model.offers(panel) && model.choose(panel),
  name,
});

export const shortcuts = defineShortcuts<Administration>('administration', {
  retry: { run: (model) => stale(model) && model.retry(), name: texts.retry },
  roundingStep: choose('roundingStep', texts.rounding.title),
  quickMargins: choose('quickMargins', texts.margins.title),
  lists: choose('lists', texts.lists.title),
  zone: choose('zone', texts.zone.title),
  sessionIdle: choose('session', names.sessionIdle),
  sessionMax: choose('session', names.sessionMax),
  pairingDays: choose('pairingDays', texts.pairing.title),
  photos: choose('photos', texts.photos.title),
});
