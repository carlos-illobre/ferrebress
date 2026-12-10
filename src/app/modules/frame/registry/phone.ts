// Las partes del menú de abajo del celular (frame.md § 7.1; Zócalo 00 · R1.1): la parte que se fija al
// lado de otra (`pinnedBeside`) no es una parte en el celular; su primera pestaña va en la tira de la
// parte que nombra, justo después de la primera, marcada como fija para que nunca vaya a «Más». Sus
// otras pestañas no van a la tira: se abren desde su pantalla. Si la persona no ve la parte que la
// fija, la fijada sigue siendo una parte, así no se pierde.
import type { MenuPart, MenuTab } from './types.ts';

export type StripTab = MenuTab & { pinned?: true };
export type PhonePart = Omit<MenuPart, 'tabs'> & { tabs: readonly StripTab[] };

export function phoneParts(parts: readonly MenuPart[]): PhonePart[] {
  const ids = new Set(parts.map((part) => part.id));
  const pinned = parts.filter((part) => part.pinnedBeside && ids.has(part.pinnedBeside));
  return parts
    .filter((part) => !pinned.includes(part))
    .map((part) => {
      const beside = pinned
        .filter((one) => one.pinnedBeside === part.id)
        .flatMap((one) => one.tabs.slice(0, 1).map((tab) => ({ ...tab, pinned: true as const })));
      if (beside.length === 0) return part;
      return { ...part, tabs: [...part.tabs.slice(0, 1), ...beside, ...part.tabs.slice(1)] };
    });
}
