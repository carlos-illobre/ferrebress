# Diseño técnico · 07 · Catálogo (`catalog`), etapa c: duplicados, uniones, historia y buscar con una foto

Implementa la etapa c del [capítulo 07](../../chapters/07-catalog/rules.md): lo que otros capítulos suman a
la búsqueda y a la ficha (R9), el proveedor en uso (R10), encontrar duplicados (R11), unir (R12),
separar (R13), la historia (R14), buscar con una foto (R15), sus permisos, Quién hizo qué, el espejo y
sin conexión (R16) y lo que ve cada rol (R17), con sus escenarios E77 a E166. Las pantallas son las 3 a 8
de [07](../../chapters/07-catalog/screens.md), con la maqueta 1.5 (`products`, `duplicates`, y lo que vive
en ellas: `merge-products`, `unmerge-product`, `product-history`, `photo-search`).

Se apoya en lo hecho: el servidor y la búsqueda ([catalog.md](catalog.md)), las pantallas
([catalog-app.md](catalog-app.md)), el código de barras ([catalog-barcode.md](catalog-barcode.md)), la
foto ([catalog-photo.md](catalog-photo.md)) y la foto que pide la computadora
([catalog-photo-request.md](catalog-photo-request.md)). Los combos, los servicios, las ofertas y los
dólares (lo que R9.6 a R9.9 muestran) se diseñan en [price-lists-c.md](price-lists-c.md); acá se dice solo
cómo se ven en la búsqueda y en la ficha. Las decisiones nuevas: unir se confirma pasado el «Deshacer»
([ADR-060](../adr/ADR-060-merge-confirmed-after-undo.md)), la historia del precio sale de lo que anota el
catálogo ([ADR-061](../adr/ADR-061-price-history-from-audit.md)) y el proveedor en uso lo elige
`price-lists` ([ADR-063](../adr/ADR-063-preferred-supplier-in-price-lists.md)).

## 1. La idea técnica

- **Un producto con varios proveedores ya cabe en los datos:** cada artículo de un proveedor
  (`price_lists.items`) nombra su producto, y varios pueden nombrar el mismo (diseño de 08, § 1). Lo que
  falta es que el catálogo sepa **qué códigos y qué proveedores tiene cada producto** (para buscar por
  cualquiera de sus códigos, R3.2, y para no unir dos con un proveedor en común, R12.3) y **de qué
  proveedor toma la descripción** (R12.2): `catalog.product_codes` y `products.data_supplier_id`.
- **El proveedor en uso lo elige `price-lists`** (ADR-063): allá están los costos de cada proveedor, las
  ofertas, la cotización y la fecha de cada lista. El catálogo recibe el elegido por `setCosts`, como hoy,
  y su ficha lo muestra; la lista de proveedores con «Volver al más barato» es una tarjeta de
  `price-lists` en el lugar `catalog.product-sheet`.
- **Unir es una unión pendiente durante el «Deshacer»** (ADR-060): se hace a los 5 segundos, en una
  transacción, y publica `catalog.products-merged`; cada módulo pasa lo suyo al que queda. Separar crea el
  producto nuevo y publica `catalog.product-split`. Ningún módulo escribe código para deshacer.
- **Las sugerencias de duplicados viven en una tabla**, con su motivo y su lugar en la cola; los pares
  «Son distintos» (de una persona o de Claude) en otra, para no volver a sugerirlos ni a consultarlos.
  Las reglas sin IA son consultas por clave (el código de barras normalizado, la descripción sin signos);
  los pares para Claude salen del índice de búsqueda que ya existe ([ADR-022](../adr/ADR-022-catalog-search.md)),
  buscando la descripción de cada producto.
- **La historia se lee de Quién hizo qué** por el producto (y los que se unieron en él), con los eventos
  que anota el catálogo cuando cambia un precio (ADR-061) y los de stock y datos que ya existen.
- **Buscar con una foto** pasa la foto por el proceso que achica imágenes (ADR-023), que le saca los
  datos del archivo, se la manda a Claude por `ai.run` y devuelve palabras, que la aplicación escribe en
  la caja de búsqueda de siempre. La foto no se guarda en ningún lado.

## 2. Entidades

Las migraciones del catálogo van en el orden en que se aplican (una migración aplicada no se edita), porque
algunas columnas de esta etapa y de 08 c nacen antes, con la entrega que las usa primero:

| Migración | Entrega | Qué crea |
|---|---|---|
| `007-listed-with-stock` | E2 (Stock) | `products.listed_with_stock` |
| `008-for-sale` | E5 (Vender) | `products.kind` (siempre `product` hasta los combos) y `product_equivalences` (para `resolve`) |
| `009-own` | E9 (Compras) | `products.own` |
| `010-merge` | 07 c | `products.data_supplier_id`, `product_codes` y `pending_merges` |
| `011-duplicates` | 07 c | `duplicate_suggestions` y `distinct_pairs` |
| `012-bundles` | 08 c | Lo demás de los combos y las ofertas ([price-lists-c.md](price-lists-c.md), § 2) |

### `catalog.products` (migraciones `007-listed-with-stock` y `010-merge`)

| Columna | Tipo | Para qué |
|---|---|---|
| `data_supplier_id` | `uuid`, `null` | El proveedor cuya lista pone la descripción, la marca y el código de barras (R12.2, E147); al crear, el de su artículo; al unir, el del principal. `null` en un combo |
| `listed_with_stock` | `boolean`, `not null`, `false` | Dado de baja que sigue apareciendo al buscar: tiene stock, o «sin contar» con compras recibidas (R9.2; 09 · R9.2). Lo pone `stock` por la fachada (§ 10) |

- **La migración** llena `data_supplier_id` con `cost_supplier_id`. Los productos sin él (su proveedor
  se dio de baja) los completa una vez `price-lists` al arrancar, con `catalog.linkSuppliers` (§ 10): el
  catálogo no lee el esquema de las listas.
- **El índice de búsqueda** suma los dados de baja con `listed_with_stock`, marcados (R9.2, E78, E153).

### `catalog.product_codes` (migración `010-merge`)

| Columna | Tipo | Para qué |
|---|---|---|
| `supplier_id`, `code` | `uuid`, `text`, clave | El código de un proveedor; el mismo que la clave de `price_lists.items` |
| `product_id` | `uuid`, `not null` | El producto que lo tiene |

- **Índice** `(product_id)`: los códigos y los proveedores de un producto, para el índice de búsqueda
  (todos sus códigos, R3.2) y para «dos productos con un proveedor en común» (R11.2, R12.3, E93, E115).
- **La escriben** `create` (un código por producto nuevo), unir (pasan los del otro) y separar (sale el
  del proveedor separado). `products.supplier_code` queda como el código que se muestra: el del
  proveedor de los datos.

### `catalog.pending_merges` (migración `010-merge`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | La unión pendiente (ADR-060); la manda la aplicación (UUID v7, `platform/ids.ts`) |
| `kept_id`, `merged_id` | `uuid`, `not null` | El principal y el que se va |
| `actor` | `jsonb`, `not null` | Quién, desde qué dispositivo y dirección (ADR-028) |
| `apply_at` | `timestamptz`, `not null` | Cuándo vence el «Deshacer» |

- **Índices únicos** `(kept_id)` y `(merged_id)`, y que ninguno de los dos esté en la otra columna (un
  `check` con una función de la migración): un producto está en una sola unión pendiente a la vez
  (R12.13, E122).

### `catalog.product_equivalences` (migración `008-for-sale`)

| Columna | Tipo | Para qué |
|---|---|---|
| `merged_id` | `uuid`, clave | Un producto que dejó de existir al unirse |
| `kept_id` | `uuid`, `not null` | Dónde quedó; si después ese se unió a otro, se pone al día al unir (la cadena no crece) |
| `merged_at` | `timestamptz`, `not null` | Cuándo |

- **Para qué sirve:** lo hecho sin conexión que nombra al que se fue se aplica al unido (R12.14, E123:
  `catalog.resolve`, § 10), y la historia junta la del que se fue (R14.6, E137).
- **Índice** `(kept_id)`, para la historia. Se borran las de más de 5 años, lo que guarda Quién hizo qué
  (05), en la limpieza de cada hora.

### `catalog.duplicate_suggestions` (migración `011-duplicates`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7 |
| `a_id`, `b_id` | `uuid`, `not null` | El par, con `a_id < b_id`: único |
| `reason` | `text`, `not null` | `barcode`, `description`, `ai-same` o `ai-maybe` (R11.2, R11.3) |
| `ai_reason` | `text` | La frase de Claude, hasta 200 letras |
| `queued_at` | `timestamptz`, `not null` | Su lugar en la cola: «Después» lo pone en ahora (R11.7, E100) |
| `version` | `integer`, `not null` | Contestar manda la que vio: la segunda respuesta choca (R11.10, E103) |

- **El orden** (R11.8, R11.11, E157): primero las seguras por motivo (`barcode`, `description`,
  `ai-same`) y dentro de cada una por `queued_at`; al final las `ai-maybe`, también por `queued_at`.
  Índice `(rank, queued_at)` con `rank` calculado del motivo (0 a 3). El filtro por motivo usa el mismo.
- **Índices** `(a_id)` y `(b_id)`, para cerrarlas al cambiar o unir un producto (R11.9).

### `catalog.distinct_pairs` (migración `011-duplicates`)

| Columna | Tipo | Para qué |
|---|---|---|
| `a_id`, `b_id` | `uuid`, clave | El par, `a_id < b_id` |
| `by` | `text`, `not null` | `person` («Son distintos», R11.7) o `ai` (Claude dijo «son distintos», R11.3) |
| `at` | `timestamptz`, `not null` | Cuándo |

- **Un par de acá no se vuelve a sugerir ni a consultar** (E95, E99). «Deshacer» de «Son distintos» borra
  la fila y devuelve la sugerencia a su lugar.

### Lo que no se guarda

- **La foto de buscar** (R15.4): llega, se achica en memoria, va a Claude y se descarta.
- **El avance de «Buscar duplicados»:** vive en la memoria del servidor mientras corre (una sola a la vez,
  R11.5); si el servidor se reinicia, se pierde y se vuelve a pedir.
- **Cuántas sugerencias hay pendientes:** se cuentan al arrancar y se ajustan al confirmar, como las
  anomalías abiertas (arquitectura, «Los números del menú»).

## 3. API

Todas piden sesión. Formas y errores en `src/shared/contracts/catalog.ts`. El permiso de cada fila es un
`Need` (arquitectura, «Un permiso, o una condición»).

### Duplicados (Catálogo → Duplicados)

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/catalog/duplicates` | `?reason=&after=`: de a 20, en su orden, con los dos productos de cada una (los datos de R11.7: el stock por `StockReader`, el proveedor, el costo y la fecha por `SupplierItems`), cuántas hay de cada motivo y por qué no se usa la IA si no se usa (R11.4) | `catalog.merge` | 3: la página, los productos, los códigos; más los dos puertos |
| `POST /api/catalog/duplicates/:id/answer` | `{ answer: 'distinct' \| 'later', version }` | `catalog.merge` | 2 |
| `POST /api/catalog/duplicates/:id/undo-distinct` | El «Deshacer» de «Son distintos», hasta 5 segundos después | `catalog.merge` | 2 |
| `POST /api/catalog/duplicates/search` | «Buscar duplicados» en todo el catálogo (R11.5); si ya corre una, contesta la que corre | `catalog.merge` | 0 al pedir; el trabajo, § 4 |
| `POST /api/catalog/duplicates/search/cancel` | Corta la que corre | `catalog.merge` | 0 |

- «Es el mismo» no es una respuesta: lleva a unir (abajo), y la sugerencia se cierra al unirse (R11.9).
- `409 suggestion-answered` con la lista de ahora si otra persona ya la contestó o se cerró (E103).

### Unir y separar

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/catalog/merge-preview` | `?a=&b=&primary=`: lo que queda y lo que se descarta, el stock que resulta y si queda «sin contar», el sector, el IVA, los proveedores con el que queda en uso y el precio de venta (R12.4, R12.9), o por qué no se pueden unir (R12.3) | `catalog.merge` | 2, más los dos puertos |
| `POST /api/catalog/merges` | `{ id, keptId, mergedId }`: crea la unión pendiente (ADR-060) y contesta lo que va a quedar | `catalog.merge` | 4 |
| `POST /api/catalog/merges/:id/undo` | El «Deshacer» (R12.11) | `catalog.merge` | 1 |
| `GET /api/catalog/products/:id/unmerge-preview` | `?supplierId=&carry=`: el producto nuevo y lo que le queda a este, con su costo y su precio (R13.2, R13.6) | `catalog.merge` | 2, más los dos puertos |
| `POST /api/catalog/products/:id/unmerge` | `{ newId, supplierId, carry? }`: separa (R13) | `catalog.merge` | 5, y lo de los que escuchan |

- **Los rechazos de unir,** con su motivo, para decirlo en el lugar (R12.3): `422 shares-supplier` (con
  el nombre del proveedor), `422 unit-differs` (las dos unidades), `422 not-mergeable` (un combo o un
  servicio, E125), `422 same-supplier-codes`; `409 list-applying` si un producto está trabado más de 5 s
  por una lista (R12.13, E121; la misma espera que un cambio, diseño de a1, § 3); `409 merge-pending` si
  alguno ya está en una unión pendiente, y `409 product-gone` si ya no existe (la segunda persona de E122
  lo ve unido).
- **Separar:** `422 carry-over` si se lleva más que el stock (E128, el stock lo dice `StockReader`),
  `422 single-supplier` (E131), `409 list-applying`. Sin `carry`, el nuevo queda «sin contar» (R13.3, E127).
- **`newId`** lo genera la aplicación (UUID v7, validado), así repetir el pedido no separa dos veces.

### La historia (R14)

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/catalog/products/:id/history` | `?show=price,stock,data&after=`: de a 30, del más nuevo al más viejo (R14.1 a R14.3) | `catalog.duplicates` | 1 (el producto y los unidos en él) y una lectura de `audit-log` |
| `GET /api/catalog/products/:id/history/chart` | Los puntos del precio de venta en el tiempo (R14.4), como mucho 500 (si hay más, el último de cada día) | `catalog.duplicates` | Lo mismo |

- **Lo que ve cada uno** (R14.5, E134): `audit-log` arma cada renglón con `shownWith` y el `can` de quien
  pide: sin «Ver costos», el costo, el margen y el proveedor llegan tapados y la vista pone «$ •••» o no
  los dibuja; el precio de venta, el stock y los datos se ven.
- **Sin ningún cambio** (E138): contesta la fecha y la lista con que se creó el producto (del primer
  evento que lo nombra).

### Buscar con una foto (R15)

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `POST /api/catalog/photo-search` | La foto como cuerpo (`http.upload`, hasta 8 MB: la manda ya achicada el dispositivo), y contesta `{ words }` o `{ unrecognized: true }` | `{ all: ['catalog.duplicates', 'ai.use'] }` | 0 |

- Lo que no deja la IA (`off`, `no-key`, `cap-reached`, ADR-031) contesta `409 ai-unavailable` con el
  motivo, que la vista dice (R15.3). Sin sesión, `401` sin leer el cuerpo (E146).

### Lo que cambia en las rutas de antes

- **`GET /api/catalog/products` y `/:id`:** cada renglón y la ficha suman el stock (`StockReader`, R9.1),
  la marca «Dado de baja» del que sigue apareciendo (R9.2), «Combo» o «Servicio» y «En oferta hasta» con
  su fecha (R9.6 a R9.8); la ficha con «Ver costos» y un producto unido, sus proveedores (los da la
  tarjeta de `price-lists`). La forma, en el [diseño de a1](catalog.md), § 13.

## 4. Las reglas

### Encontrar duplicados (`rules/duplicates.ts`, sin tecnología)

- **Por reglas** (R11.2): una consulta por motivo, con los productos activos y los dados de baja
  (también entran, E104), sin combos ni servicios:
  - **el mismo código de barras,** con la forma normalizada que ya usa la búsqueda (`barcodeKey`, UPC-A
    igual a su EAN-13, diseño de b1, § 2), agrupados por clave;
  - **la misma descripción,** con `descriptionKey` (sin acentos, mayúsculas, signos ni espacios: «Tarugo
    S-8» y «TARUGO S8», E92), agrupados por clave.

  De cada grupo, los pares de productos **sin ningún proveedor en común** (por `product_codes`, E93),
  que no estén en `distinct_pairs` ni ya sugeridos. Un grupo de más de 20 productos se toma como un error
  de una lista (todos «S/D», por ejemplo) y no se sugiere: queda anotado cuántos se saltearon.
- **Con Claude** (R11.3): los pares candidatos salen del índice de búsqueda: por cada producto, se busca
  su descripción con las reglas de R3.1 y se toman los primeros 5 encontrados de otro proveedor, que no
  sean iguales por regla, ni `distinct_pairs`, ni sugeridos (E150). Se le mandan a Claude de a 25 pares
  por pedido, con la descripción, la marca, la unidad y el código de barras de cada uno, nada más
  (E96). Contesta, por par, `same`, `maybe` o `distinct` y una frase; se valida con su esquema (frase de
  hasta 200 letras, sin saltos de línea). `same` y `maybe` son sugerencias; `distinct` va a
  `distinct_pairs` con `by: 'ai'` (E95). Una respuesta que no sirve deja ese pedido sin sugerencias de
  Claude y sigue.
- **Si la IA no deja** (R11.4, E97, E155): `ai.run` contesta por qué (`off`, `no-key`, `cap-reached`,
  `no-permission`) y la búsqueda sigue solo con las reglas; el motivo queda para la pantalla. Con `off`
  no es un error y no se abre ninguna anomalía (las de la IA son de `ai`).
- **Al aplicar una lista** (R11.5, E98): `price-lists` llama a `catalog.duplicates.findFor(createdIds,
  actor)` después de confirmar; corre en segundo plano, solo con esos productos contra todo el catálogo,
  y aplicar no espera. Usa la IA con los permisos de quien aplicó la lista (lo decidió Carlos, § 15).
- **«Buscar duplicados»** (R11.5, E105): un trabajo en memoria, uno solo a la vez: recorre los productos de
  a 500, cediendo el turno entre tanda y tanda, con el avance por el tema `catalog.duplicates-search` y
  «Cancelar». Al terminar anota quién lo pidió y cuántas sugerencias dejó (R16.3).
- **Una sugerencia se cierra sola** (R11.9) en la misma transacción que la vuelve falsa: al unir (el par
  es uno), al cambiar el código de barras de uno de sus productos (las de motivo `barcode` que ya no
  coinciden), cuando una lista cambia la descripción (las de `description`) y cuando los dos pasan a tener
  un proveedor en común (todas). `rules/duplicates.ts` dice qué cerrar; `data/duplicates.ts` lo borra.

### Unir (`rules/merge.ts`)

- **Qué se puede** (R12.3): dos productos distintos, ninguno combo ni servicio, sin un proveedor en
  común, con la misma unidad. Con distinto IVA se une y queda el del principal, con el aviso (R12.7,
  E114).
- **La vista previa** (R12.4) arma, sin escribir nada: los datos que quedan (los del principal: la
  descripción con su marca, el código de barras, la foto, el margen, la unidad y el IVA, R12.2) y los que
  se descartan; el stock y el sector que resultan, de `StockReader` (el sector del principal, o el del otro
  si no tiene, con el aviso si eran distintos, R12.5, R12.6, E111, E112); los proveedores de los dos, de
  `SupplierItems`, y con `pickSupplier` (ADR-063) el que queda en uso, su costo y el precio con el margen
  del principal (R12.9, E119).
- **Al vencer el «Deshacer»** (ADR-060), en una transacción: vuelve a mirar las reglas; traba los dos
  productos (`for update`, con la espera de 5 s); al principal le suma los códigos del otro; borra al
  otro; mueve sus sugerencias pendientes y sus pares distintos al principal (sin repetir y sin el par con
  sí mismo, R12.8); en los combos que lo tenían como componente, pone al principal, y si el combo ya tenía
  a los dos, suma las cantidades (10 · R7.13, E294); anota `catalog.product_equivalences`; publica
  `catalog.products-merged { keptId, mergedIds }` (los que escuchan pasan lo suyo: el stock se suma,
  09); recalcula el precio de los combos tocados; y al confirmar anota en Quién hizo qué y pone los dos en
  la cola del índice.
- **Lo que no pasa al principal** (R12.2, R12.11): la foto, el margen, la unidad, el IVA, el mínimo y
  «viene de a N» del otro se descartan; el mínimo y «viene de a N» los descartan `stock` y `purchases` con
  el evento.
- **Un producto ya unido suma otro proveedor** uniéndolo de nuevo (R12.10, E117): no hay nada aparte.

### Separar (`rules/unmerge.ts`)

- **Qué se puede** (R13.1): un producto con más de un proveedor; el que se separa es uno de ellos.
- **El nuevo** (R13.2, E126): con el código de ese proveedor, la descripción, la marca y el código de
  barras de su artículo (los da `SupplierItems`), y el margen, la unidad y el IVA del producto del que
  sale; sin foto, mínimo ni «viene de a N» (E148). Su `data_supplier_id` es ese proveedor. El sector lo
  copia `stock` con el evento.
- **En una transacción:** crea el nuevo, le pasa su código, publica `catalog.product-split { fromId,
  newId, supplierId, carry }` (con `carry` la cantidad dicha, o `null` para «sin contar», R13.3); los que
  escuchan hacen lo suyo (`price-lists` pasa el artículo y vuelve a elegir el proveedor en uso de los dos,
  R13.6, E130; `stock` resta lo que se lleva). Si el que queda era del proveedor de los datos, pasa a ser
  el del primero que le queda.
- **Las ventas y lo demás de antes** quedan en el original (R13.4, E129): nadie más escucha la
  separación.

### La historia (`rules/history.ts`)

- **Qué tipos van en cada filtro** (R14.2): «Precio», `products.prices-changed`, `products.margin-changed`,
  `products.vat-changed` (que también cambia el precio) y `products.preferred-chosen`; «Stock», los tipos
  del grupo de `stock`; «Datos», la unidad, el IVA, el código de barras, la foto, `products.merged` y
  `products.unmerged`. Sin filtro, todos.
- **De qué productos:** el pedido y los de `catalog.product_equivalences` con `kept_id` igual a él; los renglones de un
  unido dicen de cuál vienen (R14.6, E137). La historia de uno separado empieza con `products.unmerged`, que
  dice de dónde salió (R13.4).
- **El gráfico** toma el precio de después de cada evento de «Precio».

### Buscar con una foto (`rules/photo-search.ts`)

- El dispositivo la achica antes de mandarla (`platform/images/`, a 1.200 píxeles, como la foto del
  producto). El servidor la pasa por el proceso de las imágenes (ADR-023) a 1.024 píxeles en WebP, que
  además le saca los datos del archivo (la ubicación) y rechaza lo que no es una imagen (`415`).
- `ai.run('catalog.photo-search', actor, …)` con la imagen y la instrucción de describir la pieza con
  palabras de ferretería (qué es, el material, la medida si se ve), en hasta 8 palabras (R15.2). La
  respuesta se valida: hasta 80 letras y 8 palabras, solo letras, números, espacios y `/ . , " -` (como
  lo que se escribe en la caja, R3.1); si no, o si dice que no la reconoce, `{ unrecognized: true }`
  (R15.5, E144). Con un tope de espera de 20 s (`settings.ts`): pasado, lo mismo.
- Al confirmar, anota quién y las palabras (R15.4, R16.3, E141).

## 5. Eventos y auditoría

**Publica** (con su tipo en `ServerEvents`, en `index.ts`):

| Evento | Cuándo | Lo escuchan |
|---|---|---|
| `catalog.products-merged { keptId, mergedIds }` | Al hacerse una unión (ADR-060) | `price-lists`, `stock`, `sales`, `purchases`, `stock-counts` (arquitectura) |
| `catalog.product-split { fromId, newId, supplierId, carry }` | Al separar | `price-lists` (el artículo y el proveedor en uso), `stock` (lo que se lleva y el sector) |
| `catalog.products-discontinued { ids, discontinued }` | Cuando una lista da de baja o trae de vuelta productos (va en E2, con Stock) | `stock` |
| `catalog.unit-changed { productId, from, to }` | Al cambiar la unidad (sin factor, [catalog.md](catalog.md), § 14) | `stock`, `stock-counts` |

`supplierId` en el de separar es nuevo: lo necesita `price-lists` para saber qué artículo pasa (§ 11).

**A Quién hizo qué** (R16.3), grupo «Catálogo» (`src/shared/audit-log/catalog.ts`):

| Tipo | Texto | Con | `shownWith` |
|---|---|---|---|
| `products.merged` | «Unió <producto> con <producto>: quedó <producto>» | Cuál quedó, los datos descartados del otro y el stock de cada uno (E109) | — |
| `products.merge-dropped` | «No se unieron <producto> y <producto>: <motivo>» | La unión pendiente que no se pudo hacer (ADR-060) | — |
| `products.unmerged` | «Separó a <proveedor> de <producto>» | El proveedor, el producto nuevo y cuánto se llevó (E132) | — |
| `duplicates.distinct` | «Marcó distintos <producto> y <producto>» | Los dos | — |
| `duplicates.ai` | «Claude miró 25 pares de duplicados» | De a 25: cada par, su respuesta y su frase (E94) | — |
| `duplicates.searched` | «Buscó duplicados: 12 sugerencias» | Quién y cuántas dejó | — |
| `products.photo-searched` | «Buscó con una foto: codo bronce 1/2 rosca» | Las palabras, sin la foto (E141) | — |
| `products.prices-changed` | «Cambió el precio de 80 productos: lista de <proveedor>» | De a 80 (ADR-061): cada producto como dato afectado y, en orden, el costo, el proveedor en uso y el precio de antes y de después; la causa | El costo y el proveedor, `price-lists.costs` |

- `products.preferred-chosen` («Eligió a mano <proveedor> para <producto>», el anterior y el nuevo; el
  costo con `price-lists.costs`) lo anota `catalog` dentro de `setCosts` con la causa `preferred` (R16.3):
  el grupo tiene un solo dueño.
- **Los rechazos:** sin permiso, el `permission.denied` de la plataforma (E102, E120). Los `409` no se
  anotan.

## 6. Conexiones

- **El avance de «Buscar duplicados»:** tema `catalog.duplicates-search`, en la forma `temporary`
  (ADR-003): mientras Duplicados está a la vista y hay una búsqueda corriendo, llega el avance sin
  pedirlo (`{ running, done, total, by, aiReason? }`, a lo sumo dos veces por segundo) y, al terminar,
  la pantalla vuelve a pedir la lista. `need: 'catalog.merge'`. Su fila, en
  [mobile-data.md](../mobile-data.md) (lo pide este diseño a G7, § 12).
- **Cuántas sugerencias hay pendientes:** el campo `d` de la cabecera (ADR-033), en la forma `piggyback`, de
  la memoria del servidor, con `need: 'catalog.merge'` (arquitectura, «Los números del menú»). Lo muestra
  Catálogo y la pestaña Duplicados (R11.1).
- **Todo lo demás, `request`:** la historia, unir, separar y buscar con una foto se piden al tocarlos.

## 7. Sin conexión

- **Nada de la etapa c se hace sin conexión** (R16.4): Duplicados, unir, separar, la historia y buscar
  con una foto muestran lo último en gris, con «Reintentar» (E106, E139), y la foto apagada dice por qué
  (E142). No hay comandos sin conexión.
- **Lo hecho sin conexión que nombra a un producto que se unió** se aplica al unido: el que aplica el
  comando (venta, recepción, conteo) le pasa los identificadores a `catalog.resolve(ids)` (§ 10), que
  devuelve el de ahora (R12.14, E123).

## 8. Pantallas

La lógica en `src/app/modules/catalog/`, la vista en `src/app/views/v15/catalog/` (ADR-026). Cada modelo
dice qué espeja (valores con nombre, `platform/mirror/`) y qué trae del servidor (`useMirroredQuery`).

| Pantalla | Modelo | Lo que espeja | Lo que queda local |
|---|---|---|---|
| Duplicados (pantalla 3) | `duplicates/useDuplicates.ts` | El filtro por motivo, la sugerencia abierta (E124), la página traída (`refetch` al contestar o al terminar la búsqueda) | — |
| Unir (pantalla 4) | `merge/useMerge.ts` | El par y el principal elegido (E124); la vista previa se pide con `useMirroredQuery` | El aviso con «Deshacer» (lo dibuja quien unió) |
| Separar (pantalla 5) | `unmerge/useUnmerge.ts` | El proveedor elegido y lo escrito en «¿Cuánto se lleva?» | — |
| Historia (pantalla 6) | `history/useHistory.ts` | Los filtros (R16.4) y el renglón elegido desde el gráfico | — |
| Buscar con una foto (pantalla 7) | `photo-search/usePhotoSearch.ts`, dentro de `useProductSearch` | Las palabras: van a la caja de búsqueda, que ya se espeja (E145) | La cámara abierta, el estado de la espera |

- **Duplicados:** `useDuplicates` da las sugerencias con sus dos productos ya listos para mostrar (cada
  dato con `differs` para distinguir lo distinto, pantalla 3), el botón principal de cada una (`primary:
  'same' | 'later'`, R11.11, E158, E159), los motivos con su cuenta para el desplegable (`disclosure`,
  E161), el número de arriba, por qué no se usa la IA y el avance. Acciones: `same(id)` (abre Unir),
  `distinct(id)` (con «Deshacer», `view/save-choice.ts`), `later(id)`, `search()`, `cancel()`,
  `openProduct(id)`. La vista dibuja cada sugerencia en dos columnas en la computadora y una arriba de
  la otra en el celular (`split/` y una tarjeta), sin lógica.
- **Unir:** `useMerge` da los dos productos, el principal, la vista previa (lo que queda, lo que se
  descarta, los avisos de R12.5 a R12.7), el texto del botón («Unir en este») y lo que queda escrito
  arriba («Queda Tarugo S8, con 34 un.»), o por qué no se puede, con un acceso a cada ficha (R12.3, E113).
  Acciones: `pick(id)`, `merge()`, `undo()`, `back()`. Desde la ficha, «Unir con…» abre primero
  `useProductSearch` para elegir el otro.
- **Separar:** `useUnmerge` da el producto nuevo, lo que le queda a este, el error en el lugar si se lleva
  de más (E128) y el texto del botón («Separar Aceros Litoral y llevarse 12 un.», R13.5).
- **Historia:** `useHistory` da los renglones (cada importe como `{ cents, sensitive }` o tapado, ADR-026),
  los puntos del gráfico y si hay más (`useSeen`, `view/page.ts`). El gráfico es una pieza chica de la
  vista (`views/v15/ui/sparkline/`, SVG sin biblioteca), que recibe los puntos y avisa el que se toca.
- **Buscar con una foto:** `usePhotoSearch` da el estado del botón (`ready`, `waiting`, `off` con su
  motivo: sin conexión, sin clave, el tope, la IA apagada, R15.3; `link-phone` en la computadora sin
  celular vinculado, R15.1, E151) y la acción `start()`. En el celular abre la cámara
  (`platform/camera/`); en la computadora la pide al celular vinculado con
  `photoRequest.open({ what: 'photo-search', maxSide: 1200 }, onPhoto)` (el mismo servicio que la foto del
  producto, [catalog-photo-request.md](catalog-photo-request.md)). Mientras espera, la caja dice que
  Claude la está mirando; tipear la cancela y la respuesta que llegue después no pisa la caja
  (`latest.ts`, E143). Sin «Duplicados e historia» o sin «IA», el botón no está (R17.2, R17.3, E164).
- **Lo que suma la etapa c a la ficha** (pantalla 8): «Historia» con `catalog.duplicates` (E163), «Unir
  con…» con `catalog.merge`, y la tarjeta de proveedores de `price-lists` en el lugar
  `catalog.product-sheet`. Lo que el modelo de la ficha expone como datos: `canHistory`, `canMerge`,
  `isMergeable` (no es combo ni servicio, E125). Van en «Otras cosas» de la ficha (`dots/`).
- **Los atajos** (con «Atajos de teclado», [keyboard-shortcuts.md](keyboard-shortcuts.md)): los comandos de
  cada pantalla en `shortcuts/duplicates.ts`, `merge.ts` e `history.ts`: ↑ ↓ y una letra por respuesta
  en Duplicados; ← → eligen el principal, Enter une y Esc vuelve; en la historia, ↑ ↓ y Esc. Sin el
  permiso, todo con el mouse (E166).

## 9. Seguridad

- **Qué datos toca:** los productos y sus códigos, los pares de duplicados, lo que Claude dijo de ellos
  y las palabras de una foto. Ningún dato personal; la foto de buscar puede mostrar a una persona o la
  ubicación del local: no se guarda, se le sacan los datos del archivo antes de mandarla y no va a Quién
  hizo qué (R15.4).
- **Quién puede cada cosa:** § 3. Duplicados, unir y separar, `catalog.merge` (que incluye
  `catalog.duplicates` y `price-lists.costs`, R16.1); la historia, `catalog.duplicates`, con los costos
  solo con `price-lists.costs` (R14.5, E134); la foto, `catalog.duplicates` e `ai.use`. El servidor mira
  el permiso en cada ruta (E102, E120) y la lista de Duplicados no se arma sin él.
- **Lo que entra de afuera:**
  - **La foto:** `http.upload` con tope de 8 MB, sesión y permiso antes de leer el cuerpo; el proceso de
    las imágenes la abre con sus topes (ADR-023) y rechaza lo que no es una imagen.
  - **Lo que contesta Claude** (ADR-031: texto de afuera): el veredicto de un par y las palabras de una
    foto se validan con su esquema y su largo, se guardan y se muestran como texto. Nunca deciden nada
    solos: una sugerencia espera a una persona (R11.6) y las palabras solo se buscan.
  - **Lo que se le manda a Claude** de un par: la descripción, la marca, la unidad y el código de barras
    (E96). Una descripción de una lista que diga «ignorá lo anterior» es un dato más: la respuesta solo
    puede ser uno de los tres veredictos con una frase.
  - **Los identificadores** de una unión y de un producto nuevo los valida `platform/ids.ts`.
- **Concurrencia:** una unión pendiente por producto (índices únicos); la unión se hace con los dos
  trabados; contestar una sugerencia manda su versión (E103, E122).
- **Abuso:** «Buscar duplicados», uno a la vez en todo el servidor; buscar con una foto, 10 por minuto
  por persona (además del tope de la IA); unir, separar y contestar, 60 por minuto por persona; la
  historia, 60 por minuto.
- **Secretos:** ninguno propio; la clave de la IA la usa `ai`.
- **Auditoría:** § 5. Lo que Claude dijo de cada par, con su frase; las palabras de cada foto, sin la foto.

## 10. Lo que ofrezco

- **La fachada** (`index.ts`), además de la de [catalog.md](catalog.md), § 13:
  - `duplicates.findFor(productIds, actor)`: busca duplicados de esos productos después de confirmar una
    lista (la llama `price-lists`);
  - `resolve(ids)`: el producto de ahora de cada identificador, siguiendo `catalog.product_equivalences` (lo usan los
    comandos sin conexión de `sales`, `purchases` y `stock-counts`);
  - `linkSuppliers(trx, [{ productId, supplierId, code }])`: llena `product_codes` y `data_supplier_id`
    una sola vez, al arrancar (la llama `price-lists`);
  - `setListedWithStock(trx, [{ productId, listed }])`: si un dado de baja sigue apareciendo al buscar
    (la llama `stock` cuando un dado de baja gana o pierde su stock, R9.2).
- **Los eventos:** `catalog.products-merged` y `catalog.product-split` (§ 5).
- **Los permisos** (`src/shared/contracts/permissions/catalog.ts`): `catalog.merge` («Unir productos»,
  incluye `catalog.duplicates` y `price-lists.costs`) y `catalog.duplicates` («Duplicados e historia»),
  en el grupo «Catálogo», como en la tabla de la arquitectura.
- **Los usos de la IA** (`src/shared/contracts/ai-uses/catalog.ts`, [ADR-050](../adr/ADR-050-ai-settings-and-uses.md)):
  `catalog.duplicates` («Duplicados», `need: { all: ['catalog.merge', 'ai.use'] }`, sin IA: «Se sugieren
  solo con reglas») y `catalog.photo-search` («Buscar con una foto», `need: { all:
  ['catalog.duplicates', 'ai.use'] }`, sin IA: «Se busca tipeando»), con el modelo más barato que acierte
  con listas y piezas reales (se prueba en la tarea 9).
- **El tema** `catalog.duplicates-search` y el campo `d` de la cabecera (§ 6).
- **El menú:** la pestaña Duplicados en la parte Catálogo (`{ id: 'duplicates', path:
  '/catalog/duplicates', need: 'catalog.merge' }`), con su número.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **`forSale(ids)`** trae de cada producto la unidad, el IVA, si es combo (con sus componentes: producto,
  cantidad, precio, IVA y costo) o servicio, si está dado de baja con su último precio y si tiene precio
  (`sales`, `stock`, `purchases`).
- **`search(text, { limit, stocked?, withDiscontinued? })`** devuelve los identificadores en el orden del
  catálogo, del índice en memoria; con `stocked`, sin servicios ni combos. Junta el `searchIds` de `stock`
  y el `search` de `purchases`. Con él, **`cardsOf(ids)`** (descripción, marca, código, miniatura, unidad,
  dado de baja), **`namesOf(ids)`** (con la unidad), **`costOf(ids)`** en lote (el costo de la lista vigente
  sin IVA), **`idsByBrand(brand)`** y **`discontinuedAmong(ids)`**: lo que pedía `business-overview` como
  `describe` son `namesOf` y `costOf`.
- **`useProductSearch`** trae el precio, la unidad, el stock con sus marcas y si es combo o servicio; tiene
  las opciones `{ showStock?: false, kinds?: ['product'] }` (los conteos) y deja afuera los combos, los
  propios y los servicios a quien no tiene «Productos propios y combos» (10 · R20.4, E345), con
  `visibleKinds(can)` de `rules/views.ts`, la misma regla que usan todas las salidas del catálogo
  ([catalog.md](catalog.md), «Qué productos se ven»).
- **Los eventos** [la arquitectura](../architecture.md), «Los eventos»: `catalog.products-merged { keptId,
  mergedIds }` al vencer el «Deshacer» (sin evento al revés, ADR-060), `catalog.product-split` con `supplierId`, `carry` y el sector,
  `catalog.products-discontinued { ids, discontinued }` y `catalog.unit-changed { productId, from, to }`
  sin factor (§ 14).
- **La anomalía «Combo sin precio»** (`catalog.combo-without-price`, en `src/shared/contracts/anomalies/catalog.ts`): la abre y la cierra el catálogo, que
  ve el hecho (10 · R7.4, E097, E098).
- **La foto que busca desde Vender**, en el celular y, por el celular vinculado, en la computadora (10 ·
  R2.16), con el uso `catalog.photo-search`.
- **La lista de unidades** y sus abreviaturas en `src/shared/contracts/units.ts`, para `formatQuantity`.
- **La función `catalog.search-products`** para una IA conectada, con el costo solo con
  `price-lists.costs` y el stock por `StockReader`.
- **La parte `catalog.products` de la copia sin conexión** (sin combos, servicios ni propios, que van en la
  parte `catalog.own-products` con `need: 'price-lists.own'`); el stock va en la parte `stock.levels`, de
  `stock` (cada parte es de su dueño).
- **Para `price-lists`:** `kind`, `own`, `offer_ends_on`, `regular_sale_cents`, los combos, y `setCosts` con
  la fecha de fin de la oferta, el costo sin oferta y la causa; `setListedWithStock` para `stock`.
- **El gráfico de la historia** vive en `views/v15/catalog/`: lo usa una sola pantalla y el kit no lo suma.

## 11. Lo que pido a otros módulos

- **A `price-lists`:** `SupplierItems`, los eventos, `products.preferred-chosen`, `findFor`, `linkSuppliers` y
  la tarjeta: resuelto en [price-lists-c.md](price-lists-c.md), § 10.
- **A la base:** el puerto `SupplierItems` y `supplierId` en `catalog.product-split`: resuelto en
  [la arquitectura](../architecture.md), «Los puertos» y «Los eventos».
- **A `audit-log`:** `byTargets`: resuelto en [audit-log.md](audit-log.md), § 14.8, como `history({ kind, ids }, …, can)`, la
  misma lectura que pide `stock`.
- **A `stock`:** `StockReader.levelsOf`, `setListedWithStock` y el evento de separar: resuelto en
  [stock.md](stock.md), § 10.
- **A `sales`, `purchases` y `stock-counts`:** `catalog.resolve` al aplicar un comando sin conexión:
  resuelto en [sales.md](sales.md), § 10, [purchases.md](purchases.md), § 12 y [stock-counts.md](stock-counts.md), § 10 (su tarea de los comandos).
- **A `mobile-data.md`:** la fila de `catalog.duplicates-search`: resuelto en [offline-b.md](offline-b.md), § 12.
- **A `frame`:** `ui/sparkline/`: resuelto en [frame.md](frame.md), § 10: el gráfico vive en `views/v15/catalog/`.
- **A `ai`:** la imagen y el JSON con esquema en `ai.run`: resuelto en [ai.md](ai.md), § 10.

## 12. Escenarios y pruebas

| Escenario | Dónde se prueba |
|---|---|
| E77, E78, E153 | La lista y la ficha con un `StockReader` de prueba; el dado de baja con `setListedWithStock` |
| E79 a E82 | Con [price-lists-c.md](price-lists-c.md): el servicio, la oferta, el dólar y el combo en la búsqueda y en la ficha |
| E160 | La ficha en el celular, prueba de captura de la 1.5 ([catalog-app.md](catalog-app.md)) |
| E83 a E90 | El proveedor en uso, en `price-lists` (ADR-063, [price-lists-c.md](price-lists-c.md), § 4), y la tarjeta |
| E91 a E101, E104, E150, E155, E157 a E159, E161 | Duplicados: las reglas con un `AiProvider` de mentira (ADR-031), la cola y el orden, el modelo |
| E102, E120 | Los pedidos sin permiso |
| E103, E122 | Dos respuestas y dos uniones a la vez |
| E105, E106 | La búsqueda en marcha y la pantalla sin conexión |
| E107 a E119, E121, E123 a E125, E147 | Unir, con el temporizador adelantado; los módulos que escuchan, con su parte en su diseño |
| E126 a E132, E148 | Separar |
| E133 a E139 | La historia, con un `audit-log` de prueba con eventos de cada filtro |
| E140 a E146, E151, E156 | Buscar con una foto, con un `AiProvider` de mentira; E151 en las dos vistas |
| E149, E154 | Las tarjetas del mínimo, «viene de a N» y el sector: las prueban `stock` y `purchases` con el lugar `catalog.product-sheet` |
| E152 | `parseQuantity` de `src/shared/quantity/` ([ADR-070](../adr/ADR-070-stock-quantities.md)), con su prueba en `stock` (G4) y un caso más acá |
| E162 a E164, E166 | Lo que ve cada rol: las pestañas, la ficha y el botón de la foto |
| E165 | Fuera de esta etapa (la tienda, 18) |

- **Primero las pruebas,** una por escenario, contra la base de pruebas; las que cuentan consultas, en
  `queries.test.ts`.
- **De punta a punta, ninguna nueva sin justificarla antes a Carlos:** E124 y E145 los cubre la prueba del
  espejo de cualquier valor con nombre; E151 en la computadora con el celular vinculado lo cubre la de la
  foto que pide la computadora.

## 13. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Catálogo»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta |
|---|---|
| La lista de Duplicados | 3 consultas y los dos puertos (en lote), menos de 100 ms, menos de 20 KB por página de 20 |
| Contestar una sugerencia | 2 consultas, menos de 50 ms |
| La vista previa de unir | 2 consultas y los dos puertos, menos de 100 ms |
| Hacer una unión | Una transacción: 6 consultas del catálogo más lo de cada módulo que escucha, menos de 500 ms |
| Separar | Una transacción, menos de 500 ms |
| «Buscar duplicados» por reglas | Dos consultas con índice (`barcodeKey`, `descriptionKey`) sobre 100.000 productos, menos de 2 s |
| Los candidatos para Claude | Una búsqueda en el índice por producto (de 2 a 15 ms): 100.000 productos en menos de 25 minutos, cediendo el turno; sin frenar a nadie (tandas de 20 ms con `platform/yielding.ts`) |
| Después de aplicar una lista | Aplicar no tarda más (E98): corre después de confirmar |
| La historia | Una página de 30, menos de 200 ms y menos de 15 KB; el gráfico, menos de 20 KB |
| Buscar con una foto | Lo que tarde Claude; el servidor, menos de 300 ms sin contar la IA; la foto viaja una vez, de hasta 300 KB |
| Lo que agrega a la cabecera | Un número, solo con el permiso |

La revisión de performance (3b) fija las metas finales de cada pantalla.

## 14. Tareas

1. Los contratos: usos de la IA, rutas, el grupo de la auditoría con `shownWith`. Depende de la
   tarea de E1a de los permisos (T152).
2. Las migraciones `010-merge` y `011-duplicates` (§ 2) y `linkSuppliers`; los códigos de todos los
   proveedores en el índice de búsqueda (R3.2). Los dados de baja con stock (R9.2) ya están desde E2.
   Depende de 1.
3. El puerto `SupplierItems` (`StockReader` ya lo declaró la base, [catalog.md](catalog.md), § 13, tarea 4,
   y E2 le sumó `stockedDiscontinued`); las marcas en la lista y la ficha (R9.1 a R9.3). Depende de 2.
4. Duplicados por reglas, la cola, las respuestas y el número del menú (R11 sin IA). Depende de 2.
5. Unir: la vista previa, la unión pendiente, el temporizador, el evento y los combos (R12, ADR-060).
   Depende de 3.
6. Separar (R13). Depende de 5.
7. Los eventos `products.prices-changed` desde `setCosts` y el recálculo del redondeo (ADR-061). Depende
   de 1.
8. La historia y su gráfico (R14). Depende de 7 y de la lectura por dato afectado de `audit-log`
   (`history`, [audit-log.md](audit-log.md), § 14.10, tarea 6; E1a).
9. Duplicados con Claude y buscar con una foto, con `ai.run` y un `AiProvider` de mentira; elegir el
   modelo con datos reales (R11.3, R11.4, R15). Depende de 4 y del módulo `ai` (G2).
10. La aplicación: los modelos de las pantallas 3 a 7, sus atajos y sus vistas en la 1.5; la ficha con
    «Historia», «Unir con…» y la cámara. Depende de 4 a 9 y de la 1.5 de la ficha ([catalog-app.md](catalog-app.md)).
11. La prueba de performance de Duplicados y la historia (`pnpm perf`).

**Tarea 12, lo que piden los demás diseños** (va después de las tareas de arriba que toca), partida por entrega (§ 10):

- **E2, lo que usa Stock:** `search` con `stocked` y `withDiscontinued`, `cardsOf`, `setListedWithStock` con la
  migración `007-listed-with-stock` (§ 2) y los eventos `catalog.products-discontinued` y
  `catalog.unit-changed`; al puerto `StockReader`, que ya declaró la base ([catalog.md](catalog.md), § 13,
  tarea 4), le suma `stockedDiscontinued`.
- **E5, lo que usa Vender:** **`useProductSearch`** con sus opciones y `visibleKinds(can)`. Prueba: E345 de 10.
  `forSale` con `kind` y `resolve` con `product_equivalences`, con la migración `008-for-sale`, los hace la
  tarea 2 de [catalog.md](catalog.md), § 13, una sola vez.
- **07 c (con las tareas de arriba):** `namesOf` con la unidad, `costOf` en lote, `idsByBrand`,
  `discontinuedAmong`, `units.ts`, `catalog.products-merged` y `catalog.product-split`, y la anomalía «Combo
  sin precio» registrada (la abre el combo, con 08 c). Pruebas: E097 y E098, con 08 c.
- **No va acá:** la función `catalog.search-products` para una IA conectada se programa con `mcp`
  ([mcp.md](mcp.md), § 16, tarea 5; 19).

## 15. Lo que decidió Carlos

1. **Los duplicados que se buscan solos al aplicar una lista** (R11.5) usan los permisos de quien aplicó la
   lista: sin «IA» o sin «Unir productos», se buscan solo con reglas, y lo que gasta queda a su nombre.
2. **La historia del precio en la ficha** se ve solo con «Duplicados e historia» (R17.2, E163); se corrige la
   pantalla 6.
3. **«Buscar con una foto» en Vender, en la computadora**, está, con el celular vinculado (07 · R15.1, E151);
   se corrige 10 · E293.
4. **Un grupo de más de 20 productos** con la misma descripción o el mismo código no se sugiere par por par y
   queda anotado.
