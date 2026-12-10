# Diseño técnico · 14 · Cómo va el negocio (`business-overview`)

Negocio → Resumen, Ventas, Compras, Inventario, Gastos y «Para el contador»: las reglas R9 a R18 de
[14](../../chapters/14-business-overview/rules.md), con sus [pantallas](../../chapters/14-business-overview/screens.md)
7 a 12. Es la entrega E10 del [plan](../design-plan.md). La caja, su cierre y las categorías de gastos son
del mismo módulo y están en [business-overview-cash.md](business-overview-cash.md).

Lo de base, como está: la [arquitectura](../architecture.md) (`business-overview` es el 19 del orden: lee
a `catalog`, `price-lists`, `stock`, `customers`, `sales` y `purchases` por su fachada, y nadie lo llama),
[ADR-028](../adr/ADR-028-module-contract.md), [ADR-027](../adr/ADR-027-role-permissions.md) y
[ADR-029](../adr/ADR-029-documents.md) (las planillas). Sin decisiones técnicas nuevas: lo que sigue se
arma con las piezas de la base.

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R9, R18 | Las pestañas, los permisos, la versión simplificada, «Actualizar», sin conexión, las planillas | E67 a E75, E123, E124, E151 a E156 |
| R10 | Los períodos, las comparaciones, el gráfico, el resumen en palabras, Resumen | E76 a E81, E119, E125, E133, E140, E150 |
| R11 | Las ventas y el ranking | E82 a E87 |
| R12 | La ganancia y el resultado | E88 a E92 |
| R13 | El stock en dinero y lo que no rota | E93 a E96, E149 |
| R14 | Los gastos que no salen de la caja, los de todos los meses | E97 a E101, E104, E105, E134, E138 |
| R15 | Las compras y lo que deben los clientes | E106, E107, E126 |
| R16 | Para el contador | E108 a E112, E127, E136, E137, E139, E145 |
| R17 | Quién hizo qué | E74, E75, E99 |

Los demás de 14 están en la caja (E01 a E66, E102, E103, E113 a E118, E120, E121, E128 a E132, E135,
E141 a E144, E146 a E148, E157 a E160). **E122** (la ganancia del día en «Ventas del día») es de la
pantalla de `sales`: la pide § 11.

## 2. La idea técnica

- **Nada guardado de los demás:** cada pestaña es un pedido que lee las fachadas en ese momento (R9.5) y
  arma la respuesta. Lo propio son los gastos que no salen de la caja y los que se repiten «todos los meses».
- **Los períodos, una función pura:** `src/shared/business/periods.ts` arma, para un período y la hora
  del negocio, los tres rangos (el elegido, el anterior y el del año pasado), cortados a los mismos días y
  a la misma hora si el período no terminó (R10.2), y el texto que dice contra qué es. La usan el servidor
  y la aplicación (para mostrar el período antes de que llegue la respuesta). Los días son los del
  negocio (`src/shared/time/business.ts`).
- **Una lectura por fachada con todos los rangos:** `sales.report(ranges, parts)` contesta los tres
  rangos de una vez, por día, así la comparación no triplica los pedidos; los días cerrados se leen de
  `sales_days` (§ 3) y solo hoy y los cortes «hasta la misma hora» se piden en vivo.
- **El servidor arma solo lo que se puede ver:** cada respuesta pasa por `rules/shape.ts`, que con los
  permisos de quien pide deja afuera la ganancia, los costos, los gastos, la deuda y lo que pide «Cómo va
  el negocio completo» (R9.4, R9.11, R18). No es la vista la que tapa.
- **Lo que se ve y la planilla salen de la misma función:** la planilla de una tabla es la misma fila que
  la tabla, con el mismo período y los mismos filtros (R9.8).
- **El resumen en palabras** son frases de reglas fijas, una función pura de los mismos números
  (`src/shared/business/sentences.ts`, R10.5): una frase sin con qué armarse no sale.

## 3. Entidades

Esquema `business_overview`, además de lo de la caja.

**`business_overview.sales_days`**: lo que contestó `sales.report` para cada día cerrado, guardado (no es
una copia de datos ajenos: es la respuesta de la fachada).

| Columna | Tipo | Para qué |
|---|---|---|
| `business_day` | `date` PK | Un día del negocio anterior a hoy |
| `rules_version` | `integer` | La versión de las reglas de qué cuenta; si sube, las filas viejas se ignoran |
| `data` | `jsonb` | La fila de ese día de `sales.report`, con los repartos por medio, persona y hora |

- **Cómo se llena:** al leer, los días del rango que faltan se piden en una sola llamada a `sales.report`
  agrupada por día y se guardan. Hoy y los días de corte de cada comparación «hasta la misma hora» (R10.2)
  se piden en vivo: como mucho tres días. Sin tarea programada.
- **Cuándo se borra un día:** con `sales.day-changed` (§ 5).

**`business_overview.expenses`**: los gastos que no salen de la caja (R14.3).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | Del dispositivo: repetir no duplica |
| `date` | `date` | No posterior a hoy (R14.3, E98) |
| `category_id` | `uuid` | De `expense_categories`, activa al cargarlo |
| `cents` | `bigint` | Mayor que 0 (E98) |
| `method` | `text` | `transfer`, `debit`, `credit`, `check` u `other` |
| `note` | `text`, `null` | Hasta 200 letras |
| `recurring_id` | `uuid`, `null` | Si es de «todos los meses» |
| `created_by`, `created_at` | | Quién lo cargó (R14.4) |
| `version` | `integer` | Cambiar choca con quien cambió antes (`409`) |
| `voided_by`, `voided_at` | `null` | Anulado: queda a la vista (R14.5) |

- **Índices:** `(date desc)` para la lista y los totales del período; `(created_by, date)` para lo que
  cargó cada uno en el mes (R14.7); `(recurring_id, date) where recurring_id is not null`; `(category_id)` para
  saber si una categoría tiene gastos (caja, § 3).

**`business_overview.recurring_expenses`**: un gasto de «todos los meses» (R14.6).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | |
| `category_id`, `method`, `note` | | Lo que se propone |
| `last_cents` | `bigint` | El importe del último cargado, que se propone (E100) |
| `skipped_month` | `date`, `null` | El mes en que se tocó «Este mes no» |
| `active` | `boolean` | Sacarle la marca deja de proponerlo |

- **Se propone** una fila activa que no tiene un gasto sin anular en el mes en curso y cuyo
  `skipped_month` no es este mes. Nada se carga solo (E101).

## 4. API

Todas piden sesión. Contratos en `src/shared/contracts/business-overview/`. Los permisos se nombran sin
su grupo (`view` es `business-overview.view`); `full` es «Cómo va el negocio completo». Un pedido sin el
permiso es `403` y queda en Quién hizo qué (R9.4, E69, E105).

| Ruta | Qué | `Need` |
|---|---|---|
| `GET /api/business-overview/summary` | Resumen (§ 4.2) | `view` |
| `GET /api/business-overview/sales` | Ventas (§ 4.3) | `{ all: [view, full] }` |
| `GET /api/business-overview/sales/ranking` | `?order=units\|cents\|profit&brand=&supplierId=&after=`, de a 50 | `{ all: [view, full] }`; `order=profit`, `profit` |
| `GET /api/business-overview/purchases` | Compras (§ 4.4) | `{ all: [purchases.debt, full] }` (pregunta 1) |
| `GET /api/business-overview/inventory` | Inventario (§ 4.5) | `{ all: [view, full] }` |
| `GET /api/business-overview/expenses` | Gastos (§ 4.6) | `{ any: [profit, expenses] }` |
| `POST /api/business-overview/expenses` | `{ id, date, categoryId, cents, method, note?, recurring? }` | `expenses`; `recurring`, además `full` (E154) |
| `DELETE /api/business-overview/expenses/:id` | «Deshacer», 5 s, quien lo cargó (R14.5) | `expenses` |
| `PUT /api/business-overview/expenses/:id` | `{ version, date, categoryId, cents, method, note, recurring }` | `expenses` |
| `POST /api/business-overview/expenses/:id/void` | Anular | `expenses` |
| `POST /api/business-overview/recurring-expenses/:id/confirm` | `{ id, cents }`: carga el propuesto de este mes (E100) | `{ all: [expenses, full] }` |
| `POST /api/business-overview/recurring-expenses/:id/skip` | «Este mes no» | `{ all: [expenses, full] }` |
| `GET /api/business-overview/accountant` | `?month=` (§ 4.7) | `{ all: [profit, full] }` |
| `GET /api/business-overview/sheets/:table` | La planilla de una tabla, con los mismos parámetros que su pestaña | El de su pestaña y `full` (R18.3) |

### 4.1. El período

`?period=today|week|month|year|range&from=&to=`, el mismo en todas las pestañas (R10.1). Sin `full`, solo
`today`, `week`, `month` y `year` (R18.2): `range` es `403`. Un rango con el inicio después del fin es
`400 range-reversed` (E79); un rango de más de 3 años, `400 range-too-long` (pregunta 2). La
respuesta lleva `computedAt` y, de cada comparación, contra qué días y hasta qué hora (R9.5, R10.2).

`periods.ts`, para la hora del negocio `now`:

| Período | Elegido | Anterior | Año pasado |
|---|---|---|---|
| Hoy | De 0 h a `now` | Ayer hasta la misma hora (E125) | El mismo día del año pasado, hasta la misma hora |
| Esta semana | Del lunes a `now` (E76) | Del lunes al mismo día de la semana pasada, hasta la misma hora | La misma semana del año pasado (por número), los mismos días |
| Este mes | Del 1 a `now` | Del 1 al mismo día del mes pasado (E119); si el mes pasado es más corto, hasta su último día | Del 1 al mismo día del mismo mes del año pasado |
| Este año | Del 1 de enero a `now` | El mismo, del año pasado: una sola comparación | — |
| Rango | Los días elegidos, enteros | Los mismos días justo antes | Las mismas fechas del año pasado |

Sin `full` no se calcula el año pasado (E152). Una comparación sin datos dice «sin datos» (E78): el
porcentaje es `null` si el anterior es 0 o no hay ventas en ese rango.

### 4.2. Resumen

```ts
type Compared = { value: Amount; previous: Amount | null; change: number | null; lastYear?: Amount | null; lastYearChange?: number | null };
type Summary = {
  computedAt: string; period: PeriodInfo;
  sales: { total: Compared; count: Compared; averageTicket: Compared; byMethod: MethodRow[] };
  chart?: { days: { day: string; sales: number; previous: number; profit?: number }[] };   // full
  sentences?: string[];                                                                   // full
  profit?: { grossProfit: Compared; expenses: Compared; netResult: Compared; inventoryValue: Amount };   // profit
  customers?: { owed: Amount; overdue: Amount; credit: Amount };                          // profit
  suppliers?: { owed: Amount; dueIn7: Amount };                                           // purchases.debt
};
```

- **Las ventas** (R10.6, R11.1): `sales.report` con los rangos de § 4.1.
- **El gráfico** (R10.4, E80): las ventas por día contra el anterior, y con `profit`, la ganancia bruta;
  con «este año», por mes. Va solo con `full` (E155). Es el único gráfico de «Cómo va el negocio» (E140):
  las barras finas de las tablas son parte de la tabla.
- **El resumen en palabras** (R10.5, E81), con `full`.
- **La ganancia, los gastos y el resultado** (R12): de `sales.report` (lo vendido sin IVA, el costo de lo
  vendido y lo vendido sin costo) y los gastos del período (§ 4.6). El dinero invertido es el de § 4.5.
- **Los clientes** (R15.2, E107, E150): `customers.debtSummary()`, con lo atrasado sin los dados de baja.
- **Los proveedores** (R10.6, E124): `purchases.report`, la deuda y lo que vence en 7 días.

### 4.3. Ventas

`sales.report(ranges, parts)` con el total, la cantidad, el promedio, lo devuelto aparte (R11.3, E83), y
los repartos por medio (el crédito por cuotas, la cuenta corriente y el saldo a favor como medios, R11.5),
por persona, por día de la semana y por hora (E87). Las reglas de qué cuenta son de `sales` (R10.3,
R11.2): una venta cuenta en el día en que se hizo aunque llegue sin conexión después (E85); las anuladas y
en espera no cuentan (E82); un cobro de cuenta corriente no es venta (E84). Con `profit`, la ganancia
bruta en pesos y en porcentaje y lo vendido «sin costo» (R12.5, R12.6, E88, E91, E92).

**El ranking** (R11.4, E86): `sales.ranking(range, { order, productIds, after, limit: 50 })`: la primera
página suma el rango una vez y `sales` deja el resultado 1 minuto por sesión en la memoria; `after` es la
posición. La planilla del ranking sale del mismo resultado. El filtro
por marca pasa los productos de esa marca (`catalog.idsByBrand`) y el de proveedor, los de ese proveedor
en uso (`price-lists.productIdsOf`). Los ítems libres y los servicios van con su descripción. Sin `profit`,
la ganancia no se arma y el orden por ganancia es `403` (E69).

### 4.4. Compras

`purchases.report(ranges)`: lo comprado en el período por proveedor, de mayor a menor; los pagos hechos;
y a hoy la deuda, lo que vence en 7 días, en 30 (con las de 7, E106), lo vencido aparte, y el saldo a favor
en total y por proveedor, aparte de la deuda (R15.1, E126). Los 7 y 30 días son fijos.

### 4.5. Inventario

Números de hoy: el período no los cambia, y la respuesta lo dice (R13.1).

- **El dinero invertido** (con `profit`, R13.1 a R13.3, E93, E94, E149): `stock.quantities()` (lo
  contado de cada producto y cuántos quedan «sin contar») por `catalog.describe(ids)` (el costo de la
  lista vigente sin IVA y la marca) y `price-lists.suppliers.of(ids)` (el proveedor en uso). Total, por
  proveedor y por marca, de mayor a menor; la suma de cada reparto da el total (E94). El texto «Lo que
  cuesta reponerlo hoy…» con cuántos productos suma va en `texts.ts`, el mismo para los dos (E149). Los
  fallados no son stock.
- **Lo que no rota** (R13.4, E95, E96): los productos con stock sin ninguna venta en los días del ajuste
  `slowMoverDays`: lo contado de `stock` por el costo de `catalog`, de memoria, menos lo que devuelve
  `sales.soldSince(día)` (solo los vendidos); `sales.lastSoldAt(ids)` solo para los 50 de la página; ordenados por lo que vale lo parado, con la cantidad y la
  fecha de la última venta. Sin `profit`, el mismo orden sin los importes: el servidor ordena y no los
  manda.

### 4.6. Gastos

- **Los gastos del período** (R14.4): los de la caja (`cashExpensesBetween`, del mismo módulo) más los de
  esta tabla, sin los anulados; en total, con sus comparaciones, por categoría, y cada uno en la lista con
  su medio («Efectivo de la caja» para los de la caja, que llevan a la caja). Con el resultado y los
  retiros del dueño aparte (los retiros con motivo `owner` de la caja, R12.4, E90), que no restan.
- **Con `expenses` sin `profit`** (R14.7, E104, E138): el mes en curso, sin período, solo los cargados
  acá, y el total de lo que cargó quien pide. Nada de la caja ni del resultado.
- **Cargar, cambiar, anular** (R14.3, R14.5, E97 a E99): la categoría activa; cambiar guarda el antes y el
  después en Quién hizo qué; anulado, deja de contar y se ve. No toca la caja.
- **Todos los meses** (R14.6, E100, E101, E134): la respuesta trae `proposed` (los gastos propuestos, de
  las filas de `recurring_expenses`, con `last_cents`), solo con `{ all: [expenses, full] }`. Confirmar crea el gasto de hoy con el importe dado y
  pone `last_cents`; «Este mes no» pone `skipped_month`. Cargar con «todos los meses» crea su fila
  en `recurring_expenses`; sacarle la marca la desactiva.

### 4.7. Para el contador

`?month=YYYY-MM`, entre los últimos 12; sin mes, el anterior; el actual va `inProgress` (R16.1, E139).

- **Las ventas:** `sales.invoicesForAccountant(month)`: las facturas y notas de crédito emitidas en ARCA
  con fecha en el mes, separadas en A y B, con neto, IVA por tasa y total; y cuántas pendientes o
  rechazadas y por cuánto, que no cuentan (R16.2, E110).
- **Las compras:** `purchases.vatForAccountant(month)`: facturas y notas de crédito por tipo, con «Otros
  impuestos y percepciones» aparte (E127); las B y C con su total como neto, «IVA incluido» (E137); los
  remitos no (E111).
- **La cuenta aproximada** (R16.4, E108, E109, E145): `src/shared/business/vat.ts`, el IVA de las ventas
  (las notas de crédito restan) menos el de las compras A; «a pagar» o «a favor». Ni los otros impuestos ni
  las B y C.
- **Las planillas** (R16.5, E112): la de ventas, de las filas de `sales`; la de compras es la misma de
  Compras (11 · R6.7), con las filas de `vatForAccountant`.

## 5. Eventos

**Publica:** ninguno. A Quién hizo qué (grupo «Negocio», `src/shared/audit-log/business-overview.ts`,
los importes con `shownWith: 'business-overview.profit'`): cada gasto cargado, cambiado (con el antes y
el después) o anulado (E97, E99), «Este mes no», y cada planilla bajada con qué tabla, qué período y qué
filtros (E74). Mirar y cambiar de período no se anota (E75).

**Escucha:** `sales.day-changed { businessDay }`, en la transacción de quien lo publica: borra esa fila de
`sales_days` (una venta de un día anterior llegó sin conexión, se anuló, se corrigió o se cambió).

## 6. Conexiones y sin conexión

- **Solo pedidos:** los números se calculan al abrir una pestaña y con «Actualizar»; no cambian solos
  (R9.5, E71). Lo que tarda más de un segundo muestra su avance con la pieza de espera.
- **Sin conexión** (R9.6, E72): necesita conexión. El modelo de cada pestaña guarda en memoria la última
  respuesta con su hora; sin conexión la muestra en gris con «Reintentar». Cargar un gasto, también
  apagado con «Necesita conexión». Nada baja al dispositivo con «Trabajar sin conexión».

## 7. Pantallas

Módulo `business-overview` de la aplicación y `views/v15/business-overview/`. Maquetas `business-summary`,
`business-sales`, `business-purchases`, `business-inventory`, `business-expenses` y `business-accountant`.

| Pantalla | Modelo | Lo que se espeja |
|---|---|---|
| Las seis | `useBusinessPeriod` (el período compartido, R10.1) | `business.period` |
| 7. Resumen | `useBusinessSummary` | La respuesta, `useMirroredQuery` |
| 8. Ventas | `useBusinessSales` | `business.ranking` (orden, marca, proveedor) |
| 9. Compras | `useBusinessPurchases` | — |
| 10. Inventario | `useBusinessInventory` | `business.inventory.by` (proveedor o marca) |
| 11. Gastos | `useExpenses`, `useExpenseForm` | `expenses.filter`, `expenses.sheet` (lo tipeado) |
| 12. Para el contador | `useAccountant` | `accountant.month` |

- **Cada número abre su detalle** (R9.7, E73, E133): el texto de cómo se calcula sale de `texts.ts` y del
  `PeriodInfo` de la respuesta; ahí va la comparación con el año pasado, con `full` (E152).
- **La comparación** a la vista es la del anterior; la flecha y el porcentaje, de `describeChange`
  (`src/shared/business/`), igual en los dos.
- **Gastos en el celular:** los propuestos en una franja «N gastos para confirmar» debajo de los totales,
  que se abre al tocarla; sin propuestos, no hay franja (E134). La categoría con el selector de la caja
  (botones hasta 8, lista con buscador desde 9, E135).
- **Para el contador en el celular:** un bloque por clase de comprobante, sin tablas a lo ancho (R16.6,
  E136).
- **«Bajar planilla»** a la vista en cada tabla y en su «Otras cosas», solo con `full` (E155).
- **Los importes** son `{ cents, sensitive, private }` ([frame.md](frame.md), § 7.7); el ojo los tapa.
- **Atajos** (`shortcuts/business.ts`), con «Atajos de teclado»: ← → cambian de pestaña; Alt P y la
  letra del período; ↑ ↓ recorren las tablas; Enter abre el detalle; en Gastos, la letra de «Nuevo gasto»
  de la maqueta, Enter guarda y Esc cierra.
- **El menú:** las seis pestañas en la parte Negocio, con el `need` de § 4, en este orden, antes de
  Clientes, Proveedores y «Lo que no se vendió», que ponen `customers`, `purchases` y `sales` (E156). Sin
  ningún permiso, no aparecen (E67).

## 8. Seguridad

- **Qué datos toca:** números del negocio (ventas, ganancia, deuda, IVA); de personas, quién cobró en el
  reparto por persona y el nombre de cada proveedor y cliente de las planillas, con su CUIT.
- **Quién puede cada cosa:** la tabla de § 4. `rules/shape.ts` arma cada respuesta con `can`: la ganancia
  y los costos solo con `profit` (que incluye `price-lists.costs`), la deuda con proveedores solo con
  `purchases.debt`, lo de `full` solo con `full` (E68, E69, E124, E153, E155). Una prueba por pestaña pide
  con cada combinación de permisos y comprueba que no viajan los campos que no corresponden.
- **Lo que entra:** los parámetros por contrato (zod): el período, las fechas, el mes entre los últimos 12,
  el orden, la marca hasta 80 letras; los gastos con su importe acotado y la nota hasta 200 letras.
- **Abuso:** un rango hasta 3 años; las pestañas y las planillas con un límite de pedidos por persona
  (`limit`, 60 por minuto), porque cada una lee varias fachadas.
- **Secretos:** ninguno.
- **Quién hizo qué:** § 5; cada rechazo por permiso también.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Cómo va el negocio (con 5 años de datos)»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

Las fija la revisión 3b. Las que propone este diseño, con 5 años de datos y 300 ventas por día:

| Pedido | Consultas | Tiempo en el servidor | Baja |
|---|---|---|---|
| Resumen, «este mes» | `sales` 1 (los 3 rangos), `customers` 1, `purchases` 1, gastos 2, invertido de memoria | < 300 ms | < 15 KB |
| Ventas, «este año» | `sales_days` 1 y `sales` 1 (los días en vivo) | < 300 ms, sin avance | < 20 KB |
| Ranking, de a 50 | 1 | < 200 ms | < 10 KB |
| Inventario | `stock` y `catalog` de memoria, `sales.soldSince` 1, `sales.lastSoldAt` 1 (la página) | < 400 ms con 100.000 productos | < 40 KB |
| Para el contador | 2 | < 200 ms | < 10 KB |

Con `sales_days` (§ 3), «este año» y un rango de 3 años leen unas 1.100 filas: menos de 300 ms, sin avance.
El ranking vuelve a sumar solo en la primera página.

## 10. Lo que ofrezco

- **La fachada:** nada; nadie la llama (arquitectura).
- **Lo que registra:**
  - **Permisos** (grupo «Negocio»): `business-overview.view`; `profit`, que incluye `view`,
    `price-lists.costs` y `purchases.debt` (R9.2, E70); `expenses`; y `full`. Es `sales.not-sold` el que
    incluye `full`, como dicen la arquitectura y 02 · R7.1 (lo decidió Carlos); `full` no incluye
    `sales.not-sold`.
  - **Ajuste** `slowMoverDays` (de 30 a 730, 90, `full`, 06 · R20.1, R23.4).
  - **Menú:** las seis pestañas de Negocio (§ 7).
  - **Planillas:** con `documents.sheet`, una por tabla.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **La valuación** lee `stock.quantities()` ([stock.md](stock.md), § 10).
- **Su función para una IA conectada** ([mcp.md](mcp.md), § 4.4): `business-overview.summary`
  (`business-overview.view`, solo leer: «Cómo va el negocio» del período; la ganancia y el resultado solo
  con «Ver la ganancia»), con su esquema de salida sin datos privados.
- **La caja** está en [business-overview-cash.md](business-overview-cash.md), § 10.

## 11. Lo que pido a otros módulos

- **`sales`:** `report` por día, `ranking` por sesión, `soldSince`, `lastSoldAt` por página, `sales.day-changed`, `invoicesForAccountant` y E122: resuelto en [sales.md](sales.md), § 10.
- **`customers`:** `debtSummary()`: resuelto en [customers.md](customers.md), § 10.
- **`purchases`:** `report(ranges)` y `vatForAccountant(month)`: resuelto en [purchases.md](purchases.md), § 12
  y [la arquitectura](../architecture.md), «Las fachadas».
- **`stock`:** `quantities()`: resuelto en [stock.md](stock.md), § 10 y [la arquitectura](../architecture.md), «Las fachadas».
- **`catalog`:** `describe(ids)` e `idsByBrand(brand)`: resuelto en [catalog-c.md](catalog-c.md), § 10, con `namesOf` y
  `costOf` en lote en lugar de `describe`.
- **`price-lists`:** `suppliers.of(ids)` en lote y `productIdsOf(supplierId)`: resuelto en
  [price-lists-c.md](price-lists-c.md), § 10.
- **`frame`:** `full` en el `need` de una pestaña (ya se puede) y la pieza de espera con avance: resuelto en
  [frame.md](frame.md), § 10.

## 12. Tareas

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| N1 | Contratos, el ajuste, el grupo de Quién hizo qué | C1 | E70 |
| N2 | `periods.ts`, `sentences.ts`, `vat.ts`, `describeChange` | N1 | E76, E78, E79, E119, E125, E81, E108, E109 (las reglas puras) |
| N3 | `rules/shape.ts` y la prueba de permisos de cada pestaña | N1 | E67 a E69, E124, E153, E155 (servidor) |
| N4 | Gastos: migración, rutas, todos los meses | C2, N1 | E97 a E101, E104, E105, E138, E154 |
| N5 | Resumen | N2, N3; `sales`, `customers`, `purchases` | E77, E80, E107, E150, E151, E152 |
| N6 | Ventas y el ranking: `sales_days` (su migración), el oyente de `sales.day-changed`, el ranking por sesión | N2, N3; `sales`, `catalog`, `price-lists` | E82 a E92 |
| N7 | Compras | N3; `purchases` | E106, E126, E123 (según la pregunta 1) |
| N8 | Inventario | N3; `stock`, `catalog`, `sales` | E93 a E96 |
| N9 | Para el contador | N2, N3; `sales`, `purchases` | E108 a E112, E127, E137, E139, E145 |
| N10 | Las planillas, con su anotación | N5 a N9; `documents` | E74, E75, E112 |
| N11 | Aplicación: modelos, textos, atajos, menú, sin conexión | N5 a N9 | E71 a E73, E133, E156 |
| N12 | Vista 1.5, en el celular y en la computadora, claro y oscuro | N11 | Capturas: E80, E140, E134, E136, E149, E133; la captura de un aviso tapa Resumen (frame · E123) |

**Tarea N13, lo que piden los demás diseños** (entrega: «Cómo va el negocio», después de E9; va después de las tareas de arriba que toca): La valuación con `stock.quantities()` (§ 10). Su función para una IA conectada (`business-overview.summary`) se programa con `mcp` ([mcp.md](mcp.md), § 16, tarea 5; 19).

## Lo que decidió Carlos

1. **La pestaña Compras** pide «Ver la deuda con proveedores» y «Cómo va el negocio completo» (R18.3); quien
   tiene solo la deuda la ve en Negocio → Proveedores. Se corrigen R9.3, R9.10 y E123.
2. **El rango más largo** es de 3 años.
