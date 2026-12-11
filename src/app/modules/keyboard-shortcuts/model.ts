// El modelo de Configuración → Atajos de teclado (21 · R5, R6.1; diseño de keyboard-shortcuts,
// § 7.5), lo único que usa su vista (ADR-019): la lista en el orden del menú con su buscador, esperar la
// tecla nueva, lo que no se puede elegir, lo que choca con «Cambiarlas de lugar» o «Cancelar», y
// «Volver a como viene» de una y de todas, con «Deshacer». Sin «Guardar»: cada cambio vale en el
// momento (la capa vuelve a prender los atajos con lo elegido) y se manda (list/send.ts). Sin conexión
// no se cambia nada (R5.8).
import { useEffect, useMemo } from 'preact/hooks';
import { online } from '../../platform/server/api.ts';
import { createStore, useStore } from '../../platform/store.ts';
import { notify } from '../../platform/view/notify.ts';
import { capturing, shortcutCatalog } from './catalog.ts';
import { myChoices } from './choices/mine.ts';
import { canChange, choicesNow, defaultsNow, keymapNow } from './list/now.ts';
import { buildList, menuPlaces, shownList } from './list/rows.ts';
import { sendChoices } from './list/send.ts';
import type { Change, ListState, ShortcutsScreen } from './list/types.ts';
import { choose, clash, pressedOutcome, swap } from './rules.ts';
import { keyboardShortcutsSettings } from './settings.ts';
import { listTexts } from './texts.ts';

export type { ShortcutGroup, ShortcutRow, ShortcutsScreen } from './list/types.ts';
export { registerShortcutsSection } from './section.ts';
export { listTexts } from './texts.ts';

class ShortcutsList {
  private readonly places = menuPlaces();
  private readonly state: ListState = { term: '' };
  private built = buildList(this.places, this.state);
  readonly screen = createStore<ShortcutsScreen>(shownList(this.built, ''));
  private readonly stops = [shortcutCatalog, myChoices, online].map((store) =>
    store.subscribe(() => this.rebuild()),
  );

  private rebuild() {
    this.built = buildList(this.places, this.state);
    this.screen.set(shownList(this.built, this.state.term));
  }

  private stopWaiting() {
    this.state.waiting = undefined;
    capturing.set(undefined);
  }

  // Elegir una tecla, o volver a la de arranque: si ya la usa otra donde choca, pregunta (R5.4, R5.6).
  private give(command: string, combo: string) {
    const other = clash(keymapNow(), command, combo);
    if (other) this.state.pending = { command, combo, other };
    else void sendChoices(choose(choicesNow(), defaultsNow(), command, combo));
  }

  // La combinación apretada mientras espera, que le pasa la capa de los atajos (catalog.ts).
  private readonly pressed = (combo: string) => {
    const outcome = pressedOutcome(combo);
    if (outcome === 'wait') return;
    const command = this.state.waiting as string;
    this.stopWaiting();
    if (outcome !== 'take') this.state.note = { command, text: listTexts[outcome] };
    else if (keymapNow()[command] !== combo) this.give(command, combo);
    this.rebuild();
  };

  readonly search = (term: string) => {
    this.state.term = term;
    this.screen.set(shownList(this.built, term));
  };

  // Tocar un renglón espera su tecla nueva (R5.1); tocarlo otra vez deja de esperar.
  readonly wait = (command: string) => {
    if (!canChange()) return;
    const again = this.state.waiting === command;
    this.stopWaiting();
    Object.assign(this.state, { note: undefined, pending: undefined });
    if (!again) {
      this.state.waiting = command;
      capturing.set(this.pressed);
    }
    this.rebuild();
  };

  readonly swap = () => {
    const change = this.state.pending as Change;
    this.state.pending = undefined;
    void sendChoices(swap(choicesNow(), defaultsNow(), keymapNow(), change));
    this.rebuild();
  };

  readonly cancel = () => {
    this.state.pending = undefined;
    this.rebuild();
  };

  readonly restore = (command: string) => {
    if (!canChange()) return;
    this.state.note = undefined;
    this.give(command, defaultsNow()[command] as string);
    this.rebuild();
  };

  readonly restoreAll = () => {
    if (!canChange()) return;
    const before = choicesNow();
    void sendChoices([]);
    notify(listTexts.restoredAll, 'rotate-ccw', {
      label: listTexts.undo,
      ms: keyboardShortcutsSettings.undoMs,
      run: () => void sendChoices([...before]),
    });
  };

  readonly stop = () => {
    this.stopWaiting();
    for (const stop of this.stops) stop();
  };
}

export type ShortcutsModel = Pick<
  ShortcutsList,
  'screen' | 'search' | 'wait' | 'swap' | 'cancel' | 'restore' | 'restoreAll' | 'stop'
>;

export const keyboardShortcutsModel = (): ShortcutsModel => new ShortcutsList();

// El gancho de la vista: el modelo mientras la pantalla está abierta, con lo que muestra.
export function useKeyboardShortcuts(): ShortcutsScreen & Omit<ShortcutsModel, 'screen' | 'stop'> {
  const model = useMemo(keyboardShortcutsModel, []);
  useEffect(() => model.stop, [model]);
  return { ...useStore(model.screen), ...model };
}
