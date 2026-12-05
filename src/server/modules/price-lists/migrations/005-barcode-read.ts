// Si el lector de una fila tenía la columna del código de barras (08 · R7.3): una lista sin esa
// columna no toca los códigos del catálogo; una celda vacía en esa columna, sí lo saca. Las filas que
// ya había se leyeron como hasta ahora, como si la tuvieran.
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';

export const addBarcodeRead: Migration = {
  async up(db: Kysely<unknown>) {
    await sql`
      alter table price_lists.list_rows add column barcode_read boolean not null default true`.execute(
      db,
    );
  },
};
