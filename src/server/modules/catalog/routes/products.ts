// Buscar y ver productos (07 · R3, R4.1, R7.4, R7.5, R8.7; diseño de 07, § 3 y § 5, de 07b1, § 3, y de
// 07b2a, § 3): la lista de a 50 desde el índice, con la página por sus identificadores; los dados de
// baja, desde la base; «Sin foto», con los dos; con cuántos activos tienen entero el código escrito
// (`byCode`, `byCodeId`) y, si ninguno, el dado de baja que lo tiene (`byCodeGone`); las marcas; y un
// producto con su cuenta para quien ve los costos y los otros con su mismo código. Todo pide sesión
// (E26).
import {
  type BrandsResponse,
  brandsQuery,
  brandsShown,
  type Product,
  type ProductsPage,
  type ProductsQuery,
  productId,
  productsQuery,
} from '@ferrebress/shared/contracts/catalog';
import type { Found } from '@ferrebress/shared/search/index';
import { queryWords } from '@ferrebress/shared/search/words';
import { searchKey } from '@ferrebress/shared/text/search-key';
import type { Context } from 'hono';
import { fail } from '../../../platform/http.ts';
import { sessionOf } from '../../../platform/session.ts';
import { pagesData } from '../data/pages.ts';
import { wholeCode } from '../rules/codes.ts';
import { productOf, rowOf } from '../rules/views.ts';
import { catalogSettings } from '../settings.ts';
import type { CatalogContext } from './context.ts';
import { seesCosts, setsMargins } from './context.ts';

// La última búsqueda de cada sesión, para las páginas siguientes sin volver a buscar, por un minuto.
// Entre todas, como mucho `searchesKept` encontrados: pasado eso se olvidan las más viejas.
function createSearches(ctx: CatalogContext) {
  const kept = new Map<string, { key: string; found: Found; at: number }>();
  let stored = 0;
  const forget = (id: string) => {
    stored -= kept.get(id)?.found.ids.length ?? 0;
    kept.delete(id);
  };
  const keep = (id: string, one: { key: string; found: Found; at: number }) => {
    forget(id);
    kept.set(id, one);
    stored += one.found.ids.length;
    for (const [oldest] of kept) {
      if (stored <= catalogSettings.searchesKept || oldest === id) break;
      forget(oldest);
    }
  };
  return (sessionId: string, query: ProductsQuery): Found => {
    const now = ctx.platform.clock.now().getTime();
    for (const [id, one] of kept) if (now - one.at > catalogSettings.searchKeepMs) forget(id);
    const key = JSON.stringify([query.q ?? '', query.brand, query.show, query.noPhoto]);
    const last = kept.get(sessionId);
    const found =
      last?.key === key && query.after
        ? last.found
        : ctx.index.search({
            text: query.q ?? '',
            brand: query.brand,
            noPrice: query.show === 'noPrice',
            noPhoto: query.noPhoto === '1',
          });
    keep(sessionId, { key, found, at: now });
    return found;
  };
}

// Dónde sigue la lista de los dados de baja: la clave y el identificador del último, o nada si no
// tiene esa forma.
function lastOf(after: string): { key: string; id: string } | undefined {
  try {
    const [key, id, ...rest] = JSON.parse(after) as unknown[];
    const fits = typeof key === 'string' && productId.safeParse(id).success && rest.length === 0;
    return fits ? { key, id: id as string } : undefined;
  } catch {
    return undefined;
  }
}

// Dónde sigue la lista de lo encontrado: la posición y el identificador del último («50:<id>»).
function positionOf(after: string): { at: number; id: string } | undefined {
  const [at, id, ...rest] = after.split(':');
  const fits =
    /^\d{1,7}$/.test(at as string) && productId.safeParse(id).success && rest.length === 0;
  return fits ? { at: Number(at), id: id as string } : undefined;
}

// Cuántos activos tienen entero el código escrito, del índice; si ninguno, el dado de baja que lo
// tiene (R7.5, E52), solo en la primera página: las que siguen no lo muestran.
async function byCodeOf(
  ctx: CatalogContext,
  query: ProductsQuery,
  found: Pick<Found, 'byCode' | 'byCodeId'>,
) {
  const key = found.byCode === 0 && !query.after ? wholeCode(query.q) : null;
  const gone = key === null ? undefined : await pagesData(ctx.db).discontinuedWith(key);
  return {
    byCode: found.byCode,
    ...(found.byCodeId && { byCodeId: found.byCodeId }),
    ...(gone && { byCodeGone: gone }),
  };
}

const validAfter = (query: ProductsQuery) =>
  !query.after ||
  (query.show === 'discontinued'
    ? lastOf(query.after) !== undefined
    : positionOf(query.after) !== undefined);

// Los dados de baja (R1.6): `after` es la clave y el identificador del último.
async function discontinued(ctx: CatalogContext, c: Context, query: ProductsQuery) {
  const { page } = catalogSettings;
  const rows = await pagesData(ctx.db).discontinued({
    after: query.after ? lastOf(query.after) : undefined,
    words: queryWords(query.q ?? ''),
    barcodeKey: wholeCode(query.q),
    brandKey: query.brand === undefined ? undefined : searchKey(query.brand),
    noPhoto: query.noPhoto === '1',
    limit: page,
  });
  const shown = rows.slice(0, page);
  const last = shown.at(-1);
  // Los números de arriba son de todo el catálogo (o de la marca): no hace falta buscar lo escrito.
  const counts = ctx.index.search({ text: '', brand: query.brand });
  const brandKey = query.brand === undefined ? undefined : searchKey(query.brand);
  const gone = await pagesData(ctx.db).discontinuedCount(brandKey);
  return c.json<ProductsPage>({
    products: shown.map((row) => rowOf(row, seesCosts(c))),
    ...(rows.length > page && last && { next: JSON.stringify([last.key, last.id]) }),
    total: counts.total,
    noPrice: counts.noPrice,
    noPhoto: counts.noPhoto,
    stepCents: ctx.settings().roundingStep,
    discontinuedTotal: gone.total,
    discontinuedNoPhoto: gone.noPhoto,
    ...(await byCodeOf(ctx, query, ctx.index.byCode(query.q ?? ''))),
  });
}

// Lo encontrado, de a una página, desde el último que se vio, aunque la búsqueda nueva lo tenga en
// otro lugar (con «Sin precio», ponerle margen a varios los saca de lo encontrado).
async function foundPage(ctx: CatalogContext, c: Context, query: ProductsQuery, found: Found) {
  const { page } = catalogSettings;
  const after = query.after ? positionOf(query.after) : undefined;
  const sorted = !query.q?.trim();
  const from = after ? ctx.index.positionAfter(found.ids, after, sorted) : 0;
  const ids = found.ids.slice(from, from + page);
  const rows = await pagesData(ctx.db).byIds(ids);
  const last = ids.at(-1);
  return c.json<ProductsPage>({
    products: rows.map((row) => rowOf(row, seesCosts(c))),
    ...(from + page < found.ids.length && last && { next: `${from + page}:${last}` }),
    total: found.total,
    noPrice: found.noPrice,
    noPhoto: found.noPhoto,
    stepCents: ctx.settings().roundingStep,
    ...(await byCodeOf(ctx, query, found)),
  });
}

// Las marcas que empiezan con lo escrito: de los que siguen, del índice; de los dados de baja, de la
// base.
async function brandsOf(ctx: CatalogContext, c: Context) {
  const parsed = brandsQuery.safeParse(c.req.query());
  if (!parsed.success) return fail(c, 400, 'bad-request');
  const prefix = searchKey(parsed.data.q ?? '');
  const brands =
    parsed.data.show === 'discontinued'
      ? await pagesData(ctx.db).discontinuedBrands(prefix, brandsShown)
      : ctx.index.brands(prefix, brandsShown);
  return c.json<BrandsResponse>({ brands });
}

// Un producto con su cuenta y lo que ve quien pide.
async function productPage(ctx: CatalogContext, c: Context) {
  const id = c.req.param('id') as string;
  if (!productId.safeParse(id).success) return fail(c, 404, 'not-found');
  const stored = await pagesData(ctx.db).withSame(id);
  if (!stored) return fail(c, 404, 'not-found');
  const viewer = { seesCosts: seesCosts(c), setsMargins: setsMargins(c) };
  const source = viewer.seesCosts ? await ctx.costSourceOf(id) : undefined;
  const { roundingStep, quickMargins } = ctx.settings();
  return c.json<Product>(
    productOf(stored, viewer, { stepCents: roundingStep, quickMargins }, source),
  );
}

export function registerProductRoutes(ctx: CatalogContext): void {
  const { http, sessions } = ctx.platform;
  const search = createSearches(ctx);
  // Por persona, no por sesión (diseño de 07, § 9).
  const limited = ctx.limit(
    (c) => [`catalog-search:user:${sessionOf(c).userId}`],
    catalogSettings.limits.search,
  );
  const reads = ctx.limit(
    (c) => [`catalog-reads:user:${sessionOf(c).userId}`],
    catalogSettings.limits.reads,
  );

  http.get('/api/catalog/products', sessions.require, limited, async (c) => {
    const parsed = productsQuery.safeParse(c.req.query());
    if (!parsed.success || !validAfter(parsed.data)) return fail(c, 400, 'bad-request');
    const query = parsed.data;
    if (query.show === 'discontinued') return discontinued(ctx, c, query);
    return foundPage(ctx, c, query, search(sessionOf(c).id, query));
  });
  http.get('/api/catalog/brands', sessions.require, reads, (c) => brandsOf(ctx, c));
  http.get('/api/catalog/products/:id', sessions.require, reads, (c) => productPage(ctx, c));
}
