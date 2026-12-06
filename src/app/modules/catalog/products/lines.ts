// Lo que dice la lista de productos (07 · pantalla 1), sin tecnología: cada renglón con su miniatura
// (R8.6), su precio con los decimales del paso (R2.3) o por qué no tiene (R2.4), y su margen solo con
// «Ver costos» (R4.1); arriba, los números, con cuántos no tienen precio y cuántos no tienen foto (E16,
// E38, R8.7); y qué se dice si no hay ninguno.
import type { ProductRow, ProductsPage } from '@ferrebress/shared/contracts/catalog';
import { priceText } from '@ferrebress/shared/money/money';
import type { Search } from '../api.ts';
import { catalogTexts as texts } from '../texts.ts';

export type RowLines = {
  id: string;
  description: string;
  // El código y la marca, juntos: «MC-1 · Fischer».
  more: string;
  price: string;
  priced: boolean;
  margin: string | undefined;
  discontinued: boolean;
  // La huella de su miniatura, o `null`: el renglón deja su lugar vacío (R8.6).
  thumb: string | null;
  photoAlt: string;
};

// El precio de un producto, o por qué no tiene.
export const priceOf = (row: ProductRow, stepCents: number): string =>
  row.sale === undefined
    ? texts.states[row.state as 'no-price' | 'no-cost']
    : priceText(BigInt(row.sale), stepCents);

export const marginText = (margin: number | null | undefined): string =>
  margin === null || margin === undefined ? texts.noMargin : texts.marginOf(margin);

export const rowLines = (row: ProductRow, stepCents: number, seesCosts: boolean): RowLines => ({
  id: row.id,
  description: row.description,
  more: [row.code, row.brand].filter(Boolean).join(' · '),
  price: priceOf(row, stepCents),
  priced: row.sale !== undefined,
  margin: seesCosts ? marginText(row.margin) : undefined,
  discontinued: row.discontinued,
  thumb: row.photo?.thumb ?? null,
  photoAlt: texts.photoOf(row.description),
});

// Arriba: los de todo el catálogo (o de la marca), aunque haya algo escrito o un filtro; con «Dados de
// baja», cuántos dados de baja hay. Los dos, con cuántos están sin foto (R8.7).
export function headOf(page: ProductsPage, show: Search['show']): string {
  if (show === 'discontinued')
    return `${texts.discontinuedCount(page.discontinuedTotal ?? 0)} · ${texts.withoutPhoto(page.discontinuedNoPhoto ?? 0)}`;
  return `${texts.products(page.total)} · ${texts.withoutPrice(page.noPrice)} · ${texts.withoutPhoto(page.noPhoto)}`;
}

// Sin renglones: el catálogo vacío (sin productos y sin marca elegida) dice de dónde salen; si no, que
// no hay con eso, con «Sacar los filtros».
export function nothingOf(page: ProductsPage, search: Search, rows: number) {
  if (rows > 0) return undefined;
  const empty = page.total === 0 && search.brand === null && search.show !== 'discontinued';
  return empty ? ('empty' as const) : ('none' as const);
}

// Los renglones cambiados desde la ficha se quedan en su lugar, ya cambiados (E31).
export const withChanged = (
  rows: readonly ProductRow[],
  changed: ReadonlyMap<string, ProductRow>,
) => (changed.size === 0 ? rows : rows.map((row) => changed.get(row.id) ?? row));

// Las páginas juntas, sin repetir productos.
export function joined(first: readonly ProductRow[], more: readonly ProductRow[]): ProductRow[] {
  if (more.length === 0) return [...first];
  const seen = new Set(first.map((row) => row.id));
  return [...first, ...more.filter((row) => !seen.has(row.id))];
}
