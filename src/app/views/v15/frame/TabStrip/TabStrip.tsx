// La tira de pestañas de la parte abierta en la computadora (00 · R1.2, R1.11; frame.md § 7.2; la del
// celular es `phone/PhoneTabs`), con las pestañas del marco (`Tabs/`): mide cuánto entra (una fila
// escondida con cada pestaña y «Más» al final, `useFit`) y el modelo
// decide qué se ve, qué va a «Más», cómo se llama y su número, cuál va marcada y si hay tira
// (`frame.strip`); la fija nunca va a «Más». Lo de «Más» es un menú flotante debajo de su pestaña
// (`Popover`). Para el teclado son las pestañas de la parte (data-tabs): ← y → las recorren y, desde la
// primera, llegan al menú (21 · R2.2).
import { useState } from 'preact/hooks';
import type { FrameModel, ShownTab } from '../../../../modules/frame/model.ts';
import { layoutTexts } from '../../../../modules/frame/model.ts';
import { useFit } from '../../../../platform/view/space/fit.ts';
import { Pill } from '../../ui/pill/Pill.tsx';
import { MenuItem } from '../../ui/popover/MenuList.tsx';
import { Popover } from '../../ui/popover/Popover.tsx';
import { Marks } from '../Side/Marks.tsx';
import { Tabs } from '../Tabs/Tabs.tsx';
import './tab-strip.css';

type MoreListProps = {
  tabs: ShownTab[];
  open: string | undefined;
  anchor: HTMLElement;
  pick: (tab: ShownTab) => void;
  onClose: () => void;
};

function MoreList({ tabs, open, anchor, pick, onClose }: MoreListProps) {
  return (
    <Popover anchor={anchor} label={layoutTexts.tabsMore} alignRight width={260} onClose={onClose}>
      <div class="menu-list">
        {tabs.map((tab) => (
          <MenuItem
            key={tab.id}
            onPick={() => pick(tab)}
            end={tab.id === open ? <Pill>{layoutTexts.tabsOpen}</Pill> : <Marks mark={tab.mark} />}
          >
            {tab.name.short}
          </MenuItem>
        ))}
      </div>
    </Popover>
  );
}

export function TabStrip({ frame }: { frame: FrameModel }) {
  const tabs = frame.tabs(false);
  const measure = useFit<HTMLDivElement>([tabs.map((tab) => tab.id).join()]);
  // La pestaña «Más», con su lista abierta: lo que no entra depende del ancho de este dispositivo (03 · R6.2).
  const [listAt, setListAt] = useState<HTMLElement>(); // vista: lo abierto de este dispositivo
  const strip = frame.strip(tabs, measure);
  if (!strip) return null;
  const close = () => setListAt(undefined);
  const pick = (tab: ShownTab | undefined) => {
    close();
    frame.go(tab);
  };
  const shown = strip.more ? [...strip.shown, strip.more] : strip.shown;
  const onPick = (id: string, at: HTMLElement) => {
    if (id !== strip.more?.id) pick(tabs.find((tab) => tab.id === id));
    else setListAt(listAt ? undefined : at);
  };
  return (
    <div class="tab-strip" data-tabs="">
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
      {listAt && (
        <MoreList
          tabs={strip.moreTabs}
          open={strip.openInMore}
          anchor={listAt}
          pick={pick}
          onClose={close}
        />
      )}
    </div>
  );
}
