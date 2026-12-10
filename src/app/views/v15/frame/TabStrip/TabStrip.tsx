// La tira de pestañas de la parte abierta (Zócalo 00 · R1.2, R1.11; frame.md § 7.2), con la pieza
// `tabs/`: mide cuánto entra (una fila escondida con cada pestaña y «Más» al final, `useFit`) y el modelo
// decide qué se ve y qué va a «Más» (`fitTabs`); la fija nunca va a «Más». Si la abierta es una de las
// de «Más», la tira lo dice ahí («Más · Cierres»). Con una sola pestaña no hay tira.
import { useState } from 'preact/hooks';
import type { FrameModel, ShownTab } from '../../../../modules/frame/model.ts';
import { layoutTexts } from '../../../../modules/frame/model.ts';
import { useOutside } from '../../../../platform/view/page.ts';
import { useFit } from '../../../../platform/view/space/fit.ts';
import { Sheet } from '../../ui/sheet/Sheet.tsx';
import { Tabs } from '../../ui/tabs/Tabs.tsx';
import { Marks, markedName } from '../Side/Marks.tsx';
import './tab-strip.css';

const moreId = 'tab-strip-more';

const sumOf = (tabs: readonly ShownTab[]) =>
  tabs.reduce((total, tab) => total + (tab.number ?? 0), 0);

function MoreList({
  tabs,
  open,
  pick,
}: {
  tabs: ShownTab[];
  open?: string;
  pick: (tab: ShownTab) => void;
}) {
  return (
    <div class="menu-list" role="menu" aria-label={layoutTexts.tabsMore}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="menuitem"
          class="menu-item"
          onClick={() => pick(tab)}
        >
          <span class="grow">{tab.name.short}</span>
          {tab.id === open ? (
            <span class="pill">{layoutTexts.tabsOpen}</span>
          ) : (
            <Marks item={tab} />
          )}
        </button>
      ))}
    </div>
  );
}

export function TabStrip({ frame, phone }: { frame: FrameModel; phone: boolean }) {
  const tabs = frame.tabs(phone);
  const measure = useFit<HTMLDivElement>([tabs.map((tab) => tab.id).join()]);
  const [listOpen, setListOpen] = useState(false); // vista: lo que no entra depende del ancho de este dispositivo (03 · R6.2)
  useOutside(listOpen && !phone, '[data-tab-strip]', () => setListOpen(false));
  if (tabs.length < 2) return null;
  const fitted = frame.fit(tabs, measure);
  const inMore = fitted.openInMore;
  const shown = fitted.shown.map((tab) => ({
    id: tab.id,
    label: markedName(tab),
    ...counted(tab),
  }));
  const more = fitted.more.length > 0 && {
    id: moreId,
    label: inMore ? `${layoutTexts.tabsMore} · ${inMore.name.short}` : layoutTexts.tabsMore,
    ...counted({ number: sumOf(fitted.more) }),
  };
  const pick = (tab: ShownTab | undefined) => {
    setListOpen(false);
    frame.go(tab);
  };
  const list = <MoreList tabs={fitted.more} {...(inMore && { open: inMore.id })} pick={pick} />;
  return (
    <div class={phone ? 'tab-strip is-phone' : 'tab-strip'} data-tab-strip="">
      <div class="tabs tab-measure" ref={measure.ref} aria-hidden="true">
        {tabs.map((tab) => (
          <span key={tab.id} class="tab">
            {markedName(tab)}
            {tab.number && <span class="tab-count">{tab.number}</span>}
          </span>
        ))}
        <span class="tab">{layoutTexts.tabsMore}</span>
      </div>
      <Tabs
        label={frame.partName(phone)}
        tabs={more ? [...shown, more] : shown}
        selected={inMore ? moreId : frame.currentId}
        onPick={(id) =>
          id === moreId ? setListOpen(!listOpen) : pick(tabs.find((tab) => tab.id === id))
        }
      />
      {listOpen && !phone && <div class="side-pop tab-more-pop">{list}</div>}
      {listOpen && phone && (
        <Sheet
          title={layoutTexts.tabsMore}
          line={layoutTexts.tabsMoreLine(frame.partName(phone))}
          onClose={() => setListOpen(false)}
        >
          {list}
        </Sheet>
      )}
    </div>
  );
}

const counted = (tab: { number?: number }) => (tab.number ? { count: tab.number } : {});
