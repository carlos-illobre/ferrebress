# Diseño técnico · 07 · Catálogo (`catalog`), parte a1

El servidor del catálogo y buscar: lo que piden las [reglas](../../chapters/07-catalog/rules.md) (R1 a
R6) y el redondeo nuevo (T136, 06 · R3.2, R3.6 y R3.7). Las pantallas son de a2. Parte de lo que dejó
08a: `catalog.products` con el costo de su artículo y la fachada que usan las listas para crear, poner
al día, poner el costo, dar de baja y traer de vuelta productos ([diseño de 08](price-lists.md), § 1).
Corregido con la [revisión del diseño](catalog-design-review.md) y la
[de seguridad](catalog-security-review.md), y puesto al día con lo que quedó programado.

## 1. La idea técnica

- **El precio se guarda, en centavos** (`sale_cents`), y también el precio sin redondear, ya llevado
  para arriba al centavo (`raw_cents`). Buscar, ordenar y contar «Sin precio» necesitan el precio en la
  tabla; con `raw_cents`, recalcular el redondeo es una sola sentencia
  (`sale_cents = ceil(raw_cents / paso) × paso`) y contar cuántos cambian, una consulta. En centavos,
  el precio más grande posible (un costo de $ 1 billón, margen de 10.000 % e IVA de 27 %) es unos
  1,3 × 10¹⁶, que entra de sobra en un `bigint` (9,2 × 10¹⁸).
- **La cuenta del precio está en un solo lugar,** `src/shared/pricing/sale.ts` (`salePrice`), en
  `BigInt`, igual en el servidor y en la aplicación. Cada división se lleva para arriba al centavo: así
  «sin redondeo» cobra $ 10,13 y no $ 10,12 (E08). La base no repite la cuenta: el servidor calcula
  `raw_cents` en TypeScript y lo guarda; la base solo redondea al paso.
- **Todo lo que escribe precios se ordena por una sola fila:** `catalog.pricing` guarda el paso del
  redondeo que usan los precios. Lo que escribe precios (una lista, un cambio de margen o de IVA) la lee
  con `for share`; el recálculo del redondeo la toma con `for update`, la cambia y recalcula en la misma
  transacción. Así nunca conviven precios con dos pasos (06 · R3.5) y un precio nunca se calcula con un
  paso viejo de la memoria.
- **El margen es un número del producto,** no una referencia a un margen rápido: cambiar los márgenes
  rápidos no cambia precios (06 · R4.3).
- **El catálogo no lee de las listas** (el diseño de 08 dice que `catalog` no conoce a `price-lists`):
  el código del proveedor se guarda en el producto, que lo recibe al crearse; la cuenta del costo para
  «Así se calcula» y el nombre del proveedor los da `price-lists` por una función que conecta
  `server/assembly/modules.ts` (`costSourceOf`), como `administration` recibe al que recalcula.
- **Buscar y listar salen de un índice en la memoria del servidor** ([ADR-022](../adr/ADR-022-catalog-search.md)),
  con los productos que no están dados de baja: el orden, los filtros y los números salen de ahí, y la
  página de 50 sale de la base con una consulta por clave. Los dados de baja, que pueden crecer con los
  años, no están en el índice: su filtro sale de la base, con las palabras empezadas y la marca (R1.6),
  sin el error de tipeo. El índice vive en `src/shared/search/`, sin
  nada del servidor, para que en 15b sirva también en el celular (R3.3).
- **Cambiar un dato choca solo con quien cambió el mismo** (R1.5): el pedido manda el valor que vio
  (`before`) y el nuevo; si en la base hay otro, `409` con el de ahora.

## 2. Entidades

### `catalog.products` (migración `002-prices`)

| Columna | Tipo | Para qué |
|---|---|---|
| `supplier_code` | `text`, `not null` | El código del proveedor, que lo trae la lista al crear (para buscar, R3.2); la migración lo copia de `price_lists.items` |
| `margin` | `integer`, `null` | Porcentaje entero de 1 a 10.000 (R2.1); `null`, sin margen |
| `raw_cents` | `bigint`, `null` | El precio sin redondear, llevado para arriba al centavo; `null` sin margen o sin costo |
| `sale_cents` | `bigint`, `null` | El precio de venta, redondeado al paso de `catalog.pricing` (R2.2) |
| `vat_from_list` | `smallint`, `not null` | El IVA que puso la última lista: «Deshacer» un IVA a mano vuelve a este y a `vat_manual = false` (R1.4, E23) |
| `search_key` | `text`, `not null` | La descripción como `searchKey`, para el orden de los dados de baja en la base (sin depender de la intercalación) |

- **Índices:** `(discontinued, search_key)` para el filtro «Dados de baja» (R1.6) de a 50, con `collate
  "C"` sobre un texto ya sin acentos ni mayúsculas.
- **La unidad y el IVA** ya están, con `unit_manual` y `vat_manual` (08a) (R1.3).

### `catalog.pricing` (una sola fila)

| Columna | Tipo | Para qué |
|---|---|---|
| `step_cents` | `integer`, `not null` | El paso con que están todos los precios: la primera vez, el de Administración; después lo cambia el recálculo del redondeo |

### El paso del redondeo en centavos (T136)

`administration.settings` pasa `roundingStep` a centavos: la migración de `administration` multiplica
por 100 el valor guardado, y 0 («sin redondeo») pasa a 1. Las opciones del contrato son 1, 5, 10, 50,
100, 500, 1.000, 5.000, 10.000, 50.000, 100.000, 500.000 y 1.000.000 (06 · R3.2). Los cambios viejos del
redondeo en Quién hizo qué guardaban pesos: los nuevos se anotan con `cents: true`, y el texto de los
que no lo tienen los lee en pesos.

## 3. API

Todas las rutas piden sesión (R4.1, E26): sin ella, `401` sin leer nada.

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/catalog/products` | `?q=&brand=&show=noPrice|discontinued&after=`: de a 50, con los números de arriba (R3) | Sesión | 1: la página por clave (con «Dados de baja», también 1: la página por su clave de orden) |
| `GET /api/catalog/products/:id` | El producto; con «Ver costos», el margen, el proveedor, el costo y «Así se calcula» (R2.6, R4.1) | Sesión | 1, o 2 con «Ver costos» (de dónde sale el costo, de `price-lists`) |
| `GET /api/catalog/brands` | Las marcas, para el filtro: salen del índice | Sesión | 0 |
| `POST /api/catalog/products/:id/margin` | `{ before, value }` (R2.7) | «Cambiar márgenes» | 4, más abrir y confirmar |
| `POST /api/catalog/products/:id/unit` | `{ before, value }` (R1.4) | «Cambiar los datos de un producto» | 4, más abrir y confirmar |
| `POST /api/catalog/products/:id/vat` | `{ before, value, manual? }` (R1.4) | «Cambiar los datos de un producto» | 4, más abrir y confirmar |

**Lo que entra** (`src/shared/contracts/catalog.ts`): `q`, hasta 80 letras y 8 palabras (R3.1); `brand`,
hasta 80 letras; `show`, uno de los dos; `after`, la posición en la lista (un entero) o, con «Dados de
baja», la clave y el identificador; `value` del margen, entero de 1 a 10.000 o `null`; la unidad y el
IVA, de su lista; el identificador, un UUID.

**Qué productos se ven** (`rules/views.ts`, `visibleKinds(can)`): sin «Productos propios y combos»
(`price-lists.own`), quedan afuera los combos, los servicios y los productos propios (`kind` y `own`) **en
todas las salidas** (10 · R20.4; price-lists-c, «Lo que decidió Carlos», 2): la lista y la ficha de
Productos, el buscador (`useProductSearch` y `GET /api/catalog/products`), la lista de Stock (que pasa el
filtro a `search`), las líneas de «Ventas del día» y lo que arma `sales` con `forSale`, la copia sin conexión
(los combos, los servicios y los propios van en su propia parte, `catalog.own-products`, con `need:
'price-lists.own'`, así las cubetas de `catalog.products` son las mismas para todos) y la función
`catalog.search-products` de una IA conectada. Las fachadas devuelven sin filtrar (arquitectura); filtra
cada salida con esta función, y una prueba por salida lo comprueba con una persona sin el permiso.

**Lo que sale** (`rules/views.ts`, que arma toda respuesta con un producto, también la de un cambio y
la de un `409`):

```ts
type ProductRow = {
  id: string;
  code: string;               // el del proveedor
  barcode: string | null;
  description: string;
  brand: string | null;
  unit: 'un.' | 'kg' | 'm' | 'L';
  vat: 210 | 105 | 270;
  vatManual: boolean;         // lo puso alguien a mano: ninguna lista lo cambia
  sale?: string;              // en centavos, como texto; sin él, `state` dice por qué
  state: 'priced' | 'no-price' | 'no-cost'; // R2.4, E11: lo ve cualquiera
  discontinued: boolean;
  // Con «Ver costos» (R4.1):
  margin?: number | null;
  cost?: string | null;       // en millonésimos, como texto
};
type ProductsPage = { products: ProductRow[]; next?: string; total: number; noPrice: number; stepCents: number };
// Un producto; con «Ver costos», su proveedor, la cuenta del costo y el precio sin redondear. La cuenta
// del precio la arma la aplicación con `salePrice` (§ 4).
type Product = ProductRow & {
  stepCents: number;
  supplier?: { id: string; name: string } | null;
  basis?: CostBasis | null;
  raw?: string | null;
};
```

- **`total` y `noPrice`** cuentan los que no están dados de baja, con la marca elegida si hay una (E16).
- **`stepCents`** va en cada página, para mostrar los decimales del paso (R2.3). Sale de la memoria de
  Administración, sin consulta.
- **Un cambio** se guarda en una transacción: lee `catalog.pricing` con `for share` (sin tope de
  espera: un recálculo del redondeo tarda segundos), pone la espera de las filas trabadas en 5 s
  (`lock_timeout`), traba el producto con `for update`, compara `before` y guarda el valor con su
  precio nuevo, calculado con `rawCents` y `roundUp`, en una sentencia; anota en Quién hizo qué al
  confirmar y pone el producto en la cola del índice. Si una lista del proveedor tiene trabado el
  producto más de 5 s, `409 list-applying`. Contesta el producto nuevo; `409 product-changed` con el
  producto de ahora (R1.5, E04); `400` si no vale (E09; el rango está en el contrato); `404` si no
  existe. El mismo valor que ya tenía no cambia nada. Un producto dado de baja también se cambia
  (R1.6).
- **«Deshacer»** es otro cambio con `before` igual al valor nuevo (R1.4); el del IVA manda además
  `manual`, cómo estaba: de la lista o puesto a mano (E23). Sin `manual`, queda a mano.
- **El margen** acepta `null` (sacarlo): el producto vuelve a «sin precio».

## 4. El precio y el redondeo

- **`salePrice(costMicro, margin, vat, stepCents)`** (`src/shared/pricing/sale.ts`): el precio sin
  redondear en centavos (llevado para arriba), el redondeado al paso y sus pasos para «Así se calcula»
  (el costo, × (1 + margen), × (1 + IVA), el redondeo). Lo usan el servidor (guardar) y la aplicación
  (a2).
- **`roundUp`** (`src/shared/pricing/rounding.ts`) pasa a contar en centavos enteros; el panel de
  Administración y el catálogo usan la misma.
- **Mostrar** (R2.3): `priceText(cents, stepCents)` en `src/shared/money/`, con los decimales del paso;
  el costo, siempre con centavos (`formatPesos`).
- **Lo que escribe precios** recalcula en el mismo `update` que cambia lo que los forma (R2.5):
  - `create`: un producto nuevo no tiene margen, así que no tiene precio (08 · R7.2);
  - `setCosts` y `update` (el IVA de la lista, si no está cambiado a mano): con el margen de cada uno;
  - `dropSupplier`: sin costo, sin precio (R2.4);
  - un cambio de margen o de IVA: el de ese producto.
- **El recálculo del redondeo** (06 · R3.4, R3.5): el catálogo le da a Administración su
  `PriceRecalculator`:
  - `changesWith(step)`: una consulta que cuenta los que cambian (`ceil(raw/step)·step <> sale_cents`);
  - `apply(step)`: en la transacción de Administración, toma `catalog.pricing` con `for update`, cambia
    el paso y recalcula todos en **una sola sentencia**, y devuelve cuántos cambiaron. Si no son los
    que se confirmaron, Administración deshace la transacción y vuelve a preguntar con el número de
    ahora (06 · R3.4, E41). Con 100.000 precios, menos de 5 s; el avance de 06 § 12.2 no hace falta;
  - `preview(seesCosts)`: el total, cuántos cambian con cada paso (una consulta) y cinco ejemplos.
    **Sin «Ver costos», los ejemplos son inventados** (06 · R3.7), del contrato.
  - El panel lleva su propio límite: 10 por minuto por sesión; el cambio, el de los ajustes.

## 5. Buscar

El índice ([ADR-022](../adr/ADR-022-catalog-search.md)), en `src/shared/search/`:

- **Dos partes** (`index.ts`): uno grande armado de una vez, que no cambia (`built.ts`), y uno chico
  con lo que cambió después, que se arma de nuevo en cada cambio; buscar recorre los dos y junta lo
  encontrado por la clave de orden. Cuando lo cambiado pasa de 2.000, el grande se vuelve a armar en tandas
  de 20 ms (unos 1.000 productos, con `platform/yielding.ts`), cediendo el turno entre una y otra: un cobro
  nunca espera más de 20 ms. Mientras tanto, con tantos cambios juntos (una lista grande), se busca en el grande de antes:
  la lista nueva se ve unos segundos después.
- **Lo que guarda,** de cada producto que no está dado de baja: un número de orden, su identificador,
  su clave de orden (la descripción como `searchKey`, comparada letra por letra, igual que los dados de
  baja en la base con `collate "C"`), su marca, si tiene precio, y sus palabras y códigos.
- **Las palabras** de la descripción y la marca, como `searchKey`, partidas por espacios y signos; las de
  menos de 2 letras («8», «x») no cuentan como palabra. Van en un vocabulario ordenado (un arreglo de
  palabras únicas); los productos de cada una, en orden, en un solo `Uint32Array` plano con dónde empieza
  cada palabra: un arreglo por palabra pesa más que lo que guarda.
- **Los códigos** (del proveedor y de barras) sin signos ni espacios, en otro vocabulario igual: un
  código escrito entero se encuentra con una búsqueda binaria (R3.2, E13, E14), y uno empezado, como una
  palabra empezada. Lo buscado sin ninguna palabra de 2 letras («t-8») se busca como el principio de un
  código.
- **Una palabra empezada** («torn»): búsqueda binaria del primer prefijo en el vocabulario y las
  siguientes que empiezan igual.
- **Una palabra con error** (de 4 letras o más, escrita entera, R3.1, E24): las del vocabulario de su
  largo ±1, agrupadas por largo, a una letra de distancia (una que sobra, falta, cambia o se da vuelta
  con la de al lado), con un corte apenas pasan de una diferencia.
- **Varias palabras** (hasta 8): cada una marca un bit de los productos que encontró, sin error o con
  error; un producto entra si tiene todos los bits.
- **El orden:** primero el código exacto; después los que tienen todas las palabras sin error; después
  los que tienen alguna con error; dentro de cada grupo, por su número de orden (que ya es el
  alfabético). No se ordena en cada búsqueda: las listas ya están en ese orden.
- **Los filtros** (marca, «Sin precio») se aplican sobre el resultado con lo que guarda cada producto;
  sin nada escrito, el resultado es todos en orden.
- **Las páginas siguientes** no vuelven a buscar: el resultado de la última búsqueda de cada sesión
  queda 1 minuto (por sesión, como mucho uno), y `after` es la posición en él. Entre todas, como mucho
  2.000.000 de encontrados (unos 16 MB): pasado eso se olvidan las más viejas.
- **Al arrancar** se arma con una consulta. **Al confirmar** cada transacción de las listas que cambia
  productos, quien la abrió corre `catalog.committed(trx)`, que pone los productos que tocó en la cola
  del índice; un cambio de un producto, también. La cola los lee de la base **en tandas de hasta
  1.000, en orden** (`where id = any($1::uuid[])`), así ninguno pisa a otro más nuevo y una lista de 10.000
  son 10 consultas, no 10.000; si poner al día falla, el índice se vuelve a armar desde la base, y si
  eso también falla, se anota y la cola sigue.
- **El tope** (R3.5): 200.000 productos que no están dados de baja. Lo que suma activos (crear y traer
  de vuelta) los cuenta en la base la primera vez en la transacción y suma lo suyo; si se pasa, lanza
  `CatalogFull` con por cuántos, y la lista vuelve a esperar con el motivo `catalog-full` y ese número
  (08 · R7.7, E25).
- **El paso, primero:** la primera escritura de cada transacción de una lista lee `catalog.pricing` con
  `for share` antes de trabar ningún producto. Así una lista y el recálculo del redondeo se esperan en
  vez de trabarse entre ellos.

## 6. Eventos y auditoría

**A Quién hizo qué** (R5.1), grupo «Catálogo»:

| Evento | Texto | Con |
|---|---|---|
| `products.margin-changed` | «Cambió el margen de <producto>: 50 % → 80 %» | El producto, los dos valores y el precio de antes y el de después |
| `products.unit-changed` | «Cambió la unidad de <producto>: un. → kg» | El producto y los dos valores |
| `products.vat-changed` | «Cambió el IVA de <producto>: 21 % → 27 %» | El producto, los dos valores y los dos precios |

- **Rechazos:** sin permiso, el `permission.denied` de la plataforma (E19). Los `409` no se anotan.
- **Los permisos nuevos** (R4.3): `catalog.margins`, con `includes: ['price-lists.costs']` (E18), y
  `catalog.products`, en el grupo «Catálogo» del contrato de permisos. Los eventos van en el grupo
  `catalog` de la auditoría, «Catálogo».

## 7. Dónde vive cada cosa

### El servidor, `src/server/modules/catalog/`

| Archivo | Qué hace |
|---|---|
| `index.ts` | La fachada (la de 08a, con `committed` e `indexed`, y el `PriceRecalculator`), el registro de las rutas y armar el índice al arrancar |
| `writes.ts` | Lo que escriben las listas: el precio con el paso de la transacción, qué tocó cada una y el tope |
| `indexing.ts` | Poner al día el índice, o armarlo de nuevo si falla |
| `settings.ts` | Páginas de 50, cuánto queda una búsqueda, los límites, la espera de 5 s, el tope de 200.000 |
| `routes/products.ts`, `routes/changes.ts` | La lista, el producto, las marcas y los tres cambios |
| `rules/changes.ts`, `rules/views.ts` | Qué vale de cada cambio y qué ve cada uno (R4.1), sin tecnología |
| `data/` | Las consultas: los productos que escriben las listas, las páginas, el precio, los cambios |
| `recalculator.ts` | El recálculo del redondeo para Administración |
| `migrations/002-prices.ts`, `003-brand-key.ts` | Las columnas nuevas, `catalog.pricing`, la marca como clave y el IVA de la lista de los puestos a mano |

### Código común

- `src/shared/pricing/sale.ts`: el precio de venta y sus pasos (`salePrice`).
- `src/shared/pricing/rounding.ts`: en centavos.
- `src/shared/money/`: `priceText(cents, stepCents)`, `centsText` y `stepText`.
- `src/shared/search/`: el índice (`index.ts`, sus dos partes; `built.ts`, el armado) y cómo se parte
  un texto en palabras y códigos (`words.ts`, con `searchKey`, sin repetirlo).
- `src/shared/contracts/catalog.ts`: las rutas, los cuerpos y sus rangos.
- `src/shared/contracts/header/server-header.ts`: la versión del contrato sube a 3, porque el paso del redondeo
  cambió de unidad (Zócalo 00 · R5.5).

### Lo que cambia en otros módulos

- **`administration`:** el paso en centavos (la migración, las opciones y el texto del evento viejo), el
  `PriceRecalculator` del catálogo con `preview(seesCosts)` (06 · R3.7) y el panel con los pasos nuevos
  (T136). Su diseño lo dice en § 2.
- **`price-lists`:** `apply/apply-in.ts` y `routes/supplier-state.ts` corren `catalog.committed` al
  confirmar. `create` recibe el código del proveedor. La fachada de 08 suma `costSourceOf(productId)`
  (el proveedor y la cuenta del costo), que conecta `server/assembly/modules.ts`. Una lista que pasaría el tope
  vuelve a esperar con `catalog-full` y por cuántos (`over`, guardado en su resultado; 08 · R7.7).
- **`users`:** los dos permisos nuevos con su inclusión, y «Ver quién hizo qué» incluye «Ver costos»
  (05 · R3.1). Al arrancar, cada rol recibe lo que incluyen sus permisos, aunque la inclusión sea más
  nueva que el rol (`addIncluded`).
- **`sign-in`:** la dirección de IPv6 se cuenta por su red /64 en los límites; el celular toma solo
  horas sin conexión de la lista de Administración.
- **`audit-log`:** los textos de § 6.

## 8. Conexiones

- **Solo `request`.** El catálogo se pide al buscar y al abrir un producto; nada llega sin pedirlo y no
  hay pedidos automáticos nuevos (constitución, III).

## 9. Seguridad

- **Sesión en todo** (§ 3, E26). Sin «Ver costos», ni el margen, ni el costo, ni el proveedor, ni la
  cuenta: con el margen y el precio se sacaría el costo (R4.1). Lo arma `views.ts` para toda respuesta.
- **El panel del redondeo** no muestra precios calculados reales sin «Ver costos» (06 · R3.7).
- **Lo que entra:** § 3, validado con el contrato.
- **Abuso:**
  - buscar, 120 por minuto por persona, sin consulta a la base por cada letra, con como mucho 8
    palabras y el error de tipeo solo desde 4 letras; un producto y las marcas, otros 120;
  - los cambios, 60 por minuto por persona (no por sesión);
  - el panel y el cambio del redondeo, 10 por minuto cada uno.
- **Memoria:** el tope de 200.000 productos activos (R3.5); unos 135 MB de índice en ese caso, con
  descripciones como las de una lista de verdad; las búsquedas guardadas, con su tope; los dados de
  baja, fuera del índice.
- **Precios enormes:** en centavos entran en un `bigint` (§ 1); el contrato los manda como texto.
- **Auditoría:** cada cambio, con quién, los dos valores y los dos precios.
- **Sin datos personales nuevos.**

## 10. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Catálogo»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta | Medido (`pnpm perf`, base de pruebas) |
|---|---|---|
| Buscar en 100.000 productos | Menos de 100 ms (R3.3, E15), sin consultar la base para buscar; la página, una consulta por clave | De 2 a 15 ms |
| La lista sin nada escrito | Del índice, y la página por clave | 12 ms |
| Un cambio de margen | 4 consultas, menos de 100 ms (R2.7) | 4, más abrir y confirmar, y 1 de la cola del índice |
| Armar el índice al arrancar | 100.000 productos en menos de 2 s, una consulta | 1,1 s de leer y 1,3 s de armar |
| Poner al día el índice | Sin frenar a nadie | Un producto, al instante; una lista de 10.000, 10 lecturas de 1.000 y tandas de 20 ms |
| Contar para el redondeo | Una consulta; recalcular, una sentencia, menos de 5 s con 100.000 | 20 ms y 1 s |
| Memoria del índice | Menos de 150 MB por cada 100.000 productos | 67 MB con 100.000; 134 MB con 200.000 |

Las descripciones de la prueba tienen de 8 a 12 palabras, con medidas, un modelo y una marca, como las
de una lista de verdad. La memoria pasó la primera estimación (30 MB) por los productos que guarda para
volver a armarse y por las palabras distintas de cada uno.

## 11. Escenarios y pruebas

| Escenario | Dónde se prueba | En a1 |
|---|---|---|
| E01, E03, E10 | La fachada con una lista (servidor) | Sí |
| E02, E09, E23 | El cambio y su «Deshacer» en el servidor; lo que se ve, en a2 | El servidor |
| E04 | Dos cambios con el mismo `before` | Sí |
| E05, E11 | La lista con «Dados de baja» | Sí |
| E06 a E08 | `salePrice` y `priceText` | Sí |
| E12 a E14, E24 | El índice | Sí |
| E15 | `pnpm perf`, con 100.000 | Sí |
| E16 | Los números de la página; lo que se lee arriba, en a2 | El servidor |
| E17, E18, E19, E26 | Las respuestas sin «Ver costos», la inclusión del permiso, el rechazo, sin sesión | Sí |
| E20 | El evento de la auditoría | Sí |
| E21, E22 | El espejo y sin conexión | a2 |
| E25 | Una lista que pasaría el tope, también trayendo de vuelta dados de baja | Sí |
| E27 | Buscar entre los dados de baja | Sí |
| E28 | La inclusión de «Ver costos» en «Ver quién hizo qué», también en un rol de antes | Sí |
| 08 · E28, E72, E76, E95 | Con una lista sobre productos con datos a mano o dados de baja | Sí |
| 08 · E12, E13, E74 | Un producto con dos proveedores | 07c |

- **Primero las pruebas,** una por escenario y las que cuentan las consultas de cada pedido, contra la
  base de pruebas.
- **Sin pruebas de punta a punta:** no hay pantallas en a1.

## 12. Tareas

1. `salePrice`, `roundUp` en centavos y `priceText`, con sus pruebas (E06 a E08).
2. El paso en centavos (T136): la migración de `administration`, el contrato y el texto del evento.
3. La migración `002-prices` (con el código del proveedor copiado de las listas), los permisos y el
   contrato `catalog.ts`.
4. El precio en la fachada, `catalog.pricing` y el `PriceRecalculator`. Depende de 1 a 3.
5. El índice en `src/shared/search/` (ADR-022). Independiente.
6. La lista y las marcas desde el índice, y su puesta al día con la fachada. Depende de 4 y 5.
7. Los tres cambios con su auditoría (R1.4, R1.5, R2.7, R5). Depende de 4.
8. El producto con «Así se calcula» (`costBasisOf` de 08) y `views.ts` (R4.1). Depende de 4.
9. La prueba de performance: buscar, armar el índice, el recálculo y la memoria.
10. Los documentos: la arquitectura («Escala»: el índice en memoria) y el resumen de 07.

## 13. Lo que cambia con la base, la 1.5 y las etapas b y c

Lo que el catálogo suma por la [arquitectura](../architecture.md) (el contrato de un módulo, los permisos
como condición, los lugares con nombre), por la vista 1.5 ([ADR-026](../adr/ADR-026-view-v15.md)) y por la
etapa c ([catalog-c.md](catalog-c.md)) y las listas ([price-lists-c.md](price-lists-c.md)). Lo de § 1 a
§ 12 sigue valiendo.

### Los permisos y los registros

- **Los permisos** van a `src/shared/contracts/permissions/catalog.ts` como `PermissionDef` (ADR-027):
  `catalog.margins` (incluye `price-lists.costs`), `catalog.products`, `catalog.merge` (incluye
  `catalog.duplicates` y `price-lists.costs`) y `catalog.duplicates`. Cada ruta declara su `need`; las de
  los combos, `{ all: ['catalog.products', 'price-lists.own'] }` (07 · R9.6 con 10 · R20.2).
- **La auditoría** (`src/shared/audit-log/catalog.ts`) declara `shownWith` en cada tipo: en
  `products.margin-changed`, el margen va con `price-lists.costs` y los precios se ven; los de la etapa c,
  en [catalog-c.md](catalog-c.md), § 5.
- **El menú** (`MenuPart` de la parte Catálogo): Productos (sesión), Listas (de `price-lists`) y
  Duplicados (`catalog.merge`, con su número). La pestaña de los ítems libres es de `sales`.
- **Las anomalías:** `catalog.combo-without-price`, en `src/shared/contracts/anomalies/catalog.ts` ([catalog-c.md](catalog-c.md), § 10).

### Los datos que suma

`products.kind`, `own`, `offer_ends_on`, `regular_sale_cents`, `bundle_discount`, `data_supplier_id`,
`listed_with_stock` y las tablas `product_codes`, `bundle_components`, `pending_merges`, `product_equivalences`,
`duplicate_suggestions` y `distinct_pairs` (migraciones `007` a `012`, en el orden en que se aplican), descritas en
[catalog-c.md](catalog-c.md), § 2, y [price-lists-c.md](price-lists-c.md), § 2.

### La fachada

| Función | Para quién | Qué |
|---|---|---|
| `forSale(ids)` | `sales`, `customers` | Nombre, precio, unidad, IVA, `kind`, si se vende y, si es un combo, sus componentes con su cantidad (arquitectura) |
| `namesOf(ids)` | Todos | La descripción y la marca, también de un dado de baja o unido (por `resolve`) |
| `costOf(ids)` | `stock`, `business-overview` | El costo en uso de cada uno; lo llama quien ya miró `price-lists.costs` |
| `resolve(ids)` | `sales`, `purchases`, `stock-counts` | El producto de ahora de cada uno, siguiendo las uniones (07 · R12.14) |
| `setCosts(trx, rows)` | `price-lists` | Suma, por producto, la fecha de fin de la oferta, el costo sin la oferta y la causa ([ADR-061](../adr/ADR-061-price-history-from-audit.md)); al terminar, rehace los combos tocados (abre o cierra «Combo sin precio») y anota `products.prices-changed`; con la causa `preferred`, también `products.preferred-chosen` (el anterior y el nuevo) |
| `create(trx, rows)` | `price-lists` | Suma `kind` (`service` de la lista propia), `own`, el IVA y el precio de un servicio |
| `linkSuppliers`, `setListedWithStock`, `duplicates.findFor` | `price-lists`, `stock` | [catalog-c.md](catalog-c.md), § 10 |

### Los eventos, los puertos y los lugares

- **Publica** `catalog.products-merged`, `catalog.product-split` (con `supplierId`),
  `catalog.products-discontinued { ids, discontinued }` (en E2, con Stock) y `catalog.unit-changed
  { productId, from, to }` al cambiar la unidad (arquitectura, «Los eventos»), sin factor: nada se convierte
  (§ 14). Su «Deshacer» es el mismo evento al revés.
- **Pide** `StockReader.levelsOf(ids)` (lo llena `stock`) y `SupplierItems.of(ids)` (lo llena
  `price-lists`), con su valor de reemplazo: sin stock, la columna no está; sin proveedores, la ficha no
  los muestra y unir no se ofrece.
- **Ofrece el lugar** `catalog.product-sheet`: `stock` (el stock, el mínimo, el sector, «Hay N»),
  `purchases` («viene de a N» y los pedidos), `stock-counts` (el último conteo) y `price-lists` (los
  proveedores, las ofertas y el costo en dólares) ponen ahí su tarjeta, cada una con su `need`.

### La lista y la ficha

`ProductRow` suma `kind`, `own`, `stock` (de `StockReader`: la cantidad con su unidad, «sin contar», o
nada en un servicio o un combo), `discontinuedListed` (el dado de baja que sigue apareciendo, 07 · R9.2),
`offerEndsOn` y, en la ficha, los componentes de un combo con su precio. «Así se calcula» suma los pasos
de la oferta y de la cotización (07 · R9.8, R9.9) y, en un combo, la suma de sus componentes. Un servicio
no tiene costo, margen, stock ni «Así se calcula» (07 · R9.7).

### Las tareas que suma

1. La auditoría como registro (su `shownWith` lo pone la tarea 2 de [audit-log.md](audit-log.md), § 14.10), el
   menú y las rutas con `need` (los permisos, del catálogo de la base). Depende de la tarea de los
   permisos de E1a.
2. `forSale`, `namesOf`, `costOf` y `resolve` en la fachada (entrega E5, con Vender), con la migración
   `008-for-sale` ([catalog-c.md](catalog-c.md), § 2). Lo que les suma la etapa c (la unidad, el lote, los
   combos) está en la tarea 12 de [catalog-c.md](catalog-c.md). Depende de 1.
3. `unit-changed` publicado al cambiar la unidad y al deshacerlo. Depende de 1.
4. El lugar `catalog.product-sheet` y los puertos con su valor de reemplazo; `StockReader` se declara acá
   una sola vez, y `stock` (E2) solo lo llena. Depende de 1.
5. Lo de [catalog-c.md](catalog-c.md) y [price-lists-c.md](price-lists-c.md), § 14.

## 14. Lo que decidió Carlos

1. **Cambiar la unidad de un producto con stock** (07 · R1.4, 09 · R9.1) se puede: el stock queda «sin
   contar» y lo abierto (pedidos a proveedores, pedidos de clientes, conteos) conserva su número, marcado «en
   la unidad anterior» para que alguien lo corrija. `catalog.unit-changed` no lleva factor: nada se convierte
   (arquitectura, «Los eventos»).
