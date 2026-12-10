// La tecla de un atajo, sobre su botón, mientras se aprieta Alt (Zócalo 13 · R3.2; keyboard-shortcuts.md
// § 7.3). Qué tecla tiene cada comando lo llena la capa de los atajos (platform/view/shortcut-hints.ts);
// sin la capa no hay ninguna y no se dibuja nada. Va en la esquina, encima: no cambia el ancho del botón.
import { useShortcutHints } from '../../../../platform/view/shortcut-hints.ts';
import './key-hint.css';

export function KeyHint({ screen, command }: { screen: string; command: string }) {
  const key = useShortcutHints(screen)[command];
  if (!key) return null;
  return <kbd class="key-hint">{key}</kbd>;
}
