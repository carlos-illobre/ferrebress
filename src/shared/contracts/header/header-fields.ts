// Las letras genéricas de la cabecera X-Ferrebress, en una sola lista (ADR-033): cada campo es una letra,
// nunca el nombre de un módulo, para que la cabecera pese poco. Las de la ferretería (`d`, `s`, `o`)
// están en su armado; las dos listas se juntan con `joinLetters`, que no deja repetir una. Qué cuenta
// cada letra y con qué permiso lo fija el diseño de su dueño (diseño del marco, § 5).
export const headerLetters = {
  // Las de la cabecera misma. La hora va aparte, en X-Ferrebress-Time, pero su letra no se le da a
  // nadie: a una aplicación de antes de la hora aparte, el servidor se la sigue mandando con la hora
  // (`timeApartSince`).
  version: 'v',
  time: 't',
  environment: 'e',
  permissions: 'p',
  // Las que suma cada módulo genérico.
  anomalies: 'a',
  offlineHours: 'h',
  deviceLink: 'l',
  shortcuts: 'k',
  tickets: 'n',
  mcp: 'm',
  offline: 'w',
} as const;

// Las que usa la cabecera misma: ningún módulo las suma.
export const ownLetters: ReadonlySet<string> = new Set([
  headerLetters.version,
  headerLetters.time,
  headerLetters.environment,
  headerLetters.permissions,
]);

export const fieldLetter = /^[a-z]$/;

// Junta las listas de letras; el arranque falla si una se repite o no es una letra.
export function joinLetters(...lists: readonly (readonly string[])[]): string[] {
  const joined = new Set<string>();
  for (const letter of lists.flat()) {
    if (!fieldLetter.test(letter)) throw new Error(`«${letter}» no es una letra de la cabecera`);
    if (joined.has(letter)) throw new Error(`La letra «${letter}» está dos veces en la cabecera`);
    joined.add(letter);
  }
  return [...joined];
}
