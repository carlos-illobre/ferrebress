// El modelo de Administración en la 1.5 (administration.md § 13.5): el de siempre (useModel), más lo que
// la 1.5 dibuja por grupo. El grupo elegido es un valor con nombre, así el espejo lo lleva al otro
// dispositivo: en la computadora es el que se ve al lado de la lista, y en el celular, la página abierta
// («‹ Atrás» lo deja sin elegir, Zócalo 06 · R1.9). Arriba, los accesos directos a las pantallas que
// ponen otros módulos en `administration.screens`, cada uno solo con su `need` (R1.10); la abierta sale
// de la dirección, adentro de la de Administración.
import type { SettingKey } from '@ferrebress/shared/contracts/administration';
import type { ComponentType } from 'preact';
import { useState } from 'preact/hooks';
import * as z from 'zod/mini';
import { useMirrored } from '../../platform/mirror/use-mirrored.ts';
import { navigate, route } from '../../platform/router.ts';
import { useScreen } from '../../platform/screens.ts';
import { useStore } from '../../platform/store.ts';
import type { Words } from '../../platform/view/words.ts';
import { type Menu, useMenuCounts } from '../frame/index.ts';
import { useBusiness } from './business.ts';
import { groupLine, settingGroups } from './groups.ts';
import { typedNumber } from './logic.ts';
import { adminPaths } from './pages.ts';
import { useModel } from './useAdministration.ts';

const settingsPath = adminPaths.settings;

// Lo que pusieron otros módulos en los lugares `administration.screens` y `administration.panels`
// (frame.md § 7.12), ya filtrado por su `need`: lo lee la vista del registro y lo resuelve este modelo.
type AdministrationScreen = {
  id: string;
  title: Words;
  screen: ComponentType;
  jump?: boolean;
  count?: { field: string };
};
type AdministrationPanel = { id: string; group: string; panel: ComponentType };
export type Placed = {
  screens: readonly AdministrationScreen[];
  panels: readonly AdministrationPanel[];
};

// La pantalla de Administración abierta: la de los ajustes o la que puso otro módulo.
const openOf = (path: string, screens: readonly AdministrationScreen[]) =>
  screens.find((one) => path.startsWith(`${settingsPath}/${one.id}`));

// El número de cada acceso, del campo de la cabecera que declara (frame.md § 7.3): con las cuentas
// del menú, como si cada acceso fuera una pestaña.
function useJumpCounts(screens: readonly AdministrationScreen[]) {
  const tabs = screens.flatMap((one) => (one.count ? [{ id: one.id, count: one.count }] : []));
  const menu = { parts: [{ id: 'administration', tabs }], more: [] } as unknown as Menu;
  return useMenuCounts(menu).tabs;
}

export type Jump = { id: string; title: Words; count: number };

// Los accesos directos que se ven desde la pantalla abierta: los ajustes y las demás (R1.10).
function useJumps(screens: readonly AdministrationScreen[], open: string) {
  const counts = useJumpCounts(screens);
  const all: Jump[] = [
    { id: 'settings', title: { long: 'Ajustes', short: 'Ajustes' }, count: 0 },
    ...screens
      .filter((one) => one.jump)
      .map((one) => ({ id: one.id, title: one.title, count: counts[one.id] ?? 0 })),
  ];
  return all.filter((jump) => jump.id !== open);
}

function useGroupsModel({ screens, panels }: Placed) {
  const model = useModel();
  const [group, setGroup] = useMirrored<string | null>(
    'administration.group',
    null,
    z.nullable(z.string()),
  );
  const [toGroups, setToGroups] = useState(0); // local: el cursor es de este dispositivo
  const opened = openOf(useStore(route).path, screens);
  const groups = model.panelSettings
    ? settingGroups({
        values: model.panelSettings,
        zone: (model.data as { businessTimeZone: string }).businessTimeZone,
        clock: model.clock,
        panels,
      })
    : [];
  const chosen = groups.find((one) => one.id === group);
  return {
    ...model,
    groups: groups.map((one) => ({ ...one, line: groupLine(one) })),
    // En la computadora, sin elegir se ve el primero; en el celular, la lista.
    group: chosen,
    shownGroup: chosen ?? groups[0],
    business: useBusiness({
      saved: model.panelSettings?.business as Record<string, string | number> | undefined,
      save: model.save,
    }),
    choose: (id: string) => setGroup(id),
    back: () => setGroup(null),
    panelOf: (id: string) => panels.find((one) => one.id === id)?.panel,
    opened: opened && { id: opened.id, title: opened.title, screen: opened.screen },
    jumps: useJumps(screens, opened?.id ?? 'settings'),
    go: (id: string) => navigate(id === 'settings' ? settingsPath : `${settingsPath}/${id}`),
    // Alt + G (R1.8): la vista lleva el cursor a la lista de los grupos cada vez.
    toGroups,
    markGroups: () => setToGroups((times) => times + 1),
    // Lo escrito en la caja de un número, al salir o con Enter, si cambió (R2.2).
    typeNumber: (key: SettingKey, text: string) => {
      const typed = typedNumber(text);
      if (typed !== model.panelSettings?.[key]) void model.save(key, typed as never);
    },
  };
}

// El modelo de Más → Administración en la 1.5; la confirmación del redondeo es otra pantalla encima.
export function useAdministrationGroups(placed: Placed) {
  const model = useGroupsModel(placed);
  useScreen('administration-groups', model);
  useScreen('administration-confirm', model, !!model.asked);
  return model;
}

export type AdministrationGroups = ReturnType<typeof useAdministrationGroups>;
