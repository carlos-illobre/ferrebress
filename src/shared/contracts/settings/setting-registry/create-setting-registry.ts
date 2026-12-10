// Junta los ajustes para todos que declara cada módulo en un solo registro (diseño de 06, § 13.2;
// arquitectura, «Los registros»), y falla al arrancar si algo no cierra: una clave repetida, un grupo
// que no existe, un valor de arranque que no cumple su forma o un objeto que acepta claves de más. Es
// genérico: no sabe qué ajustes ni qué grupos hay; se los da el armado.
import type * as z from 'zod/mini';
import type { Need } from '../../can.ts';

export type SettingDef<Id extends string = string> = {
  readonly id: Id;
  readonly group: string;
  readonly name: string;
  // Qué cambia, en una línea (06 · R1.3).
  readonly help: string;
  // La versión simplificada la ve quien entra a Administración; la completa, además, quien tiene
  // «Administración completa» (06 · R23).
  readonly edition: 'simple' | 'full';
  readonly see: Need<string>;
  readonly change: Need<string>;
  // Sin valor de arranque, el ajuste se carga al instalar y mientras falta lee `undefined` (06 · E67).
  readonly initial?: unknown;
  readonly schema: z.ZodMiniType;
  // Pide ver lo que cambia antes de guardar (06 · R2.1).
  readonly confirm?: true;
  // Pide volver a identificarse (06 · R23).
  readonly reauth?: true;
};

// `letter` es la tecla del grupo en la pantalla; el orden de la lista es el orden en que se muestran
// (06 · R1.3). Uno con `listed: false` lo muestra otra pantalla (el de la IA).
export type SettingGroupDef = {
  readonly id: string;
  readonly name: string;
  readonly letter: string;
  readonly listed?: false;
};

const fail = (problem: string): never => {
  throw new Error(`Los ajustes no cierran: ${problem}`);
};

// Un objeto con `strictObject` rechaza las claves que no conoce: lo guardado no lleva nada de más. Se
// mira también lo que hay adentro: los elementos de una lista, los campos de un objeto, lo opcional y
// cada opción de una unión.
type Def = {
  type: string;
  catchall?: z.ZodMiniType;
  element?: z.ZodMiniType;
  shape?: Record<string, z.ZodMiniType>;
  innerType?: z.ZodMiniType;
  options?: z.ZodMiniType[];
};
const insideOf = ({ element, shape, innerType, options }: Def) => [
  ...(element ? [element] : []),
  ...Object.values(shape ?? {}),
  ...(innerType ? [innerType] : []),
  ...(options ?? []),
];
const acceptsExtra = (schema: z.ZodMiniType): boolean => {
  const def = schema._zod.def as Def;
  if (def.type === 'object' && def.catchall?._zod.def.type !== 'never') return true;
  return insideOf(def).some(acceptsExtra);
};

// Los identificadores, sin repetir: falla con el primero repetido.
function unique(ids: readonly string[], says: (id: string) => string): Set<string> {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) fail(says(id));
    seen.add(id);
  }
  return seen;
}

function checkSetting(one: SettingDef, groupIds: ReadonlySet<string>) {
  if (!groupIds.has(one.group)) fail(`«${one.id}» es del grupo «${one.group}», que no está`);
  if ('initial' in one && !one.schema.safeParse(one.initial).success)
    fail(`el valor de arranque de «${one.id}» no vale`);
  if (acceptsExtra(one.schema)) fail(`la forma de «${one.id}» acepta claves de más`);
}

function check(defs: readonly SettingDef[], groups: readonly SettingGroupDef[]) {
  const groupIds = unique(
    groups.map((group) => group.id),
    (id) => `el grupo «${id}» está repetido`,
  );
  unique(
    defs.map((one) => one.id),
    (id) => `«${id}» está repetido`,
  );
  for (const one of defs) checkSetting(one, groupIds);
}

export function createSettingRegistry<const Defs extends readonly SettingDef[]>(
  defs: Defs,
  groups: readonly SettingGroupDef[],
) {
  type Id = Defs[number]['id'];
  check(defs, groups);
  const order = groups.map((group) => group.id);
  const settings = [...defs].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  // En un Map: una clave como `constructor` o `__proto__` no es un ajuste.
  const byId = new Map<string, Defs[number]>(defs.map((one) => [one.id, one]));
  const settingOf = <I extends Id>(id: I) => byId.get(id) as Extract<Defs[number], { id: I }>;
  return {
    groups,
    listedGroups: groups.filter((group) => group.listed !== false),
    settings: settings as Defs[number][],
    settingOf,
    keyOf: (raw: string): Id | undefined => byId.get(raw)?.id,
    initialOf: (id: Id): unknown => settingOf(id).initial,
    // El valor si cumple la forma de su ajuste; `undefined` si no.
    valueOf: (id: Id, raw: unknown): { value: unknown } | undefined => {
      const parsed = settingOf(id).schema.safeParse(raw);
      return parsed.success ? { value: parsed.data } : undefined;
    },
  };
}

export type SettingRegistry<Defs extends readonly SettingDef[]> = ReturnType<
  typeof createSettingRegistry<Defs>
>;
