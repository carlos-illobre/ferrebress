// La tira de pestañas del marco del celular (00 · R1.2, R1.11; frame.md § 7.2), con `PhTabs`: una fila
// escondida, con las mismas clases, mide cada pestaña y «Más» (`useFit`), y el modelo decide qué se ve,
// qué va a «Más», su nombre y su número (`frame.strip`); la fija nunca va a «Más». Las que no entran se
// eligen en una hoja que dice de qué parte son, con la abierta marcada.
import type { RefObject } from 'preact';
import { useState } from 'preact/hooks';
import type { FrameModel, ShownTab } from '../../../../modules/frame/model.ts';
import { layoutTexts } from '../../../../modules/frame/model.ts';
import { useFit } from '../../../../platform/view/space/fit.ts';
import { Icon } from '../../ui/icon/Icon.tsx';
import { Pill } from '../../ui/pill/Pill.tsx';
import { MenuSheet } from '../../ui/sheet/MenuSheet.tsx';
import { PhTabs } from './PhTabs.tsx';

// La fila que mide: encima de la tira, del mismo ancho, sin verse ni tocarse.
const unseen = {
  position: 'absolute',
  inset: '0 0 auto',
  visibility: 'hidden',
  pointerEvents: 'none',
} as const;

function Measure(props: { tabs: readonly ShownTab[]; box: RefObject<HTMLDivElement | null> }) {
  return (
    <div class="strip" ref={props.box} style={unseen} aria-hidden="true">
      {props.tabs.map((tab) => (
        <span key={tab.id} class="ph-tab">
          {tab.label}
          {tab.number && <span class="count">{tab.number}</span>}
        </span>
      ))}
      <span class="ph-tab ph-tab-more">
        {layoutTexts.tabsMore}
        <Icon name="chevron-down" size="s" />
      </span>
    </div>
  );
}

function MoreTabs(props: {
  frame: FrameModel;
  tabs: ShownTab[];
  open?: string;
  onClose: () => void;
}) {
  const part = props.frame.partName(true);
  return (
    <MenuSheet
      title={layoutTexts.tabsMore}
      subtitle={layoutTexts.tabsMoreLine(part)}
      onClose={props.onClose}
      items={props.tabs.map((tab) => ({
        label: tab.name.short,
        end:
          tab.id === props.open ? (
            <Pill tone="pine">{layoutTexts.tabsOpen}</Pill>
          ) : (
            tab.number && <span class="count">{tab.number}</span>
          ),
        run: () => {
          if (tab.id !== props.open) props.frame.go(tab);
        },
      }))}
    />
  );
}

export function PhoneTabs({ frame }: { frame: FrameModel }) {
  const tabs = frame.tabs(true);
  const measure = useFit<HTMLDivElement>([tabs.map((tab) => tab.id).join()]);
  const [listOpen, setListOpen] = useState(false); // vista: lo que no entra depende del ancho de este dispositivo (03 · R6.2)
  const strip = frame.strip(tabs, measure);
  if (!strip) return null;
  return (
    <>
      <PhTabs
        label={frame.partName(true)}
        tabs={strip.shown}
        more={strip.more}
        selected={strip.selected}
        onPick={(id) =>
          id === strip.more?.id ? setListOpen(true) : frame.go(tabs.find((tab) => tab.id === id))
        }
      >
        <Measure tabs={tabs} box={measure.ref} />
      </PhTabs>
      {listOpen && (
        <MoreTabs
          frame={frame}
          tabs={strip.moreTabs}
          {...(strip.openInMore && { open: strip.openInMore })}
          onClose={() => setListOpen(false)}
        />
      )}
    </>
  );
}
