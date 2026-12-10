# Diseño técnico · 08 · Listas de precios (`price-lists`), etapa c: PDF, ofertas, lista propia, combos y dólares

Implementa la etapa c del [capítulo 08](../../chapters/08-price-lists/rules.md): los PDF (R12), las
ofertas (R13), la lista propia (R14), las listas en dólares (R15), lo que suman a Quién hizo qué y a las
anomalías (R16) y lo que ve cada rol (R17.4 a R17.6), con los escenarios E127 a E168, E184 y E185. Suma lo
que estas reglas piden de otros capítulos: el proveedor en uso (07 · R10, E83 a E90), los combos, los
productos propios y los servicios del catálogo (07 · R9.6, R9.7; 10 · R7, E093, E094, E097 a E100), los
dólares (10 · R7.9 a R7.12, E102 a E108) y la cotización en Administración (06 · R14). Las pantallas son la
7 y la 8 de [08](../../chapters/08-price-lists/screens.md), lo que suman a las pantallas 1 a 5 (pantalla
9) y a Administración (pantalla 10), y el combo en Catálogo → Productos ([07](../../chapters/07-catalog/screens.md)),
con la maqueta 1.5.

Se apoya en la etapa a ([price-lists.md](price-lists.md)) y en el catálogo ([catalog.md](catalog.md)).
Las decisiones nuevas: el texto de un PDF ([ADR-062](../adr/ADR-062-pdf-text.md)), el proveedor en uso y
el costo efectivo ([ADR-063](../adr/ADR-063-preferred-supplier-in-price-lists.md)), la pasada de cada día
([ADR-065](../adr/ADR-065-business-day-pass.md)) y la historia del precio
([ADR-061](../adr/ADR-061-price-history-from-audit.md)), por la causa que se anota en cada cambio.

## 1. La idea técnica

- **Un PDF se lee como una planilla** (ADR-062): cada página es una hoja y cada renglón una fila, así el
  lector, la comprobación y la IA ([price-lists-b.md](price-lists-b.md)) son los mismos.
- **Todo lo que cambia el costo de un artículo pasa por un solo lugar:** el **costo efectivo**
  (`price_lists.items.effective_cost`, ADR-063) es la cuenta de siempre (R3.3), menos la oferta vigente
  (el último descuento, R13.4) y, si está en dólares, por la cotización (R15.2). Lo ponen al día una
  lista, cómo cobra, una oferta, la cotización y la pasada de cada día; después, una sola sentencia elige
  el proveedor en uso de los productos tocados y `setCosts` le pasa al catálogo lo que cambió, con su
  causa.
- **La cuenta es una sola,** en `src/shared/pricing/cost.ts`, que ya devuelve los pasos de «Así se
  calcula» (07 · R9.9): suma el paso de la oferta y el de la cotización.
- **La lista propia es un proveedor más** (`suppliers.own`), con su lector de la instalación. Lo que trae
  marcado «Servicio» crea un servicio en el catálogo.
- **Los combos son del catálogo:** un producto `kind = 'bundle'` con sus componentes; su precio sale de
  los precios de venta de los componentes y se rehace en la misma transacción que cambia uno.
- **Lo que vence por fecha** (una oferta, un costo viejo, la cotización sin cambiar) lo resuelve una
  pasada al cambiar el día del negocio (ADR-065).

## 2. Entidades

### En `price_lists` (migración `009-offers-dollars`)

Las migraciones de `price_lists` van en el orden en que se aplican (las anteriores: `006-supplier-tax-id` en
E1b, `007-own` con compras en E9 y `008-ai-readers` en la etapa b). Dos columnas de esta etapa nacen antes,
porque las usan antes, y esta migración no las vuelve a crear:

| Tabla · columna | Tipo | Para qué |
|---|---|---|
| `suppliers.own` | `boolean`, `not null`, `false`; único parcial `where own` | La lista propia (R14.1). **Migración `007-own`**, con compras (`ownProductIds`, 11 · E170, 08 · E168). La fila «Lista propia» la crea esta migración |
| `suppliers.tax_id` | `text`, `null` | El CUIT, 11 números (R2.1, E169). **Migración `006-supplier-tax-id`** ([price-lists.md](price-lists.md), § 14, tarea 2) |
| `suppliers.terms.currency` | `'ARS' \| 'USD'`, de arranque `ARS` | En qué moneda manda la lista (R15.1) |
| `list_rows.currency`, `items.currency` | `text`, `not null`, `ARS` | La moneda de la fila: la de la columna de la planilla o la del proveedor (R15.1, E152) |
| `list_rows.offer_percent`, `list_rows.offer_ends_on` | `integer`, `date` | La oferta que trae la fila (R13.2, E161) |
| `list_rows.service`, `items.service` | `boolean` | Marcado «Servicio» en la lista propia (R14.5) |
| `items.cost` | Sin cambio de tipo | El costo en la moneda del artículo, en millonésimos (de peso o de dólar) |
| `items.effective_cost` | `bigint`, `null` | En millonésimos de peso: con la oferta y la cotización; `null` si está en dólares sin cotización (R15.4) |
| `items.offer_id` | `uuid`, `null` | La oferta que lo toca ahora |
| `items.vat` | `integer`, `null` | El IVA de la fila de la lista propia (R14.5) |

### `price_lists.offers` (migración `009-offers-dollars`)

| Columna | Tipo | Para qué |
|---|---|---|
| `id` | `uuid`, clave | UUID v7 |
| `supplier_id` | `uuid`, `not null` | De qué proveedor (nunca la lista propia, R14.7) |
| `supplier_code` | `text`, `null` | Para un producto: el código del artículo |
| `brand_key` | `text`, `null` | Para una marca: `searchKey(brand)` (R13.8); `brand` como se escribió |
| `percent` | `integer`, `not null` | En centésimos, de 1 a 9.999 (R13.1, E141) |
| `ends_on` | `date`, `null` | Hasta el final de ese día, en la zona del negocio; `null` en una de lista sin fecha (R13.3) |
| `source` | `text`, `not null` | `list` o `manual` |
| `list_id` | `uuid`, `null` | La lista que la trajo |
| `created_at`, `created_by` | | Cuándo se cargó: decide cuál manda (R13.16) |
| `ended_at`, `ended_reason` | | `expired`, `cancelled`, `replaced` (otra la reemplazó, E167) o `next-list` (E137, E160) |
| `version` | `integer`, `not null` | Cambiar o anular manda la que vio |

- **Un `check`:** o `supplier_code` o `brand_key`, uno de los dos.
- **Índice único parcial** `(supplier_id, supplier_code) where ended_at is null and supplier_code is not
  null`, y el de la marca: una sola vigente por producto y una por marca, la última (R13.16).

### `price_lists.preferred` (migración `009-offers-dollars`)

| Columna | Tipo | Para qué |
|---|---|---|
| `product_id` | `uuid`, clave | El producto |
| `supplier_id`, `supplier_code` | `uuid`, `text` | El artículo elegido a mano (07 · R10.4) |
| `chosen_by`, `chosen_at` | | Quién y cuándo |

Se borra sola cuando ese artículo deja de traer el producto o su proveedor se da de baja (E88).

### `price_lists.exchange_rate` y `price_lists.daily` (migración `009-offers-dollars`)

- **`exchange_rate`:** una sola fila: `rate` (centavos de peso por dólar, mayor que 0, R15.3), `changed_at`,
  `changed_by`, `version`. Sin fila, no hay cotización (R15.4).
- **`daily`:** una fila, `done_on date`: el último día del negocio que pasó la pasada (ADR-065).

### En `catalog` (migración `012-bundles`)

Como en `price_lists`, dos columnas nacen antes y esta migración no las vuelve a crear (el orden de las
migraciones del catálogo está en [catalog-c.md](catalog-c.md), § 2):

| Tabla · columna | Tipo | Para qué |
|---|---|---|
| `products.kind` | `text`, `not null`, `product` | `product`, `service` o `bundle` (07 · R9.6, R9.7). **Migración `008-for-sale`**, con `forSale` (E5): vale siempre `product` hasta los combos |
| `products.own` | `boolean`, `not null`, `false` | Producto propio: de la lista propia (R14.4); no va a «Para comprar» (R14.7, E168). **Migración `009-own`**, con compras (E9) |
| `products.offer_ends_on` | `date`, `null` | Hasta cuándo dura la oferta de su costo en uso (07 · R9.8) |
| `products.regular_sale_cents` | `bigint`, `null` | El precio sin la oferta: lo muestra la copia sin conexión pasada la fecha (R13.12, E143) |
| `products.bundle_discount` | `integer`, `null` | El descuento de un combo, en centésimos, de 0 a 9.999 (10 · R7.3) |
| `bundle_components` | tabla | `bundle_id`, `component_id`, `quantity` (en centésimos de su unidad, [ADR-070](../adr/ADR-070-stock-quantities.md)), `position`; clave `(bundle_id, component_id)`, índice `(component_id)` |

- **El código de un combo** sale de una secuencia de la migración: «C1», «C2»… en `supplier_code`, sin
  proveedor (10 · R7.2).
- **Un servicio** tiene `sale_cents` tal como dice la lista, sin costo, margen ni redondeo, y `vat` el de
  la fila o 21 % (R14.5, E163).

## 3. API

Formas y errores en `src/shared/contracts/price-lists.ts` y `catalog.ts`. Todas piden sesión.

### Las ofertas (pantalla 7)

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/price-lists/suppliers/:id/offers` | Las vigentes y las terminadas, con a qué valen, porcentaje, hasta cuándo, de dónde, quién y cuántos productos tocan (R13.11) | `{ all: ['price-lists.costs', 'price-lists.formats'] }` | 2 |
| `POST /api/price-lists/suppliers/:id/offers/preview` | `{ target, percent, endsOn }`: cuántos productos quedan en oferta y si un producto ya tiene la de su marca (R13.6, R13.15) | `{ all: ['price-lists.load', 'price-lists.formats'] }` | 2 |
| `POST /api/price-lists/suppliers/:id/offers` | `{ id, target, percent, endsOn, expected }`: la carga (R13.6) | igual | 6 |
| `PATCH /api/price-lists/offers/:id` | `{ percent?, endsOn?, expected, version }` (R13.7) | igual | 6 |
| `POST /api/price-lists/offers/:id/cancel` | `{ expected, version }`: la anula (R13.7, E139) | igual | 6 |

- **`target`:** `{ code }` (un artículo del proveedor) o `{ brand }`.
- **Los rechazos, en el lugar:** `422 percent-invalid` (0, 100 o más, más de dos decimales, E141);
  `422 ends-on-required`, `422 ends-on-past` (E134); `422 own-list` (R14.7); `409 offer-ended` (una
  terminada no se cambia); `409 count-changed` con el número nuevo, si cambió desde la vista previa; `409
  list-applying` si una lista del proveedor se está aplicando. Sin permiso, el `403` de la plataforma sin
  cambiar nada (E142).

### La lista propia (pantalla 8)

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/price-lists/own/template` | La planilla modelo vacía, `.xlsx` (R14.3) | `{ all: ['price-lists.load', 'price-lists.own'] }` | 0 |

- **Subirla** es la subida de siempre a ese proveedor, que además pide `price-lists.own` (E148, R17.6).
  `GET /api/price-lists/suppliers` no la muestra sin `price-lists.own`.

### Los dólares y la cotización

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/price-lists/exchange-rate` | El valor, desde cuándo y quién (pantalla 10) | `price-lists.dollars` | 1 |
| `POST /api/price-lists/exchange-rate/preview` | `{ rate }`: cuántos precios cambian (R15.3) | `{ all: ['settings.change', 'price-lists.dollars'] }` | 2 |
| `PUT /api/price-lists/exchange-rate` | `{ rate, expected, version }`: la guarda y recalcula (R15.3) | igual | Una transacción, § 4 |

- `422 rate-invalid` (0, negativo, texto o más de dos decimales, E158); `409 count-changed`; sin permiso,
  `403` (E106, E157).
- **Cómo cobra** (ruta de la etapa a) suma `currency`; cambiarla pide además `price-lists.dollars` (R17.5,
  E185), y vale lo de R3.5 (confirmar con cuántos precios cambian, R15.8).
- **Aplicar una lista** con artículos en dólares sin cotización contesta `409 no-exchange-rate` (R15.4,
  E154, E107); ver qué cambia trae `needsRate` para que la vista lo diga en el lugar del botón.

### Subir un PDF

- La subida de la etapa a acepta `application/pdf` si quien sube tiene `price-lists.formats`; si no,
  `415 not-a-sheet` (R17.4, E184). Con el mismo tamaño máximo (`413`, E131).
- Antes de crear la lista corre el trabajo corto `pdf-check` (ADR-062): `422 pdf-scanned { pages }`
  (E129, E162), y el archivo no se guarda.

### El proveedor en uso (07 · R10)

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `GET /api/price-lists/products/:id/suppliers` | La tarjeta de la ficha: cada proveedor con su código, su costo efectivo con su cuenta, la fecha de su lista y si es viejo, cuál está en uso, si es a mano y el más barato que cuenta (R10.1 a R10.4) | `price-lists.costs` | 3 |
| `POST /api/price-lists/products/:id/preferred` | `{ supplierId \| null, version }`: elige a mano, o `null` para «Volver al más barato» (R10.4, E86) | `{ all: ['catalog.margins', 'catalog.duplicates'] }` | 4 |

- La elección a mano tiene «Deshacer» (E86): la vista vuelve a mandar la de antes. Sin «Cambiar
  márgenes», `403` (E90).

### Los combos (Catálogo → Productos)

| Ruta | Qué | Permiso | Consultas |
|---|---|---|---|
| `POST /api/catalog/bundles` | `{ id, description, components: [{ productId, quantity }], discount }` (10 · R7.2) | `{ all: ['catalog.products', 'price-lists.own'] }` | 5 |
| `PATCH /api/catalog/bundles/:id` | Lo mismo, con `version` | igual | 5 |

- `422 component-is-bundle` (E100), `422 component-gone`, `422 quantity-invalid` (`parseQuantity` de
  `src/shared/quantity/`, ADR-070), `422 discount-invalid` (de 0 a menos de 100, con
  hasta dos decimales), `422 too-many-components` (más de 50, un tope técnico). Sin permiso, `403` (E099).
- El código de barras del combo, la foto y darlo de baja son las rutas de cualquier producto.

## 4. Las reglas

### El PDF (`reading/pdf.ts`, en el proceso lector)

- ADR-062. Un PDF sin lector no lo intenta el automático: va directo a la IA (R12.3, E128), con lo de
  [price-lists-b.md](price-lists-b.md). Con contraseña o dañado, «No se pudo leer» con su motivo y su
  anomalía (E130).

### La oferta de cada artículo (`rules/offers.ts`, sin tecnología)

- **Cuál le toca** (R13.15, R13.16, E159, E167): la vigente de su producto si hay; si no, la vigente de
  su marca. Cargar una para un producto o una marca termina la vigente del mismo destino (`replaced`): la
  última manda. Una de lista para un producto que tiene una a mano termina la a mano, y al revés.
- **Al aplicar una lista** (R13.3, R13.9, R13.10, E136 a E138, E160, E166): crea las ofertas que traen sus
  filas (`source: 'list'`); si la lista es completa, termina (`next-list`) las de listas anteriores de ese
  proveedor que esta no trae; si es de «Solo cambios», solo las de los productos que trae sin oferta. Las
  cargadas a mano siguen. Las de marca valen también para los artículos que la lista crea (E136).
- **Un precio de oferta en vez del porcentaje** (R13.2, E161): el lector devuelve `offerPrice`, que la
  comprobación exige escrito en la planilla; el porcentaje es `1 − oferta / lista`, redondeado a dos
  decimales.
- **Un servicio** no lleva oferta (R13.14): no tiene costo; una de marca lo saltea.
- **Cargar, cambiar o anular** es una transacción (E144): la oferta, el costo efectivo de los artículos
  que toca, la elección del proveedor en uso y `setCosts` con la causa `offer`. «Oferta grande» si el
  porcentaje supera el «para revisar» (R6.4, R13.13, E140).

### El costo efectivo (`rules/effective-cost.ts`, con `shared/pricing/cost.ts`)

- `effective = costOf(fila, cómo cobra) × (1 − oferta) × (cotización si es USD)`, cada paso en
  millonésimos y truncado, como la etapa a; sin cotización, `null` (R15.4).
- **Al ver qué cambia** (R15.5, E155): la comparación es en la moneda del artículo; un costo en dólares
  igual queda «igual», aunque la cotización haya cambiado.
- **La moneda de una fila** (R15.1, R15.6, E152, E153): la de su columna, si la planilla la trae
  (`$`, `ARS`, `PESOS` → pesos; `US$`, `U$S`, `USD`, `DOLARES` → dólares, sin acentos ni mayúsculas);
  otra, salteada «en otra moneda»; sin columna, la de cómo cobra el proveedor.

### El proveedor en uso (`rules/preferred.ts`, ADR-063)

- `pickSupplier` en `src/shared/pricing/preferred.ts`: el más barato por costo efectivo entre los que no
  son viejos (la fecha de su lista, más que los días del ajuste, 07 · R10.3; de arranque 90); si todos son
  viejos, el más barato de todos (E85); el elegido a mano, si sigue (E86, E87); sin costo efectivo (en
  dólares sin cotización) no cuenta, y si ninguno tiene, «sin costo» (R10.7).
- **Se vuelve a elegir** en la misma transacción que cambia lo que decide (R10.5): una lista aplicada,
  cómo cobra, una oferta, la cotización, unir y separar (eventos de `catalog`); los costos que se ponen
  viejos, en la pasada de cada día (E84).
- **A `setCosts`** va, de cada producto que cambió: el proveedor, el costo efectivo, la fecha de fin de su
  oferta, el costo sin la oferta (para el precio normal) y la causa (`list`, `offer`, `exchange-rate`,
  `preferred`, `merge`, `unmerge` o `stale`, ADR-061).

### La lista propia (`readers/own-list.js` y `rules/own.ts`)

- **La planilla modelo** (R14.3): una hoja con las columnas «Código», «Descripción», «Marca», «Precio»,
  «IVA», «Código de barras» y «Servicio», armada con SheetJS (`documents.sheet`). Su lector de la
  instalación la reconoce por el encabezado; otra planilla se lee como cualquiera.
- **Al aplicar** (R14.2, R14.4, R14.5, E146, E147, E163): un producto propio recibe su costo (en pesos, sin
  descuentos ni IVA de cómo cobra: el IVA de la fila o 21 %) y queda `own`; un servicio, `kind:
  'service'`, su precio de venta tal como está escrito y su IVA. Lo que una lista propia completa deja de
  traer se da de baja, como en cualquier lista (R7.4).
- **La lista propia no tiene** cómo cobra ni ofertas: las rutas lo rechazan (R14.7).

### Los dólares (`rules/exchange-rate.ts`)

- **Cambiar la cotización** (R15.3, E150, E151, E103 a E105): la vista previa cuenta los productos cuyo
  precio cambia; al guardar, en una transacción, con la cotización trabada: la nueva fila, el costo
  efectivo de cada artículo en dólares, la elección y `setCosts` con la causa `exchange-rate`. Si falla a
  mitad, no queda nada (E151). Si no cambia ninguno, se guarda sin preguntar.
- **«Cotización sin actualizar»** (R15.9, E156, E108): en la pasada de cada día, si hay artículos en
  dólares en uso y pasaron los días del ajuste (de arranque 7) desde `changed_at`, se abre; cargar una la
  cierra.

### Los combos (`catalog/rules/bundles.ts`, con `shared/pricing/bundle.ts`)

- **El precio** (10 · R7.3, E093, E094): la suma del precio de venta de cada componente por su cantidad,
  menos el descuento, redondeada para arriba al paso. «Así se calcula» muestra la cuenta.
- **Se rehace** en la misma transacción que cambia el precio de un componente: `setCosts`, el redondeo y
  el margen terminan con `rules/bundles.ts` sobre los combos de esos productos (por `component_id`).
- **Sin precio** (10 · R7.4, E097, E098): si un componente no tiene precio o está dado de baja, el combo
  queda sin precio y se abre la anomalía «Combo sin precio» (`catalog.combo-without-price`, del catálogo); se cierra sola al
  volver a tener precio.
- **No hay combos dentro de combos** (E100), ni se unen ni se separan (07 · R12.3). Al unir un componente,
  lo pasa el catálogo ([catalog-c.md](catalog-c.md), § 4, E294).

### La pasada de cada día (`daily.ts`, ADR-065)

Termina las ofertas vencidas (E133), pone al día los costos, vuelve a elegir con los costos que se
pusieron viejos (E84) y abre la anomalía de la cotización.

## 5. Eventos y auditoría

No publica eventos nuevos: el catálogo recibe los cambios por `setCosts`. Escucha los de `catalog`
(`products-merged`, `product-split`) para mover artículos y volver a elegir.

A Quién hizo qué (R16.1), grupo «Listas de precios»:

| Tipo | Texto | Con | `shownWith` |
|---|---|---|---|
| `offers.loaded` | «Cargó una oferta de 15 % para Bremen de <proveedor>» | El destino, el porcentaje, el fin y cuántos productos | El porcentaje, `price-lists.costs` |
| `offers.changed`, `offers.cancelled` | «Cambió…», «Anuló…» | Lo de antes y lo de después | igual |
| `offers.ended` | «Terminó la oferta de <proveedor>» | Por qué (vencida, la lista siguiente) | igual |
| `exchange-rate.changed` | «Cambió la cotización del dólar: 214 precios» | El valor anterior, el nuevo y cuántos precios (E104) | Los valores, `price-lists.dollars` |
| `bundles.created`, `bundles.changed` | «Armó el combo <combo>» | Los componentes, sus cantidades y el descuento; grupo «Catálogo» | — |

**Las anomalías** (R16.2), registradas en `src/shared/contracts/anomalies/price-lists.ts`:

| Tipo | Dice | Se cierra |
|---|---|---|
| `price-lists.big-offer` | «Oferta grande»: el proveedor, el porcentaje y cuántos productos | Al terminar o anularse |
| `price-lists.stale-exchange-rate` | «Cotización sin actualizar», desde cuándo | Al cargar una |

- **«Combo sin precio»** (`catalog.combo-without-price`, 10 · R7.4) es del catálogo, en
  `src/shared/contracts/anomalies/catalog.ts` ([catalog-c.md](catalog-c.md), § 10): la abre y la cierra
  `catalog` al rehacer el combo dentro de `setCosts`.
- **Elegir a mano el proveedor en uso** (`products.preferred-chosen`) lo anota `catalog` dentro de
  `setCosts` con la causa `preferred`: el grupo «Catálogo» tiene un solo dueño.

## 6. Conexiones

Todo `request`. Lo que cambia un precio llega a la búsqueda de los dispositivos como cualquier cambio de
precio (el índice del catálogo). La cotización se pide al abrir Administración.

## 7. Sin conexión

- **Nada se carga sin conexión** (R1.5): ofertas, cotización y combos se ven en gris (E07).
- **La copia para trabajar sin conexión** (15) trae, de cada producto, el precio, `offer_ends_on` y
  `regular_sale_cents`: pasada la fecha, el dispositivo muestra el precio normal (R13.12, E143). Nunca
  trae costos. Lo pide § 11 a G7.

## 8. Pantallas

La lógica en `src/app/modules/price-lists/` y `catalog/`, la vista en `src/app/views/v15/` (ADR-026).

| Pantalla | Modelo | Lo que espeja | Lo que queda local |
|---|---|---|---|
| Ofertas (pantalla 7) | `offers/useSupplierOffers.ts` | El formulario abierto y lo escrito; la vista previa con `useMirroredQuery` | — |
| La lista propia (pantalla 8) | `useSupplier` (etapa a) con `isOwn` | Lo mismo que un proveedor | — |
| La cotización (Administración, pantalla 10) | `exchange-rate/useExchangeRate.ts` | Lo escrito y la confirmación abierta | — |
| La tarjeta de proveedores (ficha) | `product-card/useProductSuppliers.ts` | — | El «Deshacer» de elegir a mano |
| El combo (Catálogo → Productos) | `catalog/bundles/useBundleEditor.ts` | Los componentes elegidos, cantidades y descuento | — |

- **`useSupplierOffers`** da las vigentes y las terminadas ya dichas en palabras, el destino (un producto
  con el buscador de sus productos, o una de sus marcas), el error en el lugar (E134, E141), el aviso de
  que manda la del producto (R13.15) y el texto del botón («Poner en oferta 37 productos»). Acciones:
  `preview()`, `confirm()`, `change(id)`, `cancel(id)`.
- **`useSupplier`** suma: `isOwn` (sin datos de contacto, cómo cobra, ofertas ni «Dar de baja»; con «Bajar
  la planilla modelo», que en el celular dice «Planilla modelo»), la moneda en cómo cobra (solo con
  `price-lists.dollars`, E185) y, en sus productos, «En oferta hasta» y los servicios con su precio.
- **`useExchangeRate`** da el valor, desde cuándo, lo escrito, el error en el lugar (E158) y la
  confirmación «Cambiar N precios». Vive en la fila de la cotización de Administración (lo pide § 11).
- **Ver qué cambia** (`useListReview`) suma cuántos vienen en oferta, los costos en dólares y en pesos y
  `needsRate`, con el acceso a cargarla para quien puede (pantalla 9).
- **`useProductSuppliers`** da cada proveedor con su costo (`{ cents, sensitive }`), si es viejo («Lista de
  hace 91 días»), «En uso», «Elegido a mano», el aviso del más barato y las acciones `choose(id)` y
  `backToCheapest()`. Va en el lugar `catalog.product-sheet`, con `need: 'price-lists.costs'`.
- **`useBundleEditor`** da los componentes con su precio, la cantidad con su unidad, el descuento, el
  precio que resulta (con `shared/pricing/bundle.ts`, igual que el servidor) y los errores en el lugar.

## 9. Seguridad

- **Qué datos toca:** costos, ofertas, la cotización y la composición de los combos. Ningún dato personal.
- **Quién puede cada cosa:** § 3. Las ofertas, `price-lists.load` y `price-lists.formats` (R1.2, R17.4); la
  cotización, `settings.change` y `price-lists.dollars`; la moneda, `price-lists.dollars`; la lista
  propia, `price-lists.own`; los combos, `catalog.products` y `price-lists.own`; elegir el proveedor en
  uso, `catalog.margins` y `catalog.duplicates` (07 · R4.3 y R17.2: la etapa c es de «Duplicados e
  historia»), como la ruta. Una oferta vigente baja el costo para todos aunque no se vea (R17.4).
- **Lo que entra de afuera:**
  - **El PDF:** `pdfjs-dist` fijo y sin evaluar código (ADR-062), solo en el proceso lector, con sus
    topes y 2.000 páginas como mucho; el texto que sale es una celda más.
  - **Lo que dicen las filas** (moneda, oferta, servicio): se validan con su esquema; un porcentaje o un
    precio de oferta que no está escrito no pasa la comprobación.
  - **Los números de un pedido** (porcentaje, fecha, cotización, cantidades, descuento): con su esquema,
    en enteros, sin decimales binarios.
- **Concurrencia:** ofertas, cotización y combos mandan su versión; la cotización se traba en su fila;
  una oferta espera, como mucho 5 s, a la lista que se está aplicando.
- **Abuso:** ofertas y cotización, 30 por minuto por persona; la vista previa, 60.
- **Secretos:** ninguno.
- **Auditoría:** § 5. Los porcentajes con `price-lists.costs`; la cotización con `price-lists.dollars`.

## 10. Lo que ofrezco

- **La fachada** (`price-lists/index.ts`):
  - `suppliers.of(productIds)`, en lote (un `uuid[]`): de cada producto, sus proveedores con su costo y sus
    datos de contacto, cuál está en uso y si es la lista propia (lo usa «Para comprar», 11, E168);
  - `dollarRate()`: la cotización y desde cuándo (lo cita Vender, 10 · R7.10);
  - el puerto `SupplierItems` del catálogo ([catalog-c.md](catalog-c.md), § 11).
- **Los permisos** `price-lists.formats` («Otros formatos y ofertas»), `price-lists.own` («Productos
  propios y combos») y `price-lists.dollars` («Productos en dólares»), en el grupo «Catálogo».
- **Los ajustes** (`settings/price-lists.ts`): `staleCostDays` («Días de un costo viejo», 1 a 3.650, de
  arranque 90, 06 · R14.4) y `exchangeRateDays` («Días sin cambiar la cotización», 1 a 365, de arranque 7,
  06 · R14.3), que cambia `settings.change`.
- **Las anomalías** de § 5 y la tarjeta de proveedores en `catalog.product-sheet`.

**Lo que me piden los demás diseños** (juntado en la 3d, T164):
- **Los proveedores en la fachada:** `suppliers.namesOf(ids)` con el teléfono, `suppliers.of(productIds)` en
  lote (el proveedor en uso y los demás con su costo y sus datos de contacto), `byTaxId`, `byName`,
  `create(trx, actor, { name })` (el alta con solo el nombre: junta el `quickCreate` de `purchases`),
  `setTaxIdIfMissing`, `sell`, `costsFrom`, `itemsByCode`, `ownProductIds`, `productIdsOf(supplierId)` y el
  proveedor en uso de `costSourceOf` ([la arquitectura](../architecture.md), «Las fachadas»).
- **Lleno `SupplierItems.of(productIds)`** del catálogo; escucho `catalog.products-merged` y
  `catalog.product-split`; paso la causa `preferred` a `setCosts` y el catálogo anota `products.preferred-chosen`; llamo a
  `duplicates.findFor` y a `linkSuppliers`; pongo la tarjeta de proveedores en `catalog.product-sheet`.
- **Mis dos tipos de anomalía** (`price-lists.unreadable`, `price-lists.skipped-rows`) en el registro, con el
  detalle de las filas salteadas en su tarjeta de `anomalies.action`.
- **La cotización** es un panel en `administration.panels`, con su vista previa y «Cambiar N precios», y
  `SettingConfirmations` para el redondeo y la cotización.
- **Mis usos de la IA** (`price-lists.readers`, `price-lists.chat`) con su modelo y su `maxTokens`, y el
  ajuste de los intentos en el grupo `ai` ([ai.md](ai.md), § 10).
- **El cambio de día** es `clock.onBusinessDay` ([ADR-033](../adr/ADR-033-shared-platform-pieces.md), [ADR-065](../adr/ADR-065-business-day-pass.md)).

## 11. Lo que pido a otros módulos

- **A `catalog`:** `kind`, `own`, la oferta, los combos y `setCosts`: resuelto en [catalog-c.md](catalog-c.md), § 10.
- **A `administration`:** la fila de la cotización: resuelto en [administration.md](administration.md), § 13.8
  (`administration.panels`).
- **A la plataforma:** `platform.dayChanged`: resuelto en el [ADR-033](../adr/ADR-033-shared-platform-pieces.md) como `clock.onBusinessDay`, que
  usan también la caja, `purchases`, `sales` y `stock-counts`.
- **A `offline` y `mobile-data.md`:** `offerEndsOn` y `regularSaleCents`: resuelto en [offline-b.md](offline-b.md), § 12.
- **A `purchases`:** no sugerir un producto `own`: resuelto en [purchases.md](purchases.md), § 12.
- **A `sales`:** el combo, los servicios y los pesos, probados allá: resuelto en [sales.md](sales.md), § 10.

## 12. Escenarios y pruebas

| Escenario | Dónde se prueba |
|---|---|
| E127 a E131, E162, E184 | Subir PDF de prueba armados por las pruebas (con texto, escaneado, mezclado, con contraseña, grande) |
| E132 a E142, E144, E159 a E161, E166, E167 | Las ofertas: la regla pura y las rutas, con la pasada de cada día con la fecha adelantada |
| E143 | Con la copia sin conexión de G7: el precio normal pasada la fecha |
| E145 a E148, E163 | La lista propia: la migración, la planilla modelo, aplicar y los permisos |
| E149 a E158, E185; 10 · E102 a E108 | Los dólares: la moneda de la fila, la cotización y su anomalía |
| E168 | En `purchases` (G6), con `suppliers.of` |
| 07 · E83 a E90 | El proveedor en uso, con `pickSupplier` pura y la tarjeta |
| 10 · E093, E094, E097 a E100, E294 | Los combos, en el catálogo |
| 10 · E095, E096, E101, E109 | En `sales` (G5) |

Sin pruebas de punta a punta nuevas.

## 13. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Listas de precios»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta |
|---|---|
| Leer un PDF de 100 páginas | Menos de 5 s en el proceso lector; `pdf-check`, menos de 2 s |
| Cargar una oferta de marca sobre 2.000 artículos | Una transacción, menos de 1 s |
| Cambiar la cotización con 20.000 artículos en dólares | Una transacción, menos de 3 s, de a 1.000 |
| La pasada de cada día | Menos de 10 s con 100.000 artículos, de a 1.000, sin frenar a nadie |
| Ver la tarjeta de proveedores | 3 consultas, menos de 50 ms |
| Rehacer los combos de un cambio de precio | Una consulta por tanda, por `component_id` |

## 14. Tareas

1. Los contratos: ajustes, anomalías, rutas y la auditoría. Depende de la tarea de los permisos
   de E1a.
2. Las migraciones `009-offers-dollars` y `012-bundles`, sin las columnas que nacieron antes (§ 2); la lista
   propia creada. Depende de 1.
3. `cost.ts` con la oferta y la cotización, `preferred.ts` y `bundle.ts`, puros, con sus pruebas.
4. El costo efectivo, la elección y `setCosts` con la causa (ADR-063). Depende de 2 y 3 y de la tarea 7 de
   [catalog-c.md](catalog-c.md).
5. El PDF en el proceso lector (ADR-062). Depende de la etapa a.
6. Las ofertas (R13). Depende de 4.
7. La lista propia y los servicios (R14). Depende de 4.
8. Los dólares y la cotización (R15). Depende de 4.
9. La pasada de cada día (ADR-065). Depende de 6 y 8.
10. Los combos en el catálogo (10 · R7). Depende de 2 y 3.
11. La aplicación: ofertas, la lista propia, la cotización, la tarjeta de proveedores y el combo, en la 1.5.
    Depende de 6 a 10.

**Tarea 12, lo que piden los demás diseños** (va después de las tareas de arriba que toca), partida por entrega (§ 10):

- **E2, porque los fallados de Stock las usan:** las funciones de proveedores de la fachada: `suppliers.namesOf`
  con el teléfono, `suppliers.of(productIds)` en lote, `byName`, `setTaxIdIfMissing`, `sell`, `costsFrom`,
  `itemsByCode`, `productIdsOf(supplierId)` y el proveedor en uso de `costSourceOf`. `create(trx, actor, { name
  })` y `byTaxId` ya los hace la tarea 2 de [price-lists.md](price-lists.md), § 14 (E1b). Pruebas: 11 · E32 y
  11 · R2.5 (E17) con `sell` e `itemsByCode`.
- **E9, con compras:** `ownProductIds`, con las migraciones `007-own` (`suppliers.own`) y `009-own` del catálogo
  (`products.own`). Prueba: 11 · E170 y 08 · E168 con un producto propio armado por la prueba.
- **07 c:** `SupplierItems.of`.
- **08 c:** el panel de la cotización.
- **No van acá:** los tipos de anomalía `price-lists.unreadable` y `price-lists.skipped-rows` con su tarjeta
  ([anomalies.md](anomalies.md), § 12, tarea 5) y los usos de la IA ([price-lists-b.md](price-lists-b.md), § 14,
  tarea 1).

## 15. Lo que decidió Carlos

1. **El IVA de un combo** con componentes de distinto IVA: cada parte del precio lleva el IVA de su
   componente, prorrateado.
2. **Sin «Productos propios y combos»** no se ven los combos, los servicios ni los productos propios en
   ningún lado (10 · R20.4); se corrige 08 · R14.6.
3. **«Cotización sin actualizar»** se abre al cumplir los días del ajuste. La anomalía de 10 · E108 y de 08 ·
   E156 es de 7 días en los dos.
4. **Los combos** piden `catalog.products` y «Productos propios y combos», los dos.
