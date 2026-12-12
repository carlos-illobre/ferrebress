// Las pestañas de la parte en el celular (v15-components.md § 4.5; maqueta, phone-frame.js `buildFrame`,
// `fitTabs` y `placeInk`): una tira que se corre, con la elegida en pino y la raya (`span.ink`) debajo de
// ella, medida y corrida solo con transform; al final, «Más» con las que no entran, si las hay (00 · R1.11).
// Qué se ve y qué va a «Más» lo decide el modelo con lo que mide quien la usa, que pone su fila de medir
// adentro (`children`).
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { classes } from '../../ui/classes.ts';
import { addShapes, Icon } from '../../ui/icon/Icon.tsx';
import { rolesShapes } from '../../ui/icon/roles-shapes.tsx';

addShapes({ 'chevron-down': rolesShapes['chevron-down'] });

export type PhTab = { id: string; label: string; count?: number | undefined };

export type PhTabsProps = {
  label: string;
  tabs: readonly PhTab[];
  selected: string;
  // «Más», con la suma de sus números; es la elegida si la abierta es una de las suyas.
  more?: PhTab | undefined;
  onPick: (id: string) => void;
  children?: ComponentChildren;
};

// Antes de la elegida queda a la vista un poco de la anterior, como en la maqueta.
const before = 40;

function useInk(selected: string, shown: readonly PhTab[]) {
  const strip = useRef<HTMLDivElement>(null); // vista: la tira, para correrla hasta la elegida
  const ink = useRef<HTMLSpanElement>(null); // vista: la raya, para medirla
  useLayoutEffect(() => {
    const row = strip.current as HTMLDivElement;
    const tab = row.querySelector<HTMLElement>('.ph-tab.is-active');
    const line = ink.current as HTMLSpanElement;
    line.hidden = !tab;
    if (!tab) return;
    row.scrollLeft = Math.max(0, tab.offsetLeft - before);
    line.style.width = `${tab.offsetWidth}px`;
    line.style.transform = `translateX(${tab.offsetLeft}px)`;
  }, [selected, shown]);
  return { strip, ink };
}

const counted = (count: number | undefined) =>
  count !== undefined && <span class="count">{count}</span>;

export function PhTabs({ label, tabs, selected, more, onPick, children }: PhTabsProps) {
  const { strip, ink } = useInk(selected, tabs);
  return (
    <nav class="ph-tabs" aria-label={label}>
      <div class="strip" ref={strip} role="tablist" aria-label={label}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            class={classes('ph-tab', tab.id === selected && 'is-active')}
            role="tab"
            aria-selected={tab.id === selected}
            onClick={() => onPick(tab.id)}
          >
            {tab.label}
            {counted(tab.count)}
          </button>
        ))}
        {more && (
          <button
            type="button"
            class={classes('ph-tab ph-tab-more', more.id === selected && 'is-active')}
            role="tab"
            aria-selected={more.id === selected}
            aria-haspopup="true"
            onClick={() => onPick(more.id)}
          >
            {more.label}
            {counted(more.count)}
            <Icon name="chevron-down" size="s" />
          </button>
        )}
        <span class="ink" ref={ink} aria-hidden="true" />
      </div>
      {children}
    </nav>
  );
}
