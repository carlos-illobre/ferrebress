// Cambiar un dato de un producto (07 · R1.4, R2.7, R7.2, R8.2): una sentencia, que guarda también el precio
// nuevo, si cambia, y devuelve el producto como quedó. La fila ya está trabada por quien cambia (`locked(id)`).
import { barcodeKeyOf } from '@ferrebress/shared/search/words';
import { type Kysely, sql } from 'kysely';
import type { ProductWrite } from '../rules/changes.ts';
import { columns, type StoredProduct } from './pages.ts';
import type { CatalogTables } from './products.ts';

export type Prices = { raw: bigint | null; sale: bigint | null };

const setOf = (write: ProductWrite) => {
  if (write.kind === 'margin') return sql`margin = ${write.margin}`;
  if (write.kind === 'unit') return sql`unit = ${write.unit}, unit_manual = true`;
  if (write.kind === 'vat') return sql`vat = ${write.vat}, vat_manual = ${write.manual}`;
  if (write.kind === 'photo') return sql`photo = decode(${write.photo}, 'hex')`;
  return sql`barcode = ${write.barcode}, barcode_manual = ${write.manual},
    barcode_key = ${barcodeKeyOf(write.barcode)}`;
};

// El precio nuevo, si el cambio lo cambia: el código de barras no (diseño de 07b1, § 3).
const pricesSet = (prices: Prices | undefined) =>
  prices
    ? sql`, raw_cents = ${prices.raw?.toString() ?? null}, sale_cents = ${prices.sale?.toString() ?? null}`
    : sql``;

export const changesData = (db: Kysely<CatalogTables>) => ({
  async write(id: string, write: ProductWrite, prices?: Prices): Promise<StoredProduct> {
    const { rows } = await sql<StoredProduct>`
      update catalog.products p set ${setOf(write)} ${pricesSet(prices)}
      where id = ${id}
      returning ${columns}`.execute(db);
    return rows[0] as StoredProduct;
  },
});
