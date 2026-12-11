// Las reglas de la lista de Configuración → Atajos de teclado (Zócalo 13 · R5, R6.1; diseño de
// keyboard-shortcuts, § 7.5), sin tecnología: cómo se agrupa la lista en el orden del menú, con quién
// choca una tecla (la misma pantalla o las de toda la aplicación, nunca otra pantalla) y cómo queda lo
// elegido al poner, cambiar de lugar o volver a como viene. Lo elegido es solo lo que se aparta del
// arranque: volver a como viene saca el renglón.
import { allowedShape, type ReservedKind, reservedKind } from '@ferrebress/keyboard/combos';
import type { ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';

export type Defaults = Readonly<Record<string, string>>;
export type Keymap = Readonly<Record<string, string | null>>;
// Una pestaña del menú, con su título «Parte · Pantalla» y los prefijos de sus pantallas.
export type MenuPlace = { title: string; screens: readonly string[] };

export const appWide = 'app';
export const screenOf = (command: string) => command.slice(0, command.lastIndexOf('.'));

// La pestaña de una pantalla: la del prefijo más largo que la empieza; ninguna, si no está en el menú.
function placeOf(screen: string, places: readonly MenuPlace[]): number {
  let found = -1;
  let longest = -1;
  places.forEach((place, at) => {
    for (const prefix of place.screens)
      if (screen.startsWith(prefix) && prefix.length > longest)
        [found, longest] = [at, prefix.length];
  });
  return found;
}

// Las acciones con nombre, en grupos: primero las de toda la aplicación, después cada pestaña en el
// orden del menú y al final las pantallas que no están en él. Dentro de cada grupo, en el orden de
// arranque.
export function shortcutMap(
  defaults: Defaults,
  names: Readonly<Record<string, string>>,
  places: readonly MenuPlace[],
): { place: number; commands: string[] }[] {
  const groups = new Map<number, string[]>();
  const last = places.length;
  for (const command of Object.keys(defaults)) {
    if (!(command in names)) continue;
    const screen = screenOf(command);
    const found = screen === appWide ? -1 : placeOf(screen, places);
    const place = screen !== appWide && found === -1 ? last : found;
    groups.set(place, [...(groups.get(place) ?? []), command]);
  }
  return [...groups]
    .sort(([one], [other]) => one - other)
    .map(([place, commands]) => ({ place, commands }));
}

// La otra acción que ya usa esa tecla donde choca (R5.4, R3.3): la misma pantalla o las de toda la
// aplicación; si esta es de toda la aplicación, cualquiera.
export function clash(keymap: Keymap, command: string, combo: string): string | undefined {
  const screen = screenOf(command);
  return Object.keys(keymap).find((other) => {
    const where = screenOf(other);
    return (
      other !== command &&
      keymap[other] === combo &&
      (screen === appWide || where === appWide || where === screen)
    );
  });
}

// Qué pasa con la tecla apretada mientras se espera: si la toma el navegador o es de moverse, por qué no
// se elige (R5.5); si no se arma con las teclas que se pueden elegir (R5.3), se sigue esperando; si no,
// se elige.
export function pressedOutcome(combo: string): ReservedKind | 'wait' | 'take' {
  return reservedKind(combo) ?? (allowedShape(combo) ? 'take' : 'wait');
}

// Lo elegido con una tecla nueva para una acción: si es la de arranque, sale de la lista.
export function choose(
  choices: readonly ShortcutChoice[],
  defaults: Defaults,
  command: string,
  combo: string | null,
): ShortcutChoice[] {
  const others = choices.filter((choice) => choice.command !== command);
  const next = combo === defaults[command] ? others : [...others, { command, combo }];
  return next.sort(
    (one, other) => Number(one.command > other.command) - Number(one.command < other.command),
  );
}

// «Cambiarlas de lugar» (R5.4): esta toma la tecla nueva y la otra, la que tenía esta.
export function swap(
  choices: readonly ShortcutChoice[],
  defaults: Defaults,
  keymap: Keymap,
  change: { command: string; combo: string; other: string },
): ShortcutChoice[] {
  const given = choose(choices, defaults, change.other, keymap[change.command] as string | null);
  return choose(given, defaults, change.command, change.combo);
}

// Si una acción se aparta de la de arranque, también cuando quedó «Sin tecla».
export const changed = (keymap: Keymap, defaults: Defaults, command: string) =>
  keymap[command] !== defaults[command];
