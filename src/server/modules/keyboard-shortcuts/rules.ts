// Lo que controla el servidor de los atajos elegidos (diseño de keyboard-shortcuts, § 3), sin
// tecnología: cada acción con forma de identificador, cada tecla escrita como la deja `normalizeCombo`
// y fuera de las reservadas, armada con las teclas que se pueden elegir (Zócalo 13 · R5.3; las dos, lo
// mismo que usa la aplicación), y ninguna acción dos veces. Que dos acciones de una pantalla compartan
// tecla no se controla acá: depende del mapa de la versión.
import { allowedShape, normalizeCombo, reservedKind } from '@ferrebress/keyboard/combos';
import { permissionsHash } from '@ferrebress/shared/contracts/can';
import type { ShortcutChoice } from '@ferrebress/shared/contracts/keyboard-shortcuts';

const command = /^[a-z0-9-]+(\.[a-zA-Z0-9-]+)+$/;

const validCombo = (combo: string | null) =>
  combo === null ||
  (combo === normalizeCombo(combo) && reservedKind(combo) === null && allowedShape(combo));

// El primer renglón que no sirve; si sirven todos, ninguno.
export function invalidRow(choices: readonly ShortcutChoice[]): number | undefined {
  const seen = new Set<string>();
  const index = choices.findIndex((choice) => {
    const repeated = seen.has(choice.command);
    seen.add(choice.command);
    return repeated || !command.test(choice.command) || !validCombo(choice.combo);
  });
  return index === -1 ? undefined : index;
}

// El orden en que se contestan, letra por letra: se ordena acá y no en la base, porque la base ordena
// con el idioma de su intercalación y `GET` y `PUT` tienen que dar el mismo.
export const byCommand = (choices: readonly ShortcutChoice[]): ShortcutChoice[] =>
  choices.toSorted((a, b) => (a.command < b.command ? -1 : 1));

// La huella de lo elegido para el campo `k`: el FNV-1a de las filas ordenadas, como la de los permisos.
export const choicesHash = (choices: readonly ShortcutChoice[]): string =>
  permissionsHash(choices.map((choice) => `${choice.command}=${choice.combo ?? ''}`));
