// El modelo de Administración en la 1.5 (administration.md § 13.5): el de siempre (useModel), más lo que
// la 1.5 dibuja por grupo. El grupo elegido es un valor con nombre, así el espejo lo lleva al otro
// dispositivo: en la computadora es el que se ve al lado de la lista, y en el celular, la página abierta
// («‹ Atrás» lo deja sin elegir, 06 · R1.9). Arriba, los accesos directos a las pantallas que
// ponen otros módulos en `administration.screens`, cada uno solo con su `need` (R1.10); la abierta sale
// de la dirección, adentro de la de Administración. Lo que pusieron otros módulos lo lee este modelo de
// los lugares con nombre (frame.md § 7.12), y da resuelto lo que la vista dibuja: qué dice cada fila,
// si lo que se ve no está al día y qué dice mientras no llegó nada.
import type { SettingKey } from '@ferrebress/shared/contracts/administration';
import { useState } from 'preact/hooks';
import * as z from 'zod/mini';
import { useMirrored } from '../../platform/mirror/use-mirrored.ts';
import { navigate, route } from '../../platform/router.ts';
import { useScreen } from '../../platform/screens.ts';
import { serverNow } from '../../platform/server/clock.ts';
import { useStore } from '../../platform/store.ts';
import type { Words } from '../../platform/view/words.ts';
import {
  type AdministrationPanel,
  type AdministrationScreen,
  type Menu,
  slotEntries,
  useMenuCounts,
} from '../frame/index.ts';
import { person } from '../sign-in/index.ts';
import { useBusiness } from './business.ts';
import { settingGroups } from './groups.ts';
import { typedNumber } from './logic.ts';
import { adminPaths } from './pages.ts';
import { type PreviewLines, previewLines, previewOf } from './previews.ts';
import { groupTexts, texts } from './texts.ts';
import { useModel } from './useAdministration.ts';

const settingsPath = adminPaths.settings;

// Lo que pusieron otros módulos en los lugares `administration.screens` y `administration.panels`, ya
// filtrado por su `need`.
type Placed = {
  screens: readonly AdministrationScreen[];
  panels: readonly AdministrationPanel[];
};

function usePlaced(): Placed {
  const who = useStore(person);
  return {
    screens: slotEntries<AdministrationScreen>('administration.screens', who),
    panels: slotEntries<AdministrationPanel>('administration.panels', who),
  };
}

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
    { id: 'settings', title: groupTexts.settingsJump, count: 0 },
    ...screens
      .filter((one) => one.jump)
      .map((one) => ({ id: one.id, title: one.title, count: counts[one.id] ?? 0 })),
  ];
  return all.filter((jump) => jump.id !== open);
}

// Lo que se dice mientras no llegó nada: cargando, o que falló o que hace falta conexión (R1.6, E07).
const waitingText = (failed: boolean, online: boolean) =>
  failed ? (online ? texts.loadFailed : texts.neverSeen) : texts.loading;

// Los grupos con lo que la persona ve; debajo de cada fila, lo que se dijo de ella (R2.2), lo que haría
// la opción que se mira y qué desplegable lleva (previews.ts).
function groupsOf(model: ReturnType<typeof useModel>, panels: Placed['panels'], lines: Lines) {
  if (!model.panelSettings) return [];
  const said = model.said;
  return settingGroups({
    values: model.panelSettings,
    zone: (model.data as { businessTimeZone: string }).businessTimeZone,
    clock: model.clock,
    panels,
  }).map((one) => ({
    ...one,
    blocks: one.blocks.map((block) => ({
      ...block,
      rows: block.rows.map((row) => ({
        ...row,
        ...(said?.key === row.key && { said: said.text }),
        effect: lines?.effect(row.key),
        preview: previewOf[row.key],
      })),
    })),
  }));
}

type Lines = PreviewLines | undefined;

// Lo que haría cada opción, plegado (§ 13.5): la opción que se mira (el mouse encima, el dedo o el
// cursor), o ninguna, y los días del vínculo deslizados, que se guardan al soltar si cambiaron (R7).
const previewsOf = (model: ReturnType<typeof useModel>) =>
  model.panelSettings &&
  previewLines(model.panelSettings, model.looking, (serverNow() as Date).getTime());

const looking = (model: ReturnType<typeof useModel>, lines: Lines) => ({
  previews: lines,
  look: (key: SettingKey, value?: number) =>
    model.setLooking(value === undefined ? undefined : { key, value }),
  letGo: (days: number) => {
    model.setLooking(undefined);
    if (days !== model.panelSettings?.pairingDays) void model.save('pairingDays', days);
  },
});

function useGroupsModel({ screens, panels }: Placed) {
  const model = useModel();
  const [group, setGroup] = useMirrored<string | null>(
    'administration.group',
    null,
    z.nullable(z.string()),
  );
  const [toGroups, setToGroups] = useState(0); // local: el cursor es de este dispositivo
  const opened = openOf(useStore(route).path, screens);
  const lines = previewsOf(model);
  const shown = groupsOf(model, panels, lines);
  const chosen = shown.find((one) => one.id === group);
  return {
    ...model,
    groups: shown,
    // Lo que se ve no está al día: sin conexión, o lo de antes mientras llega lo nuevo (R1.6).
    stale: !model.fresh || !model.online,
    waiting: waitingText(model.failed, model.online),
    // En la computadora, sin elegir se ve el primero; en el celular, la lista.
    group: chosen,
    shownGroup: chosen ?? shown[0],
    business: useBusiness({
      saved: model.panelSettings?.business as Record<string, string | number> | undefined,
      save: model.save,
    }),
    ...looking(model, lines),
    choose: (id: string) => setGroup(id),
    // El paso del redondeo elegido en la lista, como lo da la vista.
    chooseStep: (value: string) => model.chooseStep(Number(value)),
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
export function useAdministrationGroups() {
  const model = useGroupsModel(usePlaced());
  useScreen('administration-groups', model);
  useScreen('administration-confirm', model, !!model.asked);
  return model;
}

export type AdministrationGroups = ReturnType<typeof useAdministrationGroups>;
