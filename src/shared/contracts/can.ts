// Si la persona puede, y la huella de sus permisos (02 · R7.7, R7.8). Lo que pide permisos se escribe
// siempre con la misma forma, `Need` (ADR-027): el menú, las rutas, los registros, los temas y los
// modelos. Sin la lista de permisos: el marco y el arranque de la aplicación los usan sin bajarla.
import type { PermissionId } from './permissions/permission-catalog/provided-catalog.ts';

// Un permiso, o una condición: todos los de `all` y, si hay `any`, alguno de ellos. Una lista vacía no
// pide nada. El tipo de los identificadores es el de la ferretería; el catálogo de permisos (ADR-027)
// abre `Need<string>` para lo genérico.
export type Need<Id extends string = PermissionId> =
  | Id
  | { all?: readonly Id[]; any?: readonly Id[] };

type Person = { permissions: readonly string[] } | undefined;

const conditionOf = <Id extends string>(need: Need<Id>) =>
  typeof need === 'string'
    ? { all: [need], any: [] }
    : { all: need.all ?? [], any: need.any ?? [] };

// Lo que le falta para cumplir: el primero de `all` que no tiene o, si están todos, el primero de
// `any` cuando no tiene ninguno. Lo nombra «Sin permiso».
export function missingPermission(person: Person, need: Need): PermissionId | undefined {
  const has = (id: PermissionId) => person?.permissions.includes(id) ?? false;
  const { all, any } = conditionOf(need);
  return all.find((id) => !has(id)) ?? (any.length > 0 && !any.some(has) ? any[0] : undefined);
}

// Si la persona puede: la usan el marco y las pantallas para mostrar solo lo permitido (R7.7). Sin
// persona, nunca.
export const can = (person: Person, need: Need): boolean =>
  person !== undefined && missingPermission(person, need) === undefined;

// La huella de los permisos de alguien (8 letras): la lleva la cabecera de cada respuesta, y la
// aplicación la compara con la de la persona que tiene para saber que cambiaron (R7.8). FNV-1a.
export function permissionsHash(ids: readonly string[]): string {
  let hash = 0x811c9dc5;
  for (const char of [...ids].sort().join(',')) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
