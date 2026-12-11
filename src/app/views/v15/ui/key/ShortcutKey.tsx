// La letra del atajo de una acción (21 · R3.2; keyboard-shortcuts.md § 7.3): qué tecla tiene cada
// comando lo llena la capa de los atajos (platform/view/shortcut-hints.ts); sin la capa no hay ninguna y
// no se dibuja nada.
import { useShortcutHints } from '../../../../platform/view/shortcut-hints.ts';
import { Key } from './Key.tsx';

export type Shortcut = { screen: string; command: string };

export function ShortcutKey({ screen, command }: Shortcut) {
  return <Key letter={useShortcutHints(screen)[command]} />;
}
