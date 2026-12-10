# Diseño técnico · 09 · Stock (`stock`)

Cuánto hay de cada producto, qué lo mueve, «Hay N» y «Sacar N», lo apartado, los fallados, el mínimo,
los sectores como dato y sus anomalías: el [capítulo 09](../../chapters/09-stock/rules.md) entero, y de
[16](../../chapters/16-stock-counts/rules.md) lo que guarda `stock` (los sectores y el sector de cada
producto). Las pantallas son las de la maqueta 1.5 (`docs/design/mockups/v15/`: `stock`,
`stock-adjust`, `stock-history` y `faulty`). Sobre la [arquitectura](../architecture.md) y los ADR
[070](../adr/ADR-070-stock-quantities.md) a [073](../adr/ADR-073-count-expected-quantity.md).
`stock` es el módulo 15 del orden: llama a `catalog`, `price-lists`, `anomalies`, `audit-log`,
`administration` y `users` por su fachada; a `sales` y a `stock-counts`, por un puerto o un evento.

## 1. Qué resuelve

| Regla | Qué | Dónde, acá |
|---|---|---|
| R1 | La pantalla, los permisos, sin conexión, el espejo, guardar con «Deshacer» | § 3, § 6, § 7 |
| R2 | «Sin contar» y lo que entró sin contar | § 2 (`stock.levels`), § 10 (`receive`) |
| R3 | Qué se ve, la lista agrupada por sector, los filtros | § 3 (lista), § 7 |
| R4 | Lo que mueve el stock, sin negativos y sin pisarse | § 2, § 10 (la fachada), [ADR-071](../adr/ADR-071-stock-levels-and-memory.md) |
| R5 | «Hay N», «Sacar N», motivos, ajuste grande, apartados, «Deshacer», dos a la vez | § 3, § 4, [ADR-072](../adr/ADR-072-stock-undo.md) |
| R6 | Fallados: anotar, cerrar en parte, cambiar el proveedor, reabrir | § 2, § 3, § 10 |
| R7 | La anomalía «no inventariado» | § 4 |
| R8 | El mínimo y el stock bajo, con su número | § 3, § 5 |
| R9 | Unir, separar, cambiar la unidad, dados de baja | § 4 (lo que escucha) |
| R10 | La historia, Quién hizo qué y las anomalías | § 3 (historia), § 4 |
| R11 | Lo que ve cada rol | § 3, § 8 |
| 16 · R2, R3 | Los sectores y el sector de cada producto (el dato; las pantallas de los sectores son de `stock-counts`) | § 2, § 3, § 10 |

Los 119 escenarios de 09 y los de 16 que tocan el sector de un producto, en § 12 con su tarea.

## 2. Entidades

Esquema `stock`. Las cantidades, en centésimos enteros de la unidad ([ADR-070](../adr/ADR-070-stock-quantities.md)).
Ninguna clave foránea a otro esquema: un producto, un proveedor, una persona o lo que apartó algo son
identificadores (ADR-028).

### `stock.levels` (migración `001-stock`)

Una fila por producto que tiene algo propio; sin fila, el producto está «sin contar», sin nada entrado,
sin mínimo y sin sector ([ADR-071](../adr/ADR-071-stock-levels-and-memory.md)).

| Columna | Tipo | Para qué |
|---|---|---|
| `product_id` | `uuid` PK | El producto (de `catalog`) |
| `quantity` | `integer`, `null`, `check (quantity between 0 and 1000000000)` | Cuánto hay; `null` es «sin contar» (R2.1) |
| `received` | `integer not null default 0` | Lo que entró mientras estaba «sin contar» (R2.4); vuelve a 0 al tener número |
| `received_since` | `date`, `null` | El día del negocio de la primera de esas compras (R2.4) |
| `min_stock` | `integer`, `null`, `check (min_stock > 0)` | El mínimo (R8.1) |
| `sector_id` | `uuid`, `null`, referencia a `stock.sectors` (`on delete set null`) | Su sector (16 · R2.4) |
| `adjust_seq` | `integer not null default 0` | Cuántos «Hay N» y «Sacar N» tuvo: el que llega con uno viejo no pisa (R5.11) |

- **Índice** `levels_by_sector (sector_id)`: cuántos productos tiene cada sector (16 · R2.3) y borrar
  un sector (16 · R2.6) sin recorrer la tabla.
- Sin índice para el stock bajo ni para los filtros: salen del espejo en memoria (ADR-071).

### `stock.reservations` (migración `001-stock`)

| Columna | Tipo | Para qué |
|---|---|---|
| `holder` | `text` | Quién lo apartó, opaco (`sales:order-line:<id>`, ADR-028) |
| `product_id` | `uuid` | El producto |
| `quantity` | `integer`, `check (quantity > 0)` | Cuánto |
| `created_at` | `timestamptz` | Para que lo pierda primero el pedido más nuevo (R4.8, 10 · R18.7): el único orden, sin preguntarle a `sales` |

- **PK** `(holder, product_id)`. **Índice** `reservations_by_product (product_id, created_at desc)`:
  lo apartado de un producto y cuál pierde primero, en una lectura.

### `stock.faulty` y `stock.faulty_closes` (migración `002-faulty`)

`stock.faulty`, un fallado:

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del servidor |
| `product_id` | `uuid` | El producto |
| `supplier_id` | `uuid`, `null` | Su proveedor (R6.2); `null` si el producto no tiene ninguno |
| `source_kind`, `source_id` | `text`, `check (source_kind in ('sale', 'adjustment', 'purchase'))` | De dónde salió, para el enlace (R6.2) y para quitarlo si se anula la compra (R6.8) |
| `quantity` | `integer > 0` | Cuánto se anotó |
| `open_quantity` | `integer >= 0`, `check (open_quantity <= quantity)` | Cuánto sigue abierto (R6.7) |
| `note` | `text`, hasta 500 | La nota, si tiene |
| `created_by`, `created_at` | `uuid`, `timestamptz` | Quién y cuándo |
| `reopened_at` | `timestamptz`, `null` | Si volvió a abrirse porque se anuló su nota de crédito, para decirlo (R6.9) |

`stock.faulty_closes`, cada cierre, entero o en parte:

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | El de la acción |
| `faulty_id` | `uuid`, referencia a `stock.faulty` (`on delete cascade`) | De qué fallado |
| `quantity` | `integer > 0` | Cuántas unidades cerró |
| `how` | `text`, `check (how in ('replaced', 'credited', 'discarded'))` | «Lo cambió el proveedor», «Lo pagó el proveedor», «Se descartó» (R6.4) |
| `credit_note_id` | `text`, `null` | La nota de crédito de Compras que lo cerró (`credited`), para reabrir (R6.9) |
| `closed_by`, `closed_at`, `note` | | Quién, cuándo y la nota (R6.4) |

- **Índices:** `faulty_open (supplier_id, created_at) where open_quantity > 0` (la lista de abiertos
  agrupada por proveedor, del más viejo al más nuevo, R6.3); `faulty_by_source (source_kind,
  source_id)` (anular una compra, R6.8); `faulty_closed (created_at desc) where open_quantity <
  quantity` (el filtro de los cerrados); `closes_by_credit_note (credit_note_id) where credit_note_id is
  not null` (anular la nota, R6.9).
- Un fallado cerrado entero se queda: el filtro de los cerrados lo muestra (R6.3).

### `stock.sectors` (migración `003-sectors`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del servidor |
| `name` | `text`, de 1 a 60 letras | El nombre libre (16 · R2.1) |
| `name_key` | `text`, `unique` | El nombre como `searchKey` (sin acentos ni mayúsculas): uno solo por nombre (16 · E08) |
| `position` | `integer not null` | Su lugar en la lista (16 · R2.2); mover uno renumera los del medio en una sentencia |

### `stock.undo` (migración `001-stock`)

Lo que se puede deshacer, unos segundos ([ADR-072](../adr/ADR-072-stock-undo.md)): `id` (`uuid` PK, el
de la acción), `actor` (`uuid`), `need` (`jsonb`, el `Need` para deshacerlo), `until` (`timestamptz`) y
`effects` (`jsonb`). **Índice** `undo_by_until (until)`, para borrar los vencidos.

### Lo que vive en memoria

El espejo del stock (ADR-071, `memory.ts`): por producto, la cantidad, lo entrado sin contar, el
mínimo, el sector, lo apartado y si está dado de baja; los sectores con su orden; y el número de stock
bajo. Unos 100 bytes por producto: 20 MB con 200.000.

## 3. API

Todas piden sesión: sin ella, `401` sin leer nada (E03). Lo que entra se valida con
`src/shared/contracts/stock.ts` (Zod). Mirar no pide permiso (R1.2). Límites: lecturas, 120 por
minuto por persona; escrituras, 60.

### El stock

| Ruta | Qué recibe | Qué devuelve | `need` | Errores |
|---|---|---|---|---|
| `GET /api/stock/products` | `?q=&low&uncounted&reserved&discontinued&sector=<id>\|none&after=` (lo buscado, hasta 80 letras; los filtros, combinables; `after`, la posición) | `StockPage`: 50 renglones agrupados por sector, `next`, el total y cuántos tiene cada filtro con lo buscado (R3.6, R3.7) | `'session'` | `400` |
| `GET /api/stock/products/:id` | | `StockCard`: el renglón más el mínimo, `adjustSeq`, lo apartado con quién (`ReservationHolders`), las unidades de su «no inventariado» abierta (R7), si está dado de baja y se sigue vendiendo (R9.2) | `'session'` | `404` |
| `GET /api/stock/products/:id/history` | `?after=` | `StockHistoryPage`: de a 30, del más nuevo al más viejo, cada cambio con su causa, antes, después, quién, cuándo, motivo, nota y su enlace (R10.2) | `'session'` | `404` |
| `POST /api/stock/products/:id/set` | `{ id, quantity, reason, note?, adjustSeq }` («Hay N») | `{ card, undo: { id, until } }` | `stock.adjust` | `400` (cantidad, motivo, nota con «Otro»); `409 adjusted-by-other` con la `card` de ahora (R5.11) |
| `POST /api/stock/products/:id/remove` | `{ id, quantity, reason, note? }` («Sacar N») | `{ card, undo }` | `stock.adjust` | `400`; `409 more-than-there { quantity }` (R5.2) |
| `POST /api/stock/undo/:id` | | Lo que quedó (`card`, o la lista tocada) | El `need` guardado | `410 undo-expired`; `403` si no lo hizo esa persona |
| `PUT /api/stock/products/:id/min-stock` | `{ before, value }` (`null` lo saca) | `card` | `catalog.products` | `400`; `409 product-changed` con el de ahora (07 · R1.5) |
| `PUT /api/stock/products/:id/sector` | `{ before, sectorId }` (`null`, «Sin sector») | `{ card, undo }` | `{ any: ['stock.adjust', 'stock-counts.count', 'purchases.receive'] }` | `400`; `409 product-changed`; `403` si solo tiene «Recibir mercadería» y el producto ya tenía sector (16 · R3.3, E81) |
| `POST /api/stock/sectors/assign` | `{ id, productIds (1 a 500), sectorId }` | `{ assigned, undo }` | `SECTORS` | `400`; `404` si el sector no existe |
| `GET /api/stock/sectors` | | Los sectores en su orden, con cuántos productos tiene cada uno, y cuántos no tienen | `'session'` | |
| `GET /api/stock/sectors/:id` | | El sector y sus productos, en orden alfabético, con código y descripción, **sin cantidades** | `'session'` | `404` |
| `POST /api/stock/sectors` | `{ id, name }` | El sector, al final (16 · R2.2, E07) | `SECTORS` | `400` vacío o largo; `409 name-taken` (16 · E08) |
| `PATCH /api/stock/sectors/:id` | `{ before, name }` | El sector | `SECTORS` | `400`; `409 name-taken`; `409 sector-changed` |
| `POST /api/stock/sectors/:id/move` | `{ to }` (la posición; «Subir» y «Bajar» mandan ±1) | La lista | `SECTORS` | `400` |
| `DELETE /api/stock/sectors/:id` | | `{ productIds: number, undo }` | `SECTORS` | `409 open-count` si el puerto `SectorCounts` dice que tiene un conteo abierto (16 · R2.6, E12) |

`SECTORS` es `{ any: ['stock.adjust', 'stock-counts.count'] }`: los sectores llegan con Stock en E2 y no
piden «Conteos» (16 · R10.1). Crear se deshace borrándolo; renombrar y mover, con el de antes; borrar,
reponiendo el sector en su lugar con sus productos (16 · R2.6, E10, E11), con el «Deshacer» de
`stock.undo`. **El puerto `SectorCounts.openIn(sectorId)`** lo pide `stock` en su `context.ts` y lo llena
`stock-counts`; mientras no está (E2), ningún sector tiene un conteo abierto: es la excepción a «no se
puede» de [la arquitectura](../architecture.md), «Los puertos», porque sin `stock-counts` no hay conteos.

- **`id`** de cada escritura es un UUID v7 del dispositivo (`platform/ids.ts`): repetirlo no repite el
  ajuste (constitución, IV), y es la clave del «Deshacer».
- **`reason`** es uno de `counted`, `breakage`, `theftOrLoss`, `storeUse`, `gift`, `faulty`,
  `supplierReturn`, `other`; el contrato dice cuáles van con «Hay N» y cuáles con «Sacar N» (R5.4,
  E49). `note`, hasta 500 letras, obligatoria con `other` (R5.5, E48).
- **`quantity`** en centésimos, con los decimales de la unidad del producto (R5.3, E46, E47): el
  contrato valida la forma y `rules/adjust.ts` los decimales con la unidad que da `catalog.forSale`.
  «Sacar N» pide más de 0.

**Lo que sale** (`rules/views.ts`, el único que arma un renglón o una tarjeta):

```ts
type StockRow = {
  id: string; description: string; brand: string | null; code: string; thumb?: string;
  unit: Unit;
  quantity: number | null;          // centésimos; null = «sin contar» (R2.1)
  received?: { quantity: number; since: string };  // R2.4, solo «sin contar»
  reserved: number;                 // «N apartados» (R3.2)
  low: boolean;                     // stock libre < mínimo, ni «sin contar» ni dado de baja (R8.2, R8.5)
  sector: { id: string; name: string } | null;
  discontinued: boolean;            // en «Dados de baja con stock» (R9.2)
};
type StockPage = { rows: StockRow[]; next?: number; total: number;
  filters: { low: number; uncounted: number; reserved: number; discontinued: number } };
type StockCard = StockRow & { minStock: number | null; adjustSeq: number;
  holders: { holder: string; quantity: number; name: string; link?: string }[];
  uninventoried?: number; sellsWhileStocked: boolean };
```

Nunca un costo (R1.2, E04).

**Cómo se arma la lista** (R3.6, R3.7): `catalog.searchIds(q, { stocked: true, withDiscontinued })`
devuelve los identificadores que coinciden, en el orden del catálogo, sin servicios ni combos (R3.8,
E22) y con los dados de baja que tienen stock o entraron sin contar (R9.2); `stock` los reparte por
sector en el orden de la lista de sectores, «Sin sector» al final (E114), cuenta los filtros sobre ese
resultado, aplica los elegidos y corta la página; los datos del producto de los 50 salen de
`catalog.cardsOf(ids)` (una consulta). Ninguna consulta propia: el resto sale del espejo.

**«Hay N»** (`rules/adjust.ts` y `rules/set.ts`), en una transacción:

1. Traba la fila (`for update`) y compara `adjustSeq` con el que vio la persona: si cambió, `409
   adjusted-by-other` con la cantidad de ahora (R5.11, E57). Una venta o una compra no cambian
   `adjustSeq`: no rechazan el ajuste.
2. Calcula la diferencia; si el producto estaba «sin contar», pasa a tener el número y olvida lo que
   entró (R2.2, R2.5, E13, E15). Con la misma cantidad, no mueve nada y queda como revisado (R5.6,
   E50).
3. Si es grande (`largeChange(before, after)`, con los dos ajustes de Administración; R5.8, E51 a
   E54, E98), abre la anomalía «Ajuste grande».
4. Si deja menos que lo apartado, quita lo apartado de los más nuevos (R4.8, R5.9, E56) y publica
   `stock.reservation-reduced` por cada uno.
5. Cierra la «no inventariado» del producto (R7.3, E71) y publica `stock.products-counted` (para «La
   anulación dejó el stock en 0», de Compras; R10.4).
6. Anota en Quién hizo qué, guarda los efectos en `stock.undo` y sube `adjust_seq`.

**«Sacar N»** es igual, con la cantidad a restar: más de lo que hay, `409 more-than-there` (R5.2,
E45); en un producto «sin contar», anota y sigue «sin contar» (E58); con el motivo `faulty`, además
anota un fallado con el proveedor en uso (R6.1, E60); con `supplierReturn`, nada en «Fallados»
(E101). «Sacar N» no cierra la «no inventariado» ni cuenta como revisado.

**La historia del stock** (R10.2) se lee de Quién hizo qué: `audit-log.history({ kind: 'product', id },
stockTypes, after)`, con los tipos que llevan movimientos de stock (los de `stock`, la venta y lo que
le pasa, la recepción y lo que le pasa, el cierre de un conteo); de cada acción se toma el movimiento
de ese producto. El enlace a la venta, la compra o el conteo va con su identificador; la vista lo
ofrece si el modelo dice que la persona puede abrirlo. Necesita conexión (R10.2).

### Los fallados

| Ruta | Qué recibe | Qué devuelve | `need` | Errores |
|---|---|---|---|---|
| `GET /api/stock/faulty` | `?closed&q=&after=` | Los abiertos agrupados por proveedor, con cuántos tiene cada uno y su teléfono; con `closed`, los cerrados con sus cierres (R6.3) | `'session'` | `400` |
| `POST /api/stock/faulty/:id/close` | `{ id, quantity, how: 'replaced' \| 'discarded', note? }` | `{ faulty, undo }` | `stock.adjust` | `400`; `409 more-than-open { open }` (R6.7, E104) |
| `PUT /api/stock/faulty/:id/supplier` | `{ before, supplierId }` | El fallado | `stock.adjust` | `400` si no es un proveedor del producto (R6.2); `409 product-changed` |

- **«Lo pagó el proveedor»** no tiene ruta acá: la pantalla lleva a cargar la nota de crédito en
  Compras (11 · R9.3), que lo cierra con `closeFaulty` (§ 10, E65).
- **«Lo cambió el proveedor»** suma lo cerrado al stock como una compra (R6.4, E63), también en un
  producto «sin contar», que suma a lo entrado (E66).

## 4. Eventos

### Lo que publica

| Evento | Cuándo | Lo escuchan |
|---|---|---|
| `stock.reservation-reduced { holder, productId, quantity }` | Una venta, un ajuste, un conteo o una compra anulada deja lo apartado sin cubrir (R4.8) | `sales` (el pedido vuelve a «Pendiente» o a «Llegó en parte») |
| `stock.reservation-restored { holder, productId, quantity }` | «Deshacer» de un ajuste que había quitado lo apartado (R5.10) | `sales` (el pedido vuelve a como estaba) |
| `stock.products-counted { productIds }` | Un «Hay N» o el cierre de un conteo | `purchases` (cierra «La anulación dejó el stock en 0», R10.4; 11 · R12.2); `stock-counts` (marca el renglón ya contado: gana el «Hay N») |

### Lo que escucha

| Evento | Qué hace |
|---|---|
| `catalog.products-merged { keptId, mergedIds }` | Llega cuando la unión ya es firme: su «Deshacer» pasa antes, en `catalog`, y este módulo no guarda nada para deshacerla ([ADR-060](../adr/ADR-060-merge-confirmed-after-undo.md)). Suma el stock en el que queda; si alguno estaba «sin contar», queda «sin contar» con lo del otro como entrado (R9.3, E89, E90); pasa lo apartado, los fallados y la «no inventariado» (una sola, con la suma, 07 · R12.8); el sector del principal o, si no tiene, el del otro (07 · R12.6); el mínimo del principal o, si no tiene, el del otro (09 · E118, «Lo que decidió Carlos», 1). Lo que vuelve atrás una unión firme es separar (07 · R13) |
| `catalog.product-split { fromId, newId, carry }` | El nuevo se lleva `carry` (no más de lo que hay); sin `carry`, queda «sin contar» (R9.3, E91, E92); el nuevo toma el sector, no el mínimo (E110; 07 · R13.2) |
| `catalog.unit-changed { productId, from, to }` | El producto queda «sin contar», con su estado de antes en `stock.undo`; nada se convierte: lo apartado conserva su número marcado «en la unidad anterior» para que alguien la corrija (09 · R9.1, E119) y el mínimo, el suyo (R9.1, E85); el evento al revés repone el número que tenía y saca la marca (E86) |
| `catalog.products-discontinued { ids, discontinued }` | Pone al día el espejo: un dado de baja no lleva «stock bajo» (R8.5, E84) y va al filtro «Dados de baja con stock» (R9.2, E87, E88, E93, E108, E109) |

### Quién hizo qué

Grupo «Depósito» (`src/shared/audit-log/stock.ts`), tipo por tipo; ninguno lleva importes, así que no
hay `shownWith`:

| Tipo | Texto | Con |
|---|---|---|
| `stock.set` | «Ajustó el stock de <producto>: 12 → 9 un. (Conté y hay otra cantidad)»; con la misma, «Revisó el stock de <producto>: 12 un.» | El producto, antes, después, motivo, nota, si fue grande |
| `stock.removed` | «Sacó 2 un. de <producto> (Uso del local): 12 → 10» | Igual, y el fallado que anotó |
| `stock.undone` | «Deshizo: <lo que había hecho>» | Lo deshecho |
| `stock.min-changed` | «Cambió el mínimo de <producto>: sin mínimo → 10 un.» | Los dos valores (R10.3, E81) |
| `stock.sector-assigned` | «Le puso el sector <sector> a <producto>» o «… a 20 productos» | El de antes y el nuevo de cada uno, en una acción (16 · R9.2, E15) |
| `stock.faulty-closed` | «Cerró 2 un. del fallado de <producto>: lo cambió el proveedor» | Cantidad, forma, nota (R10.3) |
| `stock.faulty-supplier-changed` | «Cambió el proveedor del fallado de <producto>: A → B» | Los dos (E62) |

- **Lo que mueve el stock dentro de otra acción** (una venta, una compra, el cierre de un conteo) no es
  una acción aparte: la fachada devuelve los movimientos (`StockMovement { productId, before, after,
  cause }`) y quien la llama los pone en su acción, en `stockMovements` (R10.1, E96). El tipo y su texto
  están en `src/shared/audit-log/stock-movements.ts`, una sola vez para todos.
- **Los rechazos** sin permiso son el `permission.denied` de la plataforma (E02, E67, E80).

### Las anomalías

Registradas en `src/shared/contracts/anomalies/stock.ts` (`AnomalyTypeDef`, con `see:
'anomalies.review'` y `counts: true`):

| Tipo | Sujeto | Abre | Cierra |
|---|---|---|---|
| `stock.uninventoried` | `stock:product:<id>` | `take` con lo que faltó, sumando unidades y ventas en la abierta (R7.1, R7.2, E25, E26, E70) | Sola: «Hay N», un conteo, o anular sus ventas hasta 0 (R7.3, R7.5, E71, E72, E75, E76); revisada, la próxima venta sin stock abre otra (E74). `action: 'stock.adjust'` abre «Hay N» (R7.4, E73) |
| `stock.large-adjustment` | `stock:adjustment:<id>` | Un ajuste grande (R5.8) | Una persona, «Revisada» (E99); sola, si se deshace (E55) |

## 5. Conexiones

- **`request`** para todo: la lista, la ficha, la historia, los fallados y cada cambio.
- **`piggyback`:** el campo `s` de la cabecera (la letra está en `src/shared/assembly/header-fields.ts`, ADR-033) con
  cuántos productos están con stock bajo, sin campo si son 0 (R8.3, E79). `need: 'session'`: Depósito
  lo ve cualquiera con sesión (R1.2). Sale del espejo, sin consulta. No hay aviso en vivo (R8.3).
- **Sin `temporary`:** nada de este módulo espera algo del servidor.

## 6. Sin conexión

- **Ningún comando:** ajustar, cerrar un fallado, cambiar el mínimo y el sector necesitan conexión
  (R1.5, E59; 15 · R4.2). Lo que mueve el stock sin conexión (vender, recibir) es de los comandos de
  `sales` y `purchases`, que llaman a la fachada al llegar (R4.9, E38).
- **Lo que pone en la copia del catálogo** (15 · R6.2, E06): de cada producto, la cantidad (o «sin
  contar» con lo entrado), lo apartado, «stock bajo» y el nombre del sector, de `levelsOf`, con la hora
  de la copia. Lo arma `offline` (15b).
- **Sin la opción** (R1.5, E05): el modelo de la lista y de la ficha guarda en memoria la última
  respuesta con su hora; sin conexión la muestra en gris con «Reintentar», y las acciones que escriben
  quedan apagadas con «Necesita conexión».

## 7. Pantallas

La lógica en `src/app/modules/stock/`; el dibujo en `src/app/views/v15/stock/`, con piezas de `ui/`.
Cada modelo da los textos (`texts.ts`, cortos en los dos y su forma larga para «?», R5.12, E112), lo
que pide un permiso como dato (`canAdjust`, `canChangeMin`, `canChangeSector`) y las acciones con
nombre; ninguna pantalla pregunta por un permiso ni calcula.

| Pantalla | Modelo | Vista y piezas | Espejo (valores con nombre) | Local |
|---|---|---|---|---|
| Depósito → Stock (1) | `useStockList` | `StockList.tsx`: `stat-pill/` (los cuatro filtros con su número), `search-top/` (con «Escanear», `scanner.open('stock.search')`), el filtro de sector en `dots/`, `split/` con la lista agrupada (`group-head/` por sector) y `StockCard` al costado; en el celular, la ficha ocupa la pantalla | Lo buscado, los filtros, el sector, el producto abierto y los elegidos para ponerles sector (R1.6, E07); la página, `useMirroredQuery` con `forward` | El cursor de ↑ ↓ |
| La ficha de stock (2) | `useStockCard` | `StockCard.tsx`: `hero/` con la cantidad y «Hay N» como acción principal, las marcas, `disclosure/` «Sector y mínimo» con los dos valores en el resumen (E115), los avisos de dado de baja y «no inventariado» con su «?» | El producto y lo abierto del desplegable; la tarjeta, `forward` | |
| «Hay N» y «Sacar N» (3) | `useStockAdjust` (máquina de estados `state.ts`: `typing → ready → saving → done \| conflict \| failed`) | `StockAdjust.tsx` en `dialog/` (computadora) o `sheet/` (celular): la cuenta, el motivo, la nota, los avisos | Si está abierto, cuál, lo escrito, el motivo y la nota (R1.6) | El foco en la caja |
| La historia (4) | `useStockHistory` | `StockHistory.tsx`, una `sheet/` con la lista de a 30 (`useSeen` trae la siguiente) | Si está abierta; las páginas, `forward` | |
| Depósito → Fallados (5) | `useFaulty`, `useFaultyClose` | `Faulty.tsx`: `search-top/`, los grupos por proveedor con su teléfono, el filtro de cerrados en `dots/`; cerrar en `dialog/` con la forma, la cantidad (de arranque, todas) y la nota | Lo buscado, el filtro, el fallado abierto y el cierre a medio escribir | |
| El stock en otras pantallas (6) | `levelsOf` por `StockReader` en `catalog`; `useStockCard` en la ficha | La tarjeta `StockCard` en el lugar `catalog.product-sheet`; el renglón de la venta lo dibuja `sales` con lo que le da `catalog.forSale` y `levelsOf` | Lo de la ficha | |

- **«Hay N» es un diálogo compartido** (arquitectura, «Los diálogos compartidos»): `stock` lo registra
  como `stock.adjust`, y lo abren la lista, la ficha (por su lugar) y la anomalía «no inventariado» (por
  su `action`) con el identificador del producto. Es el mismo en todos lados (R5.12).
- **Guardar al elegir** el mínimo y el sector usa `view/save-choice.ts` (con el valor que se vio y
  «Deshacer»); «Hay N», «Sacar N» y cerrar un fallado se confirman con su botón y muestran la tostada
  con «Deshacer» 5 segundos (R1.7).
- **Las letras** (con «Atajos de teclado», las de la maqueta): en la lista, `B` el buscador, `E`
  escanear, `R` el sector, `1` a `4` los filtros, `P` ponerles un sector y `Q` sacar la elección, ↑ ↓ y
  Enter; en la ficha, `Y` «Hay N», `S` «Sacar N», `C` el sector, `M` el mínimo y `T` la historia; en el
  diálogo, Enter confirma, Esc cierra, ↑ ↓ y `1`… los motivos; en Fallados, `B`, ↑ ↓ y, en «Otras
  cosas» de cada uno, `C`, `G` y `D` (las tres formas) y `R` (cambiar el proveedor). Los comandos van en
  `shortcuts/<screen>.ts`; las teclas, en el mapa de G1 (E113).
- **El menú:** la parte Depósito (`warehouse`) con sus pestañas `stock` (`/warehouse/stock`,
  `'session'`) y `faulty` (`/warehouse/faulty`, `'session'`), y el número de stock bajo con
  `countOf: 'stock'`; Conteos es de `stock-counts`.
- **Los sectores (7), desde E2:** las pantallas 2 y 3 de 16 («Los sectores» y un sector, sin lo de los
  conteos) son de este módulo (`useSectors`, `useSector`, `views/v15/stock/sectors/`), y se entra desde el
  «…» de Depósito → Stock, «Los sectores», con `SECTORS`. Cuando llega `stock-counts`, la misma pantalla
  suma el último conteo y el conteo abierto de cada sector desde su lugar `stock.sector-extra`, y
  también se entra desde «Para contar». La entrada desde el «…» cambia la maqueta: se le muestra a
  Carlos.

## 8. Seguridad

- **Qué datos toca:** cantidades, mínimos, sectores, fallados con su proveedor y lo apartado. Ningún
  costo ni importe (R1.2, E04); ningún dato personal salvo quién hizo cada cosa y, en lo apartado, el
  nombre del cliente que da `ReservationHolders`, que se ve solo en la ficha.
- **Quién puede:** mirar, cualquiera con sesión; ajustar, deshacer un ajuste y los fallados, «Ajustar
  stock» (R1.3); el mínimo, «Cambiar los datos de un producto» (R8.1); el sector, «Contar stock», o
  «Recibir mercadería» solo para el que no tiene (16 · R3.3), que lo controla `rules/sector.ts` con la
  fila trabada, no la pantalla. Cada ruta declara su `need` y la prueba de las rutas lo controla. Sin
  permiso, el servidor rechaza sin cambiar nada y anota el intento (R1.4, E02, E67, E80, 16 · E81).
- **Deshacer:** solo quien lo hizo, con el permiso de entonces mirado de nuevo y antes de que venza
  (ADR-072): nadie deshace lo ajeno ni reusa un identificador viejo.
- **Lo que entra:** todo por el contrato (`strictObject`): cantidades enteras en el rango de ADR-070,
  los decimales contra la unidad del producto, motivos de su lista, notas y nombres de sector con tope
  de largo y sin caracteres de control, identificadores UUID, a lo sumo 500 productos por elección. El
  proveedor de un fallado tiene que ser uno de los del producto (R6.2). Los identificadores del
  dispositivo, por `platform/ids.ts`.
- **Abuso:** los límites de § 3; la lista no consulta la base por cada letra.
- **Secretos:** ninguno.
- **Auditoría:** cada cambio (§ 4), con quién, cuándo, antes y después; los rechazos, por la
  plataforma.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Stock y conteos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

Hasta que la revisión de performance (3b) fije las suyas:

| Qué | Meta |
|---|---|
| La lista de Stock con 200.000 productos (E23), con o sin lo buscado | Menos de 100 ms; una consulta (los 50 de la página, a `catalog`); unos 12 KB por página |
| Los números de los filtros y el de la cabecera | De memoria, cero consultas |
| La ficha de stock | 2 consultas (la fila no hace falta: memoria; los nombres de lo apartado y la anomalía) |
| «Hay N» o «Sacar N» | 6 consultas, más abrir y confirmar; menos de 100 ms |
| `take` de una venta de 20 renglones | 3 consultas (mover en una sentencia, lo apartado, la anomalía), sin importar los renglones |
| Armar el espejo al arrancar | 200.000 filas en menos de 1 s, una consulta por tabla |
| La historia del stock | Una consulta a la auditoría por página de 30 |
| Memoria del espejo | Menos de 30 MB con 200.000 productos |

## 10. Lo que ofrezco

**La fachada** (`src/server/modules/stock/index.ts`), para los módulos de después. Las que escriben
reciben la transacción de quien llama y el `actor`, y devuelven los movimientos para su acción en Quién
hizo qué; cantidades en centésimos:

```ts
type Line = { productId: string; quantity: number };
type StockMovement = { productId: string; before: number | null; after: number | null; cause: MovementCause };

levelsOf(ids): Map<string, Level>;                 // memoria; lo usa StockReader de catalog
take(trx, actor, { ref, lines: Line[] }): { movements; short: Line[]; reduced: Reduced[] };  // venta (R4.2, R4.4); lo apartado que perdió, del más nuevo
giveBack(trx, actor, { ref, cause: 'void' | 'correction' | 'return', lines: Line[] }): { movements };
  // anular y corregir restan las unidades de `ref` de su «no inventariado» (R7.5); devolver, no (R7.6)
receive(trx, actor, { ref, supplierId, lines: (Line & { broken: number })[] }): { movements; faulty };
unreceive(trx, actor, { ref, lines: Line[] }): { movements; short: Line[] };     // 11 · R10.2, R10.6
reserve(trx, actor, holder, productId, quantity): void;
release(trx, holder, productId?): void;
reserved(productIds): Map<string, { holder: string; quantity: number }[]>;
addFaulty(trx, actor, { productId, quantity, supplierId?, source }): { id };  // 10 · R15.4
closeFaulty(trx, actor, { faultyId, quantity, how: 'credited', creditNoteId }); // 11 · R9.3
reopenFaulty(trx, actor, { creditNoteId });                                   // 11 · R9.5
openFaulty(supplierId): FaultySummary[];                                      // para la nota de crédito
countSnapshot(trx, ids): Map<string, number | null>;   // ADR-073
levelAt(ids, at): Map<string, number | null>;          // ADR-073, lo contado sin conexión
setCounted(trx, actor, { ref, lines: { productId; counted; expected }[] }): { movements }; // 16 · R6.5
  // lo que da bajo 0 queda en 0 y suma la diferencia a su «no inventariado», como `take` (16, «Lo que decidió Carlos», 3)
largeChange(before, after): boolean;                    // 09 · R5.8, también para 16 · R6.3
sectors.list(); sectors.of(ids);                        // la ABM es de las rutas de stock (abajo)
sectors.assign(trx, actor, productId, sectorId);        // al recibir, solo si no tiene (16 · R3.3)
countables(): { productId; sectorId; uncounted }[];     // para «Para contar», de memoria
lowStock(): string[];                                   // «Para comprar» (11 · R3)
quantities(): { counted: Map<string, number>; uncounted: number };  // la valuación (14; R2.6)
```

- **Cada función controla su regla** y puede rechazar: entonces se deshace la transacción entera.
- **Los eventos**, en § 4.
- **Los puertos que lleno:** `StockReader` de `catalog` (`levelsOf`, y `stockedDiscontinued()`, los
  dados de baja con stock o con algo entrado, para que el catálogo los siga mostrando al buscar,
  R9.2).
- **Los lugares:** pongo `StockCard` en `catalog.product-sheet` (`need: 'session'`) y el diálogo
  compartido `stock.adjust` («Hay N» y «Sacar N»), que usa `anomalies.action`.
- **Lo que registro:**
  - permisos (`src/shared/contracts/permissions/stock.ts`): `stock.adjust`, grupo «Depósito» (R1.3,
    E08);
  - ajustes (`src/shared/contracts/settings/stock.ts`): `stock.largeAdjustmentPercent` (entero de 1 a
    1.000, de arranque 50) y `stock.largeAdjustmentUnits` (entero de 1 a 10.000, de arranque 10),
    `edition: 'full'`, `see: 'administration.full'`, `change: { all: ['administration.full',
    'settings.change'] }` (06 · R17.1, R23.4);
  - los dos tipos de anomalía de § 4;
  - el grupo «Depósito» de Quién hizo qué y `stock-movements.ts`;
  - el menú: las pestañas Stock y Fallados de Depósito y el campo `s` de la cabecera.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`take`** recibe los combos ya abiertos en sus componentes (los abre `sales`) y devuelve, por renglón, lo
  que sumó a «no inventariado»; **`giveBack(trx, actor, { ref, lines })`** devuelve también eso (10 · R13.3);
  **`addFaulty(trx, actor, { productId, quantity, ref })`** pone el proveedor que corresponde (R15.4).
- **`levelsOf(ids)`** trae lo apartado aparte (10 · R2.5) y, para `StockReader`, la cantidad, la unidad,
  «sin contar», «stock bajo» y el sector (07 · R9.1, R12.5, R12.6).
- **Lo apartado se reduce** empezando por el más nuevo (`created_at`, 09 · R4.8 y 10 · R18.7). `take`
  devuelve lo que redujo (`reduced: { holder, productId, quantity }[]`) y `sales` lo resuelve en su regla,
  sin escuchar su propio evento; `stock.reservation-reduced` queda para cuando el que llama no es
  `sales` (un «Hay N», un conteo, una compra anulada).
- **Llamo a `catalog.setListedWithStock`** cuando un dado de baja gana o pierde su stock o recibe compras
  (07 · R9.2, E78, E153), y escucho el evento de separar con `carry` y el sector.
- **La parte `stock.levels` de la copia sin conexión**, con lo de `levelsOf` (§ 6).
- **La fachada de la arquitectura** suma `levelAt`, `openFaulty`, `countables` y `quantities`, y ya no tiene
  `takeOutReasons.register`; los eventos `stock.reservation-restored` y `stock.products-counted` están en
  su tabla ([la arquitectura](../architecture.md), «Las fachadas» y «Los eventos»).

## 11. Lo que pido a otros módulos

- **A `catalog`:** `searchIds`, `cardsOf`, `forSale` con la unidad, los eventos (la unión llega firme,
  ADR-060), `products-discontinued`, `discontinuedAmong` y `costOf`: resuelto en [catalog-c.md](catalog-c.md), § 10;
  `searchIds` es `search(text, { limit, stocked, withDiscontinued })`. La ficha con el filtro «Stock» usa
  la misma lectura de la historia ([audit-log.md](audit-log.md), § 14.8).
- **A `price-lists`:** `suppliers.namesOf` con el teléfono, `suppliers.of` y el proveedor en uso: resuelto en
  [price-lists-c.md](price-lists-c.md), § 10.
- **A `anomalies`:** `current`, `open` con `overReviewed: 'new'` y la acción `stock.adjust`: resuelto en
  [anomalies.md](anomalies.md), § 10.
- **A `audit-log`:** `history` con la tanda sin escribir, `stockMovements` con `movesStock` y el grupo
  «Depósito»: resuelto en [audit-log.md](audit-log.md), § 14.8; `history` es la misma lectura que pide `catalog`, con `ids`.
- **A `sales`:** las llamadas en centésimos, los `movements`, `ReservationHolders` y los eventos: resuelto en
  [sales.md](sales.md), § 10.
- **A `purchases`:** las llamadas, `stock.products-counted`, el selector de sector, `lowStock()` y los
  `movements`: resuelto en [purchases.md](purchases.md), § 12 y [purchases.md](purchases.md), § 12.
- **A `business-overview`:** la valuación con `quantities()`: resuelto en [business-overview.md](business-overview.md), § 10.
- **A `offline`:** la copia con lo de `levelsOf`: resuelto en [offline-b.md](offline-b.md), § 12 (la parte `stock.levels`).
- **A `frame` y `keyboard-shortcuts`:** la parte Depósito, el número y `stock.adjust`: resuelto en
  [frame.md](frame.md), § 5 (letra `s`) y [la arquitectura](../architecture.md), «Los diálogos compartidos».
- **A la base:** sacar `takeOutReasons.register`, los eventos, la fachada, «Escala», las rutas de los
  sectores y `sector` en el glosario: resuelto en [la arquitectura](../architecture.md), «Las fachadas», «Los eventos», «Escala» y «El orden y
  los dueños de los datos», y en el [glosario](../../project/glossary.md).

## 12. Tareas

En orden; entre paréntesis, de cuál depende. Cada tarea escribe primero sus pruebas, una por
escenario, contra la base de pruebas.

1. **Las cantidades** (`src/shared/quantity/`, ADR-070): `decimalsOf`, `parseQuantity`,
   `quantityText`, `convert`. Pruebas: E16, E47, E82 (lo que no vale), E24 de 16.
2. **El contrato y los registros** (`src/shared/contracts/stock.ts`, ajustes, anomalías,
   grupo de la auditoría y `stock-movements.ts`). E08 (el permiso va al Administrador, con `users`), E98
   (el ajuste vale desde el siguiente). (1)
3. **Las migraciones y `data.ts`** (`001-stock`, `002-faulty`, `003-sectors`), con `move(lines)` sin
   negativos y en orden. E39 (dos a la vez, en la base de pruebas, dos transacciones). (2)
4. **El espejo** (`memory.ts`, ADR-071) y los dados de baja del catálogo. E14, E84, E106, E107, E78,
   E79 (el número, con el campo de la cabecera). (3; pedido 5 a `catalog`)
5. **La fachada que mueve:** `take`, `giveBack`, `receive`, `unreceive`, `reserve`, `release`, con la
   «no inventariado». E10, E11, E12, E15, E24 a E39, E70, E74, E75, E76, E77, E100, E36. (3; pedidos a
   `anomalies`)
6. **«Hay N», «Sacar N» y deshacer** (rutas, `rules/adjust.ts`, `rules/set.ts`, `rules/undo.ts`,
   ADR-072). E02, E13, E40 a E58, E61, E71, E101, E56 (con el evento), E99 (el ajuste grande que se revisa,
   con `anomalies`). (4, 5)
7. **El mínimo y el sector de un producto** (rutas y reglas). E80, E81, E82, E115; de 16: E14, E15,
   E81. (4)
8. **Los fallados** (rutas, `closeFaulty`, `reopenFaulty`, `addFaulty`). E32, E36, E60, E62 a E69,
   E102 a E105, E111. (5; pedido a `price-lists`)
9. **La lista, la ficha y la historia** (rutas de lectura, `views.ts`, historia de la auditoría).
   E01, E03, E04, E09, E17, E20 a E23, E94, E95, E96, E97, E113, E114, E116, E117. (4; pedidos 1 a 3
   a `catalog` y 1 a `audit-log`)
10. **Lo que escucha del catálogo** (unir, con el mínimo; separar; cambiar la unidad). E85, E86,
    E87, E88, E89 a E93, E108, E109, E110, E118 (el mínimo al unir), E119 (el stock «sin contar»; el pedido a
    proveedor «en la unidad anterior» lo prueba `purchases`). (5; pedido 4 a `catalog`)
11. **Los sectores, en E2** (las rutas de la ABM, la asignación, el puerto `SectorCounts`, las pantallas 2
    y 3 de 16 sin los conteos y la entrada desde el «…»). De 16: E04, E07 a E13, E90, E81. (3, 7)
12. **`countSnapshot`, `levelAt`, `setCounted`, `sectors.of`, `countables`, `lowStock`, `quantities`**,
    lo que usan los de después. E72 (con 16), E83 (con 11). (5, 9)
13. **La aplicación** (`src/app/modules/stock/`): los modelos, la máquina del ajuste, los textos y los
    atajos. E05, E07, E19 (en la ficha), E40, E45 a E49, E57, E59, E112. (9) E18 y E19 en la venta los prueba
    `sales` (G5), con `levelsOf`.
14. **La vista 1.5** (`views/v15/stock/`), la tarjeta en `catalog.product-sheet`, el diálogo
    compartido y el menú. Capturas en celular y computadora, claro y oscuro: E01, E06, E16, E17, E22,
    E112, E113, E115; E73 (la tarjeta de la anomalía en `anomalies.action`, con «Hay N» a un toque). (13;
    lugares de G1 y G3)
15. **Las pruebas de performance** de § 9 (`pnpm perf`, con 200.000 productos). E23. (9)
16. **De punta a punta,** justificada ante Carlos antes de escribirla: un ajuste con «Deshacer» y el
    celular y la computadora vinculados (E07, E42), que una unitaria no prueba porque pide los dos
    navegadores y el servidor. (13)

| Escenarios de 09 | Tarea |
|---|---|
| E01 a E08 | 9 (E01, E03, E04), 6 (E02), 13 (E05, E07), 14 (E01, E06: la captura), `offline-b` en 15 b (E06: el stock de la copia, con su fecha), 16 (E07, de punta a punta), 2 (E08) |
| E09 a E15, E100 | 9 (E09), 5 (E10 a E12, E15, E100), 6 (E13), 4 (E14) |
| E16 a E23, E113, E114 | 1 (E16), 9 (E17, E20 a E23, E113, E114), 13 (E19 en la ficha), 14 (E16, E17, E22, E113), 15 (E23); E18 y E19 en la venta, en `sales` (G5) |
| E24 a E39 | 5; 3 (E39), 8 (E32, E36); E37 también en `sales` (G5), E38 en `offline-b` (G7) |
| E40 a E59, E101, E112, E115 | 6 (E40 a E58, E101), 7 (E115), 13 (E40, E45 a E49, E57, E59, E112), 14 (E112, E115) |
| E60 a E69, E102 a E105, E111 | 8; 6 (E61) |
| E70 a E77 | 5 (E70, E74 a E77), 6 (E71), 12 (E72, con `stock-counts`), 14 (E73) |
| E78 a E84, E106, E107 | 4 (E78, E79, E84, E106, E107), 7 (E80 a E82), 1 (E82), 12 (E83, con `purchases`, G6) |
| E85 a E93, E108 a E110, E118, E119 | 10; E119 también en `purchases` (el pedido) |
| E94 a E99 | 9 (E94 a E97), 2 (E98), 6 (E99) |
| E116, E117 | 9 |

**Tarea 17, lo que piden los demás diseños** (entrega: E2; `take` con los combos abiertos, con 08 c; la parte `stock.levels` de la copia sin conexión, con `offline` en 15 b ([offline-b.md](offline-b.md), § 14, tarea 11); va después de las tareas de arriba que toca): `take` con los combos abiertos, `giveBack` con la «no inventariado», `addFaulty` con el proveedor, `levelsOf` con lo apartado, la reducción por rango, `setListedWithStock` y la parte `stock.levels` (§ 10). Pruebas: R13.3 y R18.7 de 10, E314.

## Lo que decidió Carlos

1. **Al unir dos productos con mínimo** queda el del principal; si no tiene, el del otro (como el sector).
2. **«Lo pagó el proveedor»** no aparece en Fallados mientras no exista Compras.
