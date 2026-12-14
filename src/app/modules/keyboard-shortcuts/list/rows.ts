// Los renglones de la lista (21 · R5.1, R6.1): los grupos «Parte · Pantalla» en el orden del
// menú, cada acción con su nombre y su tecla como se dice, y lo que muestra el buscador. Cada renglón
// guarda su texto ya preparado para buscar, así buscar es solo filtrar (meta: menos de 5 ms por tecla).
import { online } from '../../../platform/server/api.ts';
import { plain } from '../../../platform/text.ts';
import { registeredMenu } from '../../frame/index.ts';
import { shortcutCatalog } from '../catalog.ts';
import { keyWords } from '../key-words.ts';
import { changed, type Keymap, type MenuPlace, shortcutMap } from '../rules.ts';
import { listTexts } from '../texts.ts';
import { defaultsNow, keymapNow } from './now.ts';
import type { ListState, ShortcutRow, ShortcutsScreen } from './types.ts';

type Indexed = { row: ShortcutRow; text: string };
export type Built = { groups: { title: string; rows: Indexed[] }[]; anyChanged: boolean };

// Cada pestaña del menú, con su «Parte · Pantalla».
export const menuPlaces = (): MenuPlace[] => {
  const { parts, more } = registeredMenu();
  return [
    ...parts.flatMap((part) =>
      part.tabs.map((tab) => ({ title: `${part.name.long} · ${tab.name.long}`, ...tab })),
    ),
    ...more.flatMap((option) =>
      option.tabs.map((tab) => ({ title: `${listTexts.more} · ${tab.name.long}`, ...tab })),
    ),
  ];
};

function rowOf(
  command: string,
  keymap: Keymap,
  state: ListState,
  names: Readonly<Record<string, string>>,
): Indexed {
  const name = names[command] as string;
  const combo = keymap[command] as string | null;
  const key = combo === null ? null : keyWords(combo).replace(/ 0$/, ` ${listTexts.zero}`);
  const detail = listTexts.details[command];
  const pending = state.pending?.command === command ? state.pending : undefined;
  const row: ShortcutRow = {
    command,
    name,
    ...(detail && { detail }),
    key,
    changed: changed(keymap, defaultsNow(), command),
    restoreTo: listTexts.restoreTo(keyWords(defaultsNow()[command] as string)),
    waiting: state.waiting === command,
    ...(state.note?.command === command && { note: state.note.text }),
    ...(pending && {
      clash: listTexts.clash(keyWords(pending.combo), names[pending.other] as string),
    }),
  };
  return { row, text: plain(`${name}\n${key ?? listTexts.noKey}`) };
}

const titleOf = (places: readonly MenuPlace[], place: number) =>
  places[place]?.title ?? (place < 0 ? listTexts.appGroup : listTexts.otherScreens);

export function buildList(places: readonly MenuPlace[], state: ListState): Built {
  const catalog = shortcutCatalog.get();
  const keymap = keymapNow();
  const groups = catalog
    ? shortcutMap(catalog.defaults, catalog.names, places).map(({ place, commands }) => ({
        title: titleOf(places, place),
        rows: commands.map((command) => rowOf(command, keymap, state, catalog.names)),
      }))
    : [];
  return { groups, anyChanged: groups.some(({ rows }) => rows.some(({ row }) => row.changed)) };
}

export function shownList(built: Built, term: string): ShortcutsScreen {
  const wanted = plain(term.trim());
  const groups = built.groups
    .map(({ title, rows }) => ({
      title,
      rows: rows.filter(({ text }) => text.includes(wanted)).map(({ row }) => row),
    }))
    .filter(({ rows }) => rows.length > 0);
  return {
    groups,
    term,
    offline: !online.get(),
    offlineText: listTexts.offline,
    empty: wanted && groups.length === 0 ? listTexts.nothing(term.trim()) : undefined,
    anyChanged: built.anyChanged,
  };
}
