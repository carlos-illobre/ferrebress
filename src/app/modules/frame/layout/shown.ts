// Cómo se ve cada parte, pestaña y opción de Más en el marco de la 1.5 (frame.md § 6 y § 7.2): su
// número, «Pronto» si todavía no existe (Zócalo 00 · R1.3) y gris con «Sin conexión» si sin conexión no
// anda (R4.4, R4.5). Puro: lo arma el modelo del marco con el menú que ve la persona.
import type { MenuCounts } from '../registry/counts.ts';
import type { StripTab } from '../registry/phone.ts';
import type { MenuPart, MenuTab, MoreOption } from '../registry/registry.ts';
import { isSoon } from '../registry/visible.ts';

// Si anda ahora: con conexión, todo; sin conexión, solo lo que anda sin ella y en un dispositivo que
// trabaja sin conexión.
export type Reach = { online: boolean; worksOffline: boolean };
export const works = (tab: MenuTab, reach: Reach) =>
  reach.online || (reach.worksOffline && tab.offline === 'works');

export type ShownTab = StripTab & { number?: number; soon: boolean; off: boolean };
export type ShownPart = Omit<MenuPart, 'tabs'> & {
  tabs: ShownTab[];
  number?: number;
  // Todas sus pestañas todavía no existen.
  soon: boolean;
  // Ninguna de las que existen anda sin conexión.
  off: boolean;
};
export type ShownOption = ShownPart & Pick<MoreOption, 'detail' | 'tone'>;

const withNumber = (number: number | undefined) => (number ? { number } : {});

const shownTab = (tab: StripTab, counts: MenuCounts, reach: Reach): ShownTab => ({
  ...tab,
  ...withNumber(counts.tabs[tab.id]),
  soon: isSoon(tab),
  off: !works(tab, reach),
});

export function shownPart<P extends Omit<MenuPart, 'tabs'> & { tabs: readonly StripTab[] }>(
  part: P,
  counts: MenuCounts,
  reach: Reach,
): Omit<P, 'tabs'> & ShownPart {
  const tabs = part.tabs.map((tab) => shownTab(tab, counts, reach));
  const existing = tabs.filter((tab) => !tab.soon);
  return {
    ...part,
    ...withNumber(counts.groups[part.id]),
    tabs,
    soon: existing.length === 0,
    off: existing.length > 0 && existing.every((tab) => tab.off),
  };
}

// La pestaña que abre una parte: la primera que existe.
export const openerOf = (part: ShownPart) => part.tabs.find((tab) => !tab.soon);
