// Las consultas de los artículos de cada proveedor (diseño de 08, § 2), en lote.
import type { CostSource } from '@ferrebress/shared/contracts/catalog';
import type { CostBasis } from '@ferrebress/shared/pricing/basis';
import { businessTimeZone } from '@ferrebress/shared/time/business';
import { sql } from 'kysely';
import { bigText, type Db, jsonOf } from './db.ts';

export type ItemCost = { code: string; productId: string; cost: bigint; basis: CostBasis };

// Los costos de los que vienen.
const costs = (db: Db) => ({
  // Los que vienen (no dados de baja) de un proveedor, con su costo y su base.
  activeCosts: async (supplierId: string): Promise<ItemCost[]> =>
    (
      await db
        .selectFrom('price_lists.items')
        .select([
          'supplier_code as code',
          'product_id as productId',
          bigText('cost').as('cost'),
          'basis',
        ])
        .where('supplier_id', '=', supplierId)
        .where('discontinued', '=', false)
        .orderBy('supplier_code')
        .execute()
    ).map((row) => ({ ...row, cost: BigInt(row.cost), basis: row.basis as CostBasis })),

  // Una tanda, nunca vacía.
  async saveCosts(
    supplierId: string,
    costs: readonly Omit<ItemCost, 'productId'>[],
  ): Promise<void> {
    await sql`
      update price_lists.items i set cost = v.cost, basis = v.basis
      from jsonb_to_recordset(${jsonOf(costs)}) as v(code text, cost bigint, basis jsonb)
      where i.supplier_id = ${supplierId} and i.supplier_code = v.code`.execute(db);
  },
});

// Lo que pasa al dar de baja el proveedor.
const deactivation = (db: Db) => ({
  // Al dar de baja el proveedor (R2.4): cuántos pierden su costo y cuántos productos no tienen otro
  // proveedor que los traiga, y quedan dados de baja.
  async deactivation(supplierId: string): Promise<{ costs: number; discontinued: string[] }> {
    const costs = await db
      .selectFrom('price_lists.items')
      .select((eb) => eb.fn.countAll<string>().as('count'))
      .where('supplier_id', '=', supplierId)
      .where('discontinued', '=', false)
      .executeTakeFirstOrThrow();
    const alone = await sql<{ productId: string }>`
      select distinct i.product_id as "productId" from price_lists.items i
      where i.supplier_id = ${supplierId} and not i.discontinued
        and not exists (
          select 1 from price_lists.items o join price_lists.suppliers s on s.id = o.supplier_id
          where o.product_id = i.product_id and o.supplier_id <> i.supplier_id
            and not o.discontinued and not s.inactive)
      order by 1`.execute(db);
    return { costs: Number(costs.count), discontinued: alone.rows.map((row) => row.productId) };
  },

  // Todos dejan de venir, sin lista que lo diga: se dio de baja al proveedor.
  async discontinueAll(supplierId: string): Promise<void> {
    await db
      .updateTable('price_lists.items')
      .set({ discontinued: true, discontinued_list_id: null })
      .where('supplier_id', '=', supplierId)
      .where('discontinued', '=', false)
      .execute();
  },
});

// De dónde sale el costo de un producto (07 · R2.6): el artículo que lo trae y su proveedor. En
// 07a cada producto tiene uno solo.
const source = (db: Db) => ({
  // El artículo, venga o no en la última lista: si no viene, por qué y desde qué lista (su fecha tal
  // cual, que es un día y no un momento; si no tiene, el día en que se aplicó, en la zona del negocio);
  // dado de baja con su proveedor, sin lista.
  async sourceOf(productId: string): Promise<CostSource | undefined> {
    const { rows } = await sql<{
      id: string;
      name: string;
      basis: CostBasis;
      discontinued: boolean;
      since: string;
      byList: boolean;
    }>`
      select s.id, s.name, i.basis, i.discontinued, i.discontinued_list_id is not null as "byList",
        coalesce(to_char(l.list_date, 'YYYY-MM-DD'),
          to_char(l.decided_at at time zone ${businessTimeZone()}, 'YYYY-MM-DD')) as since
      from price_lists.items i
      join price_lists.suppliers s on s.id = i.supplier_id
      left join price_lists.lists l on l.id = i.discontinued_list_id
      where i.product_id = ${productId}
      order by i.discontinued
      limit 1`.execute(db);
    const row = rows[0];
    if (!row) return undefined;
    const supplier = { id: row.id, name: row.name };
    if (!row.discontinued) return { supplier, basis: row.basis };
    const gone = row.byList
      ? { cause: 'list' as const, since: row.since }
      : { cause: 'supplier' as const };
    return { supplier, basis: null, gone };
  },
});

export const itemsData = (db: Db) => ({ ...costs(db), ...deactivation(db), ...source(db) });
