// Subir el logo de los datos del negocio (06 · R16.2; diseño de 06, § 13.10, tarea 5): un PNG o un JPG
// de hasta 1 MB. Antes de leer el cuerpo: el permiso del ajuste `business`, el límite, que el proceso de
// las imágenes no esté lleno y el tamaño que dice el pedido. Después: recibir a un temporal, mirar los
// primeros bytes, achicarlo en otro proceso (ADR-023) y guardar la WebP. Devuelve su huella, que es lo
// que guarda el ajuste; el original nunca se guarda y se borra siempre. Al arrancar se borran los logos
// que ningún ajuste nombra.
import { megabyte, settingList } from '@ferrebress/shared/contracts/administration';
import { sniff } from '@ferrebress/shared/images/sniff';
import type { Context } from 'hono';
import { fail } from '../../platform/http.ts';
import { sessionOf } from '../../platform/session.ts';
import {
  type FileStore,
  type Received,
  type Stored,
  single,
} from '../../platform/storage/files.ts';
import { type Head, incoming } from '../../platform/storage/receive.ts';
import type { AdministrationContext } from './context.ts';
import { administrationSettings } from './settings.ts';
import { changeStep } from './steps.ts';

const { logo: limits } = administrationSettings;
const maxBytes = limits.maxMb * megabyte;
const tooBig = (c: Context) => fail(c, 413, 'file-too-large', { maxMb: limits.maxMb });

// Lo recibido: si es un PNG o un JPG que se puede leer, la WebP achicada, guardada por su huella.
async function stored(ctx: AdministrationContext, c: Context, received: Received, head: Head) {
  const format = sniff(head.bytes);
  if (format !== 'png' && format !== 'jpeg') return fail(c, 400, 'logo-unreadable');
  const made = await ctx.images().shrink({
    ...{ path: received.path, format, maxPixels: limits.maxPixels },
    outputs: [limits.output],
  });
  if (!Array.isArray(made)) {
    console.error(`Las imágenes no pudieron con el logo ${received.sha256}: ${made}`);
    return fail(c, 400, 'logo-unreadable');
  }
  // La WebP que devuelve el proceso pesa menos de 1 MB (images.ts): siempre se guarda.
  const saved = await ctx.logos.save(single((made[0] as { data: Uint8Array }).data), maxBytes);
  return c.json({ logo: (saved as Stored).sha256 });
}

async function uploaded(ctx: AdministrationContext, c: Context) {
  if (Number(c.req.header('Content-Length') ?? 0) > maxBytes) return tooBig(c);
  if (ctx.images().busy()) return fail(c, 503, 'logo-busy');
  const head: Head = { bytes: new Uint8Array() };
  let received: Received | 'too-big';
  try {
    const body = c.req.raw.body as ReadableStream<Uint8Array>;
    received = await ctx.logos.receive(incoming(body, limits.receive, head), maxBytes);
  } catch {
    return fail(c, 400, 'bad-request');
  }
  if (received === 'too-big') return tooBig(c);
  try {
    return await stored(ctx, c, received, head);
  } finally {
    await received.remove();
  }
}

export function registerLogoRoute(ctx: AdministrationContext) {
  const { http, sessions, permissions } = ctx.platform;
  http.upload(
    '/api/administration/business/logo',
    sessions.require,
    changeStep(permissions.require, ctx.reauth, settingList.business),
    ctx.limit((c) => [`business-logo:user:${sessionOf(c).userId}`], limits.uploads),
    (c) => uploaded(ctx, c),
  );
}

// El logo guardado, para quien arma los documentos; `undefined` si no está.
export async function logoOf(ctx: Pick<AdministrationContext, 'logos'>, id: string) {
  if (!/^[0-9a-f]{64}$/.test(id)) return undefined;
  const parts: Uint8Array[] = [];
  try {
    for await (const part of ctx.logos.read(id)) parts.push(part);
  } catch {
    return undefined;
  }
  return parts.length > 0 ? new Uint8Array(Buffer.concat(parts)) : undefined;
}

// Los logos que se subieron y no se guardaron, o que otro reemplazó: ningún ajuste los nombra, y la
// factura guarda la imagen, no la huella (ADR-029; diseño de 06, § 13.10). `list` deja los de la última
// hora, que pueden ser de una subida que todavía no se guardó.
export async function removeUnnamedLogos(logos: FileStore, named: string | undefined) {
  for (const sha of await logos.list()) if (sha !== named) await logos.remove(sha);
}
