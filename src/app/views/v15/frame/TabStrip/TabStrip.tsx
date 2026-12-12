// La tira de pestañas de la parte abierta en la computadora (00 · R1.2, R1.11; frame.md § 7.2; la del
// celular es `phone/PhoneTabs`), con las pestañas del marco (`Tabs/`): mide cuánto entra (una fila
// escondida con cada pestaña y «Más» al final, `useFit`) y el modelo
// decide qué se ve, qué va a «Más», cómo se llama y su número, cuál va marcada y si hay tira
// (`frame.strip`); la fija nunca va a «Más». Para el teclado son las pestañas de la parte (data-tabs):
// ← y → las recorren y, desde la primera, llegan al menú (21 · R2.2).
import { useState } from 'preact/hooks';
import type { FrameModel, ShownTab } from '../../../../modules/frame/model.ts';
import { layoutTexts } from '../../../../modules/frame/model.ts';
import { useOutside } from '../../../../platform/view/page.ts';
import { useFit } from '../../../../platform/view/space/fit.ts';
import { Marks } from '../Side/Marks.tsx';
import { Tabs } from '../Tabs/Tabs.tsx';
import './tab-strip.css';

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
            <Marks mark={tab.mark} />
          )}
        </button>
      ))}
    </div>
  );
}

export function TabStrip({ frame }: { frame: FrameModel }) {
  const tabs = frame.tabs(false);
  const measure = useFit<HTMLDivElement>([tabs.map((tab) => tab.id).join()]);
  const [listOpen, setListOpen] = useState(false); // vista: lo que no entra depende del ancho de este dispositivo (03 · R6.2)
  useOutside(listOpen, '[data-tab-strip]', () => setListOpen(false));
  const strip = frame.strip(tabs, measure);
  if (!strip) return null;
  const pick = (tab: ShownTab | undefined) => {
    setListOpen(false);
    frame.go(tab);
  };
  const list = (
    <MoreList
      tabs={strip.moreTabs}
      {...(strip.openInMore && { open: strip.openInMore })}
      pick={pick}
    />
  );
  const shown = strip.more ? [...strip.shown, strip.more] : strip.shown;
  const onPick = (id: string) =>
    id === strip.more?.id ? setListOpen(!listOpen) : pick(tabs.find((tab) => tab.id === id));
  return (
    <div class="tab-strip" data-tab-strip="" data-tabs="">
      <div class="tab-measure" ref={measure.ref} aria-hidden="true">
        {tabs.map((tab) => (
          <span key={tab.id} class="tab">
            {tab.label}
            {tab.number && <span class="count">{tab.number}</span>}
          </span>
        ))}
        <span class="tab">{layoutTexts.tabsMore}</span>
      </div>
      <Tabs label={frame.partName(false)} tabs={shown} selected={strip.selected} onPick={onPick} />
      {listOpen && <div class="side-pop tab-more-pop">{list}</div>}
    </div>
  );
}
