// Los atajos de cada acción, resueltos: los de arranque de la versión con lo que eligió la persona
// encima (Zócalo 13 · R5.9). Lo que no se tocó sigue al arranque; si una tecla elegida choca con la
// de arranque de otra acción, gana la elegida y la otra queda «Sin tecla» (nulo). Sin conocer las
// pantallas: una acción es «<pantalla>.<comando>», y las «app.*» valen en toda la aplicación.
export type Choice = { command: string; combo: string | null };
export type ResolvedKeymap = Record<string, string | null>;

const appWide = 'app';
const screenOf = (command: string) => command.slice(0, command.lastIndexOf('.'));

// Las teclas ya tomadas por lo elegido, con las pantallas que las tomaron.
class Taken {
  private readonly screens = new Map<string, Set<string>>();

  // Dos acciones chocan si son de la misma pantalla o alguna es de toda la aplicación.
  clashes(combo: string, screen: string): boolean {
    const owners = this.screens.get(combo);
    return !!owners && (screen === appWide || owners.has(screen) || owners.has(appWide));
  }

  add(combo: string, screen: string) {
    this.screens.set(combo, (this.screens.get(combo) ?? new Set()).add(screen));
  }
}

export function resolveKeymap(
  defaults: Readonly<Record<string, string>>,
  choices: readonly Choice[],
): ResolvedKeymap {
  const keymap: ResolvedKeymap = { ...defaults };
  const taken = new Taken();
  const chosen = new Set<string>();
  for (const { command, combo } of choices) {
    if (!(command in defaults) || chosen.has(command)) continue;
    chosen.add(command);
    const screen = screenOf(command);
    if (combo === null || taken.clashes(combo, screen)) {
      keymap[command] = null;
    } else {
      keymap[command] = combo;
      taken.add(combo, screen);
    }
  }
  for (const [command, combo] of Object.entries(defaults)) {
    if (!chosen.has(command) && taken.clashes(combo, screenOf(command))) keymap[command] = null;
  }
  return keymap;
}
