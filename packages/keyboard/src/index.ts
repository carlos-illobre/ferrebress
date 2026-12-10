// El teclado de una aplicación web, en dos capas independientes: la navegación y los atajos. Ver
// README.md.
export { startNavigation } from './navigation/navigation.ts';
export { comboOf, normalizeCombo, shownKey } from './shortcuts/combo.ts';
export {
  type Action,
  type Command,
  defineShortcuts,
  type ScreenShortcuts,
} from './shortcuts/define.ts';
export { type Choice, type ResolvedKeymap, resolveKeymap } from './shortcuts/keymap.ts';
export { type ReservedKind, reservedKind } from './shortcuts/reserved.ts';
export {
  hintsOf,
  type ShortcutHints,
  type ShortcutsSetup,
  startShortcuts,
} from './shortcuts/shortcuts.ts';
