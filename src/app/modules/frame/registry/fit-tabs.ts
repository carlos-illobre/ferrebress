// Qué pestañas entran en la tira y cuáles van a «Más» (Zócalo 00 · R1.11): con lo que mide la vista con
// `useFit` (platform/view/space/fit.ts), el ancho de cada pestaña y, al final, el de «Más», y el lugar.
// Si entran todas, no hay «Más». Si no, se ven las primeras que entran enteras, en su orden, dejando
// lugar para «Más» y para la fija, que siempre está en la tira; las demás van a «Más», en el mismo
// orden. No cambia qué pestañas hay ni su orden: solo dónde se ven. Es pura y sin bucles anidados:
// corre en cada cambio de ancho (frame.md § 9).
import type { StripTab } from './phone.ts';

export type Fitted<T> = { shown: T[]; more: T[]; openInMore: T | undefined };

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

export function fitTabs<T extends StripTab>(
  tabs: readonly T[],
  { widths, room }: { widths: readonly number[]; room: number },
  open?: string,
): Fitted<T> {
  const width = (index: number) => widths[index] ?? 0;
  if (sum(tabs.map((_, index) => width(index))) <= room)
    return { shown: [...tabs], more: [], openInMore: undefined };
  const fixed = sum(tabs.map((tab, index) => (tab.pinned ? width(index) : 0)));
  let left = room - width(tabs.length) - fixed;
  let full = false;
  const shown = tabs.map((tab, index) => {
    if (tab.pinned) return true;
    full ||= width(index) > left;
    if (!full) left -= width(index);
    return !full;
  });
  const more = tabs.filter((_, index) => !shown[index]);
  return {
    shown: tabs.filter((_, index) => shown[index]),
    more,
    openInMore: more.find((tab) => tab.id === open),
  };
}
