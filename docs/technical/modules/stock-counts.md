# Diseño técnico · 16 · Conteos (`stock-counts`)

Los sectores (sus pantallas), contar por sector, «Revisar y cerrar», el historial y qué contar
primero: el [capítulo 16](../../chapters/16-stock-counts/rules.md) entero. Las pantallas son las de la
maqueta 1.5 (`docs/design/mockups/v15/`: `counts`, `sectors`, `sector`, `count`, `count-review` y
`count-history`). Sobre la [arquitectura](../architecture.md), el diseño de [stock](stock.md) y los ADR
[070](../adr/ADR-070-stock-quantities.md), [073](../adr/ADR-073-count-expected-quantity.md) y
[074](../adr/ADR-074-abc-classes-computed.md).

`stock-counts` es el último módulo del orden (20): llama por su fachada a `stock` (el stock, los
sectores, el sector de cada producto), `sales` (lo vendido, para las letras), `catalog`, `price-lists`,
`anomalies`, `documents`, `audit-log` y `administration`; nadie lo llama. **Los sectores son de
`stock`** (existen siempre y los asigna quien recibe, arquitectura): este módulo guarda los
conteos, sus renglones y la fecha del último conteo de cada producto. La ABM de sectores y su
asignación son de `stock` y llegan en E2 sin pedir «Conteos» (R10.1, [stock.md](stock.md), § 3); este
módulo llena el puerto `SectorCounts.openIn(sectorId)` (para que no se borre un sector con un conteo
abierto, R2.6) y suma a las pantallas de sectores el último conteo, el conteo abierto y la letra.

## 1. Qué resuelve

| Regla | Qué | Dónde, acá |
|---|---|---|
| R1 | La pantalla, los permisos, el espejo, guardar al hacerlo | § 3, § 7, § 8 |
| R2 | Los sectores: crear, renombrar, ordenar, borrar | [stock.md](stock.md), § 3; aquí, el puerto `SectorCounts` (R2.6) |
| R3 | Ponerle el sector a un producto | § 3 (al contar); las demás formas, en [stock](stock.md) § 3 |
| R4 | Contar: a ciegas, escaneando, «Sumar» o «Reemplazar», dos a la vez, el PDF, encontrado sin producto | § 2, § 3, § 7 |
| R5 | El conteo abierto: uno por sector, el esperado, descartar, abierto hace mucho | § 2, § 3, § 4, [ADR-073](../adr/ADR-073-count-expected-quantity.md) |
| R6 | Revisar y cerrar, todo o nada, el historial | § 3 |
| R7 | Las letras A, B y C y «Para contar» | § 3, [ADR-074](../adr/ADR-074-abc-classes-computed.md) |
| R8 | Sin conexión | § 6 |
| R9 | Quién hizo qué y las anomalías | § 4 |
| R10 | Lo que ve cada rol | § 3, § 8 |

Los escenarios, en § 12 con su tarea.

## 2. Entidades

Esquema `stock_counts`. Cantidades en centésimos (ADR-070). Ninguna clave foránea a otro esquema.

### `stock_counts.counts` (migración `001-counts`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid` PK | UUID v7 del servidor |
| `sector_id` | `uuid` | El sector (de `stock`); el nombre se lee de hoy (R2.7) |
| `status` | `text`, `check (status in ('open', 'closed', 'discarded'))` | Su estado |
| `opened_by`, `opened_at` | `uuid`, `timestamptz` | Quién lo empezó y cuándo (R2.3) |
| `closed_by`, `closed_at` | `uuid`, `timestamptz`, `null` | Quién lo cerró o descartó, y cuándo |
| `seq` | `integer not null default 0` | Sube con cada renglón que cambia: lo de otros se trae «desde el último que vi» (R4.9) |
| `counted`, `differences` | `integer`, `null` | Al cerrar: cuántos se contaron y cuántos tuvieron diferencia (R6.10), para el historial sin sumar |

- **Índices:** `one_open_per_sector (sector_id) unique where status = 'open'` (R5.1, E35: dos que
  empiezan a la vez dejan uno solo); `closed_by_date (closed_at desc) where status = 'closed'` (el
  historial, R6.10); `closed_by_sector (sector_id, closed_at desc) where status = 'closed'` (el
  historial filtrado y el último conteo de cada sector, R2.3).
- **Un descartado** queda solo como fila, sin renglones: lo que llega sin conexión después tiene que
  poder decir que se descartó (R8.5, E86).

### `stock_counts.lines` (migración `001-counts`)

| Columna | Tipo | Para qué |
|---|---|---|
| `count_id` | `uuid`, referencia a `stock_counts.counts` (`on delete cascade`) | De qué conteo |
| `product_id` | `uuid` | El producto |
| `result` | `text`, `check (result in ('counted', 'none', 'skipped'))` | Contado; «No hay ninguno» o «No se contó», que se guardan al cerrar (R6.4, R6.10) |
| `counted` | `integer`, `null`, `check (counted >= 0)` | Lo contado |
| `expected` | `integer`, `null` | El stock del momento en que se contó; `null` si estaba «sin contar» (R5.3, R6.7) |
| `counted_by`, `counted_at` | `uuid`, `timestamptz` | Quién y cuándo, la hora del servidor o la estimada de lo hecho sin conexión (R4.11, R8.3) |
| `time_confirmed` | `boolean` | Si esa hora está confirmada (constitución, VI) |
| `superseded_at` | `timestamptz`, `null` | Un «Hay N» de después de contarlo: al cerrar, ese renglón ya no cambia el stock (gana el «Hay N», «Lo que decidió Carlos») y en «Revisar» se ve «Ya se corrigió con un Hay N» |
| `seq` | `integer` | El `seq` del conteo cuando cambió por última vez |
| `command_id` | `uuid` | El identificador del dispositivo de la última escritura: repetirla no suma dos veces (R8.1) |
| `open` | `boolean` | Si su conteo está abierto |

- **PK** `(count_id, product_id)`. **Índices:** `one_open_line_per_product (product_id) unique where
  open` (un producto está en un solo conteo abierto, R4.12); `lines_by_seq (count_id, seq)` (lo que
  cambió desde lo último que vio cada uno).

### `stock_counts.unlisted_finds` (migración `001-counts`)

«Encontrado sin producto» (R4.8): `id` (`uuid` PK, del dispositivo), `count_id`, `description`
(`text`, de 1 a 200 letras), `quantity` (`integer > 0`, en centésimos de «unidades» sin unidad),
`counted_by`, `counted_at`, `seq`.

### `stock_counts.counted_products` (migración `002-counted`)

| Columna | Tipo | Para qué |
|---|---|---|
| `product_id` | `uuid` PK | El producto |
| `last_counted_at` | `timestamptz` | Su último conteo cerrado (R7.3); un «Hay N» no lo toca (E84) |

Sin fila: nunca se contó, o quedó «sin contar» al unir o al cambiar la unidad, y va primero en su
letra (R7.4, E67).

### Lo que vive en memoria

Las letras de todos los productos, con la clave «día del negocio y versión de los ajustes»
([ADR-074](../adr/ADR-074-abc-classes-computed.md)): unos 2 MB con 200.000 productos.

## 3. API

Todas piden sesión (E05). Lo que entra, por `src/shared/contracts/stock-counts.ts`. Los `need`:

```ts
const SEE: Need = { all: ['stock-counts.use'], any: ['stock-counts.count', 'stock.adjust'] }; // R1.3, R10.1
const COUNT: Need = { all: ['stock-counts.count'] };                                         // incluye «Conteos»
const CLOSE: Need = { all: ['stock-counts.use', 'stock.adjust'] };                          // R1.2, R6.1
```

Límites: lecturas, 120 por minuto por persona; renglones, 600 por minuto por persona (contar
escaneando, R4.4); lo demás, 60.

### «Para contar», los sectores y el historial

| Ruta | Qué recibe | Qué devuelve | `need` | Errores |
|---|---|---|---|---|
| `GET /api/stock-counts/due` | | Los conteos abiertos (sector, quién, cuándo, contados de cuántos, si pasó el tope); los sectores con vencidos, de más a menos, con cuántos son A, B y C y su último conteo; los vencidos sin sector; sin nada vencido, cuándo vence lo próximo (R7.5, R7.6) | `SEE` | |
| `GET /api/stock-counts/sectors` | | Los sectores en su orden, cada uno con cuántos productos tiene, su último conteo y quién lo cerró, o «Nunca se contó», y su conteo abierto; y cuántos no tienen sector (R2.3) | `SEE` | |
| `GET /api/stock-counts/sectors/:id` | | El sector: sus productos en orden alfabético con código, descripción, letra y último conteo, los vencidos marcados, **sin cantidades**; su conteo abierto; sus conteos cerrados | `SEE` | `404` |
| `GET /api/stock-counts/history` | `?sector=&after=` | Los cerrados, del más nuevo al más viejo, de a 30 (R6.10) | `SEE` | |
| `GET /api/stock-counts/counts/:id/closed` | | Un cerrado: cada renglón con contado, esperado, diferencia, quién y cuándo; lo no contado; lo encontrado; con «Ver costos», las diferencias en pesos (R6.10, E58) | `SEE` | `404` |

- **Crear, renombrar, ordenar, borrar, deshacer y asignar** son las rutas de `stock`
  (`/api/stock/sectors…`, `need` `{ any: ['stock.adjust', 'stock-counts.count'] }`, [stock.md](stock.md),
  § 3). Estas dos rutas de lectura agregan lo de los conteos; la pantalla de los sectores es la de
  `stock`, con lo de este módulo en su lugar `stock.sector-extra`.
- **El PDF del sector** (R4.7, E30) es un documento: `documents.register('stock-counts.sector-sheet',
  …)`, que se pide en `GET /api/documents/stock-counts.sector-sheet/<sectorId>` con `need: SEE`, sin
  enlace para mandar (sin `linkDays`: solo se baja, [documents.md](documents.md), § 10). `render` arma el nombre del sector, la fecha y, por producto, el
  código, la descripción, la unidad y el lugar para la cantidad, sin ninguna cantidad esperada.

### El conteo

| Ruta | Qué recibe | Qué devuelve | `need` | Errores |
|---|---|---|---|---|
| `POST /api/stock-counts/counts` | `{ sectorId }` | El conteo abierto del sector, nuevo o el que había (R4.1, R5.1, E21, E35) | `COUNT` | `404` |
| `GET /api/stock-counts/counts/:id` | `?since=<seq>` | `CountView`: el sector, quiénes cuentan, la lista del sector (falta contar y contados, con lo contado y quién), lo encontrado, `seq`; con `since`, solo lo que cambió | `SEE` | `404`; `410 count-closed` o `count-discarded` |
| `PUT /api/stock-counts/counts/:id/lines/:productId` | `{ id, quantity, mode, seen, move?, countedAt?, timeConfirmed?, since }` | `{ line, changes, seq }` | `COUNT` | `400`; `409 already-counted`; `409 other-sector`; `410 count-closed` o `count-discarded` |
| `DELETE /api/stock-counts/counts/:id/lines/:productId` | | `{ changes, seq }` (R4.10, E33) | `COUNT` | `410` |
| `POST /api/stock-counts/counts/:id/unlisted-finds` | `{ id, description, quantity }` | `{ find, changes, seq }` (R4.8, E29) | `COUNT` | `400` |
| `DELETE /api/stock-counts/counts/:id/unlisted-finds/:findId` | | `{ changes, seq }` | `COUNT` | `410` |
| `POST /api/stock-counts/counts/:id/discard` | `{ lines }` (cuántos vio la persona al confirmar) | `204` (R5.4, E39) | `COUNT` | `409 lines-changed { lines }`; `410` |
| `GET /api/stock-counts/counts/:id/review` | | `CountReview` (abajo) | `CLOSE` | `410` |
| `POST /api/stock-counts/counts/:id/close` | `{ id, none: productId[], expect: { differences, zeroes } }` | `{ changed, anomalies }` | `CLOSE` | `409 summary-changed` con la revisión de ahora; `410 count-closed` (E57) |

**Guardar un renglón** (`rules/line.ts`), en una transacción que traba el conteo (`for update`):

- `mode` es `set` (escribir la cantidad), `add` (sumar, también cada lectura de «Contar escaneando»,
  que manda 100 centésimos de una unidad, R4.4, E25, E27) o `replace`. `seen` es lo que la persona
  veía del renglón (`{ counted, by } | null`).
- **Si el renglón ya tiene algo y la persona no lo vio** (`seen` distinto y `mode: 'set'`): `409
  already-counted { counted, by, mine }`, y la pantalla ofrece «Sumar» o «Reemplazar» (R4.5, R4.9,
  E26, E32). Con `add` nunca pregunta.
- **Si el producto es de otro sector:** sin sector, se le pone este, sin preguntar (R3.2, E16); con
  otro, `409 other-sector { sector, countedThere }` sin decir cuánto se contó allá (R4.12, E83),
  salvo que el pedido traiga `move: true` («Pasarlo acá»): entonces pasa a este sector con
  `stock.sectors.assign`, que queda aunque el conteo se descarte (E17, E18), y su renglón del otro
  conteo abierto se borra.
- **Un servicio o un combo** no se cuenta: `400 not-stocked` (R3.5, E20); la búsqueda del conteo ya
  no los ofrece.
- **El esperado** (ADR-073): con `set` o `replace`, el stock de ahora (`stock.countSnapshot`) o, si
  trae `countedAt` de lo hecho sin conexión, el de esa hora (`stock.levelAt`); con `add`, el que ya
  tenía el renglón. **No sale en la respuesta** (R4.2, E22).
- **Repetir el mismo `id`** devuelve lo mismo sin volver a sumar (R8.1, E72).
- La respuesta trae `changes`, los renglones de otros desde `since`: así cada uno ve lo de los demás al
  guardar uno, sin conexión abierta (R4.9, E31).

**Revisar** (`rules/review.ts`):

```ts
type CountReview = {
  sector: string; counters: string[]; counted: number;
  differences: { productId; name; unit; counted; expected; difference; recount: boolean; costDiff?: string }[];
  matching: number;                      // los que coinciden, plegados
  firstNumbers: { productId; name; counted }[];   // los que estaban «sin contar» (R6.7)
  notCounted: { productId; name; quantity: number | null }[];   // R6.4, de arranque «No se contó»
  finds: { description; quantity }[];
  totalCostDiff?: string;               // solo con «Ver costos»
};
```

Las diferencias, de la más grande a la más chica en valor absoluto, y después los que coinciden
(R6.2, E42). `recount` marca las que pasan el tope del ajuste grande, con `stock.largeChange`
(R6.3, E44, E45). Los pesos (`costDiff`, millonésimos como texto) solo si quien pide tiene
`price-lists.costs`: los arma `rules/views.ts` con `catalog.costOf`, y sin el permiso no se piden
(E43). Lo no contado son los productos del sector (de `stock.sectors.of`) sin renglón, con su
cantidad de hoy, que ve solo quien tiene `CLOSE` (E46).

**Cerrar** (`rules/close.ts`), todo en una transacción (R6.6):

1. Traba el conteo; si no está abierto, `410 count-closed` (E57). Si lo que va a pasar no es lo que
   decía el botón (`expect`), `409 summary-changed` con la revisión de ahora: el botón nunca miente
   (R6.5, E49).
2. Guarda «No hay ninguno» como renglón contado en 0 al cerrar, con esperado igual al de ahora, y «No
   se contó» como `skipped` (R6.4, E47, E48, E53, E60).
3. Llama a `stock.setCounted` con cada renglón sin `superseded_at` (los que tienen, ya los corrigió un
   «Hay N» y no cambian el stock): aplica `actual + contado − esperado`; si da bajo 0, deja 0 y suma lo
   que faltó a la «no inventariado» del producto, como `take`; el que estaba «sin contar» toma lo contado (ADR-073; R5.3, R6.7; E37, E38, E50, E52, E73). `stock` anota
   cada ajuste con el motivo «Conteo de <sector>» dentro de esta acción, cierra la «no inventariado»
   de cada producto contado y publica `stock.products-counted` (R6.8, E54).
4. Abre «Diferencia grande en un conteo» si alguna pasó el tope (R6.5, R9.3, E51, E80) y una
   «Encontrado sin producto» por cada cosa encontrada (E55); cierra «Conteo abierto hace mucho»
   (E41).
5. Pone `last_counted_at` a cada producto contado o en «No hay ninguno» (R7.3, E70), marca el conteo
   cerrado con quién y cuántos, y anota la acción (R9.1, E59, E77).

Si algo falla, no queda nada cambiado y el conteo sigue abierto (E56). Un sector de 500 productos se
cierra en menos de un segundo: el avance de la pantalla 5 es una espera con su texto, sin conexión
abierta.

## 4. Eventos

**No publica ninguno:** nadie va después. `stock.products-counted` lo publica `stock`.

**Escucha:**

| Evento | Qué hace |
|---|---|
| `catalog.products-merged { keptId, mergedIds }` | Los renglones de los unidos en un conteo abierto pasan al que queda (si estaba en el mismo, se suman contado y esperado); `counted_products` del que queda se borra si el unido quedó «sin contar», para que vaya primero (R7.4, E67) |
| `stock.products-counted { productIds }` | Marca `superseded_at` en los renglones ya contados de esos productos en un conteo abierto (gana el «Hay N»). El que publica el propio cierre llega cuando `setCounted` ya corrió: no cambia nada |
| `catalog.unit-changed { productId, from, to }` | Su renglón en un conteo abierto conserva lo contado, sin convertir, marcada «en la unidad anterior» para que alguien la corrija (09 · R9.1, E119), sin esperado (quedó «sin contar»); se borra su `counted_products` (R7.4) |

**A Quién hizo qué,** grupo «Depósito» (`src/shared/audit-log/stock-counts.ts`); sin importes, sin
`shownWith`:

| Tipo | Texto | Con |
|---|---|---|
| `stock-counts.opened` | «Empezó el conteo de <sector>» | El sector (R9.2, E78) |
| `stock-counts.discarded` | «Descartó el conteo de <sector> con 34 renglones» | Cuántos (E39, E78) |
| `stock-counts.closed` | «Cerró el conteo de <sector>: 12 diferencias, 3 en 0» | Cada renglón (contado, esperado, diferencia, quién, cuándo), lo no contado, lo encontrado y los `stockMovements` (R9.1, E77) |
| `stock-counts.sector-created`, `-renamed`, `-moved`, `-removed` | «Creó el sector <nombre>», «Borró el sector <nombre>: 14 productos quedaron sin sector»… | El nombre de antes y el nuevo, el lugar, cuántos quedaron sin sector (R9.2, E09) |

Ponerle el sector a un producto lo anota `stock` (`stock.sector-assigned`). Los rechazos, el
`permission.denied` de la plataforma (E03, E04).

**Las anomalías** (`src/shared/contracts/anomalies/stock-counts.ts`, `see: 'anomalies.review'`,
`counts: true`):

| Tipo | Sujeto | Abre | Cierra |
|---|---|---|---|
| `stock-counts.large-difference` | `stock-counts:count:<id>` | Al cerrar, con cada producto sobre el tope (E51) | Una persona, «Revisada» (E79) |
| `stock-counts.open-too-long` | `stock-counts:count:<id>` | Al cambiar el día del negocio (y al arrancar), cada conteo abierto hace más días que el ajuste (R5.5, E40) | Sola, al cerrar o descartar (E41) |
| `stock-counts.unlisted-find` | `stock-counts:unlisted-find:<id>` | Al cerrar, una por cosa encontrada (E55) | Una persona, «Revisada» |

## 5. Conexiones

- **Solo `request`.** Lo que cuentan los demás llega en la respuesta de cada renglón que se guarda y al
  abrir el conteo (`changes` desde `seq`), que es lo que pide R4.9 («al abrir el conteo y cada vez que
  guarda un renglón»): no hace falta un tema abierto, y el celular no gasta datos esperando.
- **Sin campo en la cabecera:** Conteos no lleva número en el menú.
- **El lector** (`scanner.open('stock-counts.count', onCode)`) y el espejo con el celular son de la
  plataforma (R1.5, E06).

## 6. Sin conexión

- **Un comando,** `stock-counts.count-line`, registrado para `offline` (15b) en
  `src/server/modules/stock-counts/offline/`: el mismo cuerpo que guardar un renglón, con su `id`
  (UUID v7 del dispositivo), `countedAt` estimado y `timeConfirmed` (R8.1, R8.3). Solo en un conteo que
  el dispositivo ya tenía abierto.
- **Al llegar** se aplica con la misma regla. Lo que no se puede aplicar vuelve con su motivo:
  - `count-closed` o `count-discarded`, con el sector: no cambia nada, no abre nada ni va a las
    anomalías; `offline` muestra el aviso a quien contó, con cuántos renglones y por qué (R8.5, E85,
    E86);
  - `already-counted` u `other-sector`: **no se aplica y queda en el dispositivo hasta que la persona
    elige** «Sumar» o «Reemplazar», o «Pasarlo acá» (R8.4, E74). Es un resultado nuevo para la cola
    (pedido a G7).
- **Lo que baja** (15 · R6.1): el conteo abierto que la persona tenía en pantalla, como lo devuelve
  `GET /counts/:id` (sin esperados ni stock), unos 30 KB para un sector de 300 productos. Los
  productos se buscan en la copia del catálogo.
- **Necesitan conexión** (R8.2, E75, E76): sectores, empezar, «Revisar y cerrar», descartar, el PDF,
  «Para contar» y el historial. Sin conexión se ven en gris con lo último que se vio (guardado en la
  memoria del modelo) y «Reintentar».

## 7. Pantallas

La lógica en `src/app/modules/stock-counts/`; el dibujo en `src/app/views/v15/stock-counts/`. Ningún
modelo de las pantallas del conteo expone el stock de un producto (R4.2): la búsqueda del conteo usa
`useProductSearch` de `catalog` sin la columna de stock.

| Pantalla | Modelo | Vista y piezas | Espejo | Local |
|---|---|---|---|---|
| «Para contar» (1) | `useCountsHome` | `CountsHome.tsx`: los abiertos arriba (el pasado de días, marcado), los sectores con `stat-pill/` A, B y C, la fila de los sin sector con su `go-row/` a Stock filtrado; «Los sectores» e «Historial» a la vista | El elegido | El cursor |
| Los sectores (2), de `stock` desde E2 ([stock.md](stock.md), § 7); este módulo suma su parte en `stock.sector-extra` | `useSectors` (de `stock`) | `Sectors.tsx`: la lista; en la computadora se arrastra y tiene «Subir» y «Bajar»; en el celular, solo los botones (R2.2, E90); crear, renombrar y borrar con `save-choice` y la tostada | El sector abierto, lo escrito en un nombre | Lo que se está arrastrando |
| El sector (3), de `stock` desde E2; la letra, el último conteo, «Contar» y el PDF los suma este módulo en `stock.sector-extra` | `useSector` (de `stock`) | `Sector.tsx`, una `sheet/`: los productos con su letra y último conteo, sin cantidades; «Contar», el PDF, sacar o pasar productos eligiendo varios | Lo elegido | |
| El conteo (4) | `useCount` (máquina `state.ts`: `choosing → other-sector → typing → already-counted → saving`) | `Count.tsx`: `search-top/` con «Escanear» (en el celular, que ofrece leer o contar escaneando, E87) y «Contar escaneando» en la computadora; las dos listas; lo encontrado; «Revisar y cerrar» siempre a la vista, principal con todo contado (R6.1, E88) | El producto elegido, la cantidad escrita, el aviso abierto, el modo de la cámara | El «clic» visible y la vibración (`navigator.vibrate`, solo después del primer toque; E91), la cámara abierta (E82) |
| Revisar y cerrar (5) | `useCountReview` | `CountReview.tsx`: la diferencia total con `hero/` (con «Ver costos»), las diferencias con «Recontar», los que coinciden en `disclosure/`, los primeros números, lo no contado con «No se contó» y «No hay ninguno» (y los dos para todos), lo encontrado; el botón que dice lo que va a pasar | Lo elegido para cada no contado | |
| Historial y un cerrado (6) | `useCountHistory`, `useClosedCount` | `CountHistory.tsx` con el filtro de sector; el cerrado en `sheet/` | El filtro y el abierto | |

- **La vibración** es lo único que habla con el hardware: va en la lista corta de lo que se prueba de
  punta a punta (ADR-005), con la marca de que la persona ya tocó la pantalla en el modelo.
- **Lo que suma a otras pantallas** (pantalla 7): en `catalog.product-sheet`, una tarjeta con la letra,
  qué quiere decir y cada cuánto se cuenta, y el último conteo (`need: 'session'`; R7.7, E89), con su
  ruta `GET /api/stock-counts/products/:id` (la letra de memoria y `counted_products`, una consulta).
  El sector en la ficha, el filtro por sector y elegir varios en Stock son de `stock`; «Sin sector» al
  recibir, de `purchases`.
- **El menú:** la pestaña Conteos de Depósito (`/warehouse/counts`, `need: SEE`, E01).
- **Las letras** (con «Atajos de teclado», las de la maqueta): en «Para contar», ↑ ↓, Enter, `E`
  empezar, `S` los sectores, `T` el historial; en los sectores, `N` crear, ↑ ↓, Enter, y en cada uno
  `R` renombrar, `X` borrar, `C` contar, `F` el PDF; en el conteo, el cursor en el buscador, ↑ ↓,
  Enter, Esc, `E` escanear, `K` contar escaneando, `R` revisar, `S` «Sumar», `M` «Reemplazar», `P`
  «Pasarlo acá», `N` «Encontrado sin producto» solo mientras se ofrece, `D` descartar en «Otras
  cosas»; en «Revisar», ↑ ↓, Enter recuenta, ← → eligen para un no contado, `V` volver, `C` cerrar;
  en el historial, `R` el sector.

## 8. Seguridad

- **Qué datos toca:** conteos, renglones, lo encontrado (un texto libre), sectores y fechas de
  conteo; las diferencias en pesos solo para quien tiene «Ver costos» (R6.2, E43). Ningún dato
  personal más que quién contó y cerró.
- **Quién puede:** ver Conteos, `SEE`; contar, descartar y los sectores, «Contar stock»; revisar y
  cerrar, «Ajustar stock» (R1.2, E02, E03). El servidor lo controla en cada ruta y en el comando sin
  conexión, que mira el permiso de quien contó al llegar. Sin permiso, rechaza sin cambiar nada y
  anota el intento (R1.4).
- **Contar a ciegas no es un control de seguridad:** el stock lo ve cualquiera con sesión
  (09 · R1.2). Es una regla de cómo se cuenta, y la cumple el servidor no mandando el esperado en
  ninguna respuesta del conteo; lo prueba E22.
- **Lo que entra:** el contrato (`strictObject`); la descripción de lo encontrado, de 1 a 200 letras
  sin caracteres de control, guardada y mostrada como texto (también en el PDF y en la anomalía);
  cantidades por ADR-070, con los decimales de la unidad; a lo sumo 500 «No hay ninguno» por cierre;
  los identificadores del dispositivo, por `platform/ids.ts`, también la hora de lo contado sin
  conexión, que se acepta solo dentro de la ventana de 15b y nunca después de la de llegada.
- **Todo o nada** al cerrar y un solo cierre (E56, E57): la transacción y la fila trabada.
- **El PDF:** por `documents`, con pdfmake cerrado a lo de afuera (ADR-029); los textos van como
  texto.
- **Abuso:** los límites de § 3; contar escaneando tiene el suyo, más alto.
- **Secretos:** ninguno.
- **Auditoría:** § 4.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Stock y conteos»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta |
|---|---|
| Guardar un renglón | 5 consultas (trabar, el renglón de antes, el esperado, escribir, lo cambiado desde `since`), menos de 100 ms; respuesta de menos de 2 KB |
| Contar escaneando | Lo mismo por lectura; 10 lecturas por segundo sin cola |
| Abrir un conteo de 300 productos | 3 consultas, menos de 150 ms, unos 30 KB |
| «Revisar» de 300 productos | 4 consultas (con «Ver costos», una más) |
| Cerrar un conteo de 500 renglones | Una cantidad fija de consultas (unas 10), menos de 1 s |
| «Para contar» | 2 consultas y memoria, menos de 200 ms; la primera del día, con las letras, menos de 1,5 s con 200.000 productos |
| El PDF de 300 productos | Menos de 500 ms (lo afina la revisión de performance) |

## 10. Lo que ofrezco

- **Fachada:** ninguna; nadie la llama (arquitectura, «Las fachadas»).
- **Eventos:** ninguno.
- **Puertos que lleno:** ninguno.
- **Lugares:** la tarjeta de la letra y el último conteo en `catalog.product-sheet`.
- **Lo que registro:**
  - permisos (`src/shared/contracts/permissions/stock-counts.ts`): `stock-counts.use` («Conteos») y
    `stock-counts.count` («Contar stock», incluye `stock-counts.use`), grupo «Depósito» (R1.2;
    02 · R7.1, E88);
  - ajustes (`src/shared/contracts/settings/stock-counts.ts`): los siete de R7.8 con sus rangos de
    06 · R17.2, `edition: 'full'`, `see: { all: ['administration.full', 'stock-counts.use'] }`
    (06 · E103), `change` además con `settings.change`; el esquema rechaza que A y B pasen de 100 %
    (E69);
  - los tres tipos de anomalía de § 4;
  - el documento `stock-counts.sector-sheet`;
  - el comando sin conexión `stock-counts.count-line`;
  - el grupo «Depósito» de Quién hizo qué (con `stock`);
  - la pestaña Conteos de Depósito.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Las rutas de los sectores** (crear, renombrar, ordenar, borrar, asignar) son de `stock` y llegan en
  E2 (R10.1); este módulo llena el puerto `SectorCounts` y el lugar `stock.sector-extra`.
- **«Conteo abierto hace mucho» y las letras del día** corren con `clock.onBusinessDay` ([ADR-033](../adr/ADR-033-shared-platform-pieces.md)); las
  letras viven en memoria ([la arquitectura](../architecture.md), «Escala», [ADR-074](../adr/ADR-074-abc-classes-computed.md)).
- **Sus comandos sin conexión** con el resultado `ask` ([offline-b.md](offline-b.md), § 7.2).

## 11. Lo que pido a otros módulos

- **A `stock`:** `countSnapshot`, `levelAt`, `setCounted`, `largeChange`, `sectors.*`, `countables` y el
  «Deshacer»: resuelto en [stock.md](stock.md), § 10 y [la arquitectura](../architecture.md), «Las fachadas».
- **A `sales`:** `unitsSold(since)` sin ids (solo los vendidos; el costo, solo de esos): resuelto en [sales.md](sales.md), § 10.
- **A `catalog`:** `costOf(ids)`, las opciones de `useProductSearch`, `namesOf` con la unidad y los eventos:
  resuelto en [catalog-c.md](catalog-c.md), § 10. El cambio de unidad no lleva factor: el stock queda «sin contar» (09 · R9.1);
  su renglón en un conteo abierto conserva lo contado, marcado «en la unidad anterior» ([catalog.md](catalog.md), § 14).
- **A `anomalies`:** los tipos con `see` y `counts`: resuelto en [la arquitectura](../architecture.md), «Los registros».
- **A `documents`:** una clase sin enlace: resuelto en [documents.md](documents.md), § 10 (sin `linkDays`).
- **A la plataforma:** `onNewBusinessDay`: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) como `clock.onBusinessDay`.
- **A `offline`:** `stock-counts.count-line`, `ask`, el aviso de lo perdido y bajar el conteo: resuelto en
  [offline-b.md](offline-b.md), § 12.
- **A `frame`:** la pestaña Conteos con `need: SEE`: resuelto en [la arquitectura](../architecture.md), «Los registros» (`MenuTab`).
- **A la base:** las letras en memoria y las clases calculadas: resuelto en [la arquitectura](../architecture.md), «Escala», [ADR-074](../adr/ADR-074-abc-classes-computed.md) y
  [la arquitectura](../architecture.md), «El orden y los dueños de los datos».

## 12. Tareas

En orden, con su dependencia; cada una, primero sus pruebas.

1. **El contrato y los registros** (los siete ajustes, anomalías, grupo de la auditoría,
   documento). E69, E88 de 02 (los permisos van al Administrador). (`stock` 2)
2. **Las migraciones y `data.ts`.** (1)
3. **Lo de los conteos en los sectores** (el puerto `SectorCounts`, el lugar `stock.sector-extra` y las dos lecturas; la ABM es de `stock`, tarea 11). E04, E07 a E13, E90 (el
   servidor). (2; `stock` 11)
4. **Empezar, contar, quitar, encontrado, descartar** (`rules/line.ts`, el esperado). E05, E16 a E18,
   E20 a E29, E31 a E36, E39, E83. (3; `stock` 11)
5. **Revisar y cerrar** (`rules/review.ts`, `rules/close.ts`, con `stock.setCounted`). E02, E03, E37,
   E38, E42 a E60, E77, E80. (4)
6. **Las letras y «Para contar»** (`rules/classes.ts`, `rules/due.ts`, ADR-074). E61 a E68, E70, E84,
   E89 (la tarjeta). (5; pedido a `sales` y `catalog`)
7. **Lo que escucha** (del catálogo y `stock.products-counted`, con `superseded_at` y la «no inventariado» al cerrar). E67. (4)
8. **Las anomalías por fecha** (con el aviso del día del negocio). E40, E41. (4; pedido a la
   plataforma)
9. **El historial y el PDF.** E30, E58. (5)
10. **El comando sin conexión** y sus resultados, que se registran con `offline` en 15 b
    ([offline-b.md](offline-b.md), § 14, tarea 11). E71 a E74, E85, E86. (4; pedido a G7)
11. **La aplicación:** los modelos, la máquina del conteo, los textos, los atajos. E01, E06, E19 (con
    `purchases`), E75, E76, E81 (con `stock` 7), E87, E88. (3 a 9)
12. **La vista 1.5** y la tarjeta en la ficha; capturas en celular y computadora, claro y oscuro. E01,
    E82, E88, E90, E93 (el sector vuelve con el permiso: no se borra nada, 02 · R9.6). (11)
13. **Performance** (§ 9). (5, 6)
14. **De punta a punta,** justificada ante Carlos antes de escribirla: contar escaneando en el celular
    con la cámara de verdad, el «clic» y la vibración después del primer toque (E82, E91), que la
    unitaria no puede probar porque son del hardware; y dos dispositivos contando el mismo sector
    (E31, E32, E34). (12)

| Escenarios de 16 | Tarea |
|---|---|
| E01 a E06 | 11, 5, 5, 3, 4, 11 |
| E07 a E13, E90 | 3, 12 |
| E14 a E20, E81 | `stock` 7 (E14, E15, E81), 4, `purchases` con 11 (E19), 4 (E20) |
| E21 a E33, E82, E83, E87, E91 | 4, 12, 14 |
| E34 a E41 | 4, 5, 8 |
| E42 a E60, E88 | 5, 11 |
| E61 a E70, E84, E89 | 6 |
| E71 a E76, E85, E86 | 10, 11 |
| E77 a E80 | 5, 4 |
| E93 | 12 |
| E92 | Fuera de esta etapa (la tienda, 18): no se cubre |

**Tarea 15, lo que piden los demás diseños** (entrega: 16; va después de las tareas de arriba que toca): El puerto `SectorCounts` y el lugar `stock.sector-extra` (la ABM pasó a `stock`), «Conteo abierto hace mucho» con `clock.onBusinessDay` y el comando con `ask` (§ 10).

## Lo que decidió Carlos

1. **Los sectores llegan con Stock** (entrega 2), con sus pantallas (16, pantallas 2 y 3, sin contar), antes
   que los conteos: la ABM, la asignación y las dos pantallas son de `stock` ([stock.md](stock.md), § 3 y
   § 7), con `{ any: ['stock.adjust', 'stock-counts.count'] }`, y se entra desde el «…» de Stock (cambio de
   maqueta, pendiente de Carlos).
2. **Un «Hay N» sobre un producto ya contado en un conteo abierto:** gana el «Hay N»; ese renglón ya no cambia
   el stock al cerrar (sigue en el historial).
3. **Lo vendido después de contar que deja la cuenta debajo de 0** queda en 0, y lo que falta va a «no
   inventariado», como una venta sin stock (09 · R4.2).

## Lo que no cierra entre reglas

- **«Encontrado sin producto» desde «Otras cosas».** 16 · R4.8 dice que se ofrece al escanear un código
  desconocido «y también desde «Otras cosas» del conteo, para lo que no tiene código»; la pantalla 4
  dice que «se ofrece solo cuando se lee un código que no es de ningún producto», y la maqueta lo
  sacó del «…».
  a. Vale la regla: también en «Otras cosas» del conteo, sin letra fija (recomendada; si no, lo que
     no tiene código no se puede anotar).
  b. Vale la pantalla: solo al leer un código; se cambia R4.8.
- **Cuánto se contó en el otro sector.** 16 · R4.12 y E83 dicen que el aviso no dice cuánto se contó
  allá (a ciegas); la pantalla 4, paso 2, dice «dice con cuánto». El diseño sigue la regla; falta
  corregir la pantalla.
- **Quien no tiene «Conteos» y los sectores.** El resumen de 09 dice que «no ve los sectores»; 09 ·
  R11.2 y 16 · R10.1 dicen que los ve cualquiera. El diseño sigue las reglas; falta corregir el
  resumen.
