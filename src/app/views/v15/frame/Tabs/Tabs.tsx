// Las pestañas de la parte, en la computadora (maqueta, common/frame.js «buildFrame» y «placeInk»;
// v15-components.md § 4.4): `div.tabs[role=tablist]` (la maqueta usa `nav`, que no puede ser una lista de
// pestañas) con un `a.tab` por pestaña, su número (`span.count`)
// y la píldora (`span.tab-ink`) detrás de la elegida, medida en su lugar y su ancho; se desliza solo con
// transform, y su ancho cambia sin animarse. Qué pestañas, cuál está elegida y qué hace tocarla lo da
// quien la usa; con la que se toca va su lugar, para abrir un menú al lado.
import { useInk } from '../../ui/tabs/ink.ts';

export type FrameTab = { id: string; label: string; count?: number | undefined; href?: string };

export type TabsProps = {
  label: string;
  tabs: readonly FrameTab[];
  selected: string | undefined;
  onPick: (id: string, tab: HTMLElement) => void;
};

export function Tabs({ label, tabs, selected, onPick }: TabsProps) {
  const shown = tabs.some((one) => one.id === selected);
  const { active, ink } = useInk<HTMLAnchorElement>(selected, tabs, shown);
  return (
    <div class="tabs" role="tablist" aria-label={label}>
      {tabs.map((tab) => {
        const on = tab.id === selected;
        return (
          <a
            key={tab.id}
            class={on ? 'tab is-active' : 'tab'}
            role="tab"
            href={tab.href ?? '#'}
            aria-selected={on}
            ref={(element) => {
              if (on) active.current = element;
            }}
            onClick={(event) => {
              event.preventDefault();
              onPick(tab.id, event.currentTarget);
            }}
          >
            {tab.label}
            {tab.count !== undefined && <span class="count">{tab.count}</span>}
          </a>
        );
      })}
      <span class="tab-ink" ref={ink} aria-hidden="true" />
    </div>
  );
}
