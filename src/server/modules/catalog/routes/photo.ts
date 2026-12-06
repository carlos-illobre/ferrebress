// Subir la foto de un producto y ver las fotos (07 · R8.2, R8.4 a R8.6; diseño de 07b2a, § 3 y § 8).
// Antes de leer el cuerpo: el permiso, el límite, una sola subida a la vez por persona, que el producto
// exista y tenga la foto que vio quien sube, que el proceso de las fotos no esté lleno y el tamaño que
// dice el pedido. Después: recibir a un temporal con un nombre al azar, mirar los primeros bytes,
// achicarla en otro proceso, guardar la fila y las dos WebP, y elegirla como cualquier cambio. El
// original nunca entra al almacén y se borra siempre. Las fotos se sirven sin consultar la base: en su
// almacén solo hay WebP que armó el servidor.
import { createHash } from 'node:crypto';
import { megabyte as mb } from '@ferrebress/shared/contracts/administration';
import {
  type PhotoType,
  photoQuery,
  photoSha,
  productId,
} from '@ferrebress/shared/contracts/catalog';
import type { Context } from 'hono';
import { fail } from '../../../platform/http.ts';
import type { Made } from '../../../platform/images/images.ts';
import { sniff } from '../../../platform/images/sniff.ts';
import { sessionOf } from '../../../platform/session.ts';
import { type Received, single } from '../../../platform/storage/files.ts';
import { type Head, incoming } from '../../../platform/storage/receive.ts';
import { pagesData } from '../data/pages.ts';
import { photosData } from '../data/photos.ts';
import { catalogSettings } from '../settings.ts';
import { changed, productChanged } from './changes.ts';
import type { CatalogContext } from './context.ts';

type Rejection = 'heic' | 'unreadable' | 'too-big' | 'cut';
type Upload = { id: string; name: string; before: string | null; type: PhotoType; maxMb: number };
// Quien hace caer el proceso varias veces seguidas espera (revisión de seguridad del código, 3).
type Crashes = { blocked(userId: string): boolean; crashed(userId: string): void };

function crashCounter(now: () => number): Crashes {
  const { max, windowMs, waitMs } = photos.crashes;
  const seen = new Map<string, number[]>();
  const until = new Map<string, number>();
  return {
    blocked: (userId) => (until.get(userId) ?? 0) > now(),
    crashed(userId) {
      const recent = (seen.get(userId) ?? []).filter((at) => at > now() - windowMs);
      recent.push(now());
      seen.set(userId, recent);
      if (recent.length < max) return;
      until.set(userId, now() + waitMs);
      seen.delete(userId);
    },
  };
}

const { photos } = catalogSettings;

// Un rechazo de la imagen: se anota una vez por ventana por persona (quien prueba imágenes armadas deja
// varias seguidas), con la huella del original si llegó.
function rejected(
  ctx: CatalogContext,
  c: Context,
  upload: Upload,
  reason: Rejection,
  sha?: string,
) {
  ctx.recordOnce(c, `photo-rejected:${sessionOf(c).userId}`, 'products.photo-rejected', {
    targets: [{ kind: 'product', id: upload.id, name: upload.name }],
    data: { reason, ...(sha && { original: sha }) },
  });
  if (reason === 'too-big') return fail(c, 413, 'file-too-large', { maxMb: upload.maxMb });
  if (reason === 'cut') return fail(c, 400, 'bad-request');
  return fail(c, 400, `photo-${reason}`);
}

// Lo de antes de leer el cuerpo.
async function requested(ctx: CatalogContext, c: Context): Promise<Upload | Response> {
  const id = c.req.param('id') as string;
  const query = photoQuery.safeParse(c.req.query());
  if (!productId.safeParse(id).success) return fail(c, 404, 'not-found');
  if (!query.success) return fail(c, 400, 'bad-request');
  const [stored] = await pagesData(ctx.db).byIds([id]);
  if (!stored) return fail(c, 404, 'not-found');
  const before = query.data.before === 'none' ? null : query.data.before;
  if ((stored.photo?.sha ?? null) !== before) return productChanged(ctx, c, stored);
  if (ctx.photos.images().busy()) return fail(c, 503, 'photos-busy');
  // Con poco lugar en el disco (el mismo de la base), no se aceptan más.
  if ((await ctx.photos.files.freeBytes()) < photos.minFreeBytes)
    return fail(c, 507, 'photos-no-space');
  const maxMb = ctx.settings().photoMaxMb;
  const upload = { id, name: stored.description, before, type: query.data.type, maxMb };
  if (Number(c.req.header('Content-Length') ?? 0) > maxMb * mb)
    return rejected(ctx, c, upload, 'too-big');
  return upload;
}

const sha256 = (data: Uint8Array) => createHash('sha256').update(data).digest('hex');

// Las dos WebP, con su fila primero: si el cambio no se guarda, la limpieza las borra a la hora.
async function store(ctx: CatalogContext, [large, thumb]: Made[]): Promise<string> {
  const sha = sha256((large as Made).data);
  const row = { sha, thumb: sha256((thumb as Made).data), ...size(large as Made) };
  await ctx.photos.locked(async () => {
    await photosData(ctx.db).save(row, ctx.platform.clock.now());
    for (const made of [large, thumb] as Made[]) await ctx.photos.files.save(single(made.data), mb);
  });
  return sha;
}
const size = (made: Made) => ({ width: made.width, height: made.height });

// Lo recibido: los primeros bytes dicen qué es; lo achica el proceso de las fotos y, si sale, se elige.
async function shrunk(
  ctx: CatalogContext,
  c: Context,
  upload: Upload,
  received: Received,
  head: Head,
  crashes: Crashes,
) {
  // Dijo ser una imagen: si no es la que dijo, no se puede leer (R8.4); una HEIC lo dice aparte.
  const format = sniff(head.bytes);
  if (format === 'heic') return rejected(ctx, c, upload, 'heic', received.sha256);
  if (format !== upload.type) return rejected(ctx, c, upload, 'unreadable', received.sha256);
  const made = await ctx.photos.images().shrink({
    ...{ path: received.path, format, maxPixels: photos.maxPixels },
    outputs: [photos.large, photos.thumb],
  });
  if (!Array.isArray(made)) {
    // En el registro del servidor, también si el proceso murió o se pasó de tiempo o de memoria.
    console.error(`Las fotos no pudieron con ${received.sha256}: ${made}`);
    if (made === 'crashed') crashes.crashed(sessionOf(c).userId);
    return rejected(ctx, c, upload, 'unreadable', received.sha256);
  }
  // Achicarla lleva tiempo: si mientras tanto se cerró la sesión o se quitó el permiso, no se guarda.
  const refused = await stillAllowed(ctx, c);
  if (refused) return refused;
  const value = await store(ctx, made);
  return changed(ctx, c, upload.id, { field: 'photo', body: { before: upload.before, value } });
}

async function stillAllowed(ctx: CatalogContext, c: Context) {
  const { id, userId } = sessionOf(c);
  if (!ctx.platform.sessions.isOpen(id))
    return fail(c, 401, 'session-closed', { reason: 'unknown' });
  const permission = 'catalog.products';
  if (!(await ctx.platform.permissions.of(userId)).includes(permission))
    return fail(c, 403, 'forbidden', { permission });
  return undefined;
}

async function uploaded(ctx: CatalogContext, c: Context, crashes: Crashes) {
  const upload = await requested(ctx, c);
  if (upload instanceof Response) return upload;
  const head: Head = { bytes: new Uint8Array() };
  let received: Received | 'too-big';
  try {
    const body = c.req.raw.body as ReadableStream<Uint8Array>;
    received = await ctx.photos.files.receive(
      incoming(body, photos.receive, head),
      upload.maxMb * mb,
    );
  } catch {
    return rejected(ctx, c, upload, 'cut');
  }
  if (received === 'too-big') return rejected(ctx, c, upload, 'too-big');
  try {
    return await shrunk(ctx, c, upload, received, head, crashes);
  } finally {
    await received.remove();
  }
}

// La grande o la miniatura, por su huella; si no está en el almacén, 404. Entera: ninguna pasa de 1 MB.
async function served(ctx: CatalogContext, c: Context) {
  const sha = c.req.param('sha') as string;
  if (!photoSha.safeParse(sha).success) return fail(c, 404, 'not-found');
  const chunks: Uint8Array[] = [];
  try {
    for await (const part of ctx.photos.files.read(sha)) chunks.push(part);
  } catch {
    return fail(c, 404, 'not-found');
  }
  if (chunks.length === 0) return fail(c, 404, 'not-found');
  return new Response(Buffer.concat(chunks), {
    headers: {
      'Content-Type': 'image/webp',
      'Content-Disposition': 'inline',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function registerPhotoRoutes(ctx: CatalogContext): void {
  const { http, sessions, permissions } = ctx.platform;
  // Por persona, no por sesión: abrir otra sesión no da más.
  const limited = ctx.limit(
    (c) => [`catalog-photos:user:${sessionOf(c).userId}`],
    catalogSettings.limits.photoUploads,
  );
  const reads = ctx.limit(
    (c) => [`catalog-photo-reads:user:${sessionOf(c).userId}`],
    catalogSettings.limits.photoReads,
  );
  // Una sola subida a la vez por persona.
  const uploading = new Set<string>();
  const crashes = crashCounter(() => ctx.platform.clock.now().getTime());
  http.upload(
    '/api/catalog/products/:id/photo',
    sessions.require,
    permissions.require('catalog.products'),
    limited,
    async (c) => {
      const { userId } = sessionOf(c);
      if (uploading.has(userId)) return fail(c, 429, 'photo-uploading');
      if (crashes.blocked(userId)) return fail(c, 429, 'too-many-attempts');
      uploading.add(userId);
      try {
        return await uploaded(ctx, c, crashes);
      } finally {
        uploading.delete(userId);
      }
    },
  );
  http.get('/api/catalog/photos/:sha', sessions.require, reads, (c) => served(ctx, c));
}
