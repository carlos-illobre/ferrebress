// Los atajos prendidos (00 · R12.2; Zócalo 13 · R3, R4; ADR-040): el motor es el paquete
// @ferrebress/keyboard; acá se le pasan los atajos que declara cada pantalla
// (modules/<module>/shortcuts/), las teclas de arranque de cada módulo (shortcuts/keys.ts) con las de toda
// la aplicación, qué pantalla está arriba y dónde dejar las teclas para que la vista las muestre. Se baja
// solo con la puerta abierta (index.ts).
import { type ScreenShortcuts, startShortcuts } from '@ferrebress/keyboard';
import { appKeys } from '../../modules/keyboard-shortcuts/index.ts';
import { topScreen } from '../../platform/screens.ts';
import { shortcutHints } from '../../platform/view/shortcut-hints.ts';

export const declared = Object.values(
  import.meta.glob<{ shortcuts: ScreenShortcuts }>(
    ['../../modules/*/shortcuts/*.ts', '!**/keys.ts', '!**/*.test.ts'],
    { eager: true },
  ),
).map((file) => file.shortcuts);

// Las teclas de arranque de cada pantalla, cada módulo las suyas, y las de toda la aplicación.
export const defaultKeys: Readonly<Record<string, string>> = Object.assign(
  {},
  appKeys,
  ...Object.values(
    import.meta.glob<{ keys: Record<string, string> }>('../../modules/*/shortcuts/keys.ts', {
      eager: true,
    }),
  ).map((file) => file.keys),
);

export const start = () =>
  startShortcuts({
    declared,
    keymap: defaultKeys,
    topScreen,
    publishHints: (hints) => shortcutHints.set(hints),
  });
