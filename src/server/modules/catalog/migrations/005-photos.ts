// La foto del producto (07 · R8; diseño de 07b2a, § 2): cada foto guardada, por la huella de la grande,
// con la de su miniatura y su tamaño, y desde cuándo ningún producto la usa (la limpieza mira eso, no
// cuándo se guardó). El producto guarda solo la huella de la suya; la clave foránea impide borrar una
// que se usa. Ningún producto tiene foto todavía.
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';

export const addPhotos: Migration = {
  async up(db: Kysely<unknown>) {
    await sql`
      create table catalog.product_photos (
        sha256 bytea primary key,
        thumb_sha256 bytea not null,
        width integer not null,
        height integer not null,
        unused_since timestamptz
      )`.execute(db);
    await sql`create index product_photos_thumb on catalog.product_photos (thumb_sha256)`.execute(
      db,
    );
    await sql`
      alter table catalog.products
        add column photo bytea references catalog.product_photos (sha256)`.execute(db);
    await sql`
      create index products_photo on catalog.products (photo) where photo is not null`.execute(db);
  },
};
