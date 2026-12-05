// El código de barras cargado a mano (07 · R7; diseño de 07b1, § 2): si lo cargó o lo sacó alguien,
// ninguna lista lo toca; el de la lista se guarda siempre, para que «Deshacer» vuelva a él; y su clave,
// para encontrar los productos con el mismo código. Ninguno se cargó a mano todavía: el de la lista es
// el de ahora.
import { barcodeKeyOf } from '@ferrebress/shared/search/words';
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';
import { fillColumn } from './fill-column.ts';

export const addBarcode: Migration = {
  async up(db: Kysely<unknown>) {
    await sql`
      alter table catalog.products
        add column barcode_manual boolean not null default false,
        add column barcode_from_list text,
        add column barcode_key text`.execute(db);
    await sql`update catalog.products set barcode_from_list = barcode`.execute(db);
    await fillColumn(db, { from: 'barcode', to: 'barcode_key', compute: barcodeKeyOf });
    await sql`
      create index products_barcode_key on catalog.products (barcode_key)
      where barcode_key is not null`.execute(db);
  },
};
