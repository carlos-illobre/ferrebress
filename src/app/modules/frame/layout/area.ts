// Lo que va en el área de trabajo del marco de la 1.5 y el título de la cabecera (frame.md § 7.2): «Sin
// permiso» si la dirección es de una pestaña que la persona no ve (Zócalo 02 · R7.7), si no la pantalla de
// la pestaña abierta o «Próximamente» si todavía no existe (Zócalo 00 · R1.3). Sin conexión, la que la
// necesita va gris (R4.4). Puro: la vista solo elige el dibujo de cada caso.
import type { NoPermission } from './access.ts';
import type { ShownTab } from './shown.ts';

export type Area = { title: string; off: boolean } & (
  | { show: 'no-permission'; blocked: NoPermission }
  | { show: 'screen'; tab: ShownTab }
  | { show: 'soon' }
);

export function areaOf(current: ShownTab | undefined, blocked: NoPermission | undefined): Area {
  if (blocked) return { show: 'no-permission', blocked, title: blocked.screen, off: false };
  const title = current?.name.short ?? '';
  const off = !!current?.off;
  return current && !current.soon
    ? { show: 'screen', tab: current, title, off }
    : { show: 'soon', title, off };
}
