// Los tamaños de la foto los fija el sistema (06 · R12, 07 · R8.5): se borran las filas de los dos
// ajustes que había para ellos.
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';

export const dropPhotoSizes: Migration = {
  async up(db: Kysely<unknown>) {
    await sql`
      delete from administration.settings
      where key in ('photoLargePx', 'photoThumbPx')`.execute(db);
  },
};
