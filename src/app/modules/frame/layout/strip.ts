// La tira de pestañas de la parte abierta (Zócalo 00 · R1.2, R1.11; frame.md § 7.2): con lo que mide la
// vista, qué pestañas se ven y cuáles van a «Más» (`fitTabs`), y la pestaña «Más» con la suma de sus
// números y, si la abierta es una de las suyas, su nombre («Más · Cierres»), que entonces va marcada. Con
// una sola pestaña no hay tira. Puro.
import { fitTabs } from '../registry/fit-tabs.ts';
import type { ShownTab } from './shown.ts';
import { layoutTexts } from './texts.ts';

export const moreTabId = 'tab-strip-more';

export type StripItem = { id: string; label: string; count?: number };
export type Strip = {
  shown: StripItem[];
  more?: StripItem;
  // Las que van en la lista de «Más», en su orden.
  moreTabs: ShownTab[];
  openInMore?: string;
  selected: string;
};

const item = (id: string, label: string, number: number | undefined): StripItem => ({
  id,
  label,
  ...(number && { count: number }),
});

const sumOf = (tabs: readonly ShownTab[]) =>
  tabs.reduce((total, tab) => total + (tab.number ?? 0), 0);

export function stripOf(
  tabs: readonly ShownTab[],
  measure: { widths: readonly number[]; room: number },
  current: string,
): Strip | undefined {
  if (tabs.length < 2) return undefined;
  const { shown, more, openInMore } = fitTabs(tabs, measure, current);
  const name = openInMore
    ? `${layoutTexts.tabsMore} · ${openInMore.name.short}`
    : layoutTexts.tabsMore;
  return {
    shown: shown.map((tab) => item(tab.id, tab.label, tab.number)),
    ...(more.length > 0 && { more: item(moreTabId, name, sumOf(more)) }),
    moreTabs: more,
    ...(openInMore && { openInMore: openInMore.id }),
    selected: openInMore ? moreTabId : current,
  };
}
