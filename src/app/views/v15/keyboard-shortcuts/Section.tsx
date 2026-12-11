// La sección de Configuración, liviana: baja la lista de los atajos recién cuando se abre, así no pesa
// en el arranque de la 1.5 (constitución, XII). Sin red y sin poder bajarla, no se ve.
import { useLoaded } from '../../../platform/view/lazy.ts';

export function Section() {
  const loaded = useLoaded(() => import('./KeyboardShortcuts.tsx'));
  return loaded ? <loaded.KeyboardShortcuts /> : null;
}
