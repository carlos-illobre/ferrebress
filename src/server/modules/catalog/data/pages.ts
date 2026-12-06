// Las consultas que leen productos para buscar y mostrar (diseño de 07, § 3 y § 5, de 07b1, § 3, y de
// 07b2a, § 3): lo que guarda el índice, una página por sus identificadores (una consulta por clave, cada
// producto con su foto por una subconsulta), un producto con los otros que tienen su código de barras
// (`withSame`), y los dados de baja, que no están en el índice: de a páginas por su clave de orden, con
// «Sin foto» si se pide, con cuántos hay y cuántos no tienen foto, y sus marcas, y el primero con un
// código (`discontinuedWith`).
import type { ProductPhoto, SameBarcode } from '@ferrebress/shared/contracts/catalog';
import type { SearchDoc } from '@ferrebress/shared/search/index';
import { type Kysely, sql } from 'kysely';
import { catalogSettings } from '../settings.ts';
import type { CatalogTables } from './products.ts';

type Db = Kysely<CatalogTables>;

// Un producto como lo leen las rutas; la vista decide qué se muestra (rules/views.ts).
export type StoredProduct = {
  id: string;
  code: string;
  barcode: string | null;
  barcodeManual: boolean;
  barcodeFromList: string | null;
  description: string;
  brand: string | null;
  unit: string;
  vat: number;
  vatManual: boolean;
  vatFromList: number;
  margin: number | null;
  cost: string | null;
  supplierId: string | null;
  raw: string | null;
  sale: string | null;
  discontinued: boolean;
  key: string;
  photo: ProductPhoto | null;
  version: number;
};

// Con su foto (07 · R8.1), por la clave, en la misma consulta. El producto se llama `p` en todas.
export const columns = sql`p.id, p.supplier_code as code, p.barcode,
  p.barcode_manual as "barcodeManual", p.barcode_from_list as "barcodeFromList", p.description,
  p.brand, p.unit, p.vat, p.vat_manual as "vatManual", p.vat_from_list as "vatFromList", p.margin,
  p.cost::text as cost, p.cost_supplier_id as "supplierId", p.raw_cents::text as raw,
  p.sale_cents::text as sale, p.discontinued, p.search_key as key, p.version,
  (select json_build_object('sha', encode(f.sha256, 'hex'), 'thumb', encode(f.thumb_sha256, 'hex'),
    'width', f.width, 'height', f.height)
   from catalog.product_photos f where f.sha256 = p.photo) as photo`;

type DocRow = Omit<SearchDoc, 'codes'> & {
  code: string;
  barcode: string | null;
  discontinued: boolean;
};
const docOf = ({ code, barcode, discontinued: _, ...doc }: DocRow): SearchDoc => ({
  ...doc,
  codes: barcode ? [code, barcode] : [code],
});
const docColumns = sql`id, description, brand, supplier_code as code, barcode,
  sale_cents is not null as priced, photo is not null as photo, discontinued`;

export type DiscontinuedPage = {
  after: { key: string; id: string } | undefined;
  words: readonly string[];
  // La clave del código de barras escrito entero, si lo es (07 · R3.2).
  barcodeKey: string | null;
  brandKey: string | undefined;
  // Solo los que no tienen foto (R8.7).
  noPhoto: boolean;
  limit: number;
};

const reads = (db: Db) => ({
  // Lo que guarda el índice, de los que no están dados de baja.
  async docs(): Promise<SearchDoc[]> {
    const { rows } = await sql<DocRow>`
      select ${docColumns} from catalog.products where not discontinued`.execute(db);
    return rows.map(docOf);
  },

  // Los que cambió una transacción: los que siguen y los que se dieron de baja.
  async docsOf(ids: readonly string[]): Promise<{ changed: SearchDoc[]; gone: string[] }> {
    const { rows } = await sql<DocRow>`
      select ${docColumns} from catalog.products where id = any(${ids}::uuid[])`.execute(db);
    return {
      changed: rows.filter((row) => !row.discontinued).map(docOf),
      gone: rows.filter((row) => row.discontinued).map((row) => row.id),
    };
  },

  // Una página, en el orden de los identificadores que se piden.
  async byIds(ids: readonly string[]): Promise<StoredProduct[]> {
    if (ids.length === 0) return [];
    const { rows } = await sql<StoredProduct>`
      select ${columns} from catalog.products p where id = any(${ids}::uuid[])`.execute(db);
    const order = new Map(ids.map((id, i) => [id, i]));
    return rows.sort((a, b) => (order.get(a.id) as number) - (order.get(b.id) as number));
  },

  // Uno para mostrarlo, con los otros productos que tienen su código de barras (07 · R7.4): los que se
  // nombran (`sameShown`) y cuántos son, en la misma sentencia, por el índice de la clave.
  async withSame(
    id: string,
  ): Promise<(StoredProduct & { same: SameBarcode[]; sameCount: number }) | undefined> {
    const others = sql`from catalog.products o where o.barcode_key = p.barcode_key and o.id <> p.id`;
    const { rows } = await sql<StoredProduct & { same: SameBarcode[]; sameCount: string }>`
      select ${columns},
        (select coalesce(json_agg(s), '[]') from (
          select o.id, o.description, o.discontinued ${others}
          order by o.discontinued, o.search_key collate "C", o.id
          limit ${catalogSettings.sameShown}) s) as same,
        (select count(*) ${others}) as "sameCount"
      from catalog.products p where p.id = ${id}`.execute(db);
    const row = rows[0];
    return row && { ...row, sameCount: Number(row.sameCount) };
  },

  // Uno, para cambiarlo, con la fila trabada.
  async locked(id: string): Promise<StoredProduct | undefined> {
    const { rows } = await sql<StoredProduct>`
      select ${columns} from catalog.products p where id = ${id} for update of p`.execute(db);
    return rows[0];
  },
});

// Los dados de baja, que no están en el índice.
const discontinuedReads = (db: Db) => ({
  // Los dados de baja, de a páginas, por su clave de orden (07 · R1.6), con las palabras empezadas en
  // la descripción, la marca o el código, y la marca. Uno de más dice si hay más.
  async discontinued(page: DiscontinuedPage) {
    const { after, words, barcodeKey, brandKey, limit } = page;
    const noPhoto = page.noPhoto ? sql`and photo is null` : sql``;
    const from = after
      ? sql`and (search_key collate "C", id) > (${after.key}, ${after.id}::uuid)`
      : sql``;
    const text = sql`(search_key || ' ' || coalesce(brand_key, '') || ' ' || lower(supplier_code))`;
    // Las palabras son solo letras y números (words.ts): van tal cual en la expresión.
    const each = words.map((word) => sql`${text} ~ ${`(^|[^[:alnum:]])${word}`}`);
    const matches = sql.join([sql`true`, ...each], sql` and `);
    const byBarcode = barcodeKey === null ? sql`` : sql`or barcode_key = ${barcodeKey}`;
    const brand = brandKey === undefined ? sql`` : sql`and brand_key = ${brandKey}`;
    const { rows } = await sql<StoredProduct>`
      select ${columns} from catalog.products p
      where discontinued ${from} and (${matches} ${byBarcode}) ${brand} ${noPhoto}
      order by search_key collate "C", id limit ${limit + 1}`.execute(db);
    return rows;
  },

  // El primer dado de baja con ese código de barras, para decir quién lo tiene (07 · R7.5, E52).
  async discontinuedWith(barcodeKey: string): Promise<SameBarcode | undefined> {
    const { rows } = await sql<SameBarcode>`
      select id, description, discontinued from catalog.products
      where discontinued and barcode_key = ${barcodeKey}
      order by search_key collate "C", id limit 1`.execute(db);
    return rows[0];
  },

  // Cuántos dados de baja hay, con la marca si hay (E38), y cuántos de ellos sin foto (R8.7).
  async discontinuedCount(
    brandKey: string | undefined,
  ): Promise<{ total: number; noPhoto: number }> {
    const brand = brandKey === undefined ? sql`` : sql`and brand_key = ${brandKey}`;
    const { rows } = await sql<{ total: string; noPhoto: string }>`
      select count(*) as total, count(*) filter (where photo is null) as "noPhoto"
      from catalog.products where discontinued ${brand}`.execute(db);
    const row = rows[0] as { total: string; noPhoto: string };
    return { total: Number(row.total), noPhoto: Number(row.noPhoto) };
  },

  // Las marcas de los dados de baja que empiezan con lo escrito, como mucho `max`.
  async discontinuedBrands(prefix: string, max: number): Promise<string[]> {
    const { rows } = await sql<{ brand: string }>`
      select min(brand) as brand from catalog.products
      where discontinued and brand_key like ${`${prefix.replace(/[\\%_]/g, '\\$&')}%`}
      group by brand_key order by brand_key collate "C" limit ${max}`.execute(db);
    return rows.map((row) => row.brand);
  },
});

export const pagesData = (db: Db) => ({ ...reads(db), ...discontinuedReads(db) });
