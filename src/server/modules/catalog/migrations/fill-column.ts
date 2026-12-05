// Completa una columna nueva de los productos que ya había, de a tandas, con una función del servidor
// (la misma que usa al escribir): la clave de la descripción (002), la de la marca (003) y la del código
// de barras (004). Recorre por la clave primaria, en orden, sin ordenar la tabla en cada tanda.
import { type Kysely, sql } from 'kysely';

const batch = 1000;

export async function fillColumn(
  db: Kysely<unknown>,
  { from, to, compute }: { from: string; to: string; compute: (value: string) => string | null },
) {
  for (let after: string | undefined; ; ) {
    const fromAfter = after === undefined ? sql`` : sql`and id > ${after}::uuid`;
    const rows = (
      await sql<{ id: string; value: string }>`
        select id, ${sql.ref(from)} as value from catalog.products
        where ${sql.ref(from)} is not null ${fromAfter}
        order by id limit ${batch}`.execute(db)
    ).rows;
    if (rows.length === 0) return;
    const values = rows.map((row) => ({ id: row.id, value: compute(row.value) }));
    await sql`
      update catalog.products p set ${sql.ref(to)} = v.value
      from jsonb_to_recordset(${JSON.stringify(values)}::jsonb) as v(id uuid, value text)
      where p.id = v.id`.execute(db);
    after = (rows.at(-1) as { id: string }).id;
  }
}
