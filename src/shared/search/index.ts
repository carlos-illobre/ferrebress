// El índice para buscar productos (07 · R3; ADR-022), en memoria y sin nada del servidor: en 15b sirve
// también en el celular sin conexión. Tiene dos partes: uno armado, grande, que no cambia (built.ts), y
// otro chico con lo que cambió después; buscar junta lo de los dos, en orden. Cuando lo cambiado crece,
// el grande se vuelve a armar de a pedazos, sin frenar a quien busca; mientras tanto, con muchos
// cambios juntos (una lista grande), se busca en el de antes hasta que esté.
import { searchKey } from '../text/search-key.ts';
import {
  type Built,
  build,
  buildInSteps,
  codedBuilt,
  type Hit,
  keyOf,
  type Partial,
  type Query,
  type SearchDoc,
  searchBuilt,
} from './built.ts';

export type { Query, SearchDoc } from './built.ts';

// Los encontrados en orden; los números, de todo el catálogo o de la marca elegida (07 · E16); y
// cuántos tienen entero el código buscado, sin mirar los filtros, con el producto si es uno solo
// (07 · R7.5, R7.6).
export type Found = {
  ids: string[];
  total: number;
  noPrice: number;
  noPhoto: number;
  byCode: number;
  byCodeId?: string;
};

export type IndexOptions = {
  // Desde cuántos cambiados se vuelve a armar el grande.
  changedMax?: number;
  // Cómo se cede el turno entre pedazos al armarlo.
  pause?: () => Promise<void>;
};

const empty = build([]);

// Cuánto se busca el último que se vio, antes y después de donde estaba (dos páginas).
const nearRows = 100;

// Junta dos listas en orden por su clave.
function merged(a: Hit[], b: Hit[]): Hit[] {
  if (b.length === 0) return a;
  const out: Hit[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const takeA = j >= b.length || (i < a.length && (a[i] as Hit).key < (b[j] as Hit).key);
    out.push((takeA ? a[i++] : b[j++]) as Hit);
  }
  return out;
}

// Cuántos tienen el código, con el producto si es uno solo.
const codedOf = (coded: readonly string[]) => ({
  byCode: coded.length,
  ...(coded.length === 1 && { byCodeId: coded[0] as string }),
});

function together(main: Partial, changed: Partial): Found {
  const coded = [...main.coded, ...changed.coded];
  return {
    ids: main.groups.flatMap((group, i) =>
      merged(group, changed.groups[i] as Hit[]).map((h) => h.id),
    ),
    total: main.total + changed.total,
    noPrice: main.noPrice + changed.noPrice,
    noPhoto: main.noPhoto + changed.noPhoto,
    ...codedOf(coded),
  };
}

type Brand = { key: string; name: string };

// Las marcas, una vez cada una, en orden por su clave (sin acentos ni mayúsculas).
function brandsOf(docs: Iterable<SearchDoc>): Brand[] {
  const names = new Map<string, string>();
  for (const doc of docs)
    if (doc.brand !== null && !names.has(searchKey(doc.brand)))
      names.set(searchKey(doc.brand), doc.brand);
  return [...names.keys()].sort().map((key) => ({ key, name: names.get(key) as string }));
}

// Las que empiezan con `prefix`, por búsqueda binaria.
function brandsStarting(all: readonly Brand[], prefix: string, max: number): string[] {
  const key = searchKey(prefix);
  let low = 0;
  let high = all.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((all[middle] as Brand).key < key) low = middle + 1;
    else high = middle;
  }
  const found: string[] = [];
  for (let i = low; i < all.length && found.length < max; i++) {
    const brand = all[i] as Brand;
    if (!brand.key.startsWith(key)) break;
    found.push(brand.name);
  }
  return found;
}

// Si un cambio cambia las marcas: un producto que se va con marca, o uno con otra marca.
const brandChanged = (before: SearchDoc | undefined, after: SearchDoc | null) =>
  (before?.brand ?? null) !== (after?.brand ?? null);

// El grande, el chico con lo cambiado y cómo se vuelve a armar el grande.
function createParts(docs: Map<string, SearchDoc>, changedMax: number, pause: () => Promise<void>) {
  let main: Built = build([...docs.values()]);
  // Lo cambiado desde que se armó el grande (`null`, ya no está), y lo cambiado desde que se empezó a
  // armar el siguiente.
  let changed = new Map<string, SearchDoc | null>();
  let sinceRebuild: Map<string, SearchDoc | null> | undefined;
  let small: Built = empty;
  let skip: Uint8Array | undefined;
  let rebuilding: Promise<void> = Promise.resolve();

  // El chico y qué productos del grande ya no valen, con lo cambiado.
  const refreshSmall = () => {
    small = build([...changed.values()].filter((doc) => doc !== null));
    skip = new Uint8Array(main.ids.length);
    for (const id of changed.keys()) {
      const ord = main.ordOf.get(id);
      if (ord !== undefined) skip[ord] = 1;
    }
  };
  const fresh = () => changed.size <= changedMax;
  // Mientras lo cambiado mientras se armaba siga siendo mucho, se vuelve a armar.
  const rebuild = async () => {
    do {
      sinceRebuild = new Map();
      // Lo de quien lo pidió termina primero.
      await pause();
      main = await buildInSteps([...docs.values()], pause);
      changed = sinceRebuild;
      sinceRebuild = undefined;
    } while (!fresh());
    refreshSmall();
  };
  return {
    // Dónde se busca: el grande, salvo lo cambiado, y el chico; con muchos cambios, solo el grande.
    now: (): Now => (fresh() ? { main, skip, small } : { main, skip: undefined, small: empty }),
    note(id: string, doc: SearchDoc | null) {
      changed.set(id, doc);
      sinceRebuild?.set(id, doc);
    },
    // Después de anotar: el chico de nuevo o, con muchos cambios, el grande de a pedazos.
    noted() {
      if (fresh()) refreshSmall();
      else if (!sinceRebuild) rebuilding = rebuild();
    },
    settled: (): Promise<void> => rebuilding,
  };
}

// El lugar que sigue al último que se vio, si está cerca de donde estaba.
function nearPosition(ids: readonly string[], last: { id: string; at: number }) {
  const end = Math.min(ids.length, last.at + nearRows);
  for (let at = Math.max(0, last.at - nearRows); at < end; at++)
    if (ids[at] === last.id) return at + 1;
  return undefined;
}

// En una lista en orden por la clave, el primero que va después de `key`, con una búsqueda binaria.
// Uno que se dio de baja desde la búsqueda cuenta como de antes: no se repite ninguno.
function firstAfter(ids: readonly string[], key: string, docs: Map<string, SearchDoc>) {
  let low = 0;
  let high = ids.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    const other = docs.get(ids[middle] as string);
    if (!other || keyOf(other) <= key) low = middle + 1;
    else high = middle;
  }
  return low;
}

type Now = { main: Built; skip: Uint8Array | undefined; small: Built };

const searchIn = ({ main, skip, small }: Now, query: Query): Found =>
  together(searchBuilt(main, query, skip), searchBuilt(small, query));

const codedIn = ({ main, skip, small }: Now, text: string): Pick<Found, 'byCode' | 'byCodeId'> =>
  codedOf([...codedBuilt(main, text, skip), ...codedBuilt(small, text)]);

export function createSearchIndex(initial: readonly SearchDoc[] = [], options: IndexOptions = {}) {
  const { changedMax = 2000, pause = () => new Promise<void>((done) => setTimeout(done, 0)) } =
    options;
  const docs = new Map(initial.map((doc) => [doc.id, doc]));
  const parts = createParts(docs, changedMax, pause);
  let brands: Brand[] | undefined;
  return {
    search: (query: Query): Found => searchIn(parts.now(), query),
    // Solo cuántos tienen entero el código escrito, sin buscar lo demás.
    byCode: (text: string) => codedIn(parts.now(), text),
    // Las marcas que empiezan con lo escrito, como mucho `max`; sin nada escrito, las primeras.
    brands(prefix = '', max = Number.POSITIVE_INFINITY): string[] {
      brands ??= brandsOf(docs.values());
      return brandsStarting(brands, prefix, max);
    },
    // Dónde sigue una lista después del último que se vio (`last`, que estaba en la posición `at`):
    // el que le sigue, buscado cerca de donde estaba; si ya no está ahí y la lista va en orden
    // alfabético (sin nada escrito), el primero que va después de él; si no, desde la misma
    // posición. Nunca recorre la lista entera: lo pide cualquiera con sesión.
    positionAfter(
      ids: readonly string[],
      last: { id: string; at: number },
      sorted: boolean,
    ): number {
      const doc = docs.get(last.id);
      const far = sorted && doc ? firstAfter(ids, keyOf(doc), docs) : Math.min(last.at, ids.length);
      return nearPosition(ids, last) ?? far;
    },
    size: (): number => docs.size,
    // Productos nuevos o cambiados, y los que ya no están (dados de baja).
    replace(updated: readonly SearchDoc[], gone: readonly string[]): void {
      for (const id of gone) {
        if (brandChanged(docs.get(id), null)) brands = undefined;
        docs.delete(id);
        parts.note(id, null);
      }
      for (const doc of updated) {
        if (brandChanged(docs.get(doc.id), doc)) brands = undefined;
        docs.set(doc.id, doc);
        parts.note(doc.id, doc);
      }
      parts.noted();
    },
    // Espera que termine de armarse el grande, si se está armando.
    settled: (): Promise<void> => parts.settled(),
  };
}

export type SearchIndex = ReturnType<typeof createSearchIndex>;
