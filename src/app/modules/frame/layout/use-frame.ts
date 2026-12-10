// El modelo del marco de la 1.5 (frame.md § 7.2): lo que dibujan el menú de la computadora, la barra de
// abajo del celular, la cabecera con su tira y Más, desde el registro del menú y lo que ve la persona
// (registry/). La pestaña abierta es la de la dirección o, en cualquier otra, la primera opción
// (Zócalo 00 · R1.4). Se espeja Más abierto (`frame.more`); el menú minimizado queda en el dispositivo y
// arranca agrandado cada vez que se abre la aplicación (R1.6).
import type { Person } from '@ferrebress/shared/contracts/sign-in';
import { useMemo, useState } from 'preact/hooks';
import * as z from 'zod/mini';
import { useMirrored } from '../../../platform/mirror/use-mirrored.ts';
import { navigate, route } from '../../../platform/router.ts';
import { online } from '../../../platform/server/api.ts';
import { useStore } from '../../../platform/store.ts';
import { initials } from '../names.ts';
import { useMenuCounts } from '../registry/counts.ts';
import { type Fitted, fitTabs } from '../registry/fit-tabs.ts';
import { phoneParts } from '../registry/phone.ts';
import { registeredMenu } from '../registry/registry.ts';
import { firstTab, menuFor, tabAt } from '../registry/visible.ts';
import { report } from './report.ts';
import { openerOf, type ShownPart, type ShownTab, shownPart } from './shown.ts';

export type FrameInput = { person: Person; worksOffline?: boolean; onSignOut: () => unknown };

const holding = (id: string | undefined) => (group: ShownPart) =>
  group.tabs.some((tab) => tab.id === id);

// Lo que mide la vista de la tira: el ancho de cada pestaña, el de «Más» al final y el lugar.
export type Measure = { widths: readonly number[]; room: number };

function useParts({ person, worksOffline = false }: FrameInput) {
  const reach = { online: useStore(online), worksOffline };
  const menu = useMemo(() => menuFor(registeredMenu(), person), [person]);
  const counts = useMenuCounts(menu);
  const current = tabAt(menu, useStore(route).path) ?? firstTab(menu);
  return {
    reach,
    counts,
    current: current?.id,
    parts: menu.parts.map((part) => shownPart(part, counts, reach)),
    phone: phoneParts(menu.parts).map((part) => shownPart(part, counts, reach)),
    more: menu.more.map((option) => shownPart(option, counts, reach)),
  };
}

const noPart = { name: { short: '' }, tabs: [] as ShownTab[] };

const personOf = (person: Person) => ({
  name: person.name,
  initials: initials(person.name),
  roles: person.roles.map((role) => role.name),
});

// La parte abierta, en la computadora y en el celular (donde Caja es pestaña de Vender). Sin parte
// abierta (nada para abrir), una vacía: no hay tira.
function opened({ current, parts, phone, more }: ReturnType<typeof useParts>) {
  const desk = [...parts, ...more].find(holding(current));
  const onPhone = [...phone, ...more].find(holding(current));
  return { desk, onPhone, side: (phoneSide: boolean) => (phoneSide ? onPhone : desk) ?? noPart };
}

export function useFrame(input: FrameInput) {
  const shown = useParts(input);
  const { reach, counts, current, parts, phone, more } = shown;
  const [moreOpen, setMoreOpen] = useMirrored('frame.more', false, z.boolean());
  // local: del dispositivo, como lo dejó quien lo minimizó en esta apertura (R1.6).
  const [minimized, setMinimized] = useState(false);
  const { desk, onPhone, side } = opened(shown);
  const go = (tab: ShownTab | undefined) => {
    if (!tab || tab.soon || tab.off) return;
    setMoreOpen(false);
    navigate(tab.path as string);
  };
  return {
    person: personOf(input.person),
    parts,
    phoneParts: phone,
    more,
    moreCount: counts.more,
    openId: desk?.id,
    openPhoneId: onPhone?.id,
    current: desk?.tabs.find((tab) => tab.id === current),
    currentId: current ?? '',
    offline: !reach.online,
    // Adónde ir desde «Próximamente»: las dos primeras partes que abren algo, sin la abierta.
    exits: parts.filter((part) => part.id !== desk?.id && openerOf(part)).slice(0, 2),
    // Las pestañas de la parte abierta, en la tira de la computadora o del celular.
    tabs: (phoneSide: boolean) => side(phoneSide).tabs,
    partName: (phoneSide: boolean) => side(phoneSide).name.short,
    fit: (tabs: readonly ShownTab[], measure: Measure): Fitted<ShownTab> =>
      fitTabs(tabs, measure, current),
    go,
    openPart: (part: ShownPart) => go(openerOf(part)),
    moreMenu: {
      open: moreOpen,
      toggle: () => setMoreOpen(!moreOpen),
      close: () => setMoreOpen(false),
    },
    minimized,
    minimize: () => setMinimized(!minimized),
    report,
    signOut: input.onSignOut,
  };
}

export type FrameModel = ReturnType<typeof useFrame>;
