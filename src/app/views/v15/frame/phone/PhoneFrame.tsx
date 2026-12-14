// El marco del celular (v15-components.md § 4.5; maqueta, phone-frame.js `buildFrame`): el aparato
// (`div.ph-device`) con la aplicación adentro (`div.ph-app`): la barra chica que aparece al bajar, lo que
// se desplaza (la cabecera, las pestañas y la pantalla), la barra de la acción principal y el menú de abajo;
// y, encima, lo que pone el marco (`over`: el ambiente de pruebas, el bloqueo). Con una página abierta
// encima, la aplicación se corre a la izquierda (`is-behind`) y al cerrarla vuelve deslizando (`is-back`);
// a cada página le da el sol y la luna chicos (`page-cover.ts`).
import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { classes } from '../../ui/classes.ts';
import { type PageCover, PageCoverContext } from '../../ui/sheet/page-cover.ts';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle.tsx';
import { ActionBar } from './ActionBar.tsx';
import type { Back } from './Back.tsx';
import { PhCompact } from './PhCompact.tsx';

// Cuánto se baja antes de que aparezca la barra chica: el alto del título grande (la maqueta).
const compactFrom = 44;

export type PhoneFrameProps = {
  // El título y volver, para la barra chica.
  title: string;
  back?: Back | undefined;
  // Lo que se desplaza: la cabecera, las pestañas y la pantalla.
  children: ComponentChildren;
  // Lo de la barra de la acción principal; sin nada, no se ve. `barSpot`: dónde la pone la pantalla.
  bar?: ComponentChildren;
  barSpot?: ((element: HTMLElement | null) => void) | undefined;
  // El menú de abajo (no va en el manual).
  nav?: ComponentChildren;
  over?: ComponentChildren;
};

function useCover() {
  const [open, setOpen] = useState(0); // vista: cuántas páginas hay abiertas encima
  const [left, setLeft] = useState(false); // vista: se cerró la última y la aplicación vuelve deslizando
  const cover = useMemo<PageCover>(
    () => ({
      right: <ThemeToggle size="sm" />,
      opened() {
        setOpen((count) => count + 1);
        return () => {
          setOpen((count) => count - 1);
          setLeft(true);
        };
      },
    }),
    [],
  );
  return { cover, place: open > 0 ? 'is-behind' : left && 'is-back' };
}

export function PhoneFrame({ title, back, children, bar, barSpot, nav, over }: PhoneFrameProps) {
  const { cover, place } = useCover();
  const [compact, setCompact] = useState(false); // vista: la barra chica, según cuánto se bajó
  return (
    <PageCoverContext.Provider value={cover}>
      <div class="ph-device">
        <div class={classes('ph-app', place)} data-layer="">
          <PhCompact title={title} back={back} shown={compact} />
          <div
            class={classes('ph-scroll', compact && 'has-compact')}
            onScroll={(event) => setCompact(event.currentTarget.scrollTop > compactFrom)}
          >
            {children}
          </div>
          <ActionBar spot={barSpot}>{bar}</ActionBar>
          {nav}
        </div>
        {over}
        <div class="home-indicator" aria-hidden="true" />
      </div>
    </PageCoverContext.Provider>
  );
}
