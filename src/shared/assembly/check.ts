// El control de lo que junta el armado compartido (assembly.md § 4; ADR-042): corre al arrancar cada lado
// y en una prueba, así un registro mal escrito detiene el arranque en lugar de llegar a una persona. El
// catálogo de permisos ya se controla al armarse (ADR-027); acá, los roles fijos y la cabecera. El error
// dice el registro y el módulo.
import { headerLetters, joinLetters, ownLetters } from '../contracts/header/header-fields.ts';
import type { HeaderFieldDef } from './header-fields.ts';

type Registries = {
  readonly catalog: { readonly permissions: readonly { id: string; superadmin?: boolean }[] };
  readonly fixedRoles: readonly { key: string; permissions: readonly string[] }[];
  readonly headerFields: readonly HeaderFieldDef[];
};

// Las claves de los roles fijos que pone users (genéricos).
const usersRoleKeys = ['superadmin', 'admin'];

const fail = (registry: string, owner: string, problem: string): never => {
  throw new Error(`El armado no cierra: ${registry} de «${owner}»: ${problem}`);
};

// Los permisos que pide, como lista, para ver que existan.
const namedIn = (need: HeaderFieldDef['need']): readonly string[] =>
  need === 'session'
    ? []
    : typeof need === 'string'
      ? [need]
      : [...(need.all ?? []), ...(need.any ?? [])];

// Cada permiso, y si es solo del Superadministrador.
type Known = ReadonlyMap<string, boolean>;

// Cada rol fijo con su clave, una vez, y con permisos que existen y no son del Superadministrador.
function checkFixedRoles(known: Known, fixedRoles: Registries['fixedRoles']) {
  const keys = new Set(usersRoleKeys);
  for (const role of fixedRoles) {
    if (keys.has(role.key)) fail('los roles fijos', role.key, 'la clave está dos veces');
    keys.add(role.key);
    const missing = role.permissions.find((id) => !known.has(id));
    if (missing) fail('los roles fijos', role.key, `«${missing}» no es un permiso`);
    const only = role.permissions.find((id) => known.get(id));
    if (only) fail('los roles fijos', role.key, `«${only}» es solo del Superadministrador`);
  }
}

// Cada letra libre (ni de la cabecera misma ni ya usada), y lo que pide, permisos que existen.
function checkHeaderFields(known: Known, headerFields: Registries['headerFields']) {
  let letters = joinLetters(Object.values(headerLetters));
  for (const field of headerFields) {
    if (ownLetters.has(field.letter))
      fail('la cabecera', field.owner, `«${field.letter}» es de la cabecera misma`);
    try {
      letters = joinLetters(letters, [field.letter]);
    } catch (error) {
      fail('la cabecera', field.owner, (error as Error).message);
    }
    const missing = namedIn(field.need).find((id) => !known.has(id));
    if (missing) fail('la cabecera', field.owner, `«${missing}» no es un permiso`);
  }
}

export function checkRegistries({ catalog, fixedRoles, headerFields }: Registries): void {
  const known = new Map(catalog.permissions.map((one) => [one.id, one.superadmin === true]));
  checkFixedRoles(known, fixedRoles);
  checkHeaderFields(known, headerFields);
}
