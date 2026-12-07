// Las llamadas al servidor del catálogo (diseño de la aplicación de 07, § 3). La lista se pide con una
// sola función (lo buscado, los filtros y desde dónde → la página): en 15b se cambia por el índice del
// dispositivo sin tocar el modelo.
import type {
  BarcodeBody,
  BrandsResponse,
  MarginBody,
  PhotoChoice,
  PhotoType,
  Product,
  ProductChangeResponse,
  ProductsPage,
  UnitBody,
  VatBody,
} from '@ferrebress/shared/contracts/catalog';
import { api } from '../../platform/server/api.ts';
import { type Sent, upload } from '../../platform/server/upload.ts';

const base = '/api/catalog';

export type Show = 'all' | 'noPrice' | 'discontinued';
export type Search = { q: string; brand: string | null; show: Show; noPhoto: boolean };

// La dirección con solo lo que tiene valor: el servidor no acepta campos vacíos de más.
function withQuery(path: string, fields: Record<string, string | null | undefined>) {
  const query = new URLSearchParams(
    Object.entries(fields).filter((entry): entry is [string, string] => !!entry[1]),
  ).toString();
  return query ? `${path}?${query}` : path;
}

export const catalogApi = {
  page: (search: Search, after?: string) =>
    api<ProductsPage>(
      withQuery(`${base}/products`, {
        q: search.q.trim(),
        brand: search.brand,
        show: search.show === 'all' ? undefined : search.show,
        noPhoto: search.noPhoto ? '1' : undefined,
        after,
      }),
    ),
  brands: (q: string, discontinued: boolean) =>
    api<BrandsResponse>(
      withQuery(`${base}/brands`, { q: q.trim(), show: discontinued ? 'discontinued' : undefined }),
    ),
  product: (id: string) => api<Product>(`${base}/products/${id}`),
  margin: (id: string, body: MarginBody) =>
    api<ProductChangeResponse>(`${base}/products/${id}/margin`, body),
  unit: (id: string, body: UnitBody) =>
    api<ProductChangeResponse>(`${base}/products/${id}/unit`, body),
  vat: (id: string, body: VatBody) =>
    api<ProductChangeResponse>(`${base}/products/${id}/vat`, body),
  barcode: (id: string, body: BarcodeBody) =>
    api<ProductChangeResponse>(`${base}/products/${id}/barcode`, body),
  // La foto (07 · R8.2): subirla con su avance, con la de antes (`null`, sin foto) y su tipo; elegir
  // una guardada («Quitar» y «Deshacer»).
  // `vouch`: con qué vínculo llegó la foto, si vino del celular (diseño de 07b2b, § 5).
  photo: (
    id: string,
    file: Blob,
    before: string | null,
    type: PhotoType,
    onSent: Sent,
    vouch: Record<string, string> = {},
  ) =>
    upload<ProductChangeResponse>(
      withQuery(`${base}/products/${id}/photo`, { before: before ?? 'none', type }),
      file,
      onSent,
      undefined,
      vouch,
    ),
  choosePhoto: (id: string, body: PhotoChoice) =>
    api<ProductChangeResponse>(`${base}/products/${id}/photo/choose`, body),
  // Una imagen, por su huella.
  image: (sha: string) => `${base}/photos/${sha}`,
};
