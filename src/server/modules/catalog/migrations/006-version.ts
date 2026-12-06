// La versión de cada producto (diseño de 07b2a, § 5): un número que la base sube sola cada vez que
// cambia algo del producto, lo cambie quien lo cambie (la ficha, una lista o el recálculo). Así un
// dispositivo que recibe un renglón del otro lo aplica solo si es más nuevo que el que muestra.
import { type Kysely, sql } from 'kysely';
import type { Migration } from 'kysely/migration';

export const addVersion: Migration = {
  async up(db: Kysely<unknown>) {
    await sql`
      alter table catalog.products add column version integer not null default 0`.execute(db);
    await sql`
      create function catalog.next_version() returns trigger language plpgsql as $$
      begin
        new.version := old.version + 1;
        return new;
      end $$`.execute(db);
    await sql`
      create trigger products_version before update on catalog.products for each row
        when (old is distinct from new) execute function catalog.next_version()`.execute(db);
  },
};
