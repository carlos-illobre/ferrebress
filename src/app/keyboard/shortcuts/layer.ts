// Los atajos prendidos (00 · R12.2; Zócalo 13 · R3, R4; ADR-040): el motor es el paquete
// @ferrebress/keyboard; acá se le pasan los atajos que declara cada pantalla
// (modules/<module>/shortcuts/), las teclas de arranque de cada módulo (shortcuts/keys.ts) con las de toda
// la aplicación, con lo que eligió la persona encima (R5.7 a R5.9), qué pantalla está arriba y dónde dejar
// las teclas para que la vista las muestre. Cuando cambia lo elegido, se vuelve a prender con el mapa
// nuevo, sin recargar. Al prenderse deja la lista de las acciones con sus nombres para Configuración,
// y la apaga mientras esa lista espera una tecla nueva. Se baja solo con la puerta abierta (index.ts).
import {
  type Choice,
  resolveKeymap,
  type ScreenShortcuts,
  startShortcuts,
} from '@ferrebress/keyboard';
import {
  appKeyNames,
  appKeys,
  capturing,
  followChoices,
  shortcutCatalog,
} from '../../modules/keyboard-shortcuts/index.ts';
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

// Las teclas de cada acción, sin las que quedaron «Sin tecla».
const keymapOf = (choices: readonly Choice[]): Record<string, string> =>
  Object.fromEntries(
    Object.entries(resolveKeymap(defaultKeys, choices)).filter(
      (entry): entry is [string, string] => entry[1] !== null,
    ),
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
  let choices: readonly Choice[] = [];
  const restart = () => {
    stopKeys();
    stopKeys = capturing.get()
      ? () => {}
      : startShortcuts({
          declared,
          keymap: keymapOf(choices),
          topScreen,
          publishHints: (hints) => shortcutHints.set(hints),
        });
  };
  shortcutCatalog.set({ defaults: defaultKeys, names });
  const stopChoices = followChoices((chosen) => {
    choices = chosen;
    restart();
  });
  const stopCapturing = capturing.subscribe(restart);
  return () => {
    stopChoices();
    stopCapturing();
    stopKeys();
    shortcutCatalog.set(undefined);
  };
}
