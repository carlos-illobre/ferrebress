// Para probar la foto del producto (07 · R8) desde la aplicación: el kit del catálogo, con el servidor
// que achica de verdad (ADR-023), subir una foto como la aplicación (de una vez o de a partes), elegir
// una ya guardada y pedir las imágenes.
import { Readable } from 'node:stream';
import { appHeaders, testConfig } from '../config.ts';
import { type CatalogKit, createCatalogKit } from './catalog-kit.ts';

type Device = CatalogKit['admin'];
export type PhotoUpload = { before?: string | null; type?: string; length?: number };

const fromCaddy = { incoming: { socket: { remoteAddress: testConfig.TRUSTED_PROXY } } };
const deviceHeaders = (device: Device) => {
  const { id, cookie } = device as unknown as { id: string; cookie: string };
  return { ...appHeaders(id), Cookie: cookie, Origin: testConfig.PUBLIC_ORIGIN };
};
const queryOf = ({ before = null, type = 'jpeg' }: PhotoUpload) =>
  new URLSearchParams({ before: before ?? 'none', type });

// Una imagen por su huella, con sus cabeceras y sus bytes.
async function imageOf(kit: CatalogKit, sha: string, device: Device) {
  const response = await kit.server.http.request(
    `/api/catalog/photos/${sha}`,
    { headers: deviceHeaders(device) },
    fromCaddy,
  );
  const bytes = new Uint8Array(await response.arrayBuffer());
  return { status: response.status, headers: response.headers, bytes };
}

// Una subida de a partes; `length`, el largo que dice el pedido (sin decirlo, ninguno).
async function streamed(
  kit: CatalogKit,
  path: string,
  parts: AsyncIterable<Uint8Array>,
  upload: PhotoUpload,
  device: Device,
) {
  const response = await kit.server.http.request(
    path,
    {
      method: 'POST',
      body: Readable.toWeb(Readable.from(parts)),
      duplex: 'half',
      headers: {
        ...deviceHeaders(device),
        'Content-Type': 'application/octet-stream',
        ...(upload.length !== undefined && { 'Content-Length': String(upload.length) }),
      },
    } as RequestInit,
    fromCaddy,
  );
  return { status: response.status, body: await response.json() };
}

// Los pedidos de la foto, como los manda la aplicación.
const requests = (kit: CatalogKit) => ({
  // Sube una foto entera.
  async upload(id: string, data: Uint8Array, upload: PhotoUpload = {}, device = kit.editor.device) {
    const sent = await device.request(
      `/api/catalog/products/${id}/photo?${queryOf(upload)}`,
      data,
      { 'Content-Type': 'application/octet-stream' },
    );
    await kit.server.catalog.indexed();
    return sent;
  },
  // Sube de a partes, como un navegador que la manda de a trozos.
  uploadStream: (
    id: string,
    parts: AsyncIterable<Uint8Array>,
    upload: PhotoUpload = {},
    device = kit.editor.device,
  ) => streamed(kit, `/api/catalog/products/${id}/photo?${queryOf(upload)}`, parts, upload, device),
  // Elige una ya guardada (`null`, la quita).
  async choose(
    id: string,
    before: string | null,
    value: string | null,
    device = kit.editor.device,
  ) {
    const sent = await device.request(`/api/catalog/products/${id}/photo/choose`, {
      before,
      value,
    });
    await kit.server.catalog.indexed();
    return sent;
  },
  image: (sha: string, device: Device = kit.admin) => imageOf(kit, sha, device),
});

export async function createPhotoKit() {
  const kit = await createCatalogKit();
  // Adelanta el reloj de a media hora, usando las sesiones en el medio: así no se cierran por falta de
  // uso.
  const pass = async (ms: number) => {
    for (let left = ms; left > 0; left -= 30 * 60_000) {
      kit.later(Math.min(left, 30 * 60_000));
      for (const device of [kit.admin, kit.editor.device]) await device.request('/api/start');
    }
  };
  return { ...kit, photos: requests(kit), pass };
}

export type PhotoKit = Awaited<ReturnType<typeof createPhotoKit>>;
