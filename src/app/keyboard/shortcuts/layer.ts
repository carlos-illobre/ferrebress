// Los atajos prendidos (00 · R12.2; Zócalo 13 · R3, R4; ADR-040): el motor es el paquete
// @ferrebress/keyboard; acá se le pasan los atajos que declara cada pantalla
// (modules/<module>/shortcuts/), las teclas de arranque de cada módulo (shortcuts/keys.ts) con las de toda
// la aplicación, con lo que eligió la persona encima (R5.7 a R5.9), qué pantalla está arriba y dónde dejar
// las teclas para que la vista las muestre. Cuando cambia lo elegido, se vuelve a prender con el mapa
// nuevo, sin recargar. Al prenderse deja la lista de las acciones con sus nombres para Configuración y
// las teclas de la persona para las ayudas y el manual (ADR-041), y mientras esa lista espera una tecla
// nueva apaga los atajos y le pasa la tecla apretada (capture.ts). Se baja solo con la puerta abierta
// (index.ts).
import {
  type ResolvedKeymap,
  resolveKeymap,
  type ScreenShortcuts,
  startShortcuts,
} from '@ferrebress/keyboard';
import { defaultKeys } from '../../modules/keyboard-shortcuts/defaults.ts';
import {
  appKeyNames,
  appKeys,
  capturing,
  followChoices,
  keyResolver,
  resolverOf,
  shortcutCatalog,
} from '../../modules/keyboard-shortcuts/index.ts';
import { topScreen } from '../../platform/screens.ts';
import { shortcutHints } from '../../platform/view/shortcut-hints.ts';
import { captureKeys } from './capture.ts';

export const declared = Object.values(
  import.meta.glob<{ shortcuts: ScreenShortcuts }>(
    ['../../modules/*/shortcuts/*.ts', '!**/keys.ts', '!**/*.test.ts'],
    { eager: true },
  ),
).map((file) => file.shortcuts);

// Las teclas de cada acción, sin las que quedaron «Sin tecla».
const keymapOf = (resolved: ResolvedKeymap): Record<string, string> =>
  Object.fromEntries(
    Object.entries(resolved).filter((entry): entry is [string, string] => entry[1] !== null),
  );

// El nombre de cada acción, para la lista: el de su botón; las de toda la aplicación, el de texts.ts.
const names: Record<string, string> = Object.assign(
  Object.fromEntries(Object.entries(appKeyNames).map(([id, name]) => [`app.${id}`, name])),
  ...declared.map(({ screen, names: own }) =>
    Object.fromEntries(Object.entries(own).map(([id, name]) => [`${screen}.${id}`, name])),
  ),
);

export function start(): () => void {
  let stopKeys = () => {};
  let resolved: ResolvedKeymap = {};
  const restart = () => {
    stopKeys();
    stopKeys = capturing.get()
      ? () => {}
      : startShortcuts({
          declared,
          keymap: keymapOf(resolved),
          topScreen,
          publishHints: (hints) => shortcutHints.set(hints),
        });
  };
  shortcutCatalog.set({ defaults: defaultKeys, names });
  const stopChoices = followChoices((chosen) => {
    resolved = resolveKeymap(defaultKeys, chosen);
    keyResolver.set(resolverOf(resolved));
    restart();
  });
  const stopCapturing = capturing.subscribe(restart);
  const stopCapture = captureKeys();
  return () => {
    stopChoices();
    stopCapturing();
    stopCapture();
    stopKeys();
    shortcutCatalog.set(undefined);
    keyResolver.set(undefined);
  };
}
