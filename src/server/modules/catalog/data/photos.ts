// Las fotos guardadas (07 · R8; diseño de 07b2a, § 2 y § 3): la fila de cada una, por la huella de la
// grande, con la de su miniatura y desde cuándo ningún producto la usa. Las horas las pone quien llama,
// con el reloj del servidor. Las huellas van y vienen en hexadecimal; en la base, en bytes.
import { type Kysely, sql } from 'kysely';
import type { CatalogTables } from './products.ts';

export type PhotoRow = { sha: string; thumb: string; width: number; height: number };

const bytes = (sha: string) => sql`decode(${sha}, 'hex')`;

export const photosData = (db: Kysely<CatalogTables>) => ({
  // Recién armada, antes de guardar sus archivos: queda como sin usar hasta que el cambio la elige. Si
  // ya estaba, solo cambia desde cuándo; si la usa otro producto, la limpieza igual no la borra.
  async save(photo: PhotoRow, at: Date): Promise<void> {
    await sql`
      insert into catalog.product_photos (sha256, thumb_sha256, width, height, unused_since)
      values (${bytes(photo.sha)}, ${bytes(photo.thumb)}, ${photo.width}, ${photo.height}, ${at})
      on conflict (sha256) do update set unused_since = excluded.unused_since`.execute(db);
  },

  // Traba la fila de una grande para que la limpieza no la borre en el medio de un cambio; `false`, si
  // no hay ninguna con esa huella (una miniatura tampoco es una).
  async hold(sha: string): Promise<boolean> {
    const { rows } = await sql`
      select 1 from catalog.product_photos where sha256 = ${bytes(sha)} for share`.execute(db);
    return rows.length > 0;
  },

  // Después de cambiar la foto de un producto: la nueva se usa; la de antes, si ningún otro producto la
  // usa, queda sin usar desde ahora.
  async moved(before: string | null, after: string | null, at: Date): Promise<void> {
    if (after !== null)
      await sql`
        update catalog.product_photos set unused_since = null
        where sha256 = ${bytes(after)}`.execute(db);
    if (before !== null)
      await sql`
        update catalog.product_photos f set unused_since = ${at}
        where f.sha256 = ${bytes(before)}
          and not exists (select 1 from catalog.products p where p.photo = f.sha256)`.execute(db);
  },

  // Borra las que ningún producto usa desde antes de `since`, y devuelve los archivos que ya no nombra
  // nadie: la grande y la miniatura, si ninguna otra fila la nombra.
  async removeUnused(since: Date): Promise<string[]> {
    const { rows } = await sql<{ sha: string; thumb: string }>`
      delete from catalog.product_photos f
      where f.unused_since < ${since}
        and not exists (select 1 from catalog.products p where p.photo = f.sha256)
      returning encode(f.sha256, 'hex') as sha, encode(f.thumb_sha256, 'hex') as thumb`.execute(db);
    const candidates = [...new Set(rows.flatMap((row) => [row.sha, row.thumb]))];
    const kept = await photosData(db).named(candidates);
    return candidates.filter((sha) => !kept.has(sha));
  },

  // Las huellas que nombra alguna fila, grandes y miniaturas, de entre las que se pasan.
  async named(shas: readonly string[]): Promise<Set<string>> {
    if (shas.length === 0) return new Set();
    const list = shas.map((sha) => Buffer.from(sha, 'hex'));
    const { rows } = await sql<{ sha: string }>`
      select encode(sha256, 'hex') as sha from catalog.product_photos where sha256 = any(${list}::bytea[])
      union
      select encode(thumb_sha256, 'hex') from catalog.product_photos
      where thumb_sha256 = any(${list}::bytea[])`.execute(db);
    return new Set(rows.map((row) => row.sha));
  },
});
