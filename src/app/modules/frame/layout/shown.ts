// Cómo se ve cada parte, pestaña y opción de Más en el marco de la 1.5 (frame.md § 6 y § 7.2): su
// número, «Pronto» si todavía no existe (Zócalo 00 · R1.3) y gris con «Sin conexión» si sin conexión no
// anda (R4.4, R4.5). Puro: lo arma el modelo del marco con el menú que ve la persona. La marca de cada
// cosa ya viene elegida (`mark`) y lo que no se abre, dicho (`closed`): la vista solo los dibuja.
import type { MenuCounts } from '../registry/counts.ts';
import type { StripTab } from '../registry/phone.ts';
import type { MenuPart, MenuTab, MoreOption } from '../registry/registry.ts';
import { isSoon } from '../registry/visible.ts';
import { texts } from '../texts.ts';

// Si anda ahora: con conexión, todo; sin conexión, solo lo que anda sin ella y en un dispositivo que
// trabaja sin conexión.
export type Reach = { online: boolean; worksOffline: boolean };
export const works = (tab: MenuTab, reach: Reach) =>
  reach.online || (reach.worksOffline && tab.offline === 'works');

// Lo que acompaña el nombre: «Pronto» gana a «Sin conexión», y «Sin conexión» al número (R1.9).
export type Mark = { kind: 'soon' | 'off' | 'count'; text: string };
type Marked = { number?: number; soon: boolean; off: boolean };

export const markOf = ({ number, soon, off }: Marked): Mark | undefined =>
  soon
    ? { kind: 'soon', text: texts.comingSoon }
    : off
      ? { kind: 'off', text: texts.offlineOption }
      : number
        ? { kind: 'count', text: String(number) }
        : undefined;

const marked = (item: Marked) => {
  const mark = markOf(item);
  return { ...(mark && { mark }), closed: item.soon || item.off };
};

export type ShownTab = StripTab & {
  number?: number;
  soon: boolean;
  off: boolean;
  mark?: Mark;
  closed: boolean;
  // El nombre con su marca, para la tira, que solo lleva texto (el número va aparte).
  label: string;
};
export type ShownPart = Omit<MenuPart, 'tabs'> & {
  tabs: ShownTab[];
  number?: number;
  // Todas sus pestañas todavía no existen.
  soon: boolean;
  // Ninguna de las que existen anda sin conexión.
  off: boolean;
  mark?: Mark;
  // No se abre: no existe o sin conexión no anda.
  closed: boolean;
};
export type ShownOption = ShownPart & Pick<MoreOption, 'detail' | 'tone'>;

const withNumber = (number: number | undefined) => (number ? { number } : {});

const labelOf = (name: string, mark: Mark | undefined) =>
  mark && mark.kind !== 'count' ? `${name} · ${mark.text}` : name;

function shownTab(tab: StripTab, counts: MenuCounts, reach: Reach): ShownTab {
  const state = { ...withNumber(counts.tabs[tab.id]), soon: isSoon(tab), off: !works(tab, reach) };
  const decided = marked(state);
  return { ...tab, ...state, ...decided, label: labelOf(tab.name.short, decided.mark) };
}

export function shownPart<P extends Omit<MenuPart, 'tabs'> & { tabs: readonly StripTab[] }>(
  part: P,
  counts: MenuCounts,
  reach: Reach,
): Omit<P, 'tabs'> & ShownPart {
  const tabs = part.tabs.map((tab) => shownTab(tab, counts, reach));
  const existing = tabs.filter((tab) => !tab.soon);
  const state = {
    ...withNumber(counts.groups[part.id]),
    soon: existing.length === 0,
    off: existing.length > 0 && existing.every((tab) => tab.off),
  };
  return { ...part, ...state, tabs, ...marked(state) };
}

// Más va marcado si está abierto o si la parte abierta es una de sus opciones (R1.2, R1.10).
export const moreActive = (
  open: boolean,
  more: readonly { id: string }[],
  openId: string | undefined,
) => open || more.some((option) => option.id === openId);

// La pestaña que abre una parte: la primera que existe.
export const openerOf = (part: ShownPart) => part.tabs.find((tab) => !tab.soon);
