# Diseño técnico · 10 · Vender (`sales`): presupuestos, pedidos de clientes y «No llevó»

Los presupuestos (R17), los pedidos de clientes (R18) y «No llevó» con «Lo que no se vendió» (R19), de las
[reglas de presupuestos, pedidos y «No llevó»](../../chapters/10-sales/rules-quotes-orders.md), con las
pantallas 6, 7 y 8. Es la entrega E8 del [plan](../design-plan.md), también «No llevó»: se anota desde Vender, pero va con
«Lo que no se vendió», que es su pantalla. Es parte del módulo `sales`: lo común está en [sales.md](sales.md); la seña y el retiro en la
factura, en [sales-invoicing.md](sales-invoicing.md).

Lo base, como está: la arquitectura (la fachada `stock.reserve(holder, …)` y `release(holder)`, el evento
`stock.reservation-reduced`, el puerto `ReservationHolders.describe` que llena `sales`, la fachada
`customerOrders.pending/arrived` y `notSold.toBuy/ordered` que lee `purchases`), [ADR-029](../adr/ADR-029-documents.md)
(el PDF del presupuesto). Un presupuesto se arma con la cuenta de la venta
([ADR-080](../adr/ADR-080-sale-arithmetic-once.md)).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R17 | Presupuestos: guardarlo, su número, la vigencia, el cliente tipeado, los estados, la lista y su selector, convertirlo entero o en parte, el precio vencido, el PDF, editar, borrar | E238 a E253, E337, E342, E305 a E308 |
| R18 | Pedidos de clientes: tomarlo, sus estados, la seña, el precio al retirar, lo que llega y lo apartado, venderlo a otro, retirar en partes, cancelar, «Sin retirar», la lista, «Para comprar» | E254 a E272, E343, E338, E309 a E315, E319 a E321, E324 |
| R19 | «No llevó»: anotarlo, el motivo, lo que no está en el catálogo, «Lo que no se vendió», juntar, pasar a «para comprar», sin conexión | E273 a E283, E333, E336, E339, E295 (con [sales.md](sales.md)), E322, E323, E346 |

## 2. Entidades

### `sales.quotes` y `sales.quote_lines`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | El de la venta en curso que se guardó (UUID v7 del dispositivo): tocar dos veces no guarda dos |
| `number` | `integer` unique | Correlativo y sin huecos, de `sales.counters` en la misma transacción (R17.2) |
| `created_at`, `created_by`, `updated_at` | | Quién lo hizo (R17.7) |
| `valid_days`, `valid_until` | `integer`, `date` | La vigencia elegida y el último día en que vale (R17.3) |
| `customer_id` | `uuid`, `null` | Un cliente guardado; si no, `contact_name` y `contact_phone` tipeados, que no se guardan como cliente (R17.4, E240) |
| `contact_key` | `text` | Nombre y teléfono para buscar sin acentos, con `searchKey` de `src/shared/search/` (R17.7) |
| `total_discount_bp`, `subtotal_cents`, `total_discount_cents`, `rounding_cents`, `total_cents` | | La cuenta, sin recargo por medio (R17.2) |
| `converted_sale_id`, `converted_at` | `null` | El estado «convertido» y el acceso a la venta (R17.6) |
| `deleted_at` | `null` | Borrado con «Deshacer» (R17.14): la lista no lo muestra; la fila se borra pasados 10 s, en la próxima escritura |
| `version` | `integer` | Editar no pisa una edición ajena |

`quote_lines`, como `sales.lines` sin lo de después de cobrar: `id`, `quote_id`, `position`, `kind`,
`product_id`, `description`, `description_key`, `unit`, `quantity`, `list_price_cents`, `price_cents`,
`manual`, `customer_discount_bp`, `line_discount_bp`, `vat_bp`, `amount_cents`, `components`.

- **El estado se calcula, no se guarda:** convertido si tiene `converted_sale_id`; vencido si hoy pasó
  `valid_until`; si no, vigente (R17.6, E241).
- **Índices:** `(created_at desc) where deleted_at is null` para la lista; `(number)`; `(customer_id)`;
  `(product_id)` y `(description_key)` en los renglones, para buscar por producto (R17.7, E242).

### `sales.counters`

`name` (PK) y `last`: el número del presupuesto se toma con `update … set last = last + 1 returning last` en la
transacción que lo guarda: sin huecos y sin repetir, aunque dos guarden a la vez.

### `sales.customer_orders` y `sales.customer_order_lines`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | Del servidor (se toma con conexión, R18.1) |
| `taken_at`, `taken_by` | | Quién lo tomó (R18.11) |
| `customer_id` | `uuid`, `null` | Un cliente guardado; si no, `contact_name` y `contact_phone`, obligatorios (R18.2) |
| `contact_key` | `text` | Para buscar por nombre o teléfono (R18.11) |
| `promised_on` | `date`, `null` | De arranque a una semana; sin día no vence (R18.2) |
| `status`, `status_since` | enum | Los del glosario: `pending`, `partlyArrived`, `arrived`, `notCollected`, `collected`, `cancelled` (R18.3) |
| `price_valid_until` | `date` | El día del pedido más la vigencia de los presupuestos (R18.5) |
| `deposit_cents`, `deposit_left_cents` | `bigint` | La seña y lo que queda para el próximo retiro (R18.4, E319 a E321) |
| `arrived_at`, `last_notified_at` | `null` | Desde cuándo cuentan los días de «Sin retirar» (R18.10) |
| `cancelled_by`, `cancel_reason` | `null` | |
| `version` | `integer` | |

`customer_order_lines`: `id`, `order_id`, `position`, `product_id` (o `null` con `description` libre),
`description`, `unit`, `quantity` (centésimos), `price_cents` (del día del pedido; `null` en lo libre, R18.5),
`arrived_qty` (lo apartado ahora), `collected_qty` (lo retirado). Lo que falta es `quantity − arrived_qty −
collected_qty`. Lo apartado vive en `stock.reservations` con el titular `sales:order-line:<id>`.

- **Índices:** `(status, taken_at)` para la lista en el orden de R18.11 (E338, E343); `(product_id, taken_at)
  where …` sobre los renglones de pedidos abiertos con algo que falta, para atender del más viejo al más nuevo
  (R18.6, E260); `(contact_key)`.

### `sales.lost_sales` y `sales.lost_sale_lines` («No llevó»)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del dispositivo: anda sin conexión (R19.6) |
| `at`, `recorded_at`, `time_unconfirmed`, `by`, `device_id`, `fingerprint` | | Cuándo y quién atendía (R19.4) |
| `reason` | enum, `null` | `noStock` («No había»), `price`, `notCarried` («No lo trabajamos»), `thinking` («Lo va a pensar») (R19.2) |

`lost_sale_lines`: `id`, `lost_sale_id`, `product_id` (o `null`), `description`, `description_key` (sin acentos
ni mayúsculas, E278), `unit`, `quantity`, `price_cents` (opcional en lo libre, R19.3), y `at` y `reason` copiados
para leer un período por índice.

- **`sales.lost_sale_merges`** (`description_key` PK, `into_key`, `name`): «Juntar con…» manda una descripción
  libre al grupo de otra y elige el nombre; «Separar» borra la fila (R19.4, E336). Solo descripciones libres.
- **`sales.to_buy`** (`product_id` PK, `passed_at`, `passed_by`): lo pasado a «para comprar» desde acá (R19.5);
  se borra cuando `purchases` avisa que entró en un pedido enviado (E323).
- **Índices:** `(at)` en los renglones, para el período; `(product_id, at)` y `(description_key, at)`.

## 3. API

| Ruta | Qué hace | `Need` | Consultas |
|---|---|---|---|
| `POST /api/sales/quotes` | `{ id, draft, validDays, contact? }`: guarda la venta en curso como presupuesto (R17.2, R17.3) | `sales.sell` | 4 |
| `GET /api/sales/quotes` | `?q=&status=open\|valid\|expired\|converted\|all&after=`: de a 50, y cuántos hay en cada opción, también en 0 (R17.7, E337, E342) | `sales.sell` | 3 + 1 de `customers` |
| `GET /api/sales/quotes/:id` | El presupuesto con los precios de hoy al lado si está vencido (R17.9) | `sales.sell` | 3 |
| `PUT /api/sales/quotes/:id` | `{ draft, validDays, version }`: editarlo si está vigente (R17.13, E305, E306) | `sales.sell` y lo que pida cada precio | 4 |
| `DELETE /api/sales/quotes/:id` | Borrarlo (no convertido); «Deshacer» con `POST …/restore` en 10 s (R17.14, E307, E308) | `sales.sell` | 3 |
| `POST /api/sales/quotes/:id/send` | `{ phone }`: el enlace y el mensaje (R17.11, E250) | `sales.sell` | 3 |
| `POST /api/sales/customer-orders` | `{ lines, customerId? \| contact, promisedOn?, deposit?: { parts } }` (R18.2, R18.4) | `sales.sell` | 6 |
| `GET /api/sales/customer-orders` | `?q=&status=&after=`: la lista y los números de arriba (R18.11) | `sales.sell` | 3 |
| `POST /api/sales/customer-orders/:id/notify` | `{ phone? }`: anota el aviso y devuelve el mensaje con lo que llegó (R18.6, E259) | `sales.sell` | 2 |
| `POST /api/sales/customer-orders/:id/cancel` | `{ reason? }` (R18.9, E267, E269) | `sales.sell` | 6 a 10 |
| `POST /api/sales/lost-sales` | `{ id, lines, reason? }`; también sin conexión (R19.1, R19.2) | `sales.sell` | 2 |
| `PATCH /api/sales/lost-sales/:id` | `{ reason }`: el motivo elegido después del toque (R19.2, E274) | `sales.sell`, solo quien lo anotó | 2 |
| `GET /api/sales/lost-sales` | `?from=&to=&reason=`: los grupos, primero lo que más se pidió (R19.4, E277 a E279) | `sales.not-sold` | 2 |
| `GET /api/sales/lost-sales/group` | `?productId=\|key=`: cada vez del grupo | `sales.not-sold` | 1 |
| `POST /api/sales/lost-sales/merges` | `{ key, intoKey, name }`; `DELETE` separa (R19.4, E336) | `sales.not-sold` | 2 |
| `POST /api/sales/to-buy` | `{ productId }`: pasarlo a «para comprar» (R19.5, E280, E323) | `sales.not-sold` y `purchases.order` (E281) | 2 |

Convertir un presupuesto y retirar un pedido **son cobrar**: el comando de [sales.md](sales.md) § 3.1 con `from`.

- **Convertir** (R17.8, R17.9): la regla toma el presupuesto (`for update`); convertido, `409 already-converted {
  saleId }` (E248). Vigente, los renglones que nombran un renglón del presupuesto valen su precio (E243);
  vencido, el del día, y la pantalla mostró los dos (E246); lo agregado, el del día. Al cobrar queda convertido
  (E244); si se vacía, no cambia (E245). El stock avisa como en cualquier venta (E247).
- **Retirar** (R18.8): los renglones del pedido que llegaron, con su precio si sigue vigente (E265) o el del día
  mostrando los dos (E266); la seña se descuenta de lo que hay que cobrar (`Bill` con lo ya pagado, toda en el
  primer retiro y lo que sobra para el siguiente, E319 a E321); se factura solo lo cobrado (R10.14, E301); lo
  retirado deja de estar apartado (`stock.release` de ese renglón y `stock.take` de la venta) y, con todo
  retirado, el pedido queda «Retirado» (E264, E312). Lo pedido por descripción se vende como ítem libre con el
  precio que se tipea (E313).

### 3.1. Cuando llega la mercadería (`customerOrders.arrived`)

`purchases` la llama en la transacción de recibir (11 · R5), una vez con todos los renglones: trae en una
consulta (`unnest` de los productos llegados) los renglones abiertos de esos productos, ordenados, reparte en
memoria y escribe en dos sentencias (3 consultas fijas, sin una por producto). Con un producto, reparte lo recibido entre los
renglones abiertos de ese producto, del pedido más viejo al más nuevo, hasta donde alcance (E260), y aparta cada
parte con `stock.reserve(trx, actor, 'sales:order-line:<id>', productId, quantity)`; con un renglón de
descripción libre (el «sin producto» de 11 · R5.15), lo marca llegado sin apartar stock (E313, E324). Cada pedido
pasa solo a «Llegó» o «Llegó en parte» (E258, E261, E310). Devuelve los pedidos que cambiaron, con el nombre, el
teléfono y qué llegó, para que la pantalla de la compra ofrezca avisar (R18.6).

### 3.2. Cuando lo apartado se va

Una venta a otro, un ajuste o la anulación de la compra (R18.7, 09 · R5.9) bajan lo apartado: `stock` reduce
primero el pedido más nuevo (por `created_at` de lo apartado, 09 · R4.8, E314). Al cobrar, `take` devuelve lo
reducido y la regla de cobrar lo resuelve; en los demás casos llega `stock.reservation-reduced`. En los dos,
`sales` baja `arrived_qty`, el pedido vuelve a «Pendiente» o «Llegó en parte» (E262, E315) y lo que
falta vuelve a `customerOrders.pending()`, que es «Para comprar» (R18.12).

### 3.3. Cancelar y «Sin retirar»

- **Cancelar** (R18.9): `stock.release` de cada renglón; la nota de crédito de la factura de la seña (o se
  cancela si estaba pendiente, E302); lo que queda de la seña, `customers.accounts.credit` de clase
  `store-credit` (que primero baja la deuda, 13 · E103), con el alta rápida con el nombre y el teléfono del
  pedido si no estaba guardado. No mueve dinero. Retirado o cancelado no se cancela (E269).
- **«Sin retirar»** (R18.10, E268): al cambiar el día del negocio, los pedidos que llegaron (entero o en parte)
  con más días que el ajuste desde el último aviso, o desde que llegaron, pasan a «Sin retirar» y liberan lo
  apartado; la seña queda en el pedido. Se puede retirar si hay stock, o cancelar.

### 3.4. «Lo que no se vendió»

Una consulta por el índice de `at`: agrupa por producto, o por la clave de la descripción pasada por
`lost_sale_merges`, con cuántas veces, cuántas unidades, los motivos y el último precio mostrado (R19.4, E277).
El grupo de un producto no ofrece «Juntar con…» ni se puede elegir para juntar (E336). Lo que no está en el
catálogo no se puede pasar a «para comprar» (R19.5).

## 4. Eventos

Escucha `stock.reservation-reduced`, `catalog.products-merged` (pasa los renglones de pedidos abiertos, los
presupuestos vigentes y «No llevó» al que queda), `catalog.unit-changed` (lo que falta de los pedidos abiertos conserva
su número, sin convertir, marcada «en la unidad anterior» para que alguien la corrija (09 · R9.1, E119)) y los de `customers` ([sales.md](sales.md) § 4).

**Quién hizo qué** (grupo «Vender»):

| Acción | Texto | Lleva |
|---|---|---|
| `quote.saved` / `.edited` / `.deleted` / `.sent` | «Guardó el presupuesto 128 por $ 45.000», «Mandó el presupuesto 128 por WhatsApp» | El total, el cliente, lo que había (editar, borrar); el envío, sin el teléfono (R17.12, R17.14) |
| La conversión | Dentro de `sale.charged`: «del presupuesto 128» | (R17.12) |
| `customer-order.taken` / `.arrived` / `.notified` / `.cancelled` / `.not-collected` / `.collected` | «Tomó un pedido de 2 un. de “Bisagra 4"” con seña de $ 10.000» | La seña, el motivo; el aviso, sin el teléfono (R18.13) |
| `lost-sale.noted` | «Anotó “No llevó”: martillo, pinza; motivo “Precio”» | Sus renglones y su motivo (R19.7) |
| `to-buy.passed` | «Pasó “Martillo Stanley” a para comprar» | |

## 5. Conexiones

Todo es `request`: las listas se calculan al abrir y con «Actualizar» (R19.6). Con el vínculo, se espejan (§ 7).

## 6. Sin conexión

- **Anda:** anotar «No llevó» (`sales.lost-sale`, comando sin conexión, E295), con la regla de la ruta al
  llegar: cada renglón, con su hora estimada.
- **Necesitan conexión:** presupuestos, pedidos y mirar «Lo que no se vendió» (R8.6, R17.1, E253, E272). Sin
  «Trabajar sin conexión», «No llevó» también está gris sin conexión (E283).

## 7. Pantallas

| Pantalla | Modelo | Piezas de `ui/` | Espejado (valores con nombre) | Local |
|---|---|---|---|---|
| 1. Vender: «Guardar como presupuesto», tomar un pedido, «No llevó» | En `useSell`: `saveQuote`, `takeOrder`, `noteLostSale` | `sheet/` con la vigencia; el pedido con sus renglones; el motivo después del toque, con `toast/` | `sale.sheet`, `sale.quoteDraft`, `sale.orderDraft`, `sale.lostSaleReason` | — |
| 6. Presupuestos | `useQuotes` y `useQuote` | `search-top/`, el selector de estado con su número en cada opción (no una pastilla, R17.7), `split/`, `toast/` con «Deshacer» al borrar | `quotes.q`, `quotes.status`, `quotes.opened`; la lista, `useMirroredQuery` | — |
| 7. Pedidos de clientes | `useCustomerOrders`, `useCustomerOrder`, `useTakeOrder` | `stat-pill/` (pendientes, llegaron, sin retirar, filtran al tocarlas), `search-top/`, una sola lista sin títulos por estado (R18.11), la marca de los que pasaron el día prometido, Cobrar de [payments](payments.md) para la seña (forma `deposit`) y para retirar | `orders.q`, `orders.filter`, `orders.opened`, `orders.sheet`; la lista, `useMirroredQuery` | — |
| 8. Negocio → Lo que no se vendió | `useLostSales` | Período (Hoy, Semana, Mes a la vista; el rango en «Otras cosas» en el celular, E333), la pastilla «Motivo» en el celular, `disclosure/` por grupo, «Juntar con…» | `lostSales.period`, `lostSales.reason`, `lostSales.opened`; la lista, `useMirroredQuery` (`refetch` con «Actualizar») | — |

- **Convertir y retirar** abren Cobrar ahí mismo, con los renglones del presupuesto o lo que llegó; «Llevar a
  Vender» pone esos renglones en la venta en curso (con `from`) y se cobra ahí (R17.8, R18.8).
- **WhatsApp:** el presupuesto y el aviso de un pedido, con `platform/whatsapp.ts` y el mensaje de `texts.ts`
  (R11.10); se abre en el dispositivo donde se tocó.
- **Atajos** (`shortcuts/quotes.ts`, `customer-orders.ts`, `lost-sales.ts`): los de las pantallas 6 a 8; en «Lo
  que no se vendió», Alt C, Alt 5 a Alt 8 y Alt P con la letra del período (R19.4, E339).

## 8. Seguridad

- **Qué datos toca:** el nombre y el teléfono tipeados en presupuestos y pedidos (datos personales de 13 ·
  R12.3): no van a Quién hizo qué (tampoco el teléfono de un envío: se anota que se mandó, sin el número) y se borran con
  `customers.customer-erased` si eran de ese cliente.
- **Quién puede:** § 3. Sin `sales.sell`, nada de esto (E252, E271); «Lo que no se vendió» con `sales.not-sold`
  (E282); pasar a comprar, además, `purchases.order` (E281).
- **Lo que entra de afuera:** como en [sales.md](sales.md) § 8; la vigencia, un entero de 1 a 90 (06 · R15.1);
  el teléfono del pedido, por `platform/whatsapp.ts`.
- **El enlace del presupuesto** (ADR-029): borrar el presupuesto lo deja de servir (E307).

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «La factura, los presupuestos y los pedidos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Pedido | Consultas | Tiempo | Baja |
|---|---|---|---|
| La lista de presupuestos o de pedidos, de a 50 | 3 | < 40 ms | < 10 KB |
| Guardar un presupuesto | 4 | < 40 ms | < 1 KB |
| `customerOrders.arrived` en una recepción de 100 renglones | 3 fijas | < 50 ms | — |
| «Lo que no se vendió» de un mes (5.000 renglones) | 2 | < 80 ms | < 15 KB |

## 10. Lo que ofrezco

- **La fachada** (para `purchases`): `customerOrders.pending()` (lo que falta de cada renglón abierto, con su
  producto o descripción, su cantidad y el nombre del cliente, R18.12, E309); `customerOrders.arrived(trx,
  actor, lines)` (§ 3.1); `notSold.toBuy()` (lo pasado a «para comprar», E322) y `notSold.ordered(trx, actor,
  productIds)` (lo saca, E323).
- **El puerto que llena:** `ReservationHolders.describe(holders)` → `{ label: «Pedido de Rosa», rank }` (09; el
  rango ordena quién pierde primero, § 3.2).
- **Lo que registra:** el documento `sales.quote` (`need: 'sales.sell'`, `render` de lo que hay hoy, con «No
  válido como factura», `linkDays` el de la factura, E249); el comando sin conexión `sales.lost-sale` (con `offline`, 15 b); la
  función para una IA conectada `sales.pending-customer-orders` (con `mcp`, 19) (solo leer, `sales.today`: los pedidos de
  clientes pendientes con el nombre del cliente y sus renglones, 19 · R4.1). «Lo que no se vendió» no es una
  función: no está en 19 · R4.1.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **«Sin retirar»** corre con `clock.onBusinessDay` ([ADR-033](../adr/ADR-033-shared-platform-pieces.md)).
- **`customerOrders.pending`, `pendingByDescription`, `arrived` (también lo pedido por descripción),
  `notSold.toBuy`, `notSold.ordered`, `notSold.dismiss` y `notSold.restore`** en la fachada de `sales`; quién
  tiene apartado es el puerto `ReservationHolders.describe`
  ([la arquitectura](../architecture.md), «Las fachadas»), para `purchases`.

## 11. Lo que pido a otros módulos

- **A `stock`:** reducir desde el pedido más nuevo, que `take` devuelva lo reducido y
  `stock.reservation-reduced` para los demás casos: resuelto en [stock.md](stock.md), § 10.
- **A `purchases`:** `arrived`, `ordered`, `pending()`, `toBuy()` y sin «Recibido sin producto» por una
  descripción libre: resuelto en [purchases.md](purchases.md), § 12.
- **A la base:** `onBusinessDayChange`: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) como `clock.onBusinessDay`.

## 12. Tareas

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| Q1 | «No llevó»: migración, anotar, el motivo; el comando sin conexión `sales.lost-sale` se registra con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11) | S3, S10 | E273 a E276, E295, E283, E346 |
| Q2 | «Lo que no se vendió»: grupos, período, motivo, juntar, pasar a comprar | Q1 | E277 a E282, E322, E323, E333, E336, E339 |
| Q3 | Presupuestos: migración, contador, guardar, lista y selector, PDF y envío | S5, `documents` | E238 a E242, E249 a E253, E337, E342 |
| Q4 | Editar, borrar y convertir un presupuesto | Q3 | E243 a E248, E305 a E308 |
| Q5 | Pedidos: tomar, la lista, avisar, cancelar, «Sin retirar» | S5, `stock.reserve` | E254 a E256, E259, E267 a E272, E309, E338, E343 |
| Q6 | La seña y el retiro (con la factura, F7) | Q5, F3 | E257, E263 a E266, E311, E312, E319 a E321, E356 (la seña sin recargo ni redondeo) |
| Q7 | Lo que llega y lo que se va: `arrived`, el evento, `pending` | Q5, `stock` | E258, E260 a E262, E310, E313 a E315, E324 (con `purchases`) |
| Q8 | Aplicación: los modelos de las pantallas 6 a 8 y lo de Vender | Q1 a Q7 | Unitarias del modelo de cada pantalla |
| Q9 | Vista 1.5: las pantallas 6 a 8, celular y computadora, claro y oscuro | Q8 | Capturas: E337, E342, E343, E333 |

**Tarea Q10, lo que piden los demás diseños** (entrega: E8; va después de las tareas de arriba que toca): «Sin retirar» con `clock.onBusinessDay`; en la fachada, `customerOrders.pendingByDescription`, `notSold.dismiss` y `notSold.restore` (§ 10); y lo que escucha (§ 4): `catalog.unit-changed` (lo que falta de los pedidos abiertos, marcado «en la unidad anterior», 09 · R9.1) y `customers.customer-erased` (el nombre y el teléfono de los presupuestos y los pedidos de ese cliente, 13 · R10.6). Pruebas: 13 · E121, la parte de presupuestos y pedidos; un pedido abierto con la unidad cambiada; las de la fachada con `purchases` de mentira.

