# Diseño técnico · 13 · Clientes (`customers`)

Los clientes guardados, su cuenta corriente, sus pagos, su saldo a favor y lo que deben: el
[capítulo 13](../../chapters/13-customers/rules.md) entero, con sus [pantallas](../../chapters/13-customers/screens.md).
Es la entrega E4 del [plan](../design-plan.md), antes que Vender: la venta en cuenta corriente carga la
cuenta del cliente en su misma transacción, por la fachada de este módulo (arquitectura, «El orden y los
dueños de los datos»).

Lo base, como está: la [arquitectura](../architecture.md) («Lo que cruza entre módulos»: la fachada, los
puertos `CustomerActivity`, `CashSources` y `TaxIdRegistry`, el lugar `customers.customer-sheet`, el diálogo
compartido «Elegir un cliente»), [ADR-028](../adr/ADR-028-module-contract.md),
[ADR-027](../adr/ADR-027-role-permissions.md), [ADR-029](../adr/ADR-029-documents.md) (el recibo y el resumen)
y [ADR-032](../adr/ADR-032-arca.md) (el padrón). La decisión propia, cómo se lleva la cuenta, está en
[ADR-081](../adr/ADR-081-customer-account-ledger.md). Cobrar es el diálogo de [payments](payments.md).

## 1. Qué resuelve

| Reglas | Qué | Escenarios |
|---|---|---|
| R1, R13 | Las pantallas, los permisos, lo que ve cualquiera con sesión, la lista, sus filtros y sus totales | E01 a E09, E115, E116, E118 |
| R2 | La ficha: los datos, los repetidos, el CUIT, guardar al cambiar, lo que más compra | E10 a E19, E90 |
| R3 | El alta rápida y el padrón | E20 a E24 |
| R4 | El descuento del cliente (la regla de la venta, en [sales](sales.md)) | E25 a E28, E91, E92 |
| R5 | La cuenta corriente: habilitarla, el límite, la deuda, el atraso, la antigüedad | E29 a E39, E93 a E96 |
| R6 | La deuda anterior y su anulación | E40 a E43, E97, E98, E110, E111, E114 |
| R7 | Los pagos: cobrar, a qué se aplican, el recibo, deshacer, anular y la caja | E44 a E58, E99, E100, E112 |
| R8 | El saldo a favor: de dónde sale, usarlo, devolverlo, aplicarlo solo | E59 a E64, E101 a E104, E113 |
| R9 | El resumen, «Para recordar» y «Recordar» | E65 a E70, E117 |
| R10 | Unir, dar de baja, reactivar y borrar los datos | E71 a E79, E105 a E108 |
| R11 | Sin conexión | E80 a E86, E109, E119 |
| R12 | Quién hizo qué, los datos personales y las anomalías | E87 a E89 (y E32, E33, E83, E84, E86 de las anomalías) |

## 2. Entidades

Esquema `customers`. La plata en centavos (`bigint`); las horas, `timestamptz` del servidor (o la estimada
sin conexión, con su marca); los porcentajes, en centésimos de punto (`integer`: `850` es 8,5 %).

### `customers.customers`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7. El alta rápida lo genera el dispositivo (anda sin conexión, R11.4); el alta completa, el servidor |
| `name` | `text` | Lo único obligatorio (R2.1), hasta 120 caracteres |
| `name_key` | `text` | El nombre sin acentos, mayúsculas ni espacios de más (`searchKey` de `src/shared/search/`, la misma de los sectores y de `sales`): los repetidos (R2.2) y el orden de la lista |
| `phone`, `phone_key` | `text`, `null` | Como se tipeó y solo sus dígitos: «11 5555-1234» y «1155551234» son el mismo (E13) |
| `tax_id_kind`, `tax_id` | enum `dni`/`cuit`, `text`, `null` | El DNI o el CUIT, solo dígitos; el CUIT con su dígito verificador (R2.4) |
| `vat_condition` | enum, `null` | Condición frente al IVA: `registered` (responsable inscripto), `monotax`, `exempt`, `final` |
| `legal_name`, `address`, `email`, `note` | `text`, `null` | Con largo máximo cada uno (`settings.ts`) |
| `on_account` | `boolean` | Si tiene la cuenta corriente habilitada (R5.1); nace en `false` (R3.4) |
| `credit_limit_cents` | `bigint`, `null` | El límite; `null` es «sin límite» (R5.2) |
| `discount_bp` | `integer`, `null` | El descuento del cliente, de 1 a 9.999 (R4.1) |
| `status` | enum | `active`, `inactive` (dado de baja, R10.3) o `erased` («Cliente borrado», R10.6) |
| `created_via` | enum | `quick`, `quick-offline`, `full` o `tax-registry` (R12.1) |
| `search_text` | `text` | `name_key`, los dígitos del teléfono y del CUIT, juntos, para buscar mientras se escribe (R1.9) |
| `created_at`, `created_by`, `version` | | `version` sube con cada cambio de datos: lo que pisa un cambio ajeno lo dice (§ 3) |

- **Índices:** `unique (tax_id) where tax_id_kind = 'cuit'`, sobre todos los estados (R2.3, E14, E24);
  `(name_key, id)` para la lista en orden alfabético de a 50 con clave (R1.9); `(phone_key)` para el aviso de
  repetido (R2.2, R11.4). La búsqueda recorre `search_text` con `like`: con los clientes de una ferretería
  (miles) entra en la meta sin índice de texto (§ 9); si la revisión de performance lo pide, `pg_trgm`.
- **Un «Cliente borrado»** deja la fila con `name` = «Cliente borrado» y vacíos todos los datos de 13 · R12.3,
  y `search_text` vacío: sus ventas y sus pagos lo siguen nombrando (R10.6).

### `customers.merges`

| Columna | Tipo | Para qué |
|---|---|---|
| `merged_id` | `uuid` PK | El cliente que dejó de existir al unir (R10.1) |
| `kept_id` | `uuid` | El que quedó |
| `merged_at`, `merged_by` | | |

Lo que llega después nombrando al unido (una venta sin conexión, un alta que lo nombra) se pasa al que quedó
con `resolve(ids)` (§ 10). La fila del unido se borra; esta queda para siempre (pocas filas).

### `customers.account_entries` (los movimientos de la cuenta)

Cada cosa que cambia lo que el cliente debe o tiene a favor ([ADR-081](../adr/ADR-081-customer-account-ledger.md)):

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | El de quien lo causa cuando es uno solo (el pago, la deuda anterior); si no, del servidor |
| `customer_id` | `uuid` | |
| `side` | enum | `debit` (sube la deuda o consume saldo a favor) o `credit` (baja la deuda o deja saldo) |
| `kind` | enum | Débito: `sale` (venta en cuenta corriente), `opening-debt`, `credit-use` (saldo a favor usado como medio de pago), `credit-refund` (saldo devuelto en efectivo). Crédito: `account-payment`, `sale-reduction` (lo que una corrección, un cambio, una devolución o una anulación le baja a una venta en cuenta corriente), `store-credit` (lo que una devolución, un cambio, la seña de un pedido cancelado o la anulación de lo pagado con saldo le deja a favor) |
| `cents` | `bigint` | Mayor que cero; el sentido lo da `side` |
| `ref` | `text`, `null` | Lo que lo causó, opaco: `sales:sale:<id>`, `sales:change:<id>`, `sales:exchange-without-sale:<id>`, `sales:customer-order:<id>`, `customers:account-payment:<id>` |
| `without_sale` | `boolean`, `false` | El saldo a favor salió de un cambio sin la venta (10 · R16.4): devolverlo en efectivo abre una anomalía (13 · R8.4) |
| `sale_id` | `uuid`, `null` | La venta de un `sale` o de un `sale-reduction`: la reducción se aplica primero a su venta |
| `dated_on` | `date` | El día para el atraso: el de la venta o el que se le puso a la deuda anterior (R5.5, R6.3) |
| `at`, `recorded_at`, `time_unconfirmed` | | Cuándo pasó y cuándo lo confirmó el servidor (ADR-007); la antigüedad de la deuda anterior cuenta desde `at` (R5.7, R6.3) |
| `by` | `uuid` | Quién |
| `voided_at`, `voided_by`, `void_reason` | `null` | Solo la deuda anterior y el pago se anulan (R6.4, R7.8); lo anulado sigue a la vista y no cuenta |

- **Índices:** `(customer_id, side, dated_on) where voided_at is null` para lo impago de la más vieja a la más
  nueva (R5.7, R7.4); `(ref)` para lo que causó una venta (anularla, corregirla); `(sale_id) where kind = 'sale'`.

### `customers.payment_allocations` (a qué se aplicó cada crédito)

| Columna | Tipo | Para qué |
|---|---|---|
| `credit_id`, `debit_id` | `uuid` | El crédito y el débito que se cancelan, en parte o enteros |
| `cents` | `bigint` | Cuánto |
| `made_by` | `uuid` | El movimiento cuya escritura creó esta aplicación: un pago se anula solo si todo lo suyo lo aplicó él mismo (R7.11, E100) |
| `at` | `timestamptz` | |

- **Índices:** PK `(credit_id, debit_id, made_by)`; `(debit_id)` para lo que falta de cada venta.
- **Lo que falta** de un débito es `cents − Σ aplicado`; lo libre de un crédito, igual. El saldo a favor es la
  suma de los créditos libres; la deuda, la de los débitos que faltan (ADR-081).

### `customers.balances`

Una fila por cliente, creada con él, puesta al día en la misma transacción de cada movimiento:

| Columna | Tipo | Para qué |
|---|---|---|
| `customer_id` | `uuid` PK | **Es la fila que se traba** (`for update`) antes de tocar la cuenta: dos cobros a la vez no pisan la deuda (E58) |
| `debt_cents`, `credit_cents` | `bigint` | Nunca los dos mayores que cero (R8.6) |
| `oldest_unpaid_on` | `date`, `null` | El `dated_on` del débito impago más viejo: el atraso (R5.5) sin recorrer movimientos |
| `last_zero_at` | `timestamptz`, `null` | La última vez que la cuenta quedó en cero, para el período del resumen (R9.2) |
| `updated_at` | | |

- **Índices:** `(oldest_unpaid_on) where debt_cents > 0` para «Atrasados» y «Para recordar»; `(debt_cents)
  where debt_cents > 0` y `(credit_cents) where credit_cents > 0` para los filtros (R1.10).
- **Atrasado** se calcula al leer: `oldest_unpaid_on < hoy − días del ajuste` (R5.5). Cambiar el ajuste vale al
  abrir de nuevo, sin recalcular nada (E38).

### `customers.account_payments` y `customers.account_payment_parts`

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del dispositivo: cobrar dos veces no duplica (R7.10, E57) |
| `customer_id`, `kind` | | `collection` (un pago) o `credit-refund` (saldo a favor devuelto, R8.4) |
| `cents` | `bigint` | El total |
| `entry_id` | `uuid` | Su movimiento en la cuenta |
| `at`, `recorded_at`, `time_unconfirmed`, `by`, `device_id`, `fingerprint` | | Las dos horas (la caja las lee, ADR-090), quién, desde dónde y la huella del comando (ADR-028) |
| `voided_at`, `voided_recorded_at`, `voided_by`, `void_reason` | `null` | La anulación (R7.8, R7.9) |

`account_payment_parts`: `account_payment_id`, `position`, `method` (`cash`, `debit`, `credit`, `transfer`), `installments`,
`cents`, y `refund_done_at`/`refund_done_by` para el tilde de «hecho» de la parte electrónica de un pago
anulado después del cierre de su caja (R7.9, E112).

- **Índices:** `(at)` y `(voided_at) where voided_at is not null`, que lee la caja por ventanas (ADR-090);
  `(customer_id, at desc)` para los pagos de la ficha; `(account_payment_id) where refund_done_at is null and method
  <> 'cash'` en las partes, para los reintegros pendientes (14 · R6.4).
- **«Deshacer»** (R7.8, R8.4) borra el pago, su movimiento y sus aplicaciones, y anota «deshecho»: no queda
  como anulado (E53).

## 3. API

Todas piden sesión (ADR-015). La `Need` va por ruta; sin ella, `403 { need }` y el intento rechazado en Quién
hizo qué (R1.5). `sesión` es solo la sesión: lo que ve cualquiera (R1.3).

| Ruta | Qué recibe y qué devuelve | `Need` | Consultas |
|---|---|---|---|
| `GET /api/customers` | `?q=&filter=with-debt\|late\|with-credit\|inactive\|inactive-owing&after=`: de a 50 `{ id, name, phone, balance, lateDays? }`, y arriba `{ debt, credit, lateCount }` (R1.9, R1.10, R10.3) | sesión | 2 |
| `GET /api/customers/pick` | `?q=`: los activos que coinciden, hasta 20, con nombre, teléfono y saldo (R4.1 de 10; pantalla 8) | `sales.sell` | 1 |
| `GET /api/customers/:id` | La cabecera (nombre, teléfono, saldo, atraso, estado) y, con `customers.view`, los datos (R2.6, R10.5) | sesión | 2 |
| `GET /api/customers/:id/account` | La cuenta: habilitada, límite y lo que queda, descuento, ventas impagas (fecha, factura, importe, lo que falta, días), deudas anteriores (también las anuladas), antigüedad en tres tramos (R5.7, R6.3) | sesión | 3 + 1 del puerto |
| `GET /api/customers/:id/movements` | `?of=balance\|credit`: de dónde sale el saldo o el saldo a favor, cada suma y resta con su fecha y lo que la causó (R5.8, R8.5) | sesión | 2 |
| `GET /api/customers/:id/account-payments` | `?after=`: de a 50, con medios, quién, a qué se aplicó, anulados (R7.8) | sesión | 2 |
| `GET /api/customers/reminders` | «Para recordar»: atrasados activos, del que más días lleva (R9.3) | sesión | 1 |
| `POST /api/customers` | `{ name, phone?, taxIdKind?, taxId?, vatCondition?, legalName?, address?, email?, note?, confirmDuplicate? }` (R2.1, R2.5) | `customers.manage` | 3 |
| `POST /api/customers/quick` | `{ id, name, phone?, confirmDuplicate? }`; también comando sin conexión (R3.1, R11.4) | `sales.sell` | 3 |
| `POST /api/customers/tax-registry` | `{ cuit }`: el cliente con ese CUIT, o uno nuevo con los datos del padrón (R3.3; 10 · R10.4) | `sales.sell` | 2 + el padrón |
| `PATCH /api/customers/:id` | `{ field, value, version }`: un dato; «Deshacer» manda el valor de antes (R1.8, E16, E17) | `customers.manage` | 3 |
| `POST /api/customers/:id/account` | `{ onAccount?, creditLimit?, discount? }` (R4.1, R5.1, R5.2, R5.9) | `customers.manage` | 3 |
| `POST /api/customers/:id/opening-debts` | `{ id, cents, datedOn }` (R6.1, R6.3) | `customers.manage` | 4 |
| `POST /api/customers/opening-debts/:id/void` | `{ reason, preview? }`: con `preview`, cuánto pasa a otras ventas y cuánto queda a favor (R6.4) | `customers.manage` | 5 |
| `POST /api/customers/:id/account-payments` | `{ id, parts, cents, saleIds? }`: el pago (R7.1 a R7.6), sin hora (la del servidor; sin conexión la pasa `offline` a `apply`, ADR-104; `at` en el cuerpo da `400`); también comando sin conexión | `customers.collect` | 6 |
| `POST /api/customers/account-payments/:id/undo` | Dentro de los 10 s, solo quien lo cobró (R7.8) | `customers.collect` | 5 |
| `POST /api/customers/account-payments/:id/void` | `{ reason }` (R7.8, R7.9, R7.11) | `customers.collect` | 6 + 1 del puerto |
| `POST /api/customers/account-payment-parts/:id/refund-done` | El tilde de «hecho» (R7.9) | `customers.collect` | 2 |
| `POST /api/customers/:id/credit-refunds` | `{ id, cents }`: devolver saldo a favor en efectivo; «Deshacer» por la ruta de `undo` de pagos (R8.4). Si lo devuelto toca saldo con `without_sale` (lo libre se gasta primero de lo más viejo, con `allocate`), abre «Saldo de un cambio sin la venta devuelto» ya revisada, con el cambio y quién lo aceptó (13 · R8.4, R12.2, E122) | `customers.refund-credit` | 5 |
| `POST /api/customers/:id/merge-preview` | `{ otherId }`: qué pasa, qué datos se completan, cómo quedan deuda y saldo (R10.1, R10.2) | `customers.manage` | 4 + 1 del puerto |
| `POST /api/customers/merge` | `{ keptId, otherId }` | `customers.manage` | 8 + el evento |
| `POST /api/customers/:id/deactivate`, `/reactivate`, `/erase` | Dar de baja (con el aviso de deuda o saldo), reactivar, borrar los datos (R10.3 a R10.8) | `customers.manage` | 3 |

Los errores, con su código del contrato (`src/shared/contracts/customers.ts`) y lo que dice la pantalla:

| Error | Cuándo |
|---|---|
| `409 duplicate { customer }` | Mismo nombre o teléfono y sin `confirmDuplicate`: la pantalla muestra «Usar este» o «Es otro» (R2.2, R3.2) |
| `409 tax-id-taken { customer }` | El CUIT es de otro, también dado de baja (R2.3) |
| `422 invalid { field, why }` | CUIT con el dígito mal, DNI con letras, límite o descuento fuera de rango, fecha futura, importe 0 (R2.4, R4.1, R5.2, R6.3, R7.2) |
| `409 changed { current }` | `version` vieja: alguien cambió la ficha; la pantalla muestra cómo quedó |
| `409 parts-mismatch` | Las partes no suman el importe, o traen un medio que el pago no acepta (R7.3) |
| `409 credit-used { left, original }` | Anular un pago cuyo saldo a favor ya se usó (R7.11, E100) |
| `409 not-enough-credit { credit }` | Devolver más saldo del que tiene (E61) |
| `409 has-balance { debt, credit }` | Borrar datos con deuda o saldo (R10.7, E78) |
| `409 not-active` | Un cliente dado de baja o borrado, donde no vale; reactivar un borrado (E107) |
| `410 undo-expired` | «Deshacer» pasados los 10 s |
| `503 tax-registry-unavailable` | El padrón no contesta: la venta ofrece tipear los datos (10 · R10.5) |
| `429 limit` | El tope del padrón por persona y por día (ADR-032) |

**Un pago, en el servidor** (`rules/account-payments.ts`): valida las partes con `settle` de `src/shared/payments/` en
la forma cuenta (sin recargo ni redondeo: E49), traba la fila de `balances`, aplica el crédito a las ventas
elegidas y después a lo más viejo (R7.4), deja libre lo que sobra (saldo a favor, R7.6), pone al día
`balances`, cierra las anomalías de límite si la deuda volvió a entrar (R12.2, E33) y anota. Repetido (mismo
`id`, dispositivo y huella) devuelve el mismo pago (E57).

## 4. Eventos

**Publica** (en `events.ts`, sumados a `ServerEvents`):

| Evento | Cuándo | Para qué |
|---|---|---|
| `customers.customers-merged { keptId, mergedIds }` | Al unir (R10.1) | `sales` pasa sus ventas, presupuestos y pedidos al que queda |
| `customers.customer-erased { id }` | Al borrar los datos (R10.6) | `sales` borra el nombre y el teléfono tipeados en sus presupuestos y pedidos de ese cliente y vacía `buyer` de sus ventas sin factura emitida |
| `customers.offline-cash-applied { at }` | Al aplicar un pago hecho sin conexión | La caja marca el cierre de esa hora (diseño de la [caja](business-overview-cash.md), § 11; 14 · R7.7, E109) |

**Quién hizo qué** (`src/shared/audit-log/customers.ts`, grupo «Clientes»; los importes con `shownWith:
'customers.collect'`, salvo los de la cuenta, que van con su ficha a la vista de cualquiera con sesión, R1.3):

| Acción | Texto | Lleva |
|---|---|---|
| `customer.created` | «Dio de alta un cliente (rápida)», «(completa)», «(por el padrón)» | El id, nunca los datos (R12.3) |
| `customer.changed` | «Cambió el teléfono de un cliente» | Qué dato, sin el valor anterior ni el nuevo (R12.3, E90) |
| `account.enabled` / `account.disabled` | «Habilitó la cuenta corriente con límite $ 100.000» | Límite y descuento, anterior y nuevo (E30) |
| `opening-debt.loaded` / `.voided` | «Cargó una deuda anterior de $ 40.000 del 21/10» / «Anuló … porque “Era de otro cliente”» | Fecha, importe, motivo, a dónde fue lo pagado |
| `account-payment.collected` / `.undone` / `.voided` | «Cobró $ 30.000: efectivo $ 10.000, transferencia $ 20.000» | Medios, a qué ventas se aplicó, saldo que dejó, motivo (E87) |
| `account-payment.refund-done` | «Marcó hecho el reintegro de $ 20.000 por transferencia» | |
| `credit.refunded` | «Devolvió $ 5.000 de saldo a favor en efectivo» | |
| `customers.merged` | «Unió dos clientes» | Cuál quedó y cuántas ventas, pagos, pedidos y presupuestos pasaron, sin datos personales (E72) |
| `customer.deactivated` / `.reactivated` / `.erased` | «Dio de baja un cliente que debe $ 12.000», «Borró los datos de un cliente» | Sin los datos borrados (E88) |

Mirar una ficha o mandar un resumen no se anota (R12.1, E89). El nombre del cliente no va en la auditoría: la
pantalla de Quién hizo qué lo pone al mostrar, con `namesOf`, y un borrado lo deja en «Cliente borrado».

**Escucha:** nada. Lo que `sales` hace en la cuenta llega por la fachada, en su transacción.

## 5. Conexiones

Ninguna propia: todo es `request`. La lista y la ficha se calculan al abrir y al volver a ellas; no hay
números en el menú (00 · R1.9). Con el vínculo, las pantallas se espejan por sus valores con nombre (§ 7).

## 6. Sin conexión

En un dispositivo con «Trabajar sin conexión» (15), lo que define la etapa b de `offline`:

- **Lo que baja** (la copia de clientes, 15 · R6.3): de los activos, `id`, nombre, teléfono, CUIT, condición
  frente al IVA, saldo con su hora, límite, descuento, si tiene la cuenta habilitada y si está atrasado (R11.1;
  ver «Lo que decidió Carlos», 3). Nada de domicilio, correo, nota ni compras.
- **Los comandos que acepta** (`offline/`):

  | Comando | Regla al llegar | Si no pasa |
  |---|---|---|
  | `customers.quick-add` | La de la ruta. Con un teléfono que ya tenía otro cliente, se guarda igual y abre «Posible cliente duplicado» (R11.4, E83) | Quien nunca tuvo «Vender» |
  | `customers.collect-payment` (el comando; el permiso es `customers.collect`) | La de la ruta, con la hora estimada (R11.2). Si supera la deuda que hay al llegar, lo que sobra queda a favor (R11.3, E82). Publica `customers.offline-cash-applied` | Quien nunca tuvo «Cobrar cuentas corrientes», o un cliente borrado: va a «Hecho sin conexión»; rechazado, la deuda no baja y el dinero queda como diferencia de caja (R11.6, E119): no se aplica nada y no se manda el recibo |

  Un comando que nombra a un cliente unido mientras tanto se aplica al que quedó (`merges`).
- **Necesitan conexión** las demás rutas (R11.5, E85): la aplicación las muestra grises.

## 7. Pantallas

App: `src/app/modules/customers/`. Vista: `views/v15/customers/`.

| Pantalla | Modelo | Piezas de `ui/` | Espejado (valores con nombre) | Local |
|---|---|---|---|---|
| 1. Negocio → Clientes | `useCustomers` | `search-top/`, `stat-pill/` (debe, a favor: filtran al tocarlos, R1.10), los filtros excluyentes, `go-row/` (Para recordar, con su número), `amount/` sensible (saldos, 00 · R1.13), lista con `useSeen` | `customers.q`, `customers.filter`, `customers.opened`; la página, `useMirroredQuery` (`refetch` al volver) | — |
| 2. La ficha | `useCustomerSheet` | `hero/` (nombre, teléfono, saldo, «Atrasado»), `tabs/` (Cuenta, Datos, Pagos, Saldo a favor, Compras), `setting-row/` con `view/save-choice.ts` para cada dato (guardar al cambiar con «Deshacer», R1.8), `disclosure/`, `dots/` («Otras cosas»), `help/` en cada importe (de dónde sale, R5.8) | `customer.tab`, `customer.sheet` (lo abierto encima), lo tipeado en cada dato; ficha, cuenta, pagos y movimientos, `useMirroredQuery` | — |
| 3. Dar de alta | `useNewCustomer` (completa) y `useQuickAdd` (rápida, en `useCustomerPick`) | `dialog/` / `sheet/`; el aviso de repetido con «Usar este» y «Es otro» | `customers.new` (lo tipeado) | — |
| 4. Cobrar una cuenta | Cobrar de [payments](payments.md) en su forma cuenta, con el lugar `customers.charge-allocations` (`useChargeAllocations`: qué ventas paga) | Las de Cobrar | Las de Cobrar; las ventas elegidas, `customers.charge.saleIds` | — |
| 5. El resumen de cuenta | `useStatement` | Selector de período, `amount/`, el PDF por `documents` | `statement.period` | — |
| 6. Para recordar | `useReminders` | Lista, `go-row/`, «Recordar» | `reminders.opened`; la lista, `useMirroredQuery` | — |
| 7. Unir dos clientes | `useMerge` (máquina: `pick → compare → confirm → done`) | `split/` lado a lado en la computadora, uno debajo del otro en el celular | `merge.step`, `merge.otherId`, `merge.keptId`; la vista previa, `useMirroredQuery` | — |
| 8. Elegir un cliente en la venta | `useCustomerPick` (diálogo compartido que usa Vender) | `search-top/`, `sheet/`; «Cliente nuevo» abre el alta rápida | `customerPick.q`, `customerPick.quick` | — |

- **WhatsApp** (el recibo, el resumen, «Recordar»): `platform/whatsapp.ts` con el teléfono del cliente o uno
  tipeado y el enlace que crea `documents`; se abre en el dispositivo donde se tocó, no por el espejo (R1.7).
  Sin teléfono, «Recordar» dice que falta (E69). El mensaje, uno solo en `texts.ts` para los dos tamaños
  (10 · R11.10).
- **Lo que se ve según el permiso:** el modelo arma las partes con lo que manda el servidor; lo que no llega
  no se dibuja (R1.6). Con «Ver clientes», la pestaña Compras muestra la tarjeta que pone `sales` en
  `customers.customer-sheet`.
- **Atajos** (`shortcuts/customers.ts`, `customer-sheet.ts`, `reminders.ts`), con «Atajos de teclado»: los
  de las pantallas 1, 2, 3 y 6 (Alt D, U, F, P, M y C en la ficha, E115). Sin él, todo con el mouse (R13.3).
- **Sin conexión:** la lista y la ficha muestran lo del dispositivo con la hora del saldo (R11.1, E80); lo que
  necesita conexión, gris (`offline-pill/`).
- **Textos** (`texts.ts`): los de la maqueta, cortos, con la larga en «?».

## 8. Seguridad

- **Qué datos toca:** los datos personales de los clientes, la única lista de 13 · R12.3 (nombre, teléfono,
  DNI o CUIT, razón social, domicilio, correo, nota) y su plata.
- **Quién puede:** la tabla de § 3. El servidor **no manda** domicilio, correo, DNI o CUIT, nota ni compras
  sin «Ver clientes» (R1.5, E04): la ruta arma la respuesta según la sesión, no la pantalla. Lo que necesita
  la venta del cliente (el DNI o el CUIT para la factura) lo lee `sales` por la fachada en el servidor, sin
  pasarlo a la aplicación (§ 10).
- **Lo privado** (13 · R12.3): ningún dato personal va a Quién hizo qué ni a los registros del servidor; las
  capturas de un aviso los tapan, con el saldo (`data-private` de la vista, 00 · R9.4); la copia sin conexión
  deja pasar solo nombre, teléfono y CUIT de la lista (más los números de la cuenta, que no son de la lista);
  una IA conectada recibe solo el nombre. Borrar a pedido (R10.6) vacía la fila y publica
  `customer-erased`, para que `sales` borre lo tipeado en sus presupuestos y pedidos y el `buyer` de sus ventas
  sin factura emitida (con su prueba en CL10); las facturas emitidas no
  cambian (son documentos fiscales). Ver «Lo que decidió Carlos», 4.
- **Lo que entra de afuera:** todo por el contrato (zod): textos con largo máximo, el CUIT con su dígito
  verificador, el teléfono con `platform/whatsapp.ts` (`phoneOf`), importes enteros acotados, UUID v7 por
  `platform/ids.ts`. **Lo que trae el padrón se valida como lo tipeado** (largo, caracteres) antes de
  guardarlo (ADR-032).
- **El padrón no es un buscador de personas:** `POST /tax-registry` tiene el tope por persona y por día del
  adaptador y cada consulta queda en Quién hizo qué con quién y, en lugar del CUIT (que lleva el DNI adentro, 13 ·
  R12.3), el cliente que resultó (su `id`) o, si no se creó, la huella del CUIT con una sal del servidor
  (`derive('customers.tax-id-log:v1')`) (ADR-032).
- **Repetir y la carrera:** el `id` del dispositivo hace idempotente el pago y el alta rápida; la fila de
  `balances` trabada serializa todo lo de un cliente (E58).
- **Secretos:** ninguno propio.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Clientes»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

Las fija la revisión de performance (3b). Las que propone este diseño, con 10.000 clientes y 200.000
movimientos:

| Pedido | Consultas | Tiempo en el servidor | Baja |
|---|---|---|---|
| La lista, una página, buscando | 2 (la página, los totales de `balances`) | < 40 ms | < 8 KB comprimido |
| Elegir en la venta, mientras se escribe (`platform/view/typed-search.ts`: 150 ms quieto, desde 2 letras, cancela el anterior) | 1 | < 25 ms | < 2 KB |
| La ficha con su cuenta | 2 + 3, por índice de cliente | < 40 ms | < 10 KB |
| Cobrar un pago | 6, en una transacción | < 60 ms | < 2 KB |
| «Para recordar» | 1, por el índice de atraso | < 20 ms | < 6 KB |

Los números (`queries.test.ts`) los controla `pnpm check`; la búsqueda con 10.000 clientes, `pnpm perf`.

## 10. Lo que ofrezco

- **La fachada** (`index.ts`), para `sales` (y lo que venga después), todas con `trx` y, las que escriben, con
  `actor`:
  - `pick(query)`, `namesOf(ids)`, `resolve(ids)` (el que quedó de un unido);
  - `forSale(id)`: `{ id, name, phone, status, onAccount, creditLimit, debt, credit, discountBp, late?: {
    days, cents }, invoice: { kind: 'A' | 'B', taxIdKind?, taxId?, legalName?, address?, vatCondition? } }`
    (sin filtrar: `sales` decide qué manda a la aplicación);
  - `quickCreate(trx, actor, { id, name, phone? })` y `fromTaxRegistry(trx, actor, cuit)`;
  - `accounts.charge(trx, actor, { customerId, saleId, cents, datedOn, at, overLimit: 'allow' | 'deny' |
    'offline' })` → `{ debtAfter, overBy }`: con `deny` y pasándose, `409 over-limit { available }`; con
    `allow` o `offline`, abre la anomalía que corresponde (R5.3, R12.2);
  - `accounts.credit(trx, actor, { customerId, ref, saleId?, cents, kind: 'sale-reduction' | 'store-credit', withoutSale? })`:
    la reducción va primero a su venta; lo que sobra se aplica a lo más viejo y después queda a favor (R8.6,
    10 · R15.8, E304);
  - `accounts.useCredit(trx, actor, { customerId, ref, cents })`: `409 not-enough-credit` si no alcanza;
  - `accounts.reverse(trx, actor, { ref })`: deshace todo lo de una venta en la cuenta (anularla, 10 · R13.5);
  - `debtSummary()`: lo que deben todos y el saldo a favor total (14 · R15.2).
- **Los puertos que llena:** `CashSources` (con la forma del diseño de la [caja](business-overview-cash.md),
  § 11): los cobros (`collection`, con sus partes por medio) y el «Saldo a favor devuelto» (`credit-refund`),
  con su anulación en `voided`; `pendingRefunds()`, las partes electrónicas de pagos anulados después del
  cierre sin el tilde (R7.9).
- **El lugar** `customers.customer-sheet` (la pestaña Compras), vacío, para la tarjeta de `sales`.
- **El diálogo compartido** «Elegir un cliente» (`useCustomerPick`, con el alta rápida) y el lugar
  `customers.charge-allocations` dentro de Cobrar.
- **Lo que registra:**
  - **Permisos** (`src/shared/contracts/permissions/customers.ts`, grupo «Clientes»): `customers.view`,
    `customers.manage` (incluye `view`), `customers.collect`, `customers.refund-credit` (R1.2, E03).
  - **Ajuste** (`src/shared/contracts/settings/customers.ts`): `customers.lateDays`, de 1 a 365, de arranque
    30, `simple` (06 · R19.1).
  - **Tipos de anomalía** (`src/shared/contracts/anomalies/customers.ts`), con `see: 'anomalies.review'`:
    `over-limit` y `offline-over-limit` (se cierran solas cuando la deuda vuelve dentro del límite) y
    `possible-duplicate` (con `action: { id: 'merge', need: 'customers.manage' }` «Unir», que abre la pantalla 7;
    se cierra al unir; quien solo revisa anomalías la ve sin la acción) (R12.2, E84); `without-sale-refund`
    («Saldo de un cambio sin la venta devuelto», se abre ya revisada y se ve en la tarjeta del cliente, 13 ·
    R12.2, E122). Los que nombran un teléfono o un CUIT lo marcan en `privateFields`.
  - **Documentos** (`documents.register`): `customers.receipt` (el recibo, R7.7) y `customers.statement` (el
    resumen, R9.1), con `need: { any: ['customers.collect', 'customers.manage'] }`, `linkDays` el de la
    factura (10 · R11.4), `render` de lo que hay hoy en la base (ADR-029). El recibo dice que no es factura.
  - **Comandos sin conexión:** § 6.
  - **Menú:** la pestaña `customers` de Negocio (`/business/customers`, sesión).
  - **Funciones para una IA conectada:** `customers.debts` (`need: 'customers.view'`, solo leer): el nombre
    y lo que debe, nada más (13 · R12.3, 19 · R4.2; el nombre de [mcp.md](mcp.md), § 4.4).

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`debtSummary()`** → `{ totalCents, overdueCents, creditCents }`: lo atrasado sin los dados de baja
  (14 · R15.2, E150).
- **Su `CashSource`:** los cobros de cuenta corriente y el «Saldo a favor devuelto», con la forma de
  [business-overview-cash.md](business-overview-cash.md), § 11.
- **El evento `customers.offline-cash-applied { at }`** al aplicar un comando sin conexión que mueve dinero.
- **Los permisos de Vendedor** de `customers`, con sus identificadores, para `users`.
- **Sus comandos sin conexión** con `accept`, `reject`, `describe` y `rejectSays`, y su parte de la copia con
  su esquema estricto y `exceptions` (el CUIT) ([offline-b.md](offline-b.md), § 7.2).
- **Sus funciones para una IA conectada** ([mcp.md](mcp.md), § 4.4).
- **La tarjeta de unir** en `anomalies.action`, desde «Posible cliente duplicado».

## 11. Lo que pido a otros módulos

- **A `sales`: `CustomerActivity`:** resuelto en [sales.md](sales.md), § 10 y [la arquitectura](../architecture.md), «Los puertos».
- **A `business-overview`: `RegisterClosings.closedThrough(at)`:** resuelto en [business-overview-cash.md](business-overview-cash.md), § 10.
- **A `business-overview`: los medios con los nombres del glosario:** resuelto en
  [business-overview-cash.md](business-overview-cash.md), § 11 y [la arquitectura](../architecture.md), «El orden y los dueños de los datos».
- **A `offline`:** la copia de clientes, los dos comandos, «Sin mandar» y lo rechazado: resuelto en
  [offline-b.md](offline-b.md), § 12.
- **A `documents`:** `render` que devuelve «ya no está»: resuelto en [documents.md](documents.md), § 10.
- **Al adaptador de ARCA:** `TaxIdRegistry.lookup(cuit)`: resuelto en el [ADR-032](../adr/ADR-032-arca.md) y [la arquitectura](../architecture.md), «Los puertos».

## 12. Tareas

Cada una con sus pruebas primero, que nombran sus escenarios (`customers-E44`).

| # | Tarea | Depende de | Pruebas |
|---|---|---|---|
| CL1 | Contratos (`contracts/customers.ts`), ajuste, tipos de anomalía, grupo de Quién hizo qué | E1 (base) | E03 |
| CL2 | Migración: las seis tablas; `pnpm db:types` | CL1 | E14 (el índice único), E24 |
| CL3 | `rules/account.ts` (ADR-081), sobre `allocate` de `src/shared/payments/`: débitos, créditos, aplicar lo más viejo, lo elegido primero, la reducción a su venta, el saldo solo a la deuda, atraso y antigüedad | CL1 | E34, E36 a E38, E42, E46, E47, E50, E96, E101 a E103, E110, E111, E114, y las propiedades (nunca deuda y saldo a la vez; lo aplicado nunca pasa lo que falta) |
| CL4 | Clientes: lista, búsqueda, filtros, totales, ficha por permiso, alta completa, repetidos, CUIT (con `src/shared/tax-id/`, que crea [price-lists.md](price-lists.md), § 14, tarea 2), guardar al cambiar | CL2 | E01, E02, E04, E06, E07, E08, E10 a E18, E74, E90, E104, E113 |
| CL5 | Alta rápida y padrón (`TaxIdRegistry` de mentira) | CL4 | E20 a E24 |
| CL6 | La cuenta: habilitar, límite, descuento, deuda anterior y su anulación | CL3, CL4 | E28 a E31, E39, E40, E41, E43, E94, E97, E98, E110, E111, E114 |
| CL7 | Pagos: cobrar, deshacer, anular, el tilde, el recibo; la carrera | CL3, P1 | E05, E44 a E58, E99, E100, E112, E120 (anular un pago con débito: «Anular en el posnet» y el tilde; lo listado en el cierre, con CL12) |
| CL8 | Saldo a favor: devolverlo, de dónde sale | CL3 | E59 (con S6), E60 a E64, E122 (con `sales-after-sale`: el saldo de un cambio sin la venta devuelto en efectivo abre su anomalía) |
| CL9 | Resumen, «Para recordar», «Recordar» | CL3, `documents` | E65 a E70, E95, E117 |
| CL10 | Unir, dar de baja, reactivar, borrar; los dos eventos | CL4, CL7 | E71 a E79, E105 a E108, E88, E121 (borrar los datos: la parte de las ventas, con `sales` S19 en E5; la de presupuestos y pedidos, con `sales-quotes-orders` Q12 en E8); borrar vacía también el `buyer` de las ventas sin factura emitida (con `sales`) y no toca las facturadas |
| CL11 | La fachada para `sales` y las anomalías de límite | CL3 | E32, E33, E93 (con S6), E86 |
| CL12 | `CashSources` y `offline-cash-applied` (E6, con la caja) | CL7, la caja (C12) | E45, E54, E55, E109, E112, E120 (contra la caja) |
| CL13 | Sin conexión: la copia y los dos comandos, que se registran con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11) | CL5, CL7, `offline` 15b | E80 a E84, E119 |
| CL14 | Aplicación: modelos, máquinas, textos, atajos, menú, `useCustomerPick`; crea `src/app/platform/view/typed-search.ts` (150 ms quieto, desde 2 letras, cancela el pedido anterior; revisión de performance, M5), que después usan los demás buscadores | CL4 a CL10 | E09 (espejo), E115, E116, E118, E85, E89 (unitarias del modelo y de la auditoría) |
| CL15 | Vista 1.5: las ocho pantallas, celular y computadora, claro y oscuro | CL14 | Capturas: E01, E116, E67, E71 |
| CL16 | Lo que se prueba con la venta: el descuento del cliente y «Lo que más compra» (`CustomerActivity.mostBought`) | S3, S5 | E19, E25 a E27, E91, E92 |
| CL17 | Quién hizo qué de todo el capítulo | CL4 a CL10 | E87 a E89, E16, E30, E72 |

**Tarea CL18, lo que piden los demás diseños** (entrega: E4; va después de las tareas de arriba que toca): `debtSummary()` (§ 10). Pruebas: E150 de 14. **No van acá:** su `CashSource` y `customers.offline-cash-applied` los hace CL12 (E6, con la caja); sus comandos con `accept`, `reject`, `describe` y `rejectSays` se registran con `offline` ([offline-b.md](offline-b.md), § 14, tarea 11; 15 b); su función para una IA conectada, con `mcp` ([mcp.md](mcp.md), § 16, tarea 5; 19).

## Lo que decidió Carlos

1. **El teléfono es opcional en el alta rápida** (13 · R3.1, E21); se corrige 10 · R4.2.
2. **Anular un pago con medio electrónico antes del cierre** también pide el tilde «devuelto» (R7.9): este
   diseño lo pide antes y después del cierre.
3. **La copia sin conexión de cada cliente** lleva lo de 13 · R11.1 (la condición frente al IVA, el límite, el
   descuento y «atrasado»); se corrige el resumen de 15.
4. **Borrar los datos de un cliente** los borra también de sus presupuestos, sus pedidos y sus ventas sin
   factura; las facturas emitidas no se tocan.
