# Diseño técnico · 10 · Vender (`sales`): vender y cobrar

Vender y cobrar en el mostrador, en el celular y en la computadora: las secciones 1 a 9 y 20 de las
[reglas de 10](../../chapters/10-sales/rules.md), con sus pantallas 1, 2 y 9
([pantallas](../../chapters/10-sales/screens.md)). Es la entrega E5 del [plan](../design-plan.md), después de
Clientes. El módulo `sales` es uno solo, en el servidor y en la aplicación, con un esquema `sales`; su diseño
está partido por tema, como el capítulo:

| Diseño | Qué tiene |
|---|---|
| Este | El módulo entero (§ 2 a § 11 valen para todos) y vender y cobrar: la venta, sus renglones, sus cobros, las ventas en espera, «Pasar a la caja», los ítems libres |
| [sales-invoicing.md](sales-invoicing.md) | La factura de ARCA (R10) y mandarla por WhatsApp o PDF (R11), entrega E7 |
| [sales-after-sale.md](sales-after-sale.md) | «Ventas del día», anular, corregir, cambios y devoluciones, el cambio sin la venta (R12 a R16) |
| [sales-quotes-orders.md](sales-quotes-orders.md) | Presupuestos, pedidos de clientes y «No llevó» (R17 a R19), entrega E8 |

Lo base, como está: la [arquitectura](../architecture.md) (el orden, las fachadas de `catalog`, `stock` y
`customers`, los puertos `ReservationHolders`, `CustomerActivity`, `CashSources` e `InvoiceIssuer`, los
registros, el lugar `customers.customer-sheet`), [ADR-028](../adr/ADR-028-module-contract.md),
[ADR-027](../adr/ADR-027-role-permissions.md), [ADR-007](../adr/ADR-007-offline-and-server-time.md) (la hora
sin conexión) y [ADR-070](../adr/ADR-070-stock-quantities.md) (las cantidades en centésimos). Las decisiones
propias: la cuenta de la venta una sola vez, en el servidor y en la aplicación
([ADR-080](../adr/ADR-080-sale-arithmetic-once.md)); las ventas en espera en el servidor, por dispositivo, y
«Pasar a la caja» ([ADR-083](../adr/ADR-083-held-sales-and-counter.md)); y cómo se guarda lo que le pasa a una
venta después de cobrarla ([ADR-084](../adr/ADR-084-sale-changes-and-money-movements.md)). Cobrar es el
diálogo de [payments](payments.md); la cuenta corriente, de [customers](customers.md).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R1, R20 | La pantalla, los permisos y lo que incluyen, el servidor que controla, lo que ve cada rol | E001 a E007, E289, E344 a E347, E350 |
| R2 | Armar la venta: buscar, renglones, cantidades, stock, dados de baja, sin precio, ítem libre y su lista, código desconocido, en espera, vaciar, total 0, la foto | E008 a E039, E334, E292, E293, E317, E349 |
| R3 | Precios, precio a mano, margen desde la venta, descuentos y su tope, descuento del cliente, la cuenta del total, el redondeo, lo que se guarda | E040 a E056, E284 a E286, E316, E340, E351 |
| R4 | El cliente en la venta, el alta rápida, sus avisos, «Cobrar cuenta» | E057 a E062 |
| R5 | Cobrar: medios, varios, vuelto, recargos, cuotas, cuenta corriente y su límite, saldo a favor, una sola vez | E063 a E082, E287, E288, E325 a E331 |
| R6 | El celular y la computadora: el espejo, cobrar una vez, el lector de corrido, «Pasar a la caja» | E083 a E092, E290, E291 |
| R7 | Combos, productos propios, servicios y dólares | E093 a E109, E294 |
| R8 | Sin conexión | E110 a E122, E295 a E298 |
| R9 | Quién hizo qué, las anomalías y los ajustes | E123 a E129 |

Los escenarios de los dólares (E102 a E108) se prueban con el capítulo 08, como dice R7.10: este diseño solo
usa el precio en pesos que resulta (§ 12). El armado del combo y su precio (E093, E094, E097 a E100, E294) son
del catálogo (G3); acá se prueba que se vende y descuenta sus componentes.

## 2. Entidades

Esquema `sales`. La plata en centavos (`bigint`); los costos, en millonésimos (`src/shared/money/`); las
cantidades, en centésimos de la unidad (`integer`, ADR-070); los porcentajes, en centésimos de punto
(`integer`: `1050` es 10,5 %); las horas, `timestamptz` del servidor o la estimada sin conexión con su marca
(ADR-007). Las tablas de la factura, de lo que pasa después, de los presupuestos, de los pedidos y de «No
llevó» están en su diseño.

### `sales.sales`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del dispositivo, creado al empezar la venta: cobrar dos veces, desde dos dispositivos o al reintentar, no la duplica (R5.11, R6.2, E080, E084). Es el mismo de su venta en espera, si la tuvo |
| `device_id`, `fingerprint` | | De dónde vino el comando y su huella: el mismo `id` con otro contenido se rechaza (ADR-028) |
| `at`, `recorded_at`, `time_unconfirmed` | | Cuándo se cobró (la hora del servidor, o la estimada sin conexión, R8.11) y cuándo llegó; la caja usa las dos (ADR-090) |
| `business_day` | `date` | El día del negocio de `at`, en su zona (00 · R8.4): «Ventas del día» y el informe de 14 (R10.3 de 14) |
| `charged_by` | `uuid` | La persona de la sesión que tocó «Cobrar» (R5.10, E082) |
| `customer_id` | `uuid`, `null` | El cliente, si tiene |
| `subtotal_cents`, `total_discount_bp`, `total_discount_cents`, `method_adjust_cents`, `rounding_cents`, `total_cents` | | La cuenta del total, cada paso (R3.7), como quedó; `charged_cents`, lo cobrado al principio |
| `invoice_kind` | enum `A`/`B` | La clase de factura que le toca (R10.2) |
| `buyer` | `jsonb`, `null` | Los datos del comprador para la factura: DNI o CUIT, razón social, domicilio, condición frente al IVA (R10.3, R10.4). Validado por el contrato |
| `status` | enum | `charged` o `voided` |
| `voided_at`, `voided_recorded_at`, `voided_by`, `void_reason` | `null` | La anulación (R13) |
| `flags` | `integer` | Bits para las marcas de la lista: corregida, con devolución, con cambio, hecha sin conexión, con reintegro sin hacer (R12.4) |
| `from_quote_id`, `from_order_id` | `uuid`, `null` | De qué presupuesto o pedido salió (R17.6, R18.8) |
| `version` | `integer` | Sube con cada corrección, cambio o devolución: la segunda que llega sobre una versión vieja no pisa (R14.8) |

- **Índices:** `(business_day, at desc)` para «Ventas del día» y el informe; `(charged_by, business_day, at
  desc)` para las propias de hoy (R12.1); `(customer_id, at desc) where customer_id is not null` para la ficha
  del cliente; `(total_cents)` para buscar por importe (R12.6).

### `sales.lines`

Los renglones como quedaron. Lo que había antes de una corrección se guarda en el cambio (ADR-084).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del dispositivo: un cambio o una devolución sin conexión nombran el renglón (R8.1) |
| `sale_id`, `position` | | El orden en que se agregó |
| `kind` | enum | `product`, `combo`, `service` o `free` (ítem libre) |
| `product_id` | `uuid`, `null` | Sin él en el ítem libre |
| `description`, `unit` | `text` | Como se vendió (R3.9): un cambio posterior del producto no cambia la venta |
| `quantity` | `integer` | Centésimos de la unidad, mayor que 0 (R2.4) |
| `list_price_cents` | `bigint`, `null` | El precio calculado del producto en ese momento (para mostrar el precio a mano «con el calculado al lado», R3.2) |
| `customer_discount_bp`, `line_discount_bp` | `integer`, `null` | El descuento del cliente (solo en precios calculados, R3.6) y el del renglón (R3.4) |
| `price_cents` | `bigint` | El precio de una unidad cobrado, ya con el descuento del cliente o puesto a mano |
| `manual` | `boolean` | Si fue a mano (R3.2) |
| `amount_cents`, `discount_cents` | `bigint` | El importe (cantidad × precio, R3.1) y el descuento del renglón en pesos (R3.5) |
| `vat_bp` | `integer` | El IVA: el del producto, o el elegido en el ítem libre (R2.8, E024) |
| `cost_micro` | `bigint`, `null` | El costo de una unidad en ese momento (R3.9; 14 · R12.1); sin costo el ítem libre y el servicio (R7.8). Del combo, la suma del costo de sus componentes al venderse, o `null` si alguno no tenía costo: el informe y la ganancia no abren `components` |
| `components` | `jsonb`, `null` | Del combo: cada componente con su cantidad por combo, su precio, su IVA y su costo (R7.5, R10.11, R15.11) |
| `returned_qty` | `integer` | Lo ya devuelto (R15.1, R13.7) |
| `review_product_id`, `reviewed_at`, `reviewed_by` | `null` | Solo el ítem libre: a qué producto corresponde o «Revisado» (R2.9) |

- **Índices:** `(sale_id, position)`; `(product_id, sale_id) where product_id is not null` para buscar ventas
  por producto (R12.6), lo vendido de cada producto (`unitsSold`, 14) y lo que más compra un cliente (13 · R2.7);
  `(sale_id) where kind = 'free' and reviewed_at is null` para la lista de ítems libres (R2.9).
- **Cada renglón cumple su cuenta:** `check (amount_cents >= discount_cents)` (R2.14: ningún renglón negativo).

### `sales.payments` (los movimientos de dinero)

Cada cobro y cada reintegro de una venta, de una seña o de un cambio, con su hora: lo que lee la caja
(`CashSources`) y lo que suma «Ventas del día» por medio (ADR-084). Una fila nunca se cambia, salvo su
anulación y el tilde de «hecho».

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | |
| `sale_id`, `order_id`, `change_id` | `uuid`, `null` | De qué venta, pedido (la seña) o cambio |
| `kind` | enum | `sale` (lo cobrado al vender), `deposit` (la seña, R18.4), `difference` (lo cobrado en un cambio o una corrección), `refund` (lo devuelto) |
| `method`, `installments` | | Los nombres del glosario: `cash`, `debit`, `credit`, `transfer`, `creditAccount`, `storeCredit` (R5.1) |
| `base_cents`, `adjust_cents`, `cents` | `bigint` | La porción del total, su recargo o descuento por medio, y lo cobrado (`cents` con signo: negativo en un reintegro) |
| `at`, `recorded_at`, `time_unconfirmed`, `by` | | Las dos horas y quién |
| `voided_at`, `voided_recorded_at`, `voided_by` | `null` | La anulación de su venta: la caja arma la contrapartida (diseño de la [caja](business-overview-cash.md), § 11) |
| `refund_done_at`, `refund_done_by` | `null` | El tilde de «hecho» de un reintegro electrónico o de un cobro electrónico anulado (R15.7) |

- **Índices:** `(at)` y `(voided_at) where voided_at is not null`, que lee la caja por ventanas; `(sale_id)`,
  `(order_id)`; `(at) where refund_done_at is null and method in ('debit','credit','transfer') and (cents < 0
  or voided_at is not null)` para los reintegros sin el tilde (14 · R6.4).

### `sales.held_sales` (las ventas en espera)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | El de la venta en curso: al cobrarla, es el de la venta (ADR-083) |
| `device_id` | `uuid` | El dispositivo donde está en espera (R2.11): el que la dejó, o la computadora a la que se pasó |
| `held_by`, `held_at` | | Quién la dejó y cuándo |
| `draft` | `jsonb` | Los renglones como se armaron (con el precio que tenían y si fue a mano), el cliente y los descuentos: `SaleDraft` del contrato, validado |
| `total_cents`, `lines_count`, `customer_id` | | Para la lista sin abrir `draft` |
| `sent_from_device_id`, `sent_by`, `sent_at` | `null` | Si se pasó a la caja: de dónde, quién y cuándo (R6.5); no cuenta para el tope |
| `ended` | enum, `null` | `charged` o `emptied`, con `ended_at` y `ended_by`: vale lo primero que llega (R6.6) |

- **Índices:** `(device_id, held_at) where ended is null`. Las terminadas se borran pasado un día, en la misma
  transacción de la próxima escritura (sin temporizador, como `stock.undo`).

### `sales.arca_credentials`

Una sola fila: el CUIT del negocio, el certificado y su clave sellados con `platform/secrets.ts`
(`{ module: 'sales', name: 'arca-certificate' }` como dato asociado, ADR-030), hasta cuándo vale, quién lo
cargó y cuándo. Su uso, en [sales-invoicing.md](sales-invoicing.md).

## 3. API

Todas piden sesión. Las de este tema:

| Ruta | Qué recibe y qué devuelve | `Need` | Consultas |
|---|---|---|---|
| `GET /api/sales/start` | Lo que Vender necesita al abrir: los ajustes de Vender que usa la cuenta (tope de descuento, recargos, cuotas, paso, tope de ventas en espera, monto para el DNI), las ventas en espera de este dispositivo y si la factura está lista para emitir | `sales.sell` | 3 |
| `POST /api/sales/products` | `{ ids }` o `{ code }` (una lectura del lector o la cámara: lo resuelve con el código exacto del índice en memoria, una ida y vuelta; `404 code-not-found`): lo que la venta necesita de cada producto al agregarlo o al retomar: precio, unidad, IVA, si se vende, si es combo (con sus componentes) o servicio, «dado de baja», el stock libre y lo apartado; con `price-lists.costs`, el costo | `sales.sell` | 3 (por las fachadas) |
| `POST /api/sales/charge` | El comando de cobrar (§ 3.1); también sin conexión | `sales.sell` y lo que pida (§ 3.1) | 10 a 14 |
| `PUT /api/sales/held/:id` | `{ draft }`: dejar en espera o poner al día; también sin conexión | `sales.sell` | 3 |
| `DELETE /api/sales/held/:id` | Vaciarla (R2.13) o retomarla y vaciarla; vale lo primero que llega (R6.6) | `sales.sell` | 2 |
| `GET /api/sales/counters` | Las computadoras con Vender abierto, con su nombre (R6.5) | `sales.sell` | 1 + la memoria del hub |
| `POST /api/sales/held/:id/send` | `{ deviceId }`: pasarla a esa computadora (R6.5) | `sales.sell` | 3 |
| `GET /api/sales/free-items` | `?reviewed=&after=`: de a 50 (R2.9) | `price-lists.load` | 2 |
| `POST /api/sales/free-items/:lineId/review` | `{ productId? }`: a qué producto corresponde, o «Revisado»; `reopen` lo vuelve (R2.9, E334) | `price-lists.load` | 2 |
| `GET /api/sales/customers/:id/activity` | La tarjeta de la ficha del cliente: sus ventas, presupuestos y pedidos, y lo que más compra (13 · R2.6, R2.7) | `customers.view` | 4 |

Cambiar el margen desde la venta (R3.3) y cargarle un código a un producto (R2.10) son rutas del catálogo, con
sus permisos: la venta las llama y toma el precio nuevo.

### 3.1. Cobrar

```ts
type ChargeCommand = {
  id: string;                         // el de la venta, UUID v7 del dispositivo
  lines: DraftLine[];                 // { id, kind, productId?, description?, quantity, priceCents, manual,
                                      //   lineDiscountBp?, vatBp? (ítem libre) }
  customerId?: string;
  totalDiscountBp?: number;
  parts: { method: PaymentMethod; base: number; installments?: number }[];
  invoice: { kind: 'A' | 'B'; buyerId?: { kind: 'dni' | 'cuit'; number: string };
             typed?: { legalName: string; address: string; vatCondition: VatCondition } };  // sin conexión, R10.5
  expectedTotal: number;              // lo que vio la persona
  from?: { quoteId: string } | { orderId: string; lines: { orderLineId: string; quantity: number }[] };
};
// La ruta con conexión no recibe hora: la pone el servidor. Sin conexión, la hora estimada y si está
// confirmada las pasa `offline` a `apply` en su `offline` (ADR-104), nunca el cuerpo.
```

La regla (`rules/charge.ts`), en una transacción:

1. **Repetido:** si la venta ya existe con el mismo dispositivo y la misma huella, devuelve la misma (E080,
   E112). Si existe con otra, `409 already-charged { by, at }` (R6.6, E091). Si su venta en espera se vació
   antes, `409 emptied { by, at }`.
2. **Los permisos de lo que trae:** un precio a mano pide `sales.manual-price` (E044); un descuento sobre el
   tope, `sales.over-discount` (E050); `creditAccount`, `sales.on-account`, y pasarse del límite,
   `sales.over-limit` (E288). Sin el permiso, `403 { need }` sin cambiar nada (R1.6).
3. **Los precios del servidor:** con `catalog.forSale` y `customers.forSale`, la regla de
   `src/shared/sales/` arma cada renglón como lo armaría la aplicación (ADR-080). **Con conexión**, si un
   precio calculado no coincide, `409 prices-changed { lines: [{ id, was, now }] }`: la pantalla muestra el
   precio que tenía y el nuevo, como al retomar una venta en espera (R2.12), y se cobra de nuevo. **Sin
   conexión** se acepta el precio cobrado (R8.4) y se anota la diferencia para la anomalía.
4. **El total:** `settle` de `src/shared/payments/` con las partes; con conexión tiene que dar
   `expectedTotal` (si no, `409 total-changed { total }`, por un ajuste que cambió en el medio). Un renglón
   sin precio o un total 0 no se cobra (`422`, R2.7, R2.14, E038, E039).
5. **El comprobante:** a consumidor final con el total sobre el monto del ajuste, hace falta el DNI o el CUIT,
   del cliente o tipeado (R10.3): con conexión, `422 buyer-id-required`. La factura A pide un cliente con CUIT
   de responsable inscripto o monotributista (R10.4): el cliente lo creó antes `POST
   /api/customers/tax-registry`; sin conexión viene `typed` y se verifica al emitir (R10.5).
6. **Escribe:** la venta, sus renglones, sus movimientos de dinero; `stock.take(trx, actor, { ref:
   'sales:sale:<id>', lines })` con los productos y los componentes de cada combo, nunca el servicio ni el
   ítem libre (R5.10, R7.5, R7.7); `take` devuelve lo apartado que perdió (del pedido más nuevo, 09 ·
   R4.8) y la regla vuelve a «falta» esos renglones de pedido en la misma transacción, sin escuchar su
   propio evento (R18.7); `customers.accounts.charge` por lo de `creditAccount` (con `deny` si no
   tiene `sales.over-limit`, `allow` si lo tiene, `offline` sin conexión: R5.7, R8.3) y
   `customers.accounts.useCredit` por lo de `storeCredit` (R5.8); termina su venta en espera (`charged`); la
   factura queda pendiente para la cola ([sales-invoicing.md](sales-invoicing.md)); lo del presupuesto o el
   pedido ([sales-quotes-orders.md](sales-quotes-orders.md)); las anomalías (§ 10) y Quién hizo qué.
7. **Después de confirmar:** despierta la cola de facturas; sin conexión, publica `sales.offline-cash-applied
   { at }`.

Devuelve `ChargedSale { id, total, change?, invoice: { status }, at }`: el resumen de después de cobrar
(R5.10).

**Los errores**, con su código del contrato (`src/shared/contracts/sales.ts`):

| Error | Cuándo |
|---|---|
| `403 { need }` | Falta un permiso (R1.6) |
| `409 already-charged { by, at }` / `409 emptied { by, at }` | Otro la cobró o la vació antes (R6.6) |
| `409 prices-changed { lines }` / `409 total-changed { total }` | Cambió un precio o un ajuste mientras se armaba (con conexión) |
| `409 over-limit { available }` | Cuenta corriente pasándose, sin `sales.over-limit` (R5.7, E287) |
| `409 not-enough-credit { credit }` | Más saldo a favor del que tiene |
| `409 customer-unavailable` | Un cliente dado de baja con cuenta corriente (R4.6), sin la cuenta habilitada |
| `422 invalid { field, why }` | Cantidad que no vale para la unidad (R2.4), descuento fuera de rango (E052), partes que no suman (R5.3), renglón sin precio, total 0, falta el DNI |
| `409 held-limit { max }` | Dejar en espera con el tope lleno (R2.11, E033) |

## 4. Eventos

**Publica:** `sales.day-changed { businessDay }` cuando una venta, una anulación o una corrección cambia lo
vendido de un día (para el resumen `sales_days` de `business-overview`); y `sales.offline-cash-applied { at }` al aplicar un comando sin conexión que mueve dinero (una venta,
una anulación, un cambio): la caja marca el cierre de esa hora (pedido de la [caja](business-overview-cash.md),
§ 11; R8.9, E120).

**Escucha** (cada uno en la transacción de quien emite):

| Evento | Qué hace |
|---|---|
| `catalog.products-merged { keptId, mergedIds }` | Pasa al que queda los renglones de pedidos abiertos, los presupuestos vigentes y «No llevó»; las ventas cobradas quedan como se vendieron (R3.9) |
| `catalog.unit-changed { productId, from, to }` | Lo que falta de los pedidos de clientes abiertos conserva su número, sin convertir, marcada «en la unidad anterior» para que alguien la corrija (09 · R9.1, E119) ([sales-quotes-orders.md](sales-quotes-orders.md)) |
| `stock.reservation-reduced { holder, productId, quantity }` | El renglón del pedido vuelve a faltar ([sales-quotes-orders.md](sales-quotes-orders.md), R18.7). Llega de un «Hay N», un conteo o una compra anulada; al cobrar, `take` lo devuelve y no se publica |
| `customers.customers-merged { keptId, mergedIds }` | Pasa al que queda las ventas, presupuestos y pedidos (13 · R10.1) |
| `customers.customer-erased { id }` | Borra el nombre y el teléfono tipeados en sus presupuestos y pedidos, y vacía `buyer` de sus ventas sin factura emitida (13 · R10.6, «Lo que decidió Carlos»); las facturadas no se tocan (ARCA) |

**Quién hizo qué** (`src/shared/audit-log/sales.ts`, grupo «Vender»; los costos con `shownWith:
'price-lists.costs'`, los importes de la venta sin tapar):

| Acción | Texto | Lleva |
|---|---|---|
| `sale.charged` | «Cobró una venta de $ 20.000: efectivo $ 10.000, débito $ 10.000» | El total, los medios con sus importes, el cliente, la factura; al abrirla, cada renglón con cantidad, precio, si fue a mano o con descuento, y lo que movió del stock (R9.1, E123). Tipos propios: `below-cost`, `over-discount`, `over-limit` (R9.2, E125). Sin conexión, la marca con sus dos horas (R9.3) |
| `sale.sent-to-counter` | «Pasó una venta de $ 20.000 a la caja “Mostrador”» | |
| `free-item.reviewed` / `.reopened` | «Anotó que “Arandela suelta” es “Arandela 6 mm”», «Marcó revisado…» | El renglón y el producto (E026) |

No se anota buscar, armar, dejar en espera, retomar ni vaciar (R9.3, E124). Lo de la factura, de lo que pasa
después, de los presupuestos, de los pedidos y de «No llevó», en su diseño.

## 5. Conexiones

| Tema o campo | Forma | `need` | Por qué |
|---|---|---|---|
| `sales.counter` | `temporary` | `sales.sell` | La computadora con Vender abierto lo escucha mientras está a la vista: así le llega al momento una venta que le pasan (R6.5), y la lista de quiénes lo escuchan es la de «Pasar a la caja» (ADR-083). Abierto solo mientras se ve Vender, sin costo cuando no |
| `sales.invoice:<saleId>` | `temporary` | `sales.sell` y poder ver esa venta (R12.1) | El resumen de después de cobrar y la venta abierta esperan su factura: «Mandar la factura» se habilita sola al emitirse (R11.5). Se cierra al emitirse, al cambiar de pantalla o al cobrar otra |
| Celular y computadora | `peer` | | La venta en curso, lo buscado, el cobro y lo abierto encima se espejan por sus valores con nombre (R1.8, R6.1) |

No hay números en el menú (00 · R1.9).

## 6. Sin conexión

En un dispositivo con «Trabajar sin conexión» (15), lo que define la etapa b de `offline`:

- **Lo que baja:** la copia del catálogo (de `catalog`, sin costos, 15 · R6.2), la de clientes (de
  `customers`), los ajustes de Vender, las ventas en espera del dispositivo, y las ventas propias de hoy y las
  que se vieron en «Ventas del día», con sus renglones, para anularlas, corregirlas o cambiarlas (R8.1). Nada
  de costos.
- **Los comandos que acepta** (`offline/`), cada uno con su regla al llegar, en el orden en que se hicieron
  (R8.7):

  | Comando | Regla al llegar | Va a «Hecho sin conexión» si |
  |---|---|---|
  | `sales.charge` | La de § 3.1, con el precio cobrado (R8.4): una diferencia mayor que el ajuste o por debajo del costo abre «Precio distinto sin conexión» (E114 a E116); una deuda sobre el límite abre «Venta sin conexión sobre el límite» (13 · R12.2, E118); se factura con la fecha de la venta (R10.8, E111); cuenta en la caja de su hora (R8.9, E120) | Quien nunca tuvo «Vender», o lo perdió después (R1.6, E296); un cliente borrado |
  | `sales.hold`, `sales.empty-held` | La de la ruta; el tope de R2.11 se controla en el dispositivo | — |
  | `sales.void`, `sales.correct`, `sales.exchange` | En [sales-after-sale.md](sales-after-sale.md) | La venta ya cambió desde otro dispositivo (R13.8, R14.8) |
  | `sales.lost-sale` | En [sales-quotes-orders.md](sales-quotes-orders.md) (E295) | — |

- **El tope de horas** (R8.5, E117): el dispositivo no deja cobrar pasadas las horas del ajuste de entrar sin
  conexión desde el último contacto; **el servidor lo vuelve a mirar** al llegar: lo hecho pasado el tope va a
  «Hecho sin conexión» con «Pasado el tope de horas» (15 · R4.3, E104; [offline-b.md](offline-b.md), § 4).
- **Necesitan conexión** (R8.6, E121): el margen, la foto, «Pasar a la caja», la devolución sin llevarse otra
  cosa, el cambio sin la venta, presupuestos, pedidos, «Lo que no se vendió», mandar la factura, el padrón y
  «Ventas del día» de los demás.
- **Sin «Trabajar sin conexión»** (R8.10, R20.3, E122, E344): Vender se ve gris y no cobra; la venta en curso
  queda en la memoria de la pestaña, sin guardarse en el dispositivo, hasta que vuelve la conexión.

## 7. Pantallas

App: `src/app/modules/sales/`. Vista: `views/v15/sales/`. Las de este tema:

| Pantalla | Modelo | Piezas de `ui/` | Espejado (valores con nombre) | Local |
|---|---|---|---|---|
| 1. Vender | `useSell`, con la máquina de la venta en curso (`state.ts`) | El buscador de `catalog` (`useProductSearch`, con el lector y la foto), la tabla de renglones (en el celular, lista con «Otras cosas» por renglón), `amount/` (costo y margen sensibles; precio, renglones y total nunca, 00 · R1.13, E340), `help/` en cada número (su cuenta, R1.10), `stat-pill/` (avisos del renglón), `toast/` con «Deshacer», `offline-pill/` | `sale.draft` (la venta en curso entera), `sale.selected` (el renglón marcado), `sale.sheet` (lo abierto encima: ítem libre, descuento, en espera, «No llevó», presupuesto, pedido), `sale.lastCharged` (el resumen, R5.10, que el otro ve como «Cobrada», R6.2); lo buscado, el de `useProductSearch`; las ventas en espera, `useMirroredQuery` | La cámara abierta y su lectura de corrido (R6.3, es del dispositivo que lee); dónde está el cursor |
| 2. Cobrar | El diálogo de [payments](payments.md), con `useInvoiceAsk` en el lugar `sales.charge-invoice` (DNI, «Factura A», el CUIT y el padrón, o las cajas para tipear sin conexión) | Las de Cobrar | Las de Cobrar; `sale.invoiceAsk` | — |
| 9. Catálogo → Ítems libres | `useFreeItems` | Lista con `useSeen`, el buscador de productos de `catalog`, `toast/` con «Deshacer» | `freeItems.filter`, `freeItems.opened`; la lista, `useMirroredQuery` | — |

- **La máquina de la venta** (`state.ts`), un reductor puro sobre `SaleDraft`: `add(product)` (suma 1 si ya
  está, R2.2), `addFree`, `setQuantity`, `setPrice` (a mano), `resetPrice`, `setLineDiscount`,
  `setTotalDiscount`, `setCustomer` (aplica su descuento, R3.6), `removeLine`, `empty`, `hold`, `resume`,
  `charged`. Cada acción recalcula la cuenta con `src/shared/sales/` (ADR-080): agregar un renglón no espera al
  servidor (R1.9, E010). Quitar un renglón y vaciar dejan su «Deshacer» (el estado de antes, en la memoria).
- **Al agregar un producto**, el renglón aparece con lo que trajo la búsqueda y `POST /api/sales/products`
  completa lo que falte (combo, costo, apartados); el aviso de stock mira lo libre, y en un combo cada
  componente (R2.5, R7.1). Sin conexión, todo sale de la copia.
- **Al retomar una venta en espera** se piden sus productos: lo que cambió de precio muestra los dos (R2.12,
  E034); lo puesto a mano y el ítem libre quedan como estaban (E035).
- **Los avisos del cliente** (R4.3): «Cuenta atrasada», lo que le queda hasta el límite, su saldo a favor, con
  lo que devuelve `customers` (sin datos que quien vende no ve, 13 · R10.5).
- **«Pasar a la caja»** (R6.5): con una sola computadora va directo; con más, una hoja con sus nombres.
- **El lector de mostrador** (R6.8, E349): el buscador es un formulario que se manda con Enter; la lectura
  agrega o suma 1 y el cursor vuelve al buscador, con o sin «Atajos de teclado». Una lectura (lector o
  cámara) va directo a `POST /api/sales/products { code }`: una ida y vuelta, sin pasar por el buscador;
  agregar desde la lista de resultados sigue como está.
- **Atajos** (`shortcuts/sell.ts`), con «Atajos de teclado»: las ocho letras fijas de la pantalla 1 (cobrar,
  escanear con Alt E, cantidad, precio, quitar, descuento, cliente, en espera), ↑ ↓ por resultados y renglones,
  y los menús «Otras cosas». Sin él, todo con el mouse (R20.5, E350).
- **El celular** (pantalla 1, «Celular»): a la vista el cliente, el buscador, «Escanear» y «Cobrar» con el
  total; el resto en «Otras cosas».
- **Textos** (`texts.ts`): los de la maqueta, cortos, con la larga en «?»; los motivos cortos de cada medio
  apagado (R5.7): «Falta el permiso», «Elegí un cliente», «Cuenta no habilitada».
- **El menú** (`src/app/assembly/menu.ts`): la parte `sell` con `sell` (`/sell`, `sales.sell`), `today-sales`
  (`/sell/today`, `sales.sell`: sin «Ver las ventas del día» muestra solo las propias, R12.1), `quotes` y
  `customer-orders` (`sales.sell`); `not-sold` en Negocio (`sales.not-sold`) y `free-items` en Catálogo
  (`price-lists.load`).

## 8. Seguridad

- **Qué datos toca:** las ventas (plata y lo vendido), los costos y márgenes (sensibles), los datos del
  comprador para la factura (DNI o CUIT, razón social, domicilio), que guarda la venta porque la factura los
  lleva (13 · R12.3; ver «Lo que decidió Carlos», 4) y el certificado de ARCA.
- **Quién puede:** las tablas de § 3 de cada diseño. **El servidor recalcula todo** con la misma regla que la
  aplicación (ADR-080): un precio a mano, un descuento sobre el tope o la cuenta corriente sin permiso se
  rechazan aunque la pantalla los deje (E044, E050, E288); el total se cobra como lo calcula el servidor; el
  costo solo baja con `price-lists.costs` (y la ganancia, con `business-overview.profit`, R12.3).
- **Lo que entra de afuera:** todo por el contrato (zod): cantidades enteras en centésimos y con los
  decimales de su unidad (`src/shared/quantity/`), precios y porcentajes enteros acotados, textos con largo
  máximo (la descripción del ítem libre se muestra siempre como texto), UUID v7 de la venta y de cada renglón
  por `platform/ids.ts`. El comprador se valida como en `customers` (CUIT con su dígito, DNI solo dígitos).
- **Repetir y la carrera:** el `id` de la venta y la huella hacen idempotente cobrar; la venta en espera
  termina una sola vez (`ended`), con lo primero que llega; `version` frena la segunda corrección.
- **Sin conexión:** lo que llega se controla con los permisos que la persona tiene al llegar y con los que
  tenía al hacerlo (R1.6, E296); el precio cobrado se acepta pero se compara (R8.4); el tope de horas lo
  aplica el dispositivo (R8.5).
- **Secretos:** el certificado de ARCA, sellado ([sales-invoicing.md](sales-invoicing.md)).
- **Quién hizo qué:** § 4 de cada diseño. Cada rechazo por permiso queda anotado (E003).

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Vender»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

Las fija la revisión de performance (3b). Las que propone este diseño, con 100.000 productos y 300 ventas por
día:

| Pedido | Consultas | Tiempo | Baja |
|---|---|---|---|
| Agregar un renglón o cambiar una cantidad (en la aplicación) | 0 | < 100 ms hasta verse (R1.9, E010), la cuenta < 5 ms | — |
| `POST /api/sales/products` | 3, por clave | < 30 ms | < 2 KB por producto |
| `POST /api/sales/charge` | 10 a 14 en una transacción (más 1 por cliente en cuenta y las de `stock.take`) | < 120 ms | < 2 KB |
| `GET /api/sales/start` | 3 | < 30 ms | < 4 KB |
| Dejar en espera | 3 | < 30 ms | < 1 KB |

`queries.test.ts` cuenta las consultas de cada pedido; la prueba de E010 corre en `pnpm perf`.

## 10. Lo que ofrezco

- **La fachada** (`index.ts`), para los que vienen después (`purchases`, `business-overview`, `stock-counts`):
  - `report(ranges, parts)` (14 · R10 a R12), **por día**, en una consulta para todos los rangos: el total
    vendido con recargos y redondeo, la cantidad, lo devuelto, lo cobrado por medio (Crédito por cuotas), lo
    vendido sin IVA, el costo y lo vendido sin costo, con los repartos por persona y hora; `business-overview`
    guarda los días cerrados en su `sales_days` y los borra con `sales.day-changed`;
  - `ranking(range, { order, productIds?, after, limit })` (por unidades, pesos o ganancia, 14 · R11.4): la
    primera página suma el rango y lo deja 1 minuto por sesión en memoria; `after` es la posición;
  - `soldSince(day)` (los productos vendidos desde ese día, por el índice de día) y `lastSoldAt(productIds)`
    solo para una página (`lateral … limit 1`);
  - `unitsSold(since)`, sin ids: solo los vendidos, en una consulta agrupada (las letras de 16 y el mínimo
    sugerido, 14 · R13.4, 09);
  - `customerOrders.pending()`, `customerOrders.pendingByDescription()` y
    `customerOrders.arrived(trx, actor, lines)` (reparte lo pedido por producto y por descripción, en 3
    consultas fijas), `notSold.toBuy()`, `notSold.ordered(trx, actor, productIds)`, `notSold.dismiss` y
    `notSold.restore` ([sales-quotes-orders.md](sales-quotes-orders.md));
  - `invoicesForAccountant(month)`, con las pendientes y rechazadas aparte ([sales-invoicing.md](sales-invoicing.md)).
  - Quién tiene apartado no va en la fachada: es el puerto `ReservationHolders.describe`.
  - `cashBetween` y `lateArrivals` de la arquitectura quedan cubiertos por el puerto `CashSources`, que lee
    la caja con sus dos horas (ADR-090): no hacen falta como funciones aparte.
- **Los puertos que llena:** `CashSources` (las filas de `sales.payments`, con la forma de la caja, y
  `pendingRefunds()`), `ReservationHolders.describe` («Pedido de Rosa», [sales-quotes-orders.md](sales-quotes-orders.md))
  y `CustomerActivity` de `customers` (`counts`, `invoiceLabels`, `mostBought`).
- **El lugar** que llena: `customers.customer-sheet`, con la tarjeta de sus ventas, presupuestos, pedidos y lo
  que más compra (`GET /api/sales/customers/:id/activity`, `need: 'customers.view'`).
- **Lo que registra:**
  - **Permisos** (`src/shared/contracts/permissions/sales.ts`, grupo «Vender»): los de la tabla de la
    arquitectura, con sus `includes` (R1.2, R1.3, E005, E289); `sales.exchange-without-sale` sin sumarse a
    otro rol que el Administrador (E006); `sales.arca-certificate`, grupo «Administración», `superadmin`
    (R10.13).
  - **Ajustes** (`src/shared/contracts/settings/sales.ts`), con los rangos de 06 · R15.1 y R16.1, `see:
    'sales.sell'` (la venta los lee) y `change: 'settings.change'` (E127 a E129): grupo «Vender»: `discountCap`,
    `heldMax`, `methodRates` (efectivo, débito, transferencia, cuenta corriente), `installments`,
    `quoteValidDays`, `pickupDays`, `returnDays`, `faultyWarrantyMonths`, `offlinePriceDiffPct`; grupo
    «Factura»: `buyerIdThreshold` (sin valor de arranque), `invoicePendingDays`, `invoiceLinkDays`.
  - **Tipos de anomalía** (`src/shared/contracts/anomalies/sales.ts`), con `see: 'anomalies.review'`:
    `below-cost-manual-price` y `offline-price-difference` (se marcan revisadas; el costo, con `shownWith:
    'price-lists.costs'`, E126); `invoice-not-issued`, `invoice-data-unverified` (en
    [sales-invoicing.md](sales-invoicing.md)); `exchange-without-sale` (en [sales-after-sale.md](sales-after-sale.md)).
  - **Documentos y comandos sin conexión:** en cada diseño; los comandos se programan con `offline` (15 b).
    **Funciones para una IA conectada** (los nombres de [mcp.md](mcp.md), § 4.4, 19 · R4.1; se programan con
    `mcp`, en 19): `sales.summary` (las ventas de un período: cantidad, total, ticket
    promedio; `sales.today`, otros días con `sales.other-days`) y `sales.pending-customer-orders`
    ([sales-quotes-orders.md](sales-quotes-orders.md)).
  - **Menú:** § 7.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **En la fachada:** la de arriba (con las reglas de 14 · R10.3, R11.2, R12.1 y R12.2 en `report`).
- **E122:** «Ventas del día» no arma la ganancia sin `business-overview.profit` (14 · R9.11), con su prueba.
- **Lleno `CustomerActivity`** (`counts`, `invoiceLabels`, `mostBought`) en el `context.ts` de `customers`.
- **Su `CashSource`** (las ventas sin el vuelto, las señas, los reintegros, lo vendido en cuenta corriente y
  con saldo a favor; las ventas en espera no) y el evento **`sales.offline-cash-applied { at }`**.
- **Llama a la fachada de `stock`** con las formas de [stock.md](stock.md), § 10, en centésimos: guarda en
  cada renglón sus `movements`, llena `ReservationHolders.describe` (solo el nombre), resuelve lo que devuelve `take` y escucha `stock.reservation-reduced` y
  `stock.reservation-restored`, y pone los `movements` en `stockMovements` (E96); la venta rechazada en la
  revisión de lo hecho sin conexión también llama a `take` (15 · R11.5).
- **Los permisos de Vendedor** de `sales`, con sus identificadores, para `users`.
- **Sus comandos sin conexión** (anular, corregir, cambiar, «No llevó» incluidos) con `accept`, `reject`,
  `describe` y `rejectSays`; **sus funciones para una IA conectada** ([mcp.md](mcp.md), § 4.4) y, en la
  segunda etapa, el presupuesto con `propose` y `apply`.
- **Los productos de un comando sin conexión** pasan por `catalog.resolve` al aplicarse (07 · R12.14, E123),
  como en `purchases` y `stock-counts`.
- **Prueba con los datos de `price-lists`** el combo como un renglón con sus componentes (E095, E096), los
  servicios sin stock ni redondeo (E101) y todo en pesos (E109).

## 11. Lo que pido a otros módulos

- **A `catalog`:** `forSale` ampliado, `useProductSearch` con precio, unidad, stock y la restricción de
  «Productos propios y combos», «Combo sin precio» y la foto desde Vender: resuelto en [catalog-c.md](catalog-c.md), § 10.
- **A `stock`:** `take` con los combos abiertos y lo de «no inventariado» por renglón, y `levelsOf` con lo
  apartado: resuelto en [stock.md](stock.md), § 10.
- **A `business-overview`:** `RegisterClosings.closedThrough(at)` y los medios del glosario: resuelto en
  [business-overview-cash.md](business-overview-cash.md), § 10.
- **A `administration`:** los datos del negocio: resuelto en [administration.md](administration.md), § 13.8.
- **A `realtime`:** `listeners(topic)` y mandar a uno solo: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md)
  (`realtime.listeners`, `realtime.sendTo`).
- **A `offline`:** los comandos, la copia y el aviso de lo rechazado: resuelto en [offline-b.md](offline-b.md), § 12.
- **A `anomalies`:** una acción con su propio permiso: resuelto en [anomalies.md](anomalies.md), § 10.

## 12. Tareas

Las de todo el módulo, en orden; cada una con sus pruebas primero, que nombran sus escenarios (`sales-E063`).
Las de la factura (F), de después de cobrar (D) y de presupuestos, pedidos y «No llevó» (Q), en su diseño.

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| S1 | `src/shared/sales/` (ADR-080): el renglón, el descuento del cliente y de la venta, la factura y lo devuelto (la `Bill` y el reparto son de `payments`, P0) | P0, P1 | E040, E041, E049, E051 a E054, E056, E284 a E286, E316, E101 (la cuenta); 13 · E25 a E27, E91, E92 |
| S2 | Contratos (`contracts/sales.ts`), ajustes, tipos de anomalía, grupo de Quién hizo qué | E1 (base) | E005, E006, E289, E127 a E129 |
| S3 | Migración: `sales`, `lines`, `payments`, `held_sales`; `pnpm db:types` | S2 | — |
| S4 | `POST /api/sales/products` y `GET /api/sales/start` | S3, `catalog.forSale`, `stock.levelsOf` | E014, E016 a E019, E096, E113 (sin conexión, la copia) |
| S5 | Cobrar en el servidor: § 3.1 sin cuenta corriente | S1, S4, `stock.take` | E003, E004, E015, E022, E039, E044, E045, E046, E050, E063 a E072, E080 a E082, E095, E109, E123, E125, E126 |
| S6 | Cuenta corriente y saldo a favor al cobrar, con `customers` | S5, CL11 | E073 a E078, E287, E288; 13 · E29, E32, E35, E59, E93 |
| S7 | Ventas en espera y «Pasar a la caja» (ADR-083) | S3 | E031 a E033, E036, E089 a E092, E290, E291, E124 |
| S8 | Ítems libres: la lista y su revisión | S5 | E025 a E027, E334 |
| S9 | `CashSources` de `sales`, `offline-cash-applied` | S5, la caja (C12) | E081, E120 (contra la caja), 14 · E09, E10, E12, E13 |
| S10 | Aplicación: `state.ts` de la venta, `useSell`, `useFreeItems`, textos, atajos, menú; deja en Cobrar el lugar con nombre de la factura, vacío (`useInvoiceAsk` es de F10) | S1, P2, `useProductSearch`, `useCustomerPick` | E001, E002, E008, E009, E011 a E013, E020, E021, E023, E024, E028 a E030, E034, E035, E037, E038, E042, E043, E047, E048, E055, E057 a E062, E079, E086, E340, E351, E349, E350 |
| S11 | El espejo y los dos dispositivos | S10 | E007, E083 a E085, E087, E088 (con la prueba del espejo y la del lector) |
| S12 | La foto desde Vender | S10, `catalog` (la foto) | E292, E293, E317 |
| S13 | Combos en la venta, con el combo de `catalog` | S5, `catalog` | E093 a E100, E294 (el armado y su precio, con las pruebas de `catalog`); E095, E096 (acá) |
| S14 | Sin conexión: `sales.charge`, `sales.hold`, la regla de llegada, el aviso; se registra con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11) | S5 a S7, `offline` 15b | E110 a E112, E114 a E119, E121, E122, E295 a E298, E344 |
| S15 | Vista 1.5: Vender, Cobrar (con el lugar de la factura, que llena F11), Ítems libres; celular y computadora, claro y oscuro | S10 | Capturas: E001, E340 (E347 la prueba F11) |
| S16 | Performance | S10 | E010 (`pnpm perf`, 100.000 productos) |
| S17 | Dólares: el precio en pesos que resulta | `price-lists` (08 · R15) | E102 a E108 (con las pruebas de `price-lists`), E109 |
| S18 | Punta a punta, justificadas antes ante Carlos: cobrar con el celular y la computadora vinculados; «Pasar a la caja» entre dos dispositivos | S11, S7 | E083, E089 |

E345 (sin «Productos propios y combos») y E346 (sin «Cómo va el negocio completo») se prueban en S10 con la
búsqueda de `catalog` y en Q, respectivamente.

**Tarea S19, lo que piden los demás diseños** (va después de las tareas de arriba que toca), partida por entrega (§ 10):

- **E5:** `CustomerActivity`; la ruta `GET /api/sales/customers/:id/activity` y su tarjeta en
  `customers.customer-sheet` (las ventas, presupuestos y pedidos del cliente y lo que más compra, en 4 consultas); `customer-erased` con el `buyer` de las ventas sin factura; `take` que devuelve lo
  reducido. Pruebas: 13 · E19, E25 a E27, E91, E92 (con CL16), E121 (la parte de las ventas sin factura) y
  14 · E122.
- **E7, con la factura:** `invoicesForAccountant` y la acción de «Factura sin emitir». Prueba: E318.
- **E11, con «Cómo va el negocio»:** `report` por día con `sales.day-changed`, `ranking` por sesión,
  `soldSince` y `lastSoldAt` por página.
- **E12, con 16:** `unitsSold(since)` sin ids.
- **No van acá:** su `CashSource` y `sales.offline-cash-applied` los hace S9 (E6, con la caja); los comandos
  con `accept`, `reject`, `describe` y `rejectSays` se registran con `offline` ([offline-b.md](offline-b.md),
  § 14, tarea 11; 15 b); las funciones para una IA conectada, con `mcp` ([mcp.md](mcp.md), tarea 5; 19).

## Lo que decidió Carlos

1. **«Buscar con una foto» en la computadora** está, con el celular vinculado (R2.16); se corrige E293.
2. **Un precio que cambia mientras se arma una venta con conexión:** antes de cobrar, el renglón muestra el
   precio viejo y el nuevo, y se cobra el nuevo.
3. **La seña** se cobra sin recargo por medio ni redondeo.
4. **Los datos del comprador al borrar un cliente** (13 · R10.6): se conservan solo en la venta facturada y se
   borran de las ventas sin factura, los presupuestos y los pedidos.
5. **El envío por WhatsApp** se anota en Quién hizo qué sin el teléfono; se corrige 10 · R11.9.
6. **Un enlace alterado** (10 · E166) muestra la misma página que uno vencido («ya no está disponible»).
