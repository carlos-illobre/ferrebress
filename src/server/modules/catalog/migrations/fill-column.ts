// Completa una columna nueva de los productos que ya había, de a tandas, con una función del servidor
// (la misma que usa al escribir): la clave de la descripción (002) y la del código de barras (004).
import { type Kysely, sql } from 'kysely';

const batch = 1000;

export async function fillColumn(
  db: Kysely<unknown>,
  { from, to, compute }: { from: string; to: string; compute: (value: string) => string | null },
) {
  for (let after = ''; ; ) {
    const rows = (
      await sql<{ id: string; value: string }>`
        select id, ${sql.ref(from)} as value from catalog.products
        where ${sql.ref(from)} is not null and id::text > ${after}
        order by id::text limit ${batch}`.execute(db)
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
