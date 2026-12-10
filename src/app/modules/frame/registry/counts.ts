// Los números del menú, desde el registro (frame.md § 7.3; Zócalo 00 · R1.9): cada pestaña que declara
// un `count` escucha su campo de la cabecera, y el número se arma sobre el menú que ve la persona, así
// una pestaña que no ve no suma aunque el campo llegue. La parte suma sus pestañas con `toPart`; una
// opción de Más muestra lo de sus pestañas, y Más suma solo lo que va a la parte (las anomalías). Los
// números llegan con las respuestas de siempre (R4.3): ni pedidos propios ni temporizador.

import { onField } from '../../../platform/server/fields.ts';
import { createStore, useStore } from '../../../platform/store.ts';
import type { Menu, MenuTab } from './types.ts';

export type MenuCounts = {
  // Por `id` de pestaña y de parte u opción de Más; sin nada para mirar, no están.
  tabs: Readonly<Record<string, number>>;
  groups: Readonly<Record<string, number>>;
  more: number;
};

const values = createStore<Readonly<Record<string, number>>>({});

// El servidor no manda el campo sin nada que contar: sin él, vacío, en 0 o roto, no hay número.
const numberOf = (value: string | undefined) => (/^\d+$/.test(value ?? '') ? Number(value) : 0);

const store = (field: string, value: string | undefined) => {
  const { [field]: _, ...rest } = values.get();
  const count = numberOf(value);
  values.set(count > 0 ? { ...rest, [field]: count } : rest);
};

const fieldsOf = (menu: Menu) => [
  ...new Set(
    [...menu.parts, ...menu.more].flatMap((group) =>
      group.tabs.flatMap((tab) => tab.count?.field ?? []),
    ),
  ),
];

// Escucha los campos que declara el menú registrado; devuelve cómo dejar de escucharlos.
export function watchCounts(menu: Menu): () => void {
  const stops = fieldsOf(menu).map((field) => onField(field, (value) => store(field, value)));
  return () => {
    for (const stop of stops) stop();
  };
}

const countOf = (tab: MenuTab, now: Readonly<Record<string, number>>) =>
  tab.count ? (now[tab.count.field] ?? 0) : 0;

const sum = (tabs: readonly MenuTab[], now: Readonly<Record<string, number>>) =>
  tabs.reduce((total, tab) => total + countOf(tab, now), 0);

const toPart = (tabs: readonly MenuTab[]) => tabs.filter((tab) => tab.count?.toPart !== false);

const nonZero = (entries: [string, number][]) =>
  Object.fromEntries(entries.filter(([, count]) => count > 0));

// Los números del menú que ve la persona (el de `menuFor`), con los campos que llegaron.
export function countsFor(menu: Menu, now: Readonly<Record<string, number>>): MenuCounts {
  const allTabs = [...menu.parts, ...menu.more].flatMap((group) => group.tabs);
  return {
    tabs: nonZero(allTabs.map((tab) => [tab.id, countOf(tab, now)])),
    groups: nonZero([
      ...menu.parts.map((one): [string, number] => [one.id, sum(toPart(one.tabs), now)]),
      ...menu.more.map((one): [string, number] => [one.id, sum(one.tabs, now)]),
    ]),
    more: sum(toPart(menu.more.flatMap((option) => option.tabs)), now),
  };
}

export const useMenuCounts = (menu: Menu): MenuCounts => countsFor(menu, useStore(values));

// Para las pruebas: olvida los números que llegaron.
export const forgetCounts = () => values.set({});
