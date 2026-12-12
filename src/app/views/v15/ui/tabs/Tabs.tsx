// Las pestañas segmentadas de la 1.5: la elegida es una píldora llena que se desliza hasta ella, así se
// nota que son botones. La píldora se mueve solo con transform (su ancho cambia sin animarse) y se
// queda quieta con las animaciones apagadas. Un selector muestra todas sus opciones con su número,
// también las que están en 0 (00 · R3.7).
import { useInk } from './ink.ts';
import './tabs.css';

export type Tab = { id: string; label: string; count?: number };

export type TabsProps = {
  label: string;
  tabs: readonly Tab[];
  selected: string;
  onPick: (id: string) => void;
};

export function Tabs({ label, tabs, selected, onPick }: TabsProps) {
  const { active, ink } = useInk<HTMLButtonElement>(selected, tabs);
  return (
    <div class="tabs" role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          class="tab"
          aria-selected={tab.id === selected}
          ref={(element) => {
            if (tab.id === selected) active.current = element;
          }}
          onClick={() => onPick(tab.id)}
        >
          {tab.label}
          {tab.count !== undefined && <span class="tab-count">{tab.count}</span>}
        </button>
      ))}
      <span class="tab-ink" ref={ink} aria-hidden="true" />
    </div>
  );
}
