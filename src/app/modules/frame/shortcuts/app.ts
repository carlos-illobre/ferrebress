// Los atajos que valen en toda la aplicación (Zócalo 13 · R3.5), los del marco: el modo claro u oscuro,
// como el sol y la luna (00 · R11.2), y el ojo que tapa los importes (00 · R1.13). Escanear lo hace la
// pantalla de arriba con su «scan»; donde ninguna lo ofrece, la tecla sigue de largo. «Avisar» llega
// con tickets (tickets.md § 10): hasta entonces tampoco hace nada. Sus teclas, en
// keyboard-shortcuts/app-keys.ts.
import { defineShortcuts } from '@ferrebress/keyboard';
import { toggleMode } from '../../../platform/appearance/theme.ts';
import { appKeyNames } from '../../keyboard-shortcuts/index.ts';
import { toggleEye } from '../eye.ts';

export const shortcuts = defineShortcuts('app', {
  mode: { run: toggleMode, name: appKeyNames.mode },
  amounts: { run: toggleEye, name: appKeyNames.amounts },
  scan: { run: () => false, name: appKeyNames.scan },
  report: { run: () => false, name: appKeyNames.report },
});
