// Cambiar el margen, la unidad, el IVA, el código de barras o la foto de un producto (07 · R1.4, R1.5,
// R2.7, R4.2, R5.1, R7.2, R8.2; diseño de 07, § 3, de 07b1, § 3, y de 07b2a, § 3): en una transacción
// que traba el producto y compara lo que vio quien cambia. El margen, la unidad y el IVA leen además el
// paso compartido y guardan con el precio nuevo; el código de barras y la foto no cambian el precio. La
// foto elegida se traba antes de escribir, así la limpieza no la borra en el medio. Si una lista de su proveedor se
// está aplicando, espera su turno como mucho 5 s. Contesta el producto como quedó, o el de ahora si
// otro lo cambió antes.

import { barcodeOf } from '@ferrebress/shared/catalog/barcode';
import {
  type BarcodeBody,
  barcodeBody,
  type MarginBody,
  marginBody,
  type ProductChanged,
  type ProductChangeResponse,
  photoChoice,
  productId,
  unitBody,
  vatBody,
} from '@ferrebress/shared/contracts/catalog';
import type { PermissionId } from '@ferrebress/shared/contracts/permissions/permission-catalog/provided-catalog';
import type { Context } from 'hono';
import { type Kysely, sql, type Transaction } from 'kysely';
import { bySchema, readBody } from '../../../platform/guards.ts';
import { fail } from '../../../platform/http.ts';
import { sessionOf } from '../../../platform/session.ts';
import { changesData, type Prices } from '../data/changes.ts';
import { pagesData, type StoredProduct } from '../data/pages.ts';
import { photosData } from '../data/photos.ts';
import { pricesOf, pricingData } from '../data/pricing.ts';
import type { CatalogTables } from '../data/products.ts';
import {
  type BarcodeChange,
  type Change,
  type ProductWrite,
  pricedAfter,
  writeOf,
} from '../rules/changes.ts';
import { rowOf } from '../rules/views.ts';
import { catalogSettings } from '../settings.ts';
import { type CatalogContext, seesCosts } from './context.ts';

type Refusal = 'not-found' | 'list-applying' | 'photo-gone';
type Outcome =
  | { refused: Refusal }
  | { changed: StoredProduct }
  | { same: StoredProduct }
  | { done: { before: StoredProduct; after: StoredProduct } };

const lockTimeout = `${catalogSettings.waitListMs}ms`;

const unpriced: readonly Change['field'][] = ['barcode', 'photo'];

// Escribe el cambio; con la foto, traba la elegida antes y anota cuál se dejó de usar después.
async function written(
  db: Kysely<CatalogTables>,
  stored: StoredProduct,
  write: ProductWrite,
  prices: Prices | undefined,
  at: Date,
): Promise<Outcome> {
  const photos = photosData(db);
  if (write.kind === 'photo' && write.photo !== null && !(await photos.hold(write.photo)))
    return { refused: 'photo-gone' };
  const after = await changesData(db).write(stored.id, write, prices);
  if (write.kind === 'photo') await photos.moved(stored.photo?.sha ?? null, write.photo, at);
  return { done: { before: stored, after } };
}

async function changeIn(
  trx: Transaction<unknown>,
  id: string,
  change: Change,
  at: Date,
): Promise<Outcome> {
  const db = trx as unknown as Kysely<CatalogTables>;
  // El paso primero, sin tope de espera: un recálculo del redondeo tarda segundos y después sigue.
  // La espera de 5 s es solo para la fila del producto, que traba una lista que se aplica. El código
  // de barras y la foto no cambian el precio: no leen el paso.
  const priced = !unpriced.includes(change.field);
  const step = priced ? await pricingData(db).stepForShare() : undefined;
  await sql`select set_config('lock_timeout', ${lockTimeout}, true)`.execute(db);
  const stored = await pagesData(db).locked(id);
  if (!stored) return { refused: 'not-found' };
  const write = writeOf(stored, change);
  if (write === 'changed') return { changed: stored };
  if (write === 'same') return { same: stored };
  const prices = step === undefined ? undefined : pricesOf(pricedAfter(stored, write), step);
  return written(db, stored, write, prices, at);
}

// Una fila trabada más del tiempo que se espera la tiene una lista que se aplica: `list-applying`.
export const orListApplying = <T>(work: Promise<T>): Promise<T | { refused: 'list-applying' }> =>
  work.catch((error: unknown) => {
    if ((error as { code?: string }).code === '55P03') return { refused: 'list-applying' as const };
    throw error;
  });

const refusedStatus = { 'not-found': 404, 'list-applying': 409, 'photo-gone': 400 } as const;

// El código que se guarda (R7.1): sin signos, de 4 a 32 letras y números, o ninguno; o el de la lista.
function barcodeChangeOf(body: BarcodeBody): BarcodeChange | 'invalid' {
  if ('fromList' in body) return body;
  if (body.value === null) return { before: body.before, value: null };
  const value = barcodeOf(body.value);
  return value === undefined ? 'invalid' : { before: body.before, value };
}

const audited = {
  margin: { type: 'products.margin-changed', of: (p: StoredProduct) => p.margin },
  unit: { type: 'products.unit-changed', of: (p: StoredProduct) => p.unit },
  vat: { type: 'products.vat-changed', of: (p: StoredProduct) => p.vat },
  barcode: { type: 'products.barcode-changed', of: (p: StoredProduct) => p.barcode },
};

type Done = { before: StoredProduct; after: StoredProduct };

// La foto: si se puso, se cambió o se quitó, con las dos huellas, que no se muestran (E69).
function recordPhoto(ctx: CatalogContext, c: Context, { before, after }: Done) {
  const [was, is] = [before.photo?.sha ?? null, after.photo?.sha ?? null];
  const change = was === null ? 'added' : is === null ? 'removed' : 'replaced';
  ctx.record(c, 'products.photo-changed', {
    targets: [{ kind: 'product', id: after.id, name: after.description }],
    data: { change, before: was, after: is },
  });
}

function record(ctx: CatalogContext, c: Context, field: Change['field'], done: Done) {
  if (field === 'photo') return recordPhoto(ctx, c, done);
  const { before, after } = done;
  const { type, of } = audited[field];
  ctx.record(c, type, {
    targets: [{ kind: 'product', id: after.id, name: after.description }],
    changes: {
      [field]: { before: of(before), after: of(after) },
      ...(before.sale !== after.sale && { price: { before: before.sale, after: after.sale } }),
    },
  });
}

// Si cambia lo que guarda la búsqueda: la foto, solo si pasa de tener a no tener, o al revés.
const searchChanged = (field: Change['field'], { before, after }: Done) =>
  field !== 'photo' || (before.photo === null) !== (after.photo === null);

async function change(
  ctx: CatalogContext,
  c: Context,
  field: Change['field'],
  body: Change['body'],
) {
  const id = c.req.param('id') as string;
  if (!productId.safeParse(id).success) return fail(c, 404, 'not-found');
  const valid = field === 'barcode' ? barcodeChangeOf(body as BarcodeBody) : body;
  if (valid === 'invalid') return fail(c, 400, 'invalid-barcode');
  return changed(ctx, c, id, { field, body: valid } as Change);
}

// Hace el cambio y contesta: el producto como quedó, el de ahora si otro lo cambió antes, o por qué no
// se hizo. Lo usa también subir una foto, con la recién guardada.
export async function changed(ctx: CatalogContext, c: Context, id: string, change: Change) {
  const { field } = change;
  const at = ctx.platform.clock.now();
  const outcome = await orListApplying(
    ctx.platform.db.transaction().execute((trx) => changeIn(trx, id, change, at)),
  );
  if ('refused' in outcome) return fail(c, refusedStatus[outcome.refused], outcome.refused);
  if ('changed' in outcome) return productChanged(ctx, c, outcome.changed);
  if ('same' in outcome) return c.json<ProductChangeResponse>(reply(ctx, c, outcome.same));
  record(ctx, c, field, outcome.done);
  const { after } = outcome.done;
  // Si tiene precio, en la búsqueda: por la misma cola que las listas, así ninguna pisa a otra.
  if (searchChanged(field, outcome.done)) ctx.changed([after.id]);
  return c.json<ProductChangeResponse>(reply(ctx, c, after));
}

// El renglón y el paso de ahora: así los márgenes rápidos salen con el paso que vale.
const reply = (ctx: CatalogContext, c: Context, stored: StoredProduct): ProductChangeResponse => ({
  ...rowOf(stored, seesCosts(c)),
  stepCents: ctx.settings().roundingStep,
});

// Otro lo cambió antes (R1.5): el producto como está ahora.
export const productChanged = (ctx: CatalogContext, c: Context, stored: StoredProduct) =>
  c.json<ProductChanged>({ error: 'product-changed', product: reply(ctx, c, stored) }, 409);

// Cada cambio con su camino; la foto ya guardada se elige en `photo/choose`: `photo` es subirla.
const fields: {
  field: Change['field'];
  path: string;
  permission: PermissionId;
  body: { safeParse: (raw: unknown) => { success: true; data: unknown } | { success: false } };
}[] = [
  { field: 'margin', path: 'margin', permission: 'catalog.margins', body: marginBody },
  { field: 'unit', path: 'unit', permission: 'catalog.products', body: unitBody },
  { field: 'vat', path: 'vat', permission: 'catalog.products', body: vatBody },
  { field: 'barcode', path: 'barcode', permission: 'catalog.products', body: barcodeBody },
  { field: 'photo', path: 'photo/choose', permission: 'catalog.products', body: photoChoice },
];

export function registerChangeRoutes(ctx: CatalogContext): void {
  const { http, sessions, permissions } = ctx.platform;
  // Por persona, no por sesión: abrir otra sesión no da más cambios (diseño de 07, § 9).
  const limited = ctx.limit(
    (c) => [`catalog-changes:user:${sessionOf(c).userId}`],
    catalogSettings.limits.changes,
  );
  for (const { field, path, permission, body } of fields) {
    const read = readBody(bySchema(body as typeof marginBody));
    http.post(
      `/api/catalog/products/:id/${path}`,
      sessions.require,
      permissions.require(permission),
      limited,
      read.step,
      (c) => change(ctx, c, field, read.of(c) as MarginBody),
    );
  }
}
