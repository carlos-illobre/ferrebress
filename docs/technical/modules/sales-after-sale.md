# Diseño técnico · 10 · Vender (`sales`): después de cobrar

«Ventas del día», anular, corregir, cambios y devoluciones y el cambio sin la venta (R12 a R16), de las
[reglas de después de cobrar](../../chapters/10-sales/rules-after-sale.md), con las pantallas 4 y 5. Es parte
del módulo `sales` y de su entrega E5: lo común (el esquema, la venta, sus renglones, sus movimientos de dinero,
la seguridad y lo que ofrece) está en [sales.md](sales.md); las notas de crédito y las facturas por diferencia,
en [sales-invoicing.md](sales-invoicing.md).

La decisión propia: **cómo se guarda lo que le pasa a una venta** (cada corrección, cambio, devolución o
anulación es una fila con lo que cambió; el dinero, filas que no se pisan)
([ADR-084](../adr/ADR-084-sale-changes-and-money-movements.md)). Lo que vale lo devuelto (R15.5, R15.11) sale de
la cuenta de [ADR-080](../adr/ADR-080-sale-arithmetic-once.md).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R12 | «Ventas del día»: quién ve qué, los totales, la ganancia, el día, la búsqueda, el detalle, sin conexión | E341, E173 a E185, E335, E303 |
| R13 | Anular: el permiso por día, confirmar, el stock, la factura, el dinero por donde entró, la carrera, lo ya devuelto, sin conexión | E186 a E199 |
| R14 | Corregir: hasta el cierre, qué se corrige, la diferencia, el stock y la factura por la diferencia, la carrera | E200 a E209 |
| R15 | Cambios y devoluciones: el plazo, lo fallado, lo que vale, el reintegro por medio, el tilde, la cuenta corriente, el saldo a favor, ítem libre, servicio, combo | E210 a E232, E304 |
| R16 | El cambio sin la venta | E233 a E237 |

## 2. Entidades

### `sales.changes`

Una fila por cada corrección, cambio, devolución, anulación y cambio sin la venta (ADR-084):

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del dispositivo: repetirlo no lo duplica; anular, corregir y cambiar andan sin conexión (R8.1) |
| `sale_id` | `uuid`, `null` | La venta; sin ella en el cambio sin la venta |
| `kind` | enum | `correction`, `exchange`, `return`, `void`, `exchange-without-sale` |
| `base_version` | `integer`, `null` | La `version` de la venta sobre la que se hizo: si no es la actual, no se aplica (R13.6, R14.8) |
| `at`, `recorded_at`, `time_unconfirmed`, `business_day`, `by`, `device_id`, `fingerprint` | | Cuándo, en qué día del negocio (lo devuelto cuenta el día en que se devolvió, R12.2, E231), quién y desde dónde |
| `reason` | `text`, `null` | El motivo opcional de anular (R13.2) |
| `before` | `jsonb`, `null` | La corrección: los renglones, los descuentos, el cliente, los medios y los datos de la factura de antes (R14.6) |
| `returned` | `jsonb`, `null` | Lo que vuelve: `{ lineId?, productId?, component?, quantity, faulty, valueCents }[]` (R15.1, R15.11, R16.3) |
| `taken` | `jsonb`, `null` | Lo que se lleva en un cambio sin la venta (en un cambio con venta, son renglones nuevos de la venta, con `change_id`) |
| `difference_cents` | `bigint` | Positivo, cobra; negativo, devuelve; 0, no mueve dinero (R15.6, E225) |
| `settlement` | enum | `charge`, `refund`, `store-credit`, `debt` (baja la cuenta corriente, R15.8) o `none` |
| `customer_id` | `uuid`, `null` | A quién va el saldo a favor (R15.9) |

- **Índices:** `(sale_id, at)` para el detalle de una venta; `(business_day) where kind in ('return','exchange',
  'exchange-without-sale','void')` para lo devuelto y lo anulado del día.
- **`sales.lines`** suma `change_id` (`uuid`, `null`): el renglón que se agregó en una corrección o un cambio, y
  `returned_qty` crece con cada devolución.
- **El dinero** de cada cosa va en `sales.payments` ([sales.md](sales.md) § 2), con `change_id`: un cobro
  (`difference`) o un reintegro (`refund`, `cents` negativo), por medio. La anulación pone `voided_*` en las
  filas de la venta (ADR-084).

## 3. API

**Poder ver una venta** (R12.1): propia de hoy con `sales.sell`; de hoy con `sales.today`; de otro día con
`sales.other-days`. **Poder anularla, corregirla o cambiarla** (R13.1, R14.1, R15.1): `sales.void-any`, o
`sales.void-today` si es de hoy. Una venta ajena sin permiso contesta `404`, como una que no existe.

| Ruta | Qué hace | `Need` | Consultas |
|---|---|---|---|
| `GET /api/sales/day` | `?date=&after=`: las ventas del día, de la más nueva a la más vieja, de a 50, con sus marcas; los cobros de cuenta corriente del día aparte (R12.2, R5.13); con `sales.today`, los totales (`summary`, con «Medios y aparte»); con `business-overview.profit`, la ganancia y lo vendido sin costo (R12.3, E178, E179). Sin `sales.today`, solo las propias de hoy, sin totales (E173, E174); otro día, `sales.other-days` (E180) | `sales.sell` | 3 + 1 de `customers` |
| `GET /api/sales/search` | `?q=&by=product\|customer\|amount\|invoice`: dentro de la garantía de lo fallado, con la marca de las que pasaron el plazo de cambios (R12.6, E181, E182, E303) | `{ any: [sales.void-today, sales.returns, sales.other-days] }` | 2 |
| `GET /api/sales/:id` | El detalle: renglones, medios, comprobantes, cambios con quién y cuándo, reintegros con su tilde (R12.4, E183) | Poder verla | 4 |
| `POST /api/sales/:id/void` | `{ id, baseVersion, reason? }`; también sin conexión | Poder anularla | 8 a 12 |
| `POST /api/sales/:id/correct/preview` | `{ draft }`: el total de antes, el nuevo y la diferencia (R14.4) | Poder anularla | 4 |
| `POST /api/sales/:id/correct` | `{ id, baseVersion, draft, parts?, refundParts? }`; también sin conexión | Poder anularla, y lo que pida cada cambio (R14.3) | 10 a 16 |
| `POST /api/sales/:id/exchange/preview` | `{ returned, taken }`: lo que vale cada lado y la diferencia (R15.5, R15.6) | Poder anularla, o `sales.returns` sin `taken` | 4 |
| `POST /api/sales/:id/exchange` | `{ id, baseVersion, returned, taken, settlement, parts?, refundParts?, customer? }`; el cambio también sin conexión; la devolución (sin `taken`) solo con conexión (R15.14) | Con `taken`, poder anularla; sin él, `sales.returns` (E213, E226) | 10 a 16 |
| `POST /api/sales/exchanges-without-sale` | `{ id, returned, taken, settlement: 'charge' \| 'store-credit' \| 'none', parts?, customer? }` (R16) | `sales.exchange-without-sale` | 8 a 12 |
| `POST /api/sales/payments/:id/refund-done` | El tilde de «hecho» (R15.7, E219) | Poder anular la venta, o `sales.returns` | 2 |

### 3.1. Anular (`rules/void.ts`)

1. La venta tiene que estar `charged` y en `baseVersion` (si no, `409 already-voided { by, at }` o `409 changed
   { sale }`: R13.6, E196, E197). Pide `RegisterClosings` solo para el texto (la caja de hoy).
2. **El stock:** `stock.giveBack` de lo que queda (lo vendido menos lo devuelto, también lo que se llevó en un
   cambio); lo que había sumado a «no inventariado» lo resta `stock` (R13.3, E191, E198).
3. **El dinero, por donde entró** (R13.5): pone `voided_*` en todas sus filas de dinero (cobros, diferencias y
   reintegros), y la caja arma la contrapartida en la hora de la anulación: el efectivo sale de la caja de hoy
   aunque la venta sea de un día cerrado (E192, E195); débito, crédito y transferencia quedan como reintegros
   para hacer afuera, con el tilde (E192); `customers.accounts.reverse({ ref: 'sales:sale:<id>' })` baja la
   deuda de lo vendido en cuenta corriente y devuelve lo pagado con saldo a favor (E193, E194). Lo ya
   devuelto no vuelve a devolverse (R13.7): si una devolución dejó saldo a favor, ese saldo queda y la
   anulación lo descuenta (ADR-084).
4. **La factura:** la nota de crédito por toda la factura emitida, o la factura pendiente se cancela (R13.4,
   [sales-invoicing.md](sales-invoicing.md) § 3.1).
5. Sube `version`, anota y, si vino sin conexión, publica `sales.offline-cash-applied`.

### 3.2. Corregir (`rules/correct.ts`)

1. **Hasta el cierre** (R14.2): `RegisterClosings.closedThrough(sale.at)` tiene que decir que no; si un día no
   se cerró, vale hasta el próximo cierre (E204, E205). Después, `409 register-closed`: se cambia, se devuelve
   o se anula.
2. **Lo nuevo** se arma con la misma regla de la venta (`src/shared/sales/`, ADR-080) y los mismos permisos
   (R14.3, E206): un precio a mano pide `sales.manual-price`; pasar a cuenta corriente, `sales.on-account`.
   Sin renglones o en $ 0, `422` (R14.7, E207).
3. **La diferencia** (R14.4): si sube, `parts` cobra lo que falta (filas `difference`, E202); si baja,
   `refundParts` devuelve por medio, sin pasarse de lo pagado con cada uno (filas `refund`, E201); si solo
   cambia el medio, sale por uno y entra por el otro, y la caja se mueve por la diferencia en efectivo (E203).
4. **El stock y la factura, solo por la diferencia** (R14.5): `stock.giveBack` de lo que se quita, `stock.take`
   de lo que se agrega; nota de crédito por lo que baja y factura por lo que sube; cambiar solo el medio no
   toca la factura (E201 a E203). Cambiar el cliente mueve su cuenta corriente.
5. Guarda `before`, reemplaza los renglones, sube `version` (R14.6). La segunda corrección sobre la misma
   versión recibe `409 changed { sale }` y ve cómo quedó (R14.8, E208).

### 3.3. Cambios y devoluciones (`rules/exchange.ts`)

1. **El plazo** (R15.2, R15.3): sin falla, hasta `returnDays` desde el día de la venta; con «Fallado», hasta
   `faultyWarrantyMonths`. Fuera de plazo, `409 out-of-term { days, term }` («Pasaron 18 días: el plazo es 15»,
   E214); fuera de garantía, `409 out-of-warranty` (E216).
2. **Cuánto se puede devolver:** lo vendido menos lo ya devuelto (E217). Un combo, entero o un componente (R15.11).
3. **Lo que vale** (R15.5, E210, E228, E229): `returnValue` de `src/shared/sales/`, con los descuentos, recargos
   y redondeo de la venta en proporción; lo que se lleva, al precio de hoy con las reglas de una venta.
4. **El stock** (R15.4): vuelve lo que no está fallado (`stock.giveBack`); lo fallado va a «Fallados» con
   `stock.addFaulty` (E215); lo que se lleva baja con `stock.take`. El ítem libre y el servicio no mueven
   stock (R15.10, E227).
5. **La diferencia** (R15.6 a R15.9):
   - si cobra, `parts` como en una venta (filas `difference`, E223);
   - si devuelve, **reintegro** por medio (`refundParts`, sin pasarse de lo pagado con cada uno menos lo ya
     reintegrado; se propone el efectivo, E220) o **saldo a favor** (`customers.accounts.credit` de clase
     `store-credit`, que primero baja la deuda, E304); sin cliente, `customer` trae el alta rápida (E212);
   - en una venta en cuenta corriente, primero baja la deuda (`sale-reduction`, E221); si ya no hay deuda,
     saldo a favor o reintegro en efectivo si lo pide (E222).
   - Los reintegros electrónicos quedan con «Anular en el posnet» o «Hacer la transferencia» y el tilde (E218,
     E219).
6. **La factura:** nota de crédito por lo que vuelve, factura por lo que se lleva (R15.12, E155, E156).

### 3.4. El cambio sin la venta (`rules/exchange-without-sale.ts`)

Lo que vuelve se elige del catálogo y vale el precio de hoy (R16.2, R16.3); no hay plazo. Solo `charge`,
`store-credit` o `none`: un reintegro en dinero se rechaza (`422 no-refund-without-sale`, E237). El saldo a favor
pide un cliente (E235). Abre la anomalía «Cambio sin la venta» con qué volvió, qué se llevó y quién lo aceptó, y
la acción lleva su tipo propio en Quién hizo qué (R16.4, E234). El saldo a favor se deja con
`customers.accounts.credit(…, { kind: 'store-credit', withoutSale: true })`: si después se devuelve en
efectivo, `customers` abre su anomalía (13 · R8.4, E122). Cómo se factura, en «Lo que decidió Carlos», 1.

## 4. Eventos

No publica eventos de dominio (salvo `sales.offline-cash-applied`, [sales.md](sales.md) § 4). **Quién hizo
qué** (grupo «Vender»):

| Acción | Texto | Lleva |
|---|---|---|
| `sale.voided` | «Anuló una venta de $ 20.000 y devolvió $ 20.000 en efectivo» | El motivo, lo que volvió al stock, el dinero por medio, la nota de crédito |
| `sale.corrected` | «Corrigió una venta: de $ 24.000 a $ 12.000» | Lo anterior y lo nuevo (R9.1) |
| `sale.exchanged` / `sale.returned` | «Cambió una pinza por un martillo y cobró $ 4.000», «Devolvió una pinza: $ 7.200 en efectivo» | Qué volvió (y si fallado), qué se llevó, cómo se arregló la diferencia |
| `refund.done` | «Marcó hecho el reintegro de $ 15.000 por débito» | |
| `sale.exchanged-without-sale` | «Aceptó un cambio sin la venta» | Tipo propio (R9.2) |

## 5. Conexiones

Todo es `request`: «Ventas del día» se calcula al abrir y con «Actualizar» (R12.7, E184); una venta cobrada en
ese dispositivo aparece enseguida, porque el modelo la suma de su propio resumen. Con el vínculo, se espeja
(§ 7). La factura que espera, por `sales.invoice:<saleId>` ([sales-invoicing.md](sales-invoicing.md) § 5).

## 6. Sin conexión

- **Lo que baja:** las ventas propias de hoy y las que se vieron en «Ventas del día», con sus renglones, sus
  medios y su `version` (R8.1, R12.9).
- **Los comandos** `sales.void`, `sales.correct` y `sales.exchange` (el cambio, no la devolución sola), con la
  regla de la ruta al llegar. **Si la venta cambió mientras tanto** (otra `version`, ya anulada, la caja
  cerrada para una corrección), lo que ya no tiene sentido no se aplica y va a «Hecho sin conexión» con los dos
  lados a la vista (R13.8, R14.8, E199, E209); de dos correcciones sin conexión de la misma venta, se aplica la que
  llega primero (su `version` coincide) y la otra va a revisión (offline-b, «Lo que decidió Carlos», 4).
- **«Ventas del día» sin conexión** (R12.9, E185): las propias sin mandar llevan «Sin mandar» (de la cola de
  `offline`); lo de los demás, como estaba en el último contacto, con su hora.
- **Necesitan conexión:** la devolución sin llevarse otra cosa (E232) y el cambio sin la venta (R16.5).

## 7. Pantallas

| Pantalla | Modelo | Piezas de `ui/` | Espejado (valores con nombre) | Local |
|---|---|---|---|---|
| 4. Ventas del día | `useTodaySales` y `useSaleDetail` | `stat-pill/` (total, cuántas, promedio), `disclosure/` («Medios y aparte», E341), `search-top/`, el selector de día (últimos 7 y «Elegir fecha», E335), `split/` (lista y detalle en la computadora; el detalle ocupa la pantalla en el celular), `amount/` sensible (todo, 00 · R1.13), `dots/` («Otras cosas» de la venta), `dialog/` (anular, con el botón que dice lo que pasa, R13.2) | `todaySales.day`, `todaySales.q`, `todaySales.opened`, `todaySales.sheet` (lo abierto encima); la lista y el detalle, `useMirroredQuery` (`refetch` con «Actualizar») | — |
| Corregir | `useCorrectSale`: la máquina de la venta de [sales.md](sales.md) en su forma «corregir», sobre los renglones de la venta | Las de Vender, más el total anterior, el nuevo y la diferencia | `correct.draft`, `correct.preview` | — |
| 5. Cambiar o devolver | `useReturnExchange`, con su máquina (`state.ts`): `term → returned → taken → difference → settle → done` | `sheet/` / `dialog/`, los renglones con lo que se puede devolver, «Fallado», el buscador de `catalog` para lo que se lleva, Cobrar de [payments](payments.md) para lo que cobra, el alta rápida de `customers` para el saldo a favor | `returnExchange.step`, `.returned`, `.taken`, `.settlement` | — |

- **Lo que se ve según el permiso:** el modelo muestra «Anular», «Corregir», «Cambiar o devolver», «Devolver» y
  «Cambio sin la venta» según la sesión y la venta (R12.5, E189, E190, E226, E236); el servidor lo vuelve a
  controlar.
- **El botón que confirma** dice lo que va a pasar, con el texto de `texts.ts` («Anular y devolver $ 20.000 en
  efectivo», «Devolver $ 7.200 en efectivo», «Cambiar y cobrar $ 4.000», R13.2, R15.6).
- **Atajos** (`shortcuts/today-sales.ts`, `return-exchange.ts`): Alt B, el buscador; en la venta abierta, Alt F
  y Alt C; lo demás en «Otras cosas» (pantalla 4); en Cambiar o devolver, ↑ ↓, una letra para «Fallado», otra
  para pasar a lo que se lleva, Enter confirma (pantalla 5).

## 8. Seguridad

- **Quién puede:** § 3. El servidor decide con la venta y la sesión, no con la pantalla: el día de la venta
  (el del negocio) decide `void-today` o `void-any`; una venta que no se puede ver contesta `404`.
- **El dinero:** nunca más reintegro que lo pagado con cada medio menos lo ya reintegrado; nunca dinero sin la
  venta (E237); el saldo a favor siempre a un cliente.
- **La carrera:** `version` y el `id` del cambio: dos anulaciones a la vez anulan una vez (E197); dos
  correcciones no se pisan (E208).
- **Lo que entra de afuera:** cantidades en centésimos con los decimales de su unidad, renglones que existen en
  esa venta, motivos con largo máximo, UUID v7 validados.
- **Quién hizo qué:** § 4, con quién y cuándo, también cuando lo hace otra persona que quien vendió (E230).

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Vender»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Pedido | Consultas | Tiempo | Baja |
|---|---|---|---|
| «Ventas del día», 300 ventas, con totales | 3 + 1 | < 80 ms | < 30 KB comprimido |
| Buscar una venta (6 meses) | 2, por índice | < 60 ms | < 8 KB |
| Anular | 8 a 12 en una transacción | < 100 ms | < 2 KB |
| Corregir, cambiar o devolver | 10 a 16 | < 150 ms | < 3 KB |

## 10. Lo que ofrezco

Lo de [sales.md](sales.md) § 10; de acá, las filas de reintegro y de anulación en `CashSources` y
`pendingRefunds()` (R15.7; 14 · R6.4), y el tipo de anomalía `exchange-without-sale` (`see: 'anomalies.review'`,
se marca revisada). Los comandos sin conexión de § 6. Ninguna función para una IA conectada: buscar una venta no está entre las
de 19 · R4.1.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Los dos lados de una venta que cambió** en «Hecho sin conexión» (R13.8, R14.8), con el `describe` de sus
  comandos ([offline-b.md](offline-b.md), § 12).

## 11. Lo que pido a otros módulos

- **A `business-overview`:** `RegisterClosings.closedThrough(at)` y la contrapartida sin otro punto:
  resuelto en [business-overview-cash.md](business-overview-cash.md), § 10 y [la arquitectura](../architecture.md), «El orden y los dueños de los datos» (la anulación es
  `voided` del mismo punto).
- **A `stock`:** `giveBack` con la «no inventariado» y `addFaulty` con el proveedor: resuelto en
  [stock.md](stock.md), § 10.
- **A `offline`:** los dos lados de una venta que cambió: resuelto en [offline-b.md](offline-b.md), § 12.

## 12. Tareas

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| D1 | Migración: `changes` y `lines.change_id`; `returnValue` en `src/shared/sales/` | S3, S1 | E210, E228, E229 (lo que vale) |
| D2 | «Ventas del día»: la lista, los totales, la ganancia, el día, la búsqueda, el detalle | S5, D1 | E341, E173 a E183, E335, E303 |
| D3 | Anular | D1, `stock.giveBack`, CL11 | E186, E187, E191 a E198 |
| D4 | Corregir, con `RegisterClosings` de mentira | D1, S5 | E200 a E208 |
| D5 | Cambios y devoluciones | D1, S6 | E211 a E225, E227, E230, E231, E304 |
| D6 | El cambio sin la venta y su anomalía | D5 | E233 a E235, E237 |
| D7 | Los reintegros electrónicos, el tilde y `pendingRefunds`, en E5 sin la caja (con `CashSources` de mentira); E218 y E219 contra la caja, en E6 con S9 | D3, D5; S9 para E218 y E219 | La regla y `pendingRefunds` (E5); E218, E219 (contra la caja, E6) |
| D8 | Sin conexión: los tres comandos y lo que choca; se registran con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11) | D3 a D5, S14 | E185, E199, E209, E232 |
| D9 | Aplicación: `useTodaySales`, `useSaleDetail`, `useCorrectSale`, `useReturnExchange`, textos, atajos | D2 a D6 | E184, E188, E189, E190, E226, E236 (unitarias del modelo) |
| D10 | Vista 1.5: Ventas del día, el detalle, anular, corregir, Cambiar o devolver | D9 | Capturas: E341, E183, E214 |

**Tarea D11, lo que piden los demás diseños** (entrega: 15 b; va después de las tareas de arriba que toca): «Hecho sin conexión» con los dos lados de una venta que cambió (R13.8, R14.8; § 10).

## Lo que decidió Carlos

1. **El cambio sin la venta** se factura con una factura por lo que se lleva y una nota de crédito por lo que
   vuelve, asociada al período de la garantía (a confirmar en homologación).
2. **Anular una venta después de una devolución con saldo a favor** (R13.7) devuelve solo lo que quedaba, y
   el saldo a favor de aquella devolución sigue en la ficha del cliente.
