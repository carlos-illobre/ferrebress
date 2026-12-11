// Con qué teclas apretadas se puede armar un atajo elegido (Zócalo 13 · R5.3): con Alt, con Ctrl, con
// Alt y Mayús, con Ctrl y Mayús, o una tecla sola (las de función, F1 a F12, entran ahí). Mayús sola,
// Meta o Ctrl con Alt, no. Vive junto a las reservadas porque la usan igual el servidor, al validar lo
// elegido, y la aplicación, al capturar la tecla.
import { normalizeCombo } from './combo.ts';

const allowedHeld = new Set(['', 'Alt', 'Ctrl', 'Alt+Shift', 'Ctrl+Shift']);

export function allowedShape(combo: string): boolean {
  const normal = normalizeCombo(combo);
  const key = normal.endsWith('+') ? '+' : normal.slice(normal.lastIndexOf('+') + 1);
  return allowedHeld.has(normal.slice(0, normal.length - key.length).replace(/\+$/, ''));
}
