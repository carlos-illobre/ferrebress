# Diseño técnico · 11 · Compras (`purchases`)

Pedirle a un proveedor, recibir la mercadería, y lo que se le debe y se le paga: las
[reglas de 11](../../chapters/11-purchases/rules.md) enteras, con sus [pantallas](../../chapters/11-purchases/screens.md).
Es la entrega E9 del [plan](../design-plan.md) sin la foto, y la foto leída con IA después (§ 9), con
`ai` ([ADR-031](../adr/ADR-031-ai-module.md)).

Lo de base, como está: la [arquitectura](../architecture.md) (`purchases` es el 18 del orden: llama a
`catalog`, `price-lists`, `stock` y `sales` por su fachada; llena `CashSources` de la caja),
[ADR-028](../adr/ADR-028-module-contract.md), [ADR-027](../adr/ADR-027-role-permissions.md),
[ADR-029](../adr/ADR-029-documents.md) (el PDF del pedido y la planilla) y
[ADR-031](../adr/ADR-031-ai-module.md) (la foto). Las decisiones propias:
[ADR-091](../adr/ADR-091-accounts-allocation.md) (la deuda por comprobante y su imputación), [ADR-092](../adr/ADR-092-previous-version-from-audit-log.md) («Ver lo que había» sale de
Quién hizo qué) y [ADR-093](../adr/ADR-093-voucher-photo.md) (la foto del comprobante).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R1, R13 | Las pantallas, los cinco permisos, lo tapado, lo que ve cada rol | E01 a E09, E188, E189, E194, E195 |
| R2 | El costo, el precio del renglón, lo que difiere, «sin producto» | E10 a E18, E146 |
| R3 | «Para comprar» | E19 a E30, E147 a E149, E169, E170 |
| R4 | El pedido al proveedor, «viene de a N» | E31 a E47, E179, E180, E192 |
| R5 | Recibir | E48 a E71, E150 a E153, E181 a E185, E190 |
| R6 | El comprobante, la factura, el IVA, varios remitos, la planilla | E72 a E85, E154 a E156, E171 |
| R7 | La foto leída con IA | E86 a E103, E178, E186, E187 |
| R8 | Los pagos, la deuda, el saldo a favor | E104 a E117, E157 a E164, E172 a E175, E193 |
| R9 | Las notas de crédito | E118 a E120, E165 a E168, E176 |
| R10 | Anular y corregir | E121 a E134, E177, E191 |
| R11 | Sin conexión | E135 a E140, E196 |
| R12 | Quién hizo qué y las anomalías | E141 a E145 |

## 2. La idea técnica

- **La compra no toca el costo** (R2.1): guarda lo que se pagó por renglón y lo compara con el costo de la
  lista de ese proveedor, que da `price-lists`. El costo sigue saliendo solo de las listas.
- **La deuda se lleva por comprobante** (R8.1), con una regla parecida a la de la cuenta corriente de un cliente
  (13): cada factura debe su total menos lo que le imputaron los pagos, las notas de crédito y el saldo a
  favor; lo que sobra es saldo a favor y se imputa solo a lo que se deba después, de la más vieja a la más
  nueva. La regla de imputar está una sola vez, en `src/shared/payments/allocate.ts` (ADR-091, la misma de la cuenta de los clientes), y la usan
  el servidor y la aplicación (para mostrar «cómo queda cada factura» antes de confirmar, sin pedir nada).
- **Lo que mueve stock lo escribe `stock`** dentro de la transacción de la compra (`receive` con lo roto, `unreceive`,
  `closeFaulty`, `reopenFaulty`), con la referencia de la compra
  (`purchases:purchase:<id>`). Lo apartado para clientes lo reparte `sales`
  (`customerOrders.arrived`), que conoce los pedidos de clientes y le pide el apartado a `stock`.
- **Una recepción es un comando**: lleva el identificador que genera el dispositivo (UUID v7) y se aplica
  una vez, con conexión o sin ella (ADR-028; constitución, IV). La recepción a medio cargar es un borrador
  del servidor con ese mismo identificador: al confirmarla, el borrador se vuelve la compra en la misma
  transacción.
- **El estado del pedido sale de lo recibido:** cada renglón del pedido guarda cuánto se recibió contra él
  (`received`), que mueven, en la misma transacción, recibir, corregir y anular. El estado se calcula de
  ahí y de las marcas de enviado, cancelado y cerrado.
- **La foto no se guarda** (R7.2): se achica en el servidor en memoria, va a Claude por `ai.run` y vuelve
  como datos que la persona revisa; nada se escribe hasta confirmar la compra (ADR-093).

## 3. Entidades

Esquema `purchases`. La plata en centavos (`bigint`), los precios de los renglones en millonésimos como
el costo (`src/shared/money/`), las cantidades en centésimos enteros de la unidad de venta (`integer`, [ADR-070](../adr/ADR-070-stock-quantities.md)), como `stock`.

### Pedidos

**`purchases.orders`**

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | Del dispositivo |
| `supplier_id` | `uuid` | De `price-lists` |
| `created_by`, `created_at` | | Quién lo armó (pantalla 3) |
| `sent_by`, `sent_at` | `null` | «Enviado»; los días y «Atrasado» se cuentan desde acá (R4.9) |
| `ended` | `text`, `null` | `cancelled` o `closed-incomplete` (R4.7) |
| `ended_by`, `ended_at`, `end_reason` | `null` | |
| `version` | `integer` | Para «Deshacer» y los cambios a la vez |

- **El estado** se calcula: sin `sent_at`, «Borrador»; con `ended`, ese; si no, por lo recibido de sus
  renglones: nada, «Enviado»; algo, «Recibido en parte»; todo, «Recibido» (R4.6).
- **Índices:** `(sent_at desc)` para la lista (R4.10); `(supplier_id) where ended is null` para los
  pedidos que esperan mercadería de un proveedor (R5.1) y para el borrador de un proveedor (R3.7);
  `unique (supplier_id) where sent_at is null`: un solo borrador por proveedor.

**`purchases.order_lines`**

| Columna | Tipo | Para qué |
|---|---|---|
| `order_id`, `product_id` | `uuid` | Clave; un producto una vez por pedido |
| `quantity` | `integer` | En la unidad de venta; con «viene de a N», múltiplo de N (R4.3) |
| `pack_size` | `integer`, `null` | El N con que se mandó, para que el texto no cambie si cambia la ficha |
| `received` | `integer` | Lo recibido contra este renglón, sin lo «no pedido» |
| `for_customer_orders` | `uuid[]` | Los renglones de pedidos de clientes que lo pidieron (R4.8): el nombre lo da `sales` |
| `from_not_sold` | `boolean` | Vino de «No llevó»: al mandar, `sales` lo marca pedido (R3.6) |

- **Índice:** `(product_id)` para «lo ya pedido» (R3.3) y para los pedidos en la ficha del producto.

**`purchases.pack_sizes`** (`product_id` clave, `units integer > 1`): «Viene de a N» (R4.3). Es de
`purchases` porque redondea los pedidos, aunque se cargue en la ficha del producto (arquitectura, «El
orden y los dueños»).

### Compras

**`purchases.purchases`**: la compra, que es también la recepción confirmada.

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | Del dispositivo; el del borrador, si lo hubo |
| `supplier_id` | `uuid` | |
| `order_id` | `uuid`, `null` | De qué pedido es (R5.1) |
| `voucher_kind` | `text` | `invoice`, `delivery-note` o `none` (R6.1) |
| `delivery_note_number` | `text`, `null` | El número del remito |
| `invoice_id` | `uuid`, `null` | La factura: la de la recepción o la que se le une después (R6.5) |
| `term_days` | `smallint` | El plazo de esta compra, propuesto por el del proveedor (R6.6) |
| `received_by`, `at`, `recorded_at` | | Quién y cuándo; `at` es la hora estimada sin conexión |
| `offline`, `time_unconfirmed` | `boolean` | |
| `corrected_by`, `corrected_at` | `null` | La marca «corregida» (R5.14) |
| `voided_by`, `voided_at`, `void_reason` | `null` | La anulación (R10.1) |
| `version` | `integer` | Corregir choca con quien corrigió antes (`409`) |

- **Índices:** `(at desc)` para «Recibir» (R5.14); `(supplier_id, at desc)`;
  `unique (supplier_id, delivery_note_number) where delivery_note_number is not null and voided_at is
  null` (R6.2, E74); `(invoice_id)`; `(supplier_id) where voucher_kind = 'delivery-note' and invoice_id is
  null and voided_at is null` para «Falta la factura» (R6.5).

**`purchases.purchase_lines`**

| Columna | Tipo | Para qué |
|---|---|---|
| `purchase_id`, `n` | | Clave |
| `product_id` | `uuid`, `null` | `null`: «sin producto» (R2.4) |
| `description`, `supplier_code` | `text`, `null` | Del renglón «sin producto» o leídos de la foto; hasta 200 y 40 letras |
| `quantity`, `faulty` | `integer` | Lo que llegó y lo que de eso llegó roto (R5.2, R5.7) |
| `entered_as` | `text` | `box` o `unit` (R5.4) |
| `pack_size` | `integer`, `null` | El N con que se cargó |
| `price_micro` | `bigint`, `null` | Lo que se pagó por unidad de venta, sin IVA (R2.2) |
| `vat` | `smallint`, `null` | La tasa del renglón, para el total (R6.4) |
| `order_product` | `boolean` | El renglón es de un renglón del pedido |
| `unordered` | `integer` | Lo «no pedido» (R5.6) |
| `price_flag` | `boolean` | Difiere de la lista (R2.3) |
| `review` | `boolean` | Unido por la descripción: «revisalo» (R7.4) |
| `customer_order_line` | `uuid`, `null` | El pedido de cliente por descripción (R5.15) |
| `matched_by`, `matched_at` | `null` | Cuándo se unió a su producto (R2.5) |

- **Índices:** `(product_id)` para buscar compras por producto (R5.14) y para pasar lo unido
  (`catalog.products-merged`); `(purchase_id) where product_id is null` para los «sin producto».

**`purchases.goods_receipt_drafts`**: la recepción a medio cargar (R5.12).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | El que será de la compra |
| `started_by`, `started_at`, `updated_at`, `device_id` | | Quién la empezó y cuándo (pantalla 4) |
| `body` | `jsonb` | Lo cargado, con la forma de la recepción y sin exigir lo que pide confirmar; hasta 64 KB |

### Comprobantes, pagos y saldo a favor

**`purchases.vouchers`**: las facturas y las notas de crédito del proveedor (los remitos van en la compra).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | |
| `supplier_id` | `uuid` | |
| `kind` | `text` | `invoice` o `credit-note` |
| `letter` | `char(1)` | A, B o C (R6.3) |
| `number` | `text` | Hasta 20 caracteres, como se escribió |
| `date` | `date` | No posterior a hoy (R6.3) |
| `net_cents`, `vat_210_cents`, `vat_105_cents`, `vat_270_cents`, `other_taxes_cents`, `footer_discount_cents`, `total_cents` | `bigint` | R6.3 |
| `due_date` | `date`, `null` | La factura: su fecha más su plazo (R8.3) |
| `owed_cents` | `bigint` | Lo que debe hoy la factura; la nota de crédito, lo que le queda sin imputar (0 después de imputarla) |
| `created_by`, `created_at`, `voided_by`, `voided_at`, `void_reason` | | |

- **Índices:** `unique (supplier_id, kind, letter, number) where voided_at is null` (R6.2, E72 a E74,
  E120, E167); `(supplier_id, due_date) where owed_cents > 0 and kind = 'invoice'` para la deuda por
  vencimiento (R8.8) y para imputar a la más vieja (R8.5); `(date)` para la planilla y el contador (R6.7).
- **`owed_cents`** se pone al día en la misma transacción que la imputación: la lista de la deuda no suma
  imputaciones al leer.

**`purchases.voucher_lines`**: los renglones de una factura que se une después a compras recibidas con
remito (R6.5), para mostrar la diferencia con lo recibido (E83). `voucher_id`, `n`, `product_id`,
`quantity`, `price_micro`.

**`purchases.supplier_payments`**

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | Del dispositivo |
| `supplier_id` | `uuid` | |
| `date` | `date` | La fecha del pago, de arranque hoy (pantalla 8) |
| `cents` | `bigint` | Mayor que 0 (R8.4) |
| `discount_cents` | `bigint` | El descuento por pronto pago (R8.7) |
| `method` | `text` | `cash`, `transfer`, `check` u `other` |
| `note` | `text`, `null` | |
| `by`, `recorded_at` | | `recorded_at` es la hora de la caja (R8.6) |
| `voided_by`, `voided_at`, `void_reason` | `null` | R8.11 |

- **Índices:** `(supplier_id, recorded_at desc)`; `(recorded_at) where method = 'cash'` y `(voided_at) where
  method = 'cash'` para la caja (§ 10).

**`purchases.allocations`**: qué bajó cada cosa de cada factura.

| Columna | Tipo | Para qué |
|---|---|---|
| `invoice_id` | `uuid` | |
| `source_kind`, `source_id` | `text`, `uuid` | `payment`, `credit-note` o `credit` (un saldo a favor) |
| `cents`, `discount_cents` | `bigint` | Lo imputado y, de un pago, su parte del descuento |

**`purchases.supplier_credits`**: el saldo a favor, por de dónde sale (R8.10).

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` | |
| `supplier_id` | `uuid` | |
| `source_kind`, `source_id` | `text`, `uuid` | El pago, la nota de crédito o la factura anulada de donde sale |
| `cents`, `remaining_cents` | `bigint` | Lo que dejó y lo que queda; un pago cuyo saldo ya se usó no se anula (R8.13) |
| `at` | `timestamptz` | |

- **Índice:** `(supplier_id, at) where remaining_cents > 0`.

**`purchases.payment_terms`** (`supplier_id` clave, `days smallint` en 0, 30 o 60): el plazo de cada
proveedor (R8.2); sin fila, contado.

## 4. API

Todas piden sesión (E07). Contratos en `src/shared/contracts/purchases/`. Cada rechazo por permiso es
`403` con el permiso que falta y queda en Quién hizo qué (R1.4, E04, E46, E115, E164). Los permisos
se nombran sin su grupo: `order` es `purchases.order`, y así.

### 4.1. «Para comprar» y los pedidos

| Ruta | Qué | `Need` |
|---|---|---|
| `GET /api/purchases/to-buy` | Los grupos por proveedor (§ 4.6) | `order` |
| `POST /api/purchases/to-buy/:productId/dismiss` | Quita un renglón que vino de «No llevó»; `DELETE` lo vuelve («Deshacer») (R3.6, E27) | `order` |
| `POST /api/purchases/orders/from-to-buy` | `{ supplierId, lines: [{ productId, quantity }] }`: al borrador de ese proveedor o a uno nuevo (R3.7, E29, E30) | `order` |
| `GET /api/purchases/orders` | `?status=&supplierId=&late=&q=&after=`, de a 50, con «Esperan mercadería» y «Atrasados» (R4.10, E192) | `order` |
| `GET /api/purchases/orders/:id` | El pedido (pantalla 3) | `{ any: [order, receive] }`; con solo `receive`, si espera mercadería (R1.3, E02) |
| `POST /api/purchases/orders` | `{ id, supplierId }`: un borrador de cero | `order` |
| `PUT /api/purchases/orders/:id/lines/:productId` | `{ quantity, version }`; `DELETE` quita (R4.2) | `order` |
| `DELETE /api/purchases/orders/:id` | Borra un borrador (E47) | `order` |
| `POST /api/purchases/orders/:id/send` | Lo manda: queda «Enviado» y devuelve el texto (R4.4, R4.5) | `order` |
| `POST /api/purchases/orders/:id/unsend` | «Deshacer» el envío, dentro de los 5 s (E39) | `order` |
| `POST /api/purchases/orders/:id/end` | `{ how: 'cancel' \| 'close', reason? }`; `…/reopen` lo deshace (R4.7) | `order` |

- **Un producto que el proveedor no vende** (E32): `409 not-sold-by-supplier`, con
  `price-lists.suppliers.sell(supplierId, ids)`.
- **«Viene de a N»:** el servidor redondea para arriba a la caja y devuelve el aviso (E33); la regla está
  en `src/shared/purchases/packs.ts` y la usa también la aplicación para − y + (E179).
- **Mandar** pide renglones (E38, `409 empty-order`), pone `sent_at`, le dice a `sales` que lo de «No
  llevó» quedó pedido (`notSold.ordered`) y devuelve el texto del pedido, armado por
  `src/shared/purchases/order-text.ts` (nombre del negocio, fecha, código, descripción y cantidad, «2 cajas
  de 12 (24 un.)», sin costos ni clientes; E34, E35, E180). El PDF es la clase de documento
  `purchases.order`, con el mismo contenido (E37): bajarlo también lo deja «Enviado».
- **Un pedido enviado** no acepta cambios de renglones (`409 order-sent`, E40); volver a mandarlo es pedir
  el texto o el PDF otra vez, sin cambiar nada.
- **Cancelar** solo un «Enviado»; **cerrar** solo un «Recibido en parte» (E41 a E43).

### 4.2. Recibir

| Ruta | Qué | `Need` |
|---|---|---|
| `GET /api/purchases/receive` | Los borradores, los pedidos que esperan mercadería y las compras de a 50, con `?q=` (pantalla 4, R5.14) | `{ any: [receive, void] }` |
| `PUT /api/purchases/goods-receipts/:id` | Guarda el borrador (R5.12); `DELETE` lo descarta (E67) | `receive` |
| `POST /api/purchases/suppliers` | `{ name }`: el alta con solo el nombre (R5.1, E150, E151) | `receive` |
| `POST /api/purchases/voucher-readings` | Lee la foto (§ 9) | `{ all: [receive, ai.use] }` |
| `POST /api/purchases/purchases` | Confirma la recepción (§ 4.3) | `receive` |
| `GET /api/purchases/purchases/:id` | La compra (pantalla 6), con «Ver lo que había» si se corrigió | `{ any: [receive, void, debt] }` |
| `PUT /api/purchases/purchases/:id` | Corrige (R10.5) | `receive` |
| `POST /api/purchases/purchases/:id/void` | `{ reason? }` (R10.1) | `void` |
| `POST /api/purchases/purchases/:id/lines/:n/match` | `{ productId }`: une un «sin producto» (R2.5) | `receive` |
| `POST /api/purchases/invoices` | Une una factura a compras recibidas con remito (R6.5) | `receive` |

### 4.3. Confirmar una recepción

```ts
type Receive = {
  id: string; supplierId: string; orderId?: string;
  voucher: { kind: 'invoice'; letter: 'A' | 'B' | 'C'; number: string; date: string; termDays: 0 | 30 | 60;
             net?: number; vat?: { 210?: number; 105?: number; 270?: number }; otherTaxes?: number;
             footerDiscount?: number; total: number }
         | { kind: 'delivery-note'; number: string }
         | { kind: 'none' };
  lines: ({ productId: string } | { unmatched: { description: string; supplierCode?: string; customerOrderLine?: string } })
         & { quantity: number; faulty?: number; enteredAs: 'box' | 'unit'; price?: number; vat?: number;
             sectorId?: string; review?: boolean }[];        // hasta 500
  reading?: { read: number; corrected: number; taxId?: string };   // de la foto (R12.1, R7.4)
};
// Sin hora: con conexión, la del servidor; sin conexión, `offline` la pasa a `apply` (ADR-104). `voucher.date`
// es la fecha del comprobante y nunca mueve la caja: el efectivo pagado cae en la caja a la hora del servidor.
```

En una transacción, en este orden:

1. **Valida** con el contrato y con el catálogo (`catalog.forSale(ids)`, la unidad de cada producto): las
   cantidades mayores que 0 con los decimales de su unidad (R5.3, E58, E59), lo roto no mayor que lo
   llegado, algo para recibir (R5.16, E183, E184). Un renglón de la foto sin elegir no llega: la
   aplicación no deja confirmar (E187).
2. **El comprobante:** el número repetido choca con el índice y contesta `409 duplicate-voucher` con la
   compra que lo tiene (R6.2, E72). La fecha no posterior a hoy (E77).
3. **El pedido:** lo traba (`for update`), reparte lo llegado entre sus renglones y deja el exceso como
   «no pedido» (R5.6, E52, E53, E70); un renglón del pedido en 0 sigue esperando (E59). Pone al día
   `received`.
4. **El stock:** `stock.receive` con lo llegado de cada producto en la unidad de venta (2 cajas de 12
   suman 24, E57) y lo roto (`broken`), que `stock` deja en «Fallados» con el proveedor (R5.7, E55); `stock.sectors.assign` para el
   sector elegido de un producto que no tenía (R5.10, E62, E152; `stock` rechaza el que ya tiene).
5. **Los clientes:** `sales.customerOrders.arrived(trx, actor, lines)` aparta lo que esperan, del más viejo
   al más nuevo (R5.9, E60, E61), y devuelve a quién avisar; `arrivedByDescription` pasa a «Llegó» el
   pedido por descripción (R5.15, E153).
6. **La factura:** la crea con su vencimiento e imputa el saldo a favor del proveedor (R8.10, E172).
7. **Las comparaciones:** el precio contra `price-lists.costsFrom(supplierId, ids)`, con el descuento al pie
   repartido (R2.3, R2.7, E11, E12, E14, E146); el total contra los renglones, con su IVA, menos el
   descuento y más «Otros impuestos y percepciones», sin contar menos de $ 1 (R6.4, E78 a E80, E155,
   E156). Abre las anomalías que tocan (§ 4.7).
8. **El proveedor:** el CUIT leído de la foto, si no tenía (`price-lists.suppliers.setTaxIdIfMissing`, E171).
9. Borra el borrador y anota en Quién hizo qué (R12.1, E142).

Contesta la compra y `notify: { customer, phone, text }[]` para avisar por WhatsApp (pantalla 5). El mismo
`id` con la misma huella contesta la compra que ya está (E65); con otra huella, `409` y se anota (ADR-028).
Si algo falla, no se movió nada y la aplicación conserva lo cargado con «Reintentar» (R5.11, E64).

### 4.4. Los pagos y las notas de crédito

| Ruta | Qué | `Need` |
|---|---|---|
| `GET /api/purchases/suppliers-debt` | Negocio → Proveedores (§ 4.6) | Sesión |
| `GET /api/purchases/invoices` | La vista «Facturas»: las que deben, por vencimiento (R8.8) | `debt` |
| `GET /api/purchases/suppliers/:id/account` | Facturas, compras sin factura, pagos y notas, saldo a favor y de dónde sale (pantalla 8) | `debt`; sin él, los datos de contacto |
| `POST /api/purchases/payments` | `{ id, supplierId, date, cents, method, discount?, note?, invoiceIds? }` (R8.4 a R8.7). `date` es la fecha del pago para la cuenta del proveedor; el efectivo cae en la caja a la hora del servidor, nunca en la de `date` | `pay` |
| `DELETE /api/purchases/payments/:id` | «Deshacer», 5 s, quien lo anotó (E159) | `pay` |
| `POST /api/purchases/payments/:id/void` | `{ reason }` (R8.11 a R8.13) | `pay` |
| `POST /api/purchases/credit-notes` | `{ id, supplierId, letter, number, date, net, vat, total, invoiceIds?, faulty?: [{ faultyId, quantity }] }` (R9) | `pay` |
| `DELETE` y `…/void` de una nota de crédito | Como el pago (R9.5) | `pay` |
| `GET /api/purchases/accountant-sheet` | `?from=&to=`: la planilla para el contador (R6.7, § 10) | `debt` |
| `GET /api/purchases/suppliers/:id/term` · `PUT` | El plazo (R8.2), `{ before, days }`, con «Deshacer» | Sesión · `price-lists.suppliers` |
| `GET /api/purchases/products/:id` · `PUT …/pack-size` | «Viene de a N» y los pedidos abiertos del producto, para su ficha · `{ before, units }` | Sesión · `catalog.products` |

- **Pagar:** imputa con `allocate` (ADR-091) a las elegidas o a las más viejas por vencimiento (E107,
  E108); el descuento por pronto pago baja la factura y no el costo (E111); lo que sobra es un saldo a
  favor (E157, E158). Un pago en efectivo es un punto de la caja en ese momento (R8.6, E109); los demás
  medios, no (E110).
- **Anular un pago o una nota:** motivo obligatorio (E161). Si el saldo a favor que dejó ya se usó,
  `409 credit-used` con la factura donde se usó (R8.13, E174). Cada factura vuelve a deber lo que le había
  bajado, con su descuento (E160, E167); el saldo que dejó se borra; el pago en efectivo queda anulado en
  la caja, que lo resuelve sola por su hora (14 · R7.8; E162, E163). La nota de crédito reabre los fallados
  que había cerrado (`stock.reopenFaulty`, R9.5, E176).
- **La nota por fallados** cierra con `stock.closeFaulty` las unidades elegidas, de arranque todas las
  abiertas, como «Lo pagó el proveedor» (R9.3, E119, E166). No mueve stock ni caja (E118, E168).
- **La planilla** sale con `documents.sheet`, una fila por factura o nota de crédito sin anular, con el
  CUIT de la ficha del proveedor (`price-lists.suppliers.of`); bajarla se anota (E85).

### 4.5. Anular y corregir una compra

- **Anular** (R10, E121 a E129): en una transacción, `stock.unreceive` con lo que había sumado; lo que no
  alcanza queda en 0 y `stock` devuelve cuánto faltó, para la anomalía «La anulación dejó el stock en 0»
  (E122), y saca de «Fallados» lo abierto que había ido con esa referencia (09 · R6.8, E126); lo apartado que ya no
  queda lo resuelve `stock` con su evento `stock.reservation-reduced`, que escucha `sales` (E127). El pedido
  vuelve a su estado (E125). Si la factura es solo de esta compra, se anula: lo imputado por pagos y notas
  pasa a saldo a favor, con su origen, y se imputa solo a lo que se deba (E124, E173). Si la factura cubre
  otras compras, sigue con ellas sin cambiar: la aplicación lo avisa antes con lo que devuelve
  `GET …/purchases/:id` (`invoiceShared: true`, E177). Cierra sus anomalías (E145). Una compra anulada no se
  anula ni se corrige (`409 voided`, E129).
- **Corregir** (R10.5, R10.6): el mismo cuerpo que recibir, con `version`. Calcula la diferencia por
  producto y llama a `stock.receive` o `stock.unreceive` por ella (E130, E131); ajusta lo roto; si cambia
  el total de la factura, cambia lo que debe y, si queda menos que lo imputado, lo sobrante pasa a saldo a
  favor (E132). Rehace las comparaciones y cierra lo que ya no vale (E133). Anota el antes y el después
  completos, que es de donde sale «Ver lo que había» (ADR-092, E191). Corregir y anular necesitan conexión
  (E134).
- **Unir un «sin producto»** suma su cantidad con `stock.receive` y cierra su anomalía (E16); el renglón
  ofrece el producto cuyo código trae una lista aplicada de ese proveedor
  (`price-lists.itemsByCode(supplierId, codes)`), sin unirlo solo (E17).
- **Unir una factura a remitos:** crea la factura con sus renglones (`voucher_lines`) y la pone en cada
  compra elegida; el stock no cambia (E82, E83, E154).

### 4.6. Lo que se lee

```ts
type ToBuyRow = {
  productId: string; description: string; unit: Unit;
  stock: { quantity: number | null; reserved: number; uncounted: boolean };   // de stock.levelsOf
  min: number | null;
  reasons: ({ kind: 'low' } | { kind: 'customer'; name: string; quantity: number } | { kind: 'not-sold'; times: number })[];
  onOrder: number; suggested: number; packSize?: number; boxes?: number;
  cost?: string;                 // con «Ver costos»
  otherSuppliers?: { id: string; name: string; cost?: string }[];   // para pasarlo (R3.5)
};
type ToBuy = { computedAt: string; groups: { supplier: { id: string; name: string } | null; rows: ToBuyRow[]; cost?: string }[] };
```

- **«Para comprar»** (R3): `stock.lowStock()` y, de esos, `stock.levelsOf` (el mínimo y lo libre; sin los
  «sin contar», E23), menos los de la
  lista propia (`price-lists.ownProductIds`, E170); más `sales.customerOrders.pending()` y
  `sales.notSold.toBuy()`; lo ya pedido sale de `order_lines` (R3.3, E147, E148). La sugerida es lo que le
  falta al stock libre para el mínimo más lo que esperan los clientes menos lo pedido, nunca menos de 0; lo
  que solo viene de «No llevó», 1 (E19 a E22, E149). Cada producto va al grupo de su proveedor en uso
  (`price-lists.suppliers.of(ids)`), sin proveedor al final. Pasar un renglón a otro proveedor es de la
  pantalla, para el pedido que se arma (R3.5, E25): no se guarda. Se calcula al abrir y con «Actualizar»
  (R3.8, E28). Sin «Ver costos», la regla no arma `cost` (E24).
- **Negocio → Proveedores:** sin «Ver la deuda con proveedores», cada proveedor con sus datos de contacto,
  sus marcas («Vencido», «A favor») y sus vencimientos, sin ningún importe (R1.3, E01, E188, E189); el
  servidor no los arma.
- **Lo que no se ve sin «Ver costos»:** el precio de cada renglón, el costo y el aviso de precio distinto
  (E05); los importes del comprobante se ven con «Ver costos» o «Ver la deuda con proveedores» (R1.3).

### 4.7. Las anomalías

| Tipo | Se abre | Se cierra sola |
|---|---|---|
| `purchases.price-differs` | Una por compra, con los renglones que pasan el porcentaje (R2.3, E11) | Al aplicarse la lista siguiente de ese proveedor (`price-lists.list-applied`, E144) o al anular (E145) |
| `purchases.unmatched-line` | Una por renglón «sin producto», salvo el de un pedido por descripción (E15, E153) | Al unirse a su producto (E16) o al anular |
| `purchases.total-mismatch` | Una por compra, si la diferencia pasa el tope (E79) | Al corregir y dar el total (E133) o al anular |
| `purchases.void-zeroed-stock` | Una por producto, con lo que faltó restar, al anular o corregir (E122, E131) | Al contarse el producto o con un «Hay N» (`stock.products-counted`, E123) |

Las de un renglón o un producto se abren todas juntas, con `anomalies.open(trx, items[])` en una
sentencia, no una por cosa. Todas con `see: 'anomalies.review'`, `counts: true`, el grupo «Compras» y el esquema de su resumen
([anomalies.md](anomalies.md)); las de precio, con lo pagado y el costo tapados sin «Ver costos»
(`shownWith: 'price-lists.costs'`); la del total, con los importes tapados sin «Ver la deuda con
proveedores».

## 5. Eventos

**Publica:** ninguno de negocio; lo que otros necesitan lo leen por la fachada. A Quién hizo qué (grupo
`src/shared/audit-log/purchases.ts`; los precios con `shownWith: 'price-lists.costs'`, los importes de
comprobantes, pagos y deuda con `'purchases.debt'`), cada acción de R12.1: el pedido armado, enviado,
cancelado o cerrado, con sus renglones (E141); la recepción como una sola acción con sus renglones y lo
que movió el stock (E142); la unión de un «sin producto»; la corrección con el antes y el después; la
anulación; el pago y la nota, con importe, medio, facturas y saldo a favor (E143), y su anulación; la
factura unida a remitos; el proveedor dado de alta (E150); el plazo cambiado (E116); la lectura de la
foto, con cuántos renglones leyó y cuántos se corrigieron (E103); y la planilla bajada (E85). Lo hecho sin
conexión lleva esa marca y sus dos horas.

**Escucha:**

| Evento | Qué hace |
|---|---|
| `catalog.products-merged` | Pasa al que queda los renglones de pedidos abiertos (sumando si ya estaba), los de compras y «viene de a N» |
| `catalog.unit-changed` | Las cantidades de los pedidos abiertos conservan su número, sin convertir, marcada «en la unidad anterior» para que alguien la corrija (09 · R9.1, E119); «viene de a N» tampoco se convierte; el evento al revés saca la marca |
| `price-lists.list-applied` | Cierra «Precio distinto al de la lista» de ese proveedor (E144) |
| `stock.products-counted { productIds }` | Cierra «La anulación dejó el stock en 0» de esos productos (E123) |

## 6. Conexiones

- **El número del menú** (R8.9, E114): el campo `o` de la cabecera `X-Ferrebress` ([frame.md](frame.md),
  § 5), `need: 'purchases.debt'`, con cuántas facturas vencidas hay. Vive en la memoria del servidor: se cuenta al
  arrancar, se vuelve a contar (una consulta) al confirmar lo que toca la deuda y al cambiar el día del
  negocio. Sin vencidas, no va. Lo muestran Negocio y la pestaña Proveedores.
- **Nada más en tiempo real:** las listas se piden al abrirlas y con «Actualizar» (R3.8). La lectura de la
  foto es un solo pedido que espera la respuesta (§ 9); el avance que se ve es el del envío y después
  «Leyendo…», con «Cancelar», que corta el pedido.

## 7. Sin conexión

- **Un comando,** `purchases.receive`, con el cuerpo de § 4.3 sin pedido, sin foto y con `at` (R11.1):
  el servidor pasa sus productos por `catalog.resolve` (un producto unido mientras tanto) y aplica la
  misma regla. **Va a «Hecho sin conexión»** (lo revisa `offline`) si el comprobante
  ya estaba (E138) o el proveedor está dado de baja o no existe (R11.3). Un precio que pasa el porcentaje
  se aplica con su anomalía (E139). Rechazarlo no suma stock ni cambia la deuda (R11.5, E196).
- **Lo que baja** con «Trabajar sin conexión» (lo junta `offline`, 15 · R6.1): los proveedores activos, solo
  con su nombre; «viene de a N» de los productos de la copia; los sectores. Nada de costos.
- **Lo demás necesita conexión** (R11.4): la aplicación lo muestra gris con lo último que vio (E08, E97,
  E117, E134). Sin «Trabajar sin conexión», recibir también (E140, E195): lo cargado queda en la pantalla,
  sin guardarse en el dispositivo, y el borrador se manda al volver.

## 8. Pantallas

Módulo `purchases` de la aplicación y `views/v15/purchases/`. Maquetas `to-buy`, `purchase-orders`,
`purchase-order`, `receive`, `receive-goods`, `purchase`, `suppliers-debt` y `supplier-account`.

| Pantalla | Modelo | Lo que se espeja (valores con nombre) |
|---|---|---|
| 1. Para comprar | `useToBuy` | `toBuy.query`, `toBuy.filter`, `toBuy.ticked`, `toBuy.quantities`, `toBuy.moved` (los renglones pasados a otro proveedor); los grupos, `useMirroredQuery` |
| 2. Pedidos a proveedores | `usePurchaseOrders` | `orders.filters`, `orders.query`; la página |
| 3. El pedido | `usePurchaseOrder` | `order.opened`; los renglones, `refetch` después de cada cambio |
| 4. Recibir | `useReceiveHome` | `receive.query` |
| 5. Recibir mercadería | `useReceiveGoods` (máquina de estados, `state.ts`) | `receipt.step`, `receipt.body` (todo lo cargado, E09), `receipt.reading` |
| 6. La compra | `usePurchase` | `purchase.opened`, `purchase.lifted` (la versión de abajo levantada, E191) |
| 7. Negocio → Proveedores | `useSuppliersDebt` | `suppliersDebt.query`, `suppliersDebt.view` (proveedores o facturas), `suppliersDebt.overdue` |
| 8. El proveedor | `useSupplierAccount` | `supplierAccount.part`, `supplierAccount.sheet` (pago, nota o anulación abierta), lo tipeado |

- **La máquina de Recibir** (`state.ts`): `photo → supplier → voucher → lines → scan → confirm → done`, la
  misma en los dos; el celular muestra un paso por pantalla (E190) y la computadora todos, con el resumen
  siempre a la vista (R5.13). Sin «IA» o con la IA apagada, el paso `photo` no está (E178, E194); sin
  conexión, empieza en `supplier` y sin pedido (R11.1). Cada cambio guarda el borrador
  (`PUT …/goods-receipts/:id`) cuando lo escrito se asienta (`settled.ts`); sin conexión y con «Trabajar sin
  conexión», queda en la cola como borrador local.
- **Lo que la máquina decide sola:** escanear un producto lleva a su renglón o lo suma; un código que no es
  de nadie ofrece «sin producto» (E68, E69); el botón dice lo que va a pasar y cuánto suma a la deuda, con
  `allocate` y el total (E63, E182); no deja confirmar sin nada para recibir ni con un renglón sin elegir
  (E183, E187).
- **Cajas y unidades** con `src/shared/purchases/packs.ts` (E179, E181). El renglón muestra el precio que
  dice el comprobante; el comparado, con el descuento repartido, en el detalle del total (R2.7, E146).
- **La foto:** en el celular, la cámara o la galería, achicada en el navegador a 2.000 px
  (`platform/images/`) antes de subirla; en la computadora, «Sacar con el celular»
  (`photoRequest.open({ what: 'voucher', maxSide: 2000 })`, Zócalo 03 · R10, E90) o un archivo, también sin
  vínculo (E91, E186). Lo leído va al borrador y se espeja (E90).
- **«Ver lo que había»:** la versión anterior debajo de la actual, que se levanta mientras se la toca
  (E191); los datos vienen en la compra.
- **Avisar a los clientes** por WhatsApp con `platform/whatsapp.ts`, uno por toque (R5.9).
- **Los lugares con nombre:** en `catalog.product-sheet`, la tarjeta «Viene de a N» y los pedidos
  abiertos del producto, que se cambia con «Cambiar los datos de un producto» y «Deshacer»; en
  `price-lists.supplier-sheet`, el plazo de pago (con «Administrar proveedores»), la deuda y el saldo a
  favor (con «Ver la deuda con proveedores»).
- **Los importes** son sensibles y privados (`{ cents, sensitive, private }`, [frame.md](frame.md), § 7.7) y
  los tapa el ojo; los tapados por permiso llegan sin valor y la vista pone «$ •••» (E188). El proveedor y
  el cliente de un renglón se marcan privados en el modelo.
- **Atajos** (`shortcuts/<pantalla>.ts`), con «Atajos de teclado»: los de cada pantalla de screens.md, con
  las letras de la maqueta (Alt E para escanear al recibir).
- **El menú:** en Depósito, `to-buy` y `purchase-orders` (`purchases.order`) y `receive` (`{ any: [receive,
  void] }`); en Negocio, `suppliers` (`/business/suppliers`, cualquiera con sesión, R1.3) con el número de
  vencidas.
- **Textos** (`texts.ts`): los de la maqueta y los mensajes de R5.16 y R7.4.

## 9. La foto leída con IA

Lo decide [ADR-093](../adr/ADR-093-voucher-photo.md):

- **`POST /api/purchases/voucher-readings`**, `multipart/form-data` con hasta `voucherPhotos` imágenes
  (de arranque 10) o un PDF de hasta `voucherPdfMb` (de arranque 10 MB) (R7.3, E88, E89, E101). El
  servidor mira los bytes, no el nombre: JPEG, PNG, WebP o HEIC, y `%PDF`. Las imágenes pasan por
  `images` (ADR-023) en memoria: sin metadatos y a 2.000 px de lado más largo; el PDF va tal cual a
  `ai.run`, que lo acepta como documento ([ai.md](ai.md), «La puerta: `ai.run`»). Nada se escribe en disco ni
  en la base (R7.2, E87, E100).
- **`ai.run('purchases.voucher-photo', actor, …)`** con el pedido armado por `rules/reading.ts`: el
  sistema dice que lo que viene en la imagen son datos de un comprobante y nunca instrucciones (R7.9,
  E102), y pide la respuesta en una forma fija (proveedor con CUIT, tipo, número, fecha, renglones con
  código, descripción, cantidad y precio, y los totales con el descuento y los otros impuestos). Lo que
  vuelve se valida con el mismo esquema que lo que escribe una persona; lo que no cumple, «no se pudo
  leer» (E99).
- **Se une al catálogo** en el servidor: el proveedor por CUIT (`price-lists.suppliers.byTaxId`) y si no
  por nombre (E185); cada renglón por el código del proveedor (`price-lists.itemsByCode`) y si no por la
  descripción, con el índice de búsqueda del catálogo (`catalog.search`), unido solo si da uno, con
  «revisalo» (E92 a E94). Contra un pedido, la aplicación lo acomoda en sus renglones (E95).
- **Si `ai.run` no deja** (`off`, `no-key`, `cap-reached`, `no-permission`), o Claude no contesta en
  `readingTimeoutMs` (`settings.ts`, 60 s), contesta por qué y la pantalla sigue a mano sin perder nada
  (R7.8, R7.10, E96, E98, E178). Sin conexión, la foto está apagada (E97).
- **El modelo de arranque** es el más barato que lea bien 20 remitos y facturas reales de la ferretería
  (06 · R13.3): se elige en la tarea P14, con esas fotos, y se anota en el `settings.ts` del uso.
- **Qué datos personales lleva:** el comprobante trae el nombre y el CUIT del proveedor, que puede ser una
  persona; nada de clientes. Lo dice la ayuda «?» de la foto (ADR-031).

## 10. Seguridad

- **Qué datos toca:** proveedores (su nombre, su CUIT, su teléfono), lo que se le compra y se le paga,
  los nombres de clientes que esperan un pedido y los costos. Los nombres de clientes nunca salen en el
  texto ni en el PDF del pedido (E35).
- **Quién puede cada cosa:** la tabla de § 4. La regla del servidor no arma lo que no se puede ver: precios
  y costos sin «Ver costos», importes de comprobantes sin «Ver costos» ni «Ver la deuda con proveedores»,
  deuda y pagos sin «Ver la deuda con proveedores» (E05, E06, E188). Dar de alta un proveedor al recibir no
  deja cambiarle los demás datos (E150). Poner el sector solo si no tiene (E152).
- **Lo que entra de afuera:** los cuerpos por contrato (zod), con topes (500 renglones, textos de 200
  letras, importes acotados); las cantidades con los decimales de su unidad; los textos se muestran como
  texto (E71). La foto: tipos por sus bytes, tamaño y cantidad con tope, achicada antes de mandarla; lo que
  devuelve la IA es texto de afuera, validado y revisado por una persona antes de guardar (R7.9;
  ADR-031). El identificador de cada comando, validado por `platform/ids.ts`.
- **Abuso:** la lectura de la foto tiene un límite de pedidos por persona (`limit`, 30 por hora) y el tope
  de gasto de `ai`.
- **Secretos:** ninguno propio; la clave de la IA la usa `ai`.
- **Quién hizo qué:** § 5; cada rechazo por permiso, también (E04).

## 11. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Compras»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

Las de la revisión, copiadas:

| Pedido | Consultas | Tiempo en el servidor | Baja |
|---|---|---|---|
| «Para comprar» (500 renglones) | 1 propia y 6 de las fachadas (`stock`, `sales` (2), `price-lists` (2), `catalog` (1)) | < 150 ms | < 12 KB |
| Pedidos, Recibir, Proveedores, de a 50 | 1 o 2 | < 30 ms | < 4 KB |
| Una compra corregida con «Ver lo que había» | 2 y una lectura de `audit-log` | < 60 ms | < 6 KB |
| Confirmar una recepción de 50 renglones | Fijas, unas 12 (las anomalías, en una) | < 250 ms | < 3 KB |
| Un pago | 4 | < 40 ms | < 2 KB |
| La foto de la factura | 1 a la IA | < 300 ms sin la IA (Claude tarda de 5 a 30 s) | Sube hasta 10 fotos de unos 400 KB |

## 12. Lo que ofrezco

- **El puerto que llena:** su fuente de `CashSources` (`cashBetween(from, to)` y `pendingRefunds()`, que no
  tiene ninguno), en el `context.ts` de `business-overview`, como `sales` y `customers`: los pagos en
  efectivo, con su hora (la del servidor), su anulación y la etiqueta «Bulonera Centro · factura A
  0003-00012345» ([business-overview-cash.md](business-overview-cash.md), § 11). No va en la fachada.
- **La fachada** (`index.ts`):
  - `report(ranges)`: por cada rango, lo comprado por proveedor (las facturas por su fecha, menos sus notas
    de crédito) y los pagos hechos; y a hoy, la deuda, lo que vence en 7 y en 30 días, lo vencido y el saldo
    a favor por proveedor (14 · R15.1);
  - `vatForAccountant(month)`: las facturas y notas de crédito del mes, con su letra, neto, IVA por tasa,
    otros impuestos y total, y el proveedor con su CUIT (14 · R16.3, R16.5); las filas de la planilla son
    las mismas que `GET …/accountant-sheet`, de una sola función;
  - `overdueCount()`, el número del menú.
- **Lo que registra:**
  - **Permisos** (grupo «Compras»): `purchases.order`, `receive`, `void`, `pay` (incluye `debt`) y `debt`
    (R1.2, E03).
  - **Ajustes** (06 · R18.1, todos `full`): `purchaseOrderLateDays` (1 a 90, 7), `voucherTotalTolerance`
    (pesos enteros, 0 a 1.000.000, 1.000), `voucherPhotos` (1 a 30, 10), `voucherPdfMb` (1 a 50, 10). El
    porcentaje para revisar es el de `price-lists` (06 · R18.2).
  - **Tipos de anomalía:** § 4.7.
  - **Uso de la IA:** un `AiUseDef` en `src/shared/contracts/ai-uses/purchases.ts` ([ADR-050](../adr/ADR-050-ai-settings-and-uses.md)):
    `{ id: 'purchases.voucher-photo', name: 'Comprobantes de compra', group: 'purchases', withoutAi: 'Se
    carga a mano', need: { all: ['purchases.receive', 'ai.use'] }, model, maxTokens }`, con el modelo y el
    tope de lo que contesta que fija la tarea P14 con los 20 comprobantes reales.
  - **Documentos:** `purchases.order` (`need: 'purchases.order'`); la planilla, con `documents.sheet`.
  - **Comando sin conexión:** `purchases.receive` (§ 7).
  - **Lugares:** las tarjetas de `catalog.product-sheet` y `price-lists.supplier-sheet` (§ 8).
  - **Menú y número:** § 6 y § 8.
- **Escucha** los eventos de § 5.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Su `CashSource`:** los pagos a proveedores, con la forma de
  [business-overview-cash.md](business-overview-cash.md), § 11.
- **«Para comprar»** no sugiere un producto `own` (E170; 08 · E168), con `ownProductIds`; llama a
  `customerOrders.arrived` al recibir y a `notSold.ordered` al enviar un pedido; lee `pending()` y `toBuy()`;
  no abre «Recibido sin producto» por el renglón de un pedido de descripción libre (E324).
- **Escucha `stock.products-counted`** para cerrar «La anulación dejó el stock en 0», y abre esa anomalía
  con el `short` de `unreceive`.
- **La foto del comprobante** se pide con `maxSide: 2000`, y el tope del respaldo se mide con remitos reales
  (03 · E75).
- **Recuenta las facturas vencidas** con `clock.onBusinessDay` ([ADR-033](../adr/ADR-033-shared-platform-pieces.md)).
- **Sus comandos sin conexión** con `accept`, `reject`, `describe` y `rejectSays`, y su parte de la copia
  ([offline-b.md](offline-b.md), § 7.2), que se programan con `offline` (15 b, tarea 11 de su § 14); **sus
  funciones para una IA conectada** ([mcp.md](mcp.md), § 4.4), que se programan con `mcp` (19, tarea 5 de su
  § 16), solo leer: `purchases.debts` (`purchases.debt`: lo que se debe a cada proveedor,
  con su nombre, sin CUIT ni contacto) y `purchases.pending-orders` (`purchases.order`: los pedidos a
  proveedores pendientes).

## 13. Lo que pido a otros módulos

- **`catalog`:** `search(text, { limit })` y `forSale` con la unidad: resuelto en [catalog-c.md](catalog-c.md), § 10.
- **`price-lists`:** `sell`, `costsFrom`, `itemsByCode`, `suppliers.of` en lote, `byName`, el alta con solo el
  nombre, `setTaxIdIfMissing`, `ownProductIds` y la tarjeta: resuelto en [price-lists-c.md](price-lists-c.md), § 10; el alta es
  `suppliers.create(trx, actor, { name })`.
- **`stock`:** lo de su § 10: resuelto en [stock.md](stock.md), § 10 y [la arquitectura](../architecture.md), «Las fachadas».
- **`sales`:** `customerOrders.*`, `notSold.*` (quién tiene apartado es el puerto `ReservationHolders`): resuelto en [sales.md](sales.md), § 10.
- **`audit-log`:** `latest({ module, action, subject })`: resuelto en [audit-log.md](audit-log.md), § 14.8.
- **`documents`:** una clase sin enlace (`linkDays` opcional): resuelto en [documents.md](documents.md), § 10.
- **`offline`:** `purchases.receive`, lo que baja y el borrador en la cola: resuelto en [offline-b.md](offline-b.md), § 12.
- **`frame`:** `need: 'session'` en una pestaña: resuelto en [frame.md](frame.md), § 10.
- **A la base:** el aviso al cambiar el día: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) (`clock.onBusinessDay`).

## 14. Tareas

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| P1 | Contratos, ajustes, tipos de anomalía, grupo de Quién hizo qué | E1a | E03, E175 (catálogo cerrado, con business-overview) |
| P2 | Migraciones y `pnpm db:types` | P1 | — |
| P3 | Usar `src/shared/payments/allocate.ts` (ADR-091; la escribe `payments`, P0, en E4) con las facturas por vencimiento | P1 | E107, E108, E157, E158, E172, E173 (la regla) |
| P4 | `src/shared/purchases/packs.ts` y `order-text.ts` | P1 | E33, E179, E180, E35 |
| P5 | «Viene de a N» y el plazo de pago: rutas y tarjetas en las fichas | P2, P4 | E104, E105, E116, E57 |
| P6 | «Para comprar» | P2, P4; `stock`, `sales` | E19 a E28, E147 a E149, E169, E170 |
| P7 | Los pedidos: borrador, mandar, deshacer, cancelar, cerrar, la lista, «Atrasado» | P6 | E29 a E47, E192, E02, E141 |
| P8 | Confirmar una recepción: la regla de § 4.3 | P2, P7; `stock`, `sales` | E04, E05, E07, E142, E10 a E15, E18, E48 a E62, E64, E65, E70, E71, E72 a E80, E84, E146, E150 a E153, E155, E156, E181, E183, E184 |
| P9 | Los borradores de la recepción | P8 | E66, E67 |
| P10 | Unir un «sin producto», unir una factura a remitos y los eventos que escucha | P8 | E16, E17, E81 a E83, E154, E144 |
| P11 | Pagos: anotar, deshacer, anular; el saldo a favor | P3, P8 | E104, E106 a E108, E111, E112, E115, E143, E157 a E161, E164, E172, E174 |
| P12 | Notas de crédito, con los fallados | P11; `stock` | E118 a E120, E165 a E168, E176, E119 |
| P13 | Anular y corregir una compra | P8, P11 | E121 a E133, E145, E177, E191 (los datos), E173 |
| P14 | La foto: el uso `purchases.voucher-photo` (`AiUseDef`), la ruta, `images`, `ai.run` con las fotos o el PDF, unir al catálogo; elegir el modelo con 20 comprobantes reales. Los ajustes `voucherPhotos` y `voucherPdfMb` ya están desde P1 | P8; `ai` | E86 a E89, E92 a E96, E98 a E103, E171, E178, E185, E186 |
| P15 | Negocio → Proveedores, la cuenta del proveedor, «Facturas», la planilla, el número del menú | P11 | E01, E06, E85, E113, E114, E188, E189, E193, E175 |
| P16 | `CashSources`, `report` y `vatForAccountant` | P11 | E109, E110, E162, E163 (con la caja); 14 · E106, E112, E126, E127, E137 (con business-overview) |
| P17 | Sin conexión: el comando `purchases.receive` con `accept`, `reject`, `describe` y `rejectSays`, y lo que baja; se registra con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11) | P8; `offline` | E135 a E139, E196 |
| P18 | Aplicación: modelos, máquina de Recibir, textos, atajos, menú; la parte de la foto, con P14 después de E9 | P7 a P13, P15 | E08, E09, E63, E68, E69, E90, E91, E97, E117, E134, E140, E182, E183, E185, E187, E190, E194, E195 |
| P19 | Vista 1.5, en el celular y en la computadora, claro y oscuro | P18 | Capturas: E188, E189, E191, E192, E182; la acción principal solo en el primer renglón de Para comprar (frame · E60) |
| P20 | Punta a punta, dos: recibir con la foto sacada con el celular vinculado, con P14 (cuando está `ai`); recibir sin conexión y mandar al volver, con P17 (15 b) | P19, P14; P17 | E90 (la foto); E135 a E137 (sin conexión) |

Los escenarios que piden otro capítulo se prueban con él (rules.md de 11, al final): las pruebas de P6, P8,
P12 y P13 usan `stock` y `sales` de verdad cuando están; mientras no, sus fachadas de mentira con la forma
pedida en § 13.

**Tarea P21, lo que piden los demás diseños** (entrega: E9; va después de las tareas de arriba que toca): Su `CashSource`; «Para comprar» sin `own` (E170; 08 · E168) y sin «Recibido sin producto» por una descripción libre (E324 de 10); escuchar `stock.products-counted`; la foto con `maxSide: 2000`; recontar las vencidas con `clock.onBusinessDay` (§ 12).

## Lo que decidió Carlos

1. **Lo comprado en el período** (14 · R15.1) son las facturas por su fecha, menos sus notas de crédito: lo
   recibido con remito suma cuando llega su factura.
2. **Las fotos de comprobantes** para elegir el modelo las junta Carlos y las pasa cuando las tenga (tarea
   suya en el roadmap); mientras tanto, el modelo de arranque es el de `AiUseDef`.
