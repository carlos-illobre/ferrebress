# Revisión de performance (3b)

Revisión del diseño técnico entero buscando cómo bajar al mínimo los datos que viajan y el tiempo de
respuesta (constitución, «Las etapas del proyecto», fila 3b): la [arquitectura](architecture.md), los
[ADR](adr/README.md), el [plan del diseño](design-plan.md), [los datos del celular](mobile-data.md) y
los diseños de [`modules/`](modules/README.md), con más detalle los nuevos de los grupos G1 a G7. Las
reglas se leyeron en `docs/chapters/` y en los capítulos de Zócalo donde un diseño las nombra.

**Gravedad:** «Frena» = con el diseño como está, una meta de un camino caliente no se cumple, o el
celular baja varias veces más de lo necesario; se corrige en la 3d antes de programar. «Mejora» =
conviene, es barata, pero el diseño anda sin ella.

**Lo que esta revisión fija:** las metas de cada pantalla (al final). Los diseños las copian en su
sección «Metas de performance» en la 3d; donde una meta de un diseño difiere de la de esta página, vale
esta.

## La escala y cómo se miden las metas

Lo que dice «Escala» en la arquitectura, con los números que los diseños usan para medir:

| Qué | Con qué se mide |
|---|---|
| Productos | 100.000 activos (las metas); el tope de 200.000 para la memoria |
| Ventas | 300 por día, unos 3,3 renglones cada una; 5 años guardados (unos 550.000 ventas y 1,8 millones de renglones) |
| Clientes | 10.000, 3.000 activos; 200.000 movimientos de cuenta |
| Listas de precios | 20 proveedores, de 5.000 a 10.000 artículos cada uno, una lista por semana |
| Personas a la vez | De 3 a 5: una o dos vendiendo, una cargando o mirando números |
| El servidor | La máquina de [ADR-014](adr/ADR-014-hosting-and-deployment.md) (ARM, hasta 4 CPU y 24 GB), con pruebas y producción en la misma |
| El celular | Gama media, con datos móviles (de 80 a 150 ms de ida y vuelta) o el Wi-Fi del local |

- **Consultas:** las sentencias SQL que hace el pedido, sin contar abrir y confirmar la transacción ni
  la tanda de Quién hizo qué. Las cuenta `queries.test.ts` de cada módulo en `pnpm check`.
- **Tiempo en el servidor:** p95 desde que llega el pedido hasta que sale la respuesta, con los datos de
  la escala, en `pnpm perf`. Los diseños de `documents` y `processes` dicen «en la notebook del local»:
  lo del servidor se mide en el servidor (o en una máquina ARM igual en `pnpm perf`); lo de la notebook
  y el celular es solo lo que corre en el dispositivo.
- **Bytes:** lo que viaja **comprimido** (Caddy comprime con zstd o gzip), sin las cabeceras. Donde un
  diseño dio el tamaño sin comprimir, la tabla de metas lo corrige.
- **El proceso principal:** ningún trabajo sin esperas (armar, ordenar, recalcular) dura más de **20 ms
  seguidos**; lo que tarda más se parte en tandas que ceden el turno, o va a `platform/workers/` (F3, F7).

## Resumen

| # | Hallazgo | Dónde | Gravedad |
|---|---|---|---|
| F1 | La copia sin conexión viaja sin comprimir: Caddy comprime solo `application/json` | [offline-b.md](modules/offline-b.md), `deploy/Caddyfile` | Frena |
| F2 | Recalcular una cubeta de la copia pide sus filas por `hash(id) mod N`, que no tiene índice | [ADR-105](adr/ADR-105-offline-copy-buckets.md), [offline-b.md](modules/offline-b.md) § 7.5 | Frena |
| F3 | Los PDF y las planillas se arman en el proceso principal: hasta 1 s sin atender a nadie | [ADR-029](adr/ADR-029-documents.md), [documents.md](modules/documents.md) | Frena |
| F4 | «Cómo va el negocio» suma todos los renglones de cada rango en cada pedido, y el ranking lo repite por página | [business-overview.md](modules/business-overview.md), [sales.md](modules/sales.md) § 10 | Frena |
| F5 | Las fotos de los productos se sirven con `no-store`: cada sesión las vuelve a bajar | [catalog-photo.md](modules/catalog-photo.md), [mobile-data.md](mobile-data.md) | Frena |
| F6 | La cola del índice del catálogo lee los productos de a uno: 10.000 consultas después de una lista | [catalog.md](modules/catalog.md) § 5 | Frena |
| F7 | Tandas de 120 ms en el proceso principal, contra una meta de 120 ms para cobrar | [catalog.md](modules/catalog.md) § 5, [catalog-c.md](modules/catalog-c.md), [ADR-022](adr/ADR-022-catalog-search.md) | Frena |
| M1 | La hora del servidor dentro de `X-Ferrebress` impide que HTTP/2 reuse la cabecera | [sign-in.md](modules/sign-in.md), [ADR-033](adr/ADR-033-shared-platform-pieces.md) | Mejora |
| M2 | Fachadas que reciben «todos los identificadores» (100.000 a 200.000) | `sales.unitsSold`, `catalog.costOf`, `catalog.describe`, `price-lists.suppliers.of` | Mejora |
| M3 | Dos consultas por cosa: `customerOrders.arrived` y `anomalies.open` de a una | [sales-quotes-orders.md](modules/sales-quotes-orders.md), [anomalies.md](modules/anomalies.md), [purchases.md](modules/purchases.md) | Mejora |
| M4 | Leer un código en Vender son dos idas y vueltas | [sales.md](modules/sales.md) § 7 | Mejora |
| M5 | Las búsquedas mientras se escribe fuera del catálogo no dicen su espera | [customers.md](modules/customers.md), [sales.md](modules/sales.md) | Mejora |
| M6 | Conexiones de la base tomadas mientras se le manda a un cliente lento; sin tamaño del grupo | [offline-b.md](modules/offline-b.md), arquitectura | Mejora |
| M7 | Aplicar una lista: la meta de 30 s deja la transacción trabando productos más de lo necesario | [price-lists.md](modules/price-lists.md) § 11 | Mejora |
| M8 | Lo hecho sin conexión sube de a un pedido por comando | [offline-b.md](modules/offline-b.md) § 7.1 | Mejora |
| M9 | El borrador de un proceso sube entero en cada toque | [processes.md](modules/processes.md) | Mejora |
| M10 | La foto del producto sube entera (de 3 a 6 MB) | [catalog-photo.md](modules/catalog-photo.md) | Mejora |
| M11 | Los enlaces de una factura vuelven a armar el PDF cada vez que se abren | [documents.md](modules/documents.md) | Mejora |
| M12 | `mobile-data.md` no tiene todos los pedidos automáticos de los diseños nuevos | [mobile-data.md](mobile-data.md) | Mejora |
| M13 | El combo guarda su costo solo dentro de `components` | [sales.md](modules/sales.md) § 2 | Mejora |
| M14 | Lo que se arma al arrancar va en fila | arquitectura, «Escala» | Mejora |

## Lo que frena

### F1. La copia sin conexión viaja sin comprimir

**Dónde:** [offline-b.md](modules/offline-b.md) § 3 y § 11, [ADR-105](adr/ADR-105-offline-copy-buckets.md),
`deploy/Caddyfile` (`handle /api/*`).

**El problema:** `POST /api/offline/copy` contesta las cubetas «como flujo de líneas JSON», que es
`application/x-ndjson`. El `encode` de Caddy para `/api/*` comprime solo lo que coincide con
`application/json*`, a propósito (el canal SSE no se comprime). La meta de la copia, «unos 5 MB
comprimida», en la práctica serían unos 15 MB sin comprimir con 100.000 productos, y lo que dice
`dryRun` no sería lo que se paga. Es lo más grande que baja la aplicación.

**La propuesta:**
- Sumar `application/x-ndjson` al `match` del `encode` de `/api/*` (el flujo sigue mostrando el avance:
  con `flush_interval -1` Caddy manda cada pedazo comprimido apenas lo tiene). La ruta pone ese tipo, no
  `application/json`, para no confundirlo con un JSON entero.
- `dryRun` cuenta los bytes **comprimidos**: el servidor guarda, junto a la huella de cada cubeta, cuánto
  pesó comprimida la última vez que la mandó (se calcula al mandarla, no al cambiar); una cubeta que
  nunca se mandó se estima con lo que pesa sin comprimir dividido 3.
- Una prueba de `pnpm headers` (ya controla cabeceras) pide la copia con `Accept-Encoding: gzip` y mira
  que vuelva comprimida.

### F2. Recalcular una cubeta no tiene cómo encontrar sus filas

**Dónde:** [ADR-105](adr/ADR-105-offline-copy-buckets.md), [offline-b.md](modules/offline-b.md) § 7.5.

**El problema:** cada evento de `changedBy` «recalcula las cubetas de esos ids», y la huella de una
cubeta es la de sus filas. Para leer las 400 filas de una cubeta hay que saber cuáles son: la cubeta es
`hash(id) mod 256`, que no está en ninguna tabla ni tiene índice. Escrito así, se resuelve con una
consulta que recorre los 100.000 productos por cada cubeta tocada; una lista de 5.000 productos toca
casi las 256 (256 recorridos enteros). Servir la copia tiene el mismo problema: «las filas de estas
cubetas».

**La propuesta**, sin tocar las tablas de los módulos (lo que ADR-105 quiere conservar):
- **Una huella por fila en la memoria** de `offline`: `Map<id, huella de 8 bytes>` por parte. La huella
  de una cubeta es la **suma** (módulo 2⁶⁴) de las huellas de sus filas: no depende del orden y se pone
  al día con lo que cambió.
- **Un evento** trae sus ids: `rows(db, ids)` lee **solo esas filas** en una consulta (`id = any($1)`), y
  cada cubeta resta la huella vieja y suma la nueva; un id que no volvió es un borrado (resta y sale del
  mapa). Una consulta por evento, sin importar cuántas cubetas toque.
- **Bajar:** los ids de las cubetas pedidas salen del mapa; `rows(db, ids)` en tandas de 2.000.
- Memoria: unos 10 MB con 100.000 productos (el mapa con sus claves), en vez de 8 bytes por cubeta. Se
  suma a la tabla de memoria (abajo).
- ADR-105 dice «cada evento recalcula las cubetas de los ids que trae»: cambia a «pone al día las
  huellas de esas filas».

### F3. Los PDF y las planillas, en el proceso principal

**Dónde:** [ADR-029](adr/ADR-029-documents.md), [documents.md](modules/documents.md) § 9, arquitectura
(«Escala», último párrafo), [stock-counts.md](modules/stock-counts.md), [processes.md](modules/processes.md),
[business-overview.md](modules/business-overview.md) (las planillas).

**El problema:** pdfmake y SheetJS arman todo sin esperas. Las metas de `documents` admiten 500 ms para un
PDF de diez páginas y 1 s y 50 MB para una planilla de 10.000 filas, **en el proceso que atiende a todos**:
mientras Carlos baja la planilla del ranking o un resumen de cuenta, el mostrador no cobra (la meta de
cobrar es 120 ms). Con unas pocas personas no es raro: la planilla se pide justamente con el local
abierto. La arquitectura deja pasarlos a los procesos «si la meta no se cumple», pero la meta que los
deja en el principal ya es la que choca.

**La propuesta:** **todo documento se arma en `platform/workers/`** desde la primera entrega, con un
solo camino (KISS): un proceso que se reusa (pdfmake y sus letras cargados una vez), con tope de memoria
(256 MB) y de tiempo (10 s), como el que achica las fotos. El proceso principal reúne los datos
(las consultas siguen en el servidor), le pasa el `DocumentModel` ya tapado y manda lo que vuelve como
flujo. Lo que agrega pasar por el proceso, unos 5 ms. Las metas de abajo son de ese proceso.

### F4. «Cómo va el negocio» con años de datos

**Dónde:** [business-overview.md](modules/business-overview.md) § 2, § 4.3, § 4.5 y § 9;
[sales.md](modules/sales.md) § 10 (`report`, `ranking`, `lastSoldAt`); arquitectura, «Los datos» (el
resumen por día que esta revisión puede pedir).

**El problema:**
- `sales.report(ranges, parts)` suma en cada pedido los renglones de los tres rangos (lo vendido sin
  IVA, el costo, lo vendido sin costo, por medio, por persona, por día de la semana y por hora). «Este
  año» con su comparación son unos 730.000 renglones; un rango de 3 años con «los mismos días justo
  antes» y «el año pasado» abarca 6 años: unos 2 millones, que superan la meta y crecen con cada año
  guardado (no se borra nada). Cada vuelta a una pestaña vuelve a sumar (R9.5).
- `sales.ranking(range, { after, limit: 50 })` ordena por un total: cada página vuelve a sumar el rango
  entero para saltear las anteriores.
- `sales.lastSoldAt(ids)` con los 100.000 productos con stock es «la última venta de cada producto» sobre
  toda la historia: el índice `(product_id, sale_id)` sirve para uno, no para 100.000 a la vez.

**La propuesta:**
1. **Un resumen por día cerrado** en el esquema propio, el que ya prevé la arquitectura:
   `business_overview.sales_days (business_day date pk, rules_version int, data jsonb)`, donde `data` es la
   fila de ese día de `sales.report` (que ya contesta «por día»), con los repartos por medio, persona y
   hora. No es una copia de datos ajenos: es lo que la fachada contestó, guardado.
   - **Qué días:** solo los anteriores al día del negocio de hoy. Hoy y el día de corte de cada
     comparación «hasta la misma hora» (R10.2: ayer hasta esta hora, el mismo día del mes pasado) se piden
     en vivo, como hoy: como mucho tres días.
   - **Cómo se llena:** al leer, los días del rango que faltan se piden en una sola llamada a
     `sales.report` agrupada por día y se guardan; no hace falta tarea programada.
   - **Cuándo se borra un día:** `sales` publica `sales.day-changed { businessDay }` en la transacción de
     cualquier escritura que toque una venta de un día anterior a hoy (llega sin conexión, se anula,
     se corrige o se cambia; una devolución cuenta el día en que se devuelve y no lo publica).
     `business-overview` lo escucha y borra esa fila en la misma transacción. Si cambian las reglas de
     qué cuenta, `rules_version` sube y las filas viejas se ignoran.
   - Con esto «este año» y un rango de 3 años leen unas 1.100 filas: menos de 300 ms sin avance.
2. **El ranking, una vez por búsqueda:** la primera página suma el rango entero en una consulta y deja el
   resultado ordenado (identificador y tres números) 1 minuto por sesión en la memoria, como la búsqueda
   del catálogo; `after` es la posición en él. La planilla del ranking sale del mismo resultado.
3. **«Lo que no rota»:** el orden sale de la memoria (lo contado de `stock` por el costo de `catalog`) menos
   los productos vendidos en los últimos `slowMoverDays` (una consulta por el índice de día,
   `sales.soldSince(day)`, que devuelve solo los vendidos); `lastSoldAt` se pide solo para los 50 de la
   página, por el índice `(product_id, sale_id)` con `limit 1` por producto (`lateral`).

### F5. Las fotos de los productos se vuelven a bajar en cada sesión

**Dónde:** [catalog-photo.md](modules/catalog-photo.md) § 3 y § 9, [mobile-data.md](mobile-data.md)
(«Con el espejo…»), [offline-b.md](modules/offline-b.md) § 7.5 («Las fotos»).

**El problema:** `GET /api/catalog/photos/:sha` sale con el `no-store` que la plataforma pone en todo
`/api`, y la aplicación las guarda solo en un mapa en la memoria de la pestaña. Cada vez que se abre la
aplicación, una página de 50 vuelve a bajar unos 400 KB; el celular que sigue a la computadora, unos 15 MB
cada 100 productos recorridos. Además `offline-b` cuenta con que «la pantalla sin conexión muestra la que
el navegador ya tenía guardada», que con `no-store` nunca pasa.

**La propuesta:** la foto se nombra por su huella: **nunca cambia**. Esa ruta sale con `Cache-Control:
private, max-age=31536000, immutable` en vez de `no-store` (sigue pidiendo la sesión para bajarla; lo
guardado es de ese navegador). `useImage` la pide con `fetch` normal, que usa lo guardado. Una foto de un
producto no es un dato personal ni un importe; igual, lo confirma la revisión de seguridad (3c).
En `mobile-data.md`, la foto de la ficha pesa 60 KB como mucho, no 150 KB: recorrer 100 productos en
espejo baja unos 6 MB **la primera vez** y nada las siguientes.

### F6. La cola del índice lee los productos de a uno

**Dónde:** [catalog.md](modules/catalog.md) § 5 («Al confirmar… La cola los lee de la base de a uno y en
orden»).

**El problema:** después de aplicar una lista de 10.000 artículos, la cola hace 10.000 consultas de un
producto, una detrás de otra: unos 5 a 10 s ocupando una conexión de la base, la lista nueva tarda en
verse en la búsqueda y en la copia sin conexión, y lo mismo pasa con la cotización (20.000) y la pasada de
cada día.

**La propuesta:** la cola junta los ids (sin repetir) y los lee **en tandas de 1.000** (`id = any($1)`).
El «en orden, así ninguno pisa a otro más nuevo» se cumple igual: cada tanda se lee después de confirmar
la transacción que la puso en la cola, así que trae lo último confirmado; si un id vuelve a la cola
mientras se lee su tanda, se vuelve a leer en la siguiente. Una lista de 10.000: 10 consultas.

### F7. Tandas de 120 ms contra una meta de 120 ms

**Dónde:** [catalog.md](modules/catalog.md) § 5 (rearmar el índice «de a 5.000 productos, lo más largo
sin ceder unos 120 ms»), [catalog-c.md](modules/catalog-c.md) § 13 (los candidatos para Claude, «cada
tanda, menos de 120 ms seguidos», durante 25 minutos), [ADR-022](adr/ADR-022-catalog-search.md).

**El problema:** mientras corre una de esas tandas, un pedido que llega espera hasta que termina. Cobrar
tiene una meta de 120 ms: una tanda en el medio la duplica, y la búsqueda de candidatos para Claude puede
estar 25 minutos así.

**La propuesta:** un tope único de **20 ms por tanda** para todo lo que corre en segundo plano en el
proceso principal, con una sola función de la plataforma (`platform/yielding.ts`: «seguí mientras no
pasen 20 ms, después cedé el turno con `setImmediate`»), que usan el índice del catálogo (tandas de unos
1.000 productos), los candidatos de duplicados, las cubetas de la copia (F2), las letras A, B y C
([ADR-074](adr/ADR-074-abc-classes-computed.md)) y la pasada de cada día de las listas. El tiempo total no
cambia; lo que espera un pedido baja de 120 ms a 20 ms.

## Mejoras

### M1. La hora del servidor, en su propia cabecera

[sign-in.md](modules/sign-in.md) § 4: `X-Ferrebress` lleva la versión, **la hora del servidor**, el ambiente y
los campos de cada módulo ([ADR-033](adr/ADR-033-shared-platform-pieces.md)). Con la hora adentro, la
cabecera es distinta en cada respuesta y HTTP/2 no la puede guardar en su tabla (HPACK): viajan sus
100 a 150 bytes cada vez. **Propuesta:** la hora va en `X-Ferrebress-Time`; `X-Ferrebress` queda igual
mientras no cambie nada, y sus campos van siempre en el mismo orden. Una respuesta sin cambios lleva unos
pocos bytes de cabecera propia en vez de 150.

### M2. Las fachadas no reciben «todos»

- `sales.unitsSold(ids, since)` para las letras A, B y C se llama con los 200.000 productos; `catalog.costOf(ids)`,
  igual. **Propuesta:** `sales.unitsSold(since)` sin ids devuelve solo los vendidos (unos miles), y el costo
  se pide solo de esos: los que no se vendieron son C sin costo (16 · R7.1).
- `catalog.describe(ids)` y `price-lists.suppliers.of(ids)` para el dinero invertido: solo los productos con
  cantidad mayor que 0 (los demás no suman).
- Cuando una fachada recibe más de 100 ids, van como un solo parámetro `uuid[]` (`= any($1)`), nunca como una
  lista de parámetros. Va en la plantilla de [modules/README.md](modules/README.md).

### M3. Una sentencia, no una por cosa

- `customerOrders.arrived(trx, actor, lines)` ([sales-quotes-orders.md](modules/sales-quotes-orders.md) § 9):
  «2 + 1 por producto con pedidos» pasa a 3 fijas, con `unnest` de los productos llegados.
- `anomalies.open` es de a una; `purchases` abre una por renglón sin producto y una por producto en
  `void-zeroed-stock`. **Propuesta:** `open(trx, items[])` acepta una lista y la escribe en una sentencia
  (`insert … select from unnest … on conflict`); contar de nuevo sigue siendo una consulta después de
  confirmar.

### M4. Leer un código en Vender, una ida y vuelta

[sales.md](modules/sales.md) § 7: la lectura (lector de mostrador o cámara) busca el código con el
buscador del catálogo (página por clave) y después `POST /api/sales/products` completa el renglón: dos idas
y vueltas, 200 a 300 ms con datos móviles. **Propuesta:** `POST /api/sales/products` acepta `{ code }`, lo
resuelve con el código exacto del índice (en memoria) y contesta el producto listo para la venta: una ida y
vuelta, las mismas 3 consultas. Agregar desde la lista de resultados sigue como está (el renglón aparece
con lo que trajo la búsqueda).

### M5. Una sola forma de buscar mientras se escribe

El catálogo espera 150 ms quieto y el manual también; «Elegir en la venta» de clientes, los proveedores y los
buscadores de compras no dicen nada: con cada letra sale un pedido. **Propuesta:** una pieza común
`platform/view/typed-search.ts` (150 ms quieto, cancela el pedido anterior con `AbortController`, desde 2
letras) que usan todos. La búsqueda de clientes con `like` sobre `search_text` alcanza con 10.000 clientes
(unos 5 ms): **no hace falta `pg_trgm`**.

### M6. Las conexiones de la base

- `POST /api/offline/copy` manda unos 5 MB como flujo: si las filas salen de un cursor abierto, la conexión
  de la base queda tomada mientras el celular baja (con datos móviles, un minuto). **Propuesta:** cada tanda
  de cubetas se lee entera (unos 1.000 productos), se suelta la conexión y recién entonces se escribe al
  cliente, respetando que el cliente pueda recibir (`drain`).
- La arquitectura no dice el tamaño del grupo de conexiones. **Propuesta:** 10 por proceso (PostgreSQL
  admite 100 por defecto y hay dos ambientes), y lo largo de fondo (aplicar una lista, la pasada de cada día,
  buscar duplicados, recalcular el redondeo) como mucho 2 a la vez, en su propia cola: vender siempre
  encuentra conexión. Va en «Los datos».

### M7. Aplicar una lista, en menos tiempo que la regla

[price-lists.md](modules/price-lists.md) § 11: «Aplicar 10.000 filas, menos de 30 s» es el tope de la regla
(08 · R6.6). Con tandas de 1.000 y 4 sentencias por tanda, lo esperable es de 3 a 5 s; la transacción traba
los productos todo ese tiempo, y un cambio de margen sobre uno de ellos espera hasta 5 s y contesta `409
list-applying`. **Propuesta:** la meta del servidor es **menos de 8 s** para 10.000 (sin contar la cola del
índice y la copia, que van después de confirmar); los 30 s quedan como lo que promete la regla.

### M8. Lo hecho sin conexión, de a tandas

[offline-b.md](modules/offline-b.md) § 7.1: «de a uno, en orden». Una mañana de 40 ventas son 40 idas y
vueltas (de 4 a 12 s con datos móviles, y una conexión segura nueva si se cerró). **Propuesta:** `POST
/api/offline/commands` acepta hasta 20 comandos en orden; el servidor los aplica uno por uno, **cada uno en
su transacción** (las reglas no cambian), y contesta un resultado por cada uno; si uno da error del servidor,
para ahí y contesta los anteriores. La aplicación borra los que tienen resultado (R7.4). Es opcional: con
el Wi-Fi del local no se nota.

### M9. El borrador de un proceso

[processes.md](modules/processes.md) § 11: `PUT …/draft` sube el dibujo entero (hasta 40 KB) en cada toque.
**Propuesta:** como mucho un guardado en vuelo; los cambios que llegan mientras tanto se juntan y sale el
último, 1 s después del último toque o al salir del editor. Mover diez cajas seguidas es un pedido, no diez.

### M10. La foto del producto se achica antes de subir

[catalog-photo.md](modules/catalog-photo.md) § 9: «una foto de celular de 3 a 6 MB, por el Wi-Fi, de 1 a
3 s». El servidor la deja en 800 px. **Propuesta:** achicarla en el dispositivo a 1.600 px con
`platform/images/shrink.ts`, como hacen `tickets` y `purchases` (unos 400 KB); el servidor sigue
controlando el tipo y armando sus WebP. Diez veces menos para subir, y la foto pedida al celular
([catalog-photo-request.md](modules/catalog-photo-request.md)) también.

### M11. El enlace de una factura

`GET /d/:token` arma el documento cada vez. La factura y la nota de crédito salen solo de su `snapshot`, que
no cambia: **Propuesta:** su respuesta lleva `ETag` con la huella del `snapshot`; abrirla de nuevo (el
cliente, la vista previa de WhatsApp) contesta `304` sin armar nada. El resumen de cuenta, que cambia, no.

### M12. Lo que falta en «Los datos del celular»

[mobile-data.md](mobile-data.md) lleva la cuenta de cada pedido automático. Faltan o están viejos:
- **`GET /api/me/shortcuts`** cuando cambia el campo `k` ([keyboard-shortcuts.md](modules/keyboard-shortcuts.md)
  § 3): unos 3 KB comprimido, una vez por cambio.
- **Mejoras y errores** sigue en «Lo que suman las reglas que todavía no tienen diseño técnico», y
  [tickets.md](modules/tickets.md) ya tiene diseño: pasan a la tabla principal con su peso (el aviso, unos
  2 KB; la captura, unos 60 KB; cada foto, achicada).
- **La foto de la ficha** en espejo: 60 KB, no 150 KB, y una sola vez por dispositivo (F5).
- **La copia sin conexión** con su tamaño comprimido de verdad (F1).

### M13. El costo del combo, en su renglón

[sales.md](modules/sales.md) § 2: `cost_micro` es «el costo de una unidad»; del combo, el costo está en
`components` (`jsonb`). El informe y la ganancia tendrían que abrir ese `jsonb` en cada renglón de combo.
**Propuesta:** el renglón del combo guarda en `cost_micro` la suma de sus componentes al venderse, y `null`
si alguno no tenía costo; `components` queda para mostrar y devolver.

### M14. Lo que se arma al arrancar, a la vez

El índice del catálogo (unos 2,5 s), el espejo del stock (1 s), las huellas de la copia (unos 2 s, después de
abrir el puerto) y la cuenta de los números del menú se arman uno detrás de otro. **Propuesta:** en paralelo
(cada uno con su conexión), y la búsqueda contesta `503 starting` con `Retry-After: 2` mientras su índice no
está: el servidor atiende en menos de 3 s después de un despliegue.

## Lo que no se propone

- **Un motor de búsqueda aparte, Redis o una caché de respuestas de la API:** con unas pocas personas, la
  memoria del proceso y PostgreSQL alcanzan; cada uno sería otra pieza que desplegar y respaldar.
- **`pg_trgm` para los clientes:** el `like` sobre 10.000 filas entra en la meta (M5).
- **Separar los precios de la copia sin conexión en otra parte:** una lista grande igual tocaría casi todas
  las cubetas; el ahorro sería de la mitad, por el Wi-Fi, a cambio de otra parte que juntar en el dispositivo.
- **Un resumen por producto y por día para el ranking:** con el resultado en memoria por sesión (F4) alcanza.
- **El índice del catálogo en otro hilo:** con tandas de 20 ms (F7) no frena a nadie y no duplica la memoria.
- **Mandar solo lo que cambió de la venta en curso por el espejo:** la venta entera son pocos KB.

## La memoria del servidor

Lo que vive en el proceso principal con la escala de arriba (con el tope de 200.000 productos entre
paréntesis). La máquina sobra; el número sirve para ver que nada crece sin tope.

| Qué | Memoria |
|---|---|
| El índice del catálogo ([ADR-022](adr/ADR-022-catalog-search.md)) | 67 MB (134 MB) |
| Los resultados de búsqueda por sesión | Hasta 16 MB |
| El espejo del stock ([ADR-071](adr/ADR-071-stock-levels-and-memory.md)) | 10 MB (20 MB) |
| Las letras A, B y C ([ADR-074](adr/ADR-074-abc-classes-computed.md)) | Unos 5 MB (10 MB) |
| Las huellas de la copia por fila (F2) | Unos 10 MB (20 MB) |
| El ranking por sesión (F4) | Hasta 5 MB por sesión, 1 minuto |
| **Total del proceso principal** | **Menos de 300 MB (menos de 450 MB)** |
| Fuera: los dos lectores de listas, el de las fotos y el de los documentos (F3) | Con su tope cada uno (64, 400 y 256 MB) |

## Las metas de cada pantalla

Las columnas: **consultas** por pedido; **servidor**, p95 en el servidor; **baja**, comprimido. «En el
dispositivo» es lo que corre en la aplicación. Una celda en **negrita** cambia lo que decía el diseño.

### El marco, el arranque y los atajos

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| Abrir la aplicación (con lo guardado) | `/api/start`: las de hoy | < 30 ms | La página, 0,5 KB; `/api/start`, 0,6 KB | — |
| El arranque la primera vez | — | — | < 256 KB (`pnpm boot`) | — |
| Abrir una pantalla | — | — | **< 40 KB por pantalla**, sin las librerías que se bajan aparte | — |
| La cabecera `X-Ferrebress` en cada respuesta | 0 | < 0,1 ms | **< 150 bytes; sin cambios, unos pocos (M1)** | — |
| El menú y `fitTabs` | 0 | — | — | < 1 ms |
| `GET /api/me/shortcuts` | 1 | < 20 ms | **< 3 KB** | `resolveKeymap` < 2 ms |
| `PUT /api/me/shortcuts` | 2 | < 50 ms | < 3 KB | — |

### Catálogo

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| Buscar (una página de 50) | 1 (2 con «Dados de baja») | < 30 ms | 3 a 5 KB | Hasta verse, < 300 ms en el local con la espera de 150 ms |
| La ficha | 1 (2 con «Ver costos») | < 20 ms | < 2 KB, y la foto, ≤ 60 KB **una vez por dispositivo (F5)** | — |
| Cada miniatura | 0 | < 5 ms | 6 a 9 KB, **una vez por dispositivo (F5)** | — |
| Un cambio de margen, IVA o unidad | 4 y la cola del índice | < 100 ms | < 2 KB | El precio nuevo, < 100 ms sin esperar |
| Las marcas | 0 (1 con «Dados de baja») | < 5 ms | < 1 KB | — |
| Duplicados, una página de 20 | 3 y los dos puertos, en lote | < 100 ms | **< 6 KB** | — |
| Contestar una sugerencia | 2 | < 50 ms | < 1 KB | — |
| La vista previa de unir | 2 y los dos puertos | < 100 ms | < 4 KB | — |
| Unir o separar | 1 transacción: 6 del catálogo y lo de cada módulo que escucha | < 500 ms | < 2 KB | — |
| «Buscar duplicados» por reglas | 2, con índice | < 2 s, con avance | Avisos de 120 bytes | — |
| Los candidatos para Claude | 1 por tanda | Tandas de **20 ms (F7)** | Avisos | — |
| La historia, una página de 30 | 1 y una lectura de `audit-log` | < 200 ms | **< 5 KB; el gráfico, < 8 KB** | — |
| Buscar con una foto | 1 a la IA | < 300 ms sin la IA | Sube ≤ 300 KB | — |
| Subir una foto del producto | 2 | Achicar, en su proceso | **Sube unos 400 KB (M10)** | — |
| Ítems libres, de a 50 | 2 | < 30 ms | < 6 KB | — |
| La cola del índice después de una lista de 10.000 | **10 (F6)** | Fuera del pedido, tandas de 20 ms | — | — |

### Listas de precios

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| Subir | 3 | Contesta al guardar el archivo | Sube el archivo | — |
| Leer 10.000 filas | En tandas de 1.000 | < 10 s, en el proceso lector | Avisos, 1 a 2 KB | — |
| El resumen | 4 | < 100 ms | < 5 KB | — |
| Una página del detalle (50) | 2 | < 50 ms | **< 6 KB** | — |
| Aplicar 10.000 filas | 4 por tanda de 1.000 | **< 8 s (M7)**; la regla, 30 s | Avisos | — |
| Mandar un mensaje al lector | 4 | < 100 ms sin la IA | < 2 KB | — |
| Ver el chat | 2 | < 50 ms | **< 8 KB** | — |
| La muestra para la IA | — | < 200 ms en el proceso lector | — | — |
| Leer un PDF de 100 páginas | — | < 5 s en el proceso lector | — | — |
| Una oferta de marca (2.000 artículos) | 1 transacción | < 1 s | < 2 KB | — |
| Cambiar la cotización (20.000 en dólares) | 1 transacción, de a 1.000 | < 3 s | < 2 KB | — |
| La pasada de cada día (100.000) | De a 1.000 | < 10 s, tandas de 20 ms | — | — |
| La tarjeta de proveedores | 3 | < 50 ms | < 3 KB | — |
| Los artículos de un proveedor (50) | 2 | < 30 ms | < 6 KB | — |

### Vender

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| Agregar un renglón o cambiar una cantidad | 0 | — | — | < 100 ms hasta verse; la cuenta, < 5 ms |
| `POST /api/sales/products` | 3, por clave | < 30 ms | **< 1 KB por producto** | — |
| Leer un código | **3, en una ida y vuelta (M4)** | < 30 ms | < 1 KB | — |
| `GET /api/sales/start` | 3 | < 30 ms | **< 2 KB** | — |
| Cobrar | **Hasta 20 en una transacción**: 10 a 14 de `sales`, 3 de `stock.take`, 2 de la cuenta del cliente, 1 de la factura | < 120 ms | < 1 KB | El diálogo: lo que falta, < 16 ms |
| Dejar en espera, retomar, vaciar | 2 a 3 | < 30 ms | < 1 KB | — |
| Pasar a la caja | 3 y el hub | < 30 ms | < 1 KB | — |
| El diálogo Cobrar | — | — | < 12 KB con la pantalla que lo abre | — |
| Ventas del día (300, con totales) | 3 + 1 | < 80 ms | **< 12 KB** | — |
| Buscar una venta (6 meses) | 2, por índice | < 60 ms | **< 4 KB** | — |
| Anular | 8 a 12 en una transacción | < 100 ms | < 2 KB | — |
| Corregir, cambiar o devolver | 10 a 16 | < 150 ms | < 3 KB | — |
| La tarjeta del cliente (sus ventas y lo que más compra) | 4 | **< 60 ms** | **< 4 KB** | — |

Buscar una venta por producto usa `(product_id, sale_id)`: como el identificador es UUID v7, los 6 meses se
cortan por `sale_id >= <el primero de hace 6 meses>` en el mismo índice, sin leer las ventas de antes.

### La factura, los presupuestos y los pedidos

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| Cobrar con la factura en la cola | + 1 en la transacción de cobrar | Nada de ARCA en el camino | — | — |
| Tomar de la cola | 1, por `seq` | — | — | — |
| Emitir | — | Lo que tarde ARCA (1 a 3 s), fuera del mostrador | — | — |
| El PDF de la factura | Las de su dueño | **< 100 ms en el proceso de los documentos (F3)** | < 40 KB | — |
| Abrir otra vez su enlace | 1 | **< 10 ms, `304` (M11)** | 0 | — |
| Presupuestos o pedidos, de a 50 | 3 | < 40 ms | **< 6 KB** | — |
| Guardar un presupuesto | 4 | < 40 ms | < 1 KB | — |
| `customerOrders.arrived` (recepción de 100 renglones) | **3 fijas (M3)** | < 50 ms | — | — |
| «Lo que no se vendió» de un mes | 2 | < 80 ms | **< 8 KB** | — |

### Clientes

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| La lista, una página, buscando | 2 | < 40 ms | < 8 KB | Espera de 150 ms (M5) |
| Elegir en la venta, mientras se escribe | 1 | < 25 ms | < 2 KB | **Espera de 150 ms y cancela el anterior (M5)** |
| La ficha con su cuenta | 5, por índice del cliente | < 40 ms | < 10 KB | — |
| Cobrar un pago | 6, en una transacción | < 60 ms | < 2 KB | — |
| «Para recordar» | 1 | < 20 ms | < 6 KB | — |
| El resumen de cuenta en PDF (10 páginas) | Las de su dueño | **< 500 ms en el proceso de los documentos** | < 100 KB | — |

### Stock y conteos

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| La lista de Stock (200.000 productos), con o sin lo buscado | 1 (la página, a `catalog`) | < 100 ms | **< 4 KB** | — |
| Los números de los filtros y el de la cabecera | 0 | De memoria | — | — |
| La ficha de stock | 2 | < 30 ms | < 2 KB | — |
| «Hay N» o «Sacar N» | 6 | < 100 ms | < 1 KB | — |
| `stock.take` de una venta de 20 renglones | 3, sin importar los renglones | — | — | — |
| La historia del stock (30) | 1 a la auditoría | < 100 ms | < 5 KB | — |
| Armar el espejo al arrancar | 1 por tabla | < 1 s con 200.000 | — | — |
| Guardar un renglón del conteo | 5 | < 100 ms | < 2 KB | — |
| Contar escaneando | 5 por lectura | 10 lecturas por segundo sin cola | < 2 KB | — |
| Abrir un conteo de 300 productos | 3 | < 150 ms | **< 8 KB** | — |
| «Revisar» de 300 productos | 4 (5 con «Ver costos») | < 150 ms | < 8 KB | — |
| Cerrar un conteo de 500 renglones | Unas 10 | < 1 s | < 2 KB | — |
| «Para contar» | 2 y memoria | < 200 ms | < 10 KB | — |
| «Para contar», la primera del día | **+ 2: lo vendido y el costo de lo vendido (M2)** | < 1,5 s con 200.000; tandas de 20 ms | — | — |
| El PDF de 300 productos | Las de su dueño | **< 500 ms en el proceso de los documentos** | < 100 KB | — |

### Compras

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| «Para comprar» (500 renglones) | 1 propia y 6 de las fachadas | < 150 ms | **< 12 KB** | — |
| Pedidos, Recibir, Proveedores, de a 50 | 1 o 2 | < 30 ms | **< 4 KB** | — |
| Una compra corregida con «Ver lo que había» | 2 y una lectura de `audit-log` | < 60 ms | < 6 KB | — |
| Confirmar una recepción de 50 renglones | Fijas, unas 12 (las anomalías, en una, M3) | < 250 ms | < 3 KB | — |
| Un pago | 4 | < 40 ms | < 2 KB | — |
| La foto de la factura | 1 a la IA | < 300 ms sin la IA | Sube hasta 10 fotos de unos 400 KB | — |

### La caja

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| La caja abierta, con «Ver los cierres de caja» | 1 + 1 por fuente (hoy 3) | < 60 ms | **< 10 KB** | — |
| La caja abierta, sin él | 1 | < 15 ms | < 3 KB | — |
| `preview` y guardar el cierre | Las mismas y la inserción | < 80 ms | < 4 KB | — |
| Retirar, ingresar, un gasto, un ajuste | 2 a 3 | < 40 ms | < 1 KB | — |
| El historial, de a 50 | 1 | < 20 ms | < 6 KB | — |
| Un cierre | 2 + 1 por fuente | < 60 ms | **< 10 KB** | — |

### Cómo va el negocio (con 5 años de datos)

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| Resumen, «este mes» | El resumen por día (1), 3 días en vivo de `sales`, `customers` 1, `purchases` 1, gastos 2 | **< 200 ms** | < 15 KB | — |
| Ventas, «este año» | El resumen por día (1) y hoy en vivo | **< 300 ms, sin avance (F4)** | < 20 KB | — |
| Un rango de 3 años | El resumen por día (1) y los días que falten, en una | **< 500 ms; la primera vez, < 3 s con avance** | < 20 KB | — |
| El ranking, la primera página | 1 | **< 1 s con 3 años** | < 10 KB | — |
| El ranking, las siguientes | **0 (F4)** | **< 20 ms** | < 10 KB | — |
| Inventario | De memoria; `soldSince` 1; `lastSoldAt` 1 para la página | < 400 ms con 100.000 | **< 15 KB** | — |
| Gastos | 2 | < 30 ms | < 6 KB | — |
| Para el contador | 2 | < 200 ms | < 10 KB | — |
| Una planilla (10.000 filas) | Las de su pestaña | **< 1 s en el proceso de los documentos** | < 400 KB | — |

### Lo de Administración y lo genérico

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| Anomalías, una página de 30 | 1 | < 20 ms | **< 2 KB** | La pantalla, < 10 KB |
| Revisar o volver a abrir | 1 (+1 en un `409`) | < 20 ms | < 1 KB | — |
| Avisar un error o una mejora | 3 | < 30 ms sin las imágenes | Sube unos 60 KB de captura | La captura, < 1 s |
| Mejoras y errores, una página | 1 o 2 | < 20 ms | **< 3 KB** | — |
| La pantalla de la IA | 3 | < 15 ms | < 3 KB | La pantalla, < 8 KB |
| `ai.run` sin el proveedor | 2 transacciones cortas | < 10 ms | — | — |
| Procesos, la lista | 1 | < 10 ms | **< 2 KB** | — |
| Un proceso o su borrador | 1 | < 10 ms | **< 10 KB** | Acomodar 300 cajas, < 30 ms |
| Guardar el borrador | 1 | < 15 ms | **Un pedido por tanda de cambios (M9)** | — |
| El PDF de un proceso | — | **< 1 s en el proceso de los documentos** | < 200 KB | — |
| Cada pedido de una IA conectada (`/mcp`) | Las de la función | Lo propio, < 2 ms | < 20 KB | — |
| Autorizar una IA | 3 | < 30 ms | — | — |
| Un enlace de documento rechazado | 1 | < 10 ms | — | — |

### Sin conexión

| Qué | Consultas | Servidor | Baja | En el dispositivo |
|---|---|---|---|---|
| La copia de los productos (100.000) | **En tandas de 2.000, sin cursor abierto (M6)** | < 3 s para armarla | **Unos 5 MB comprimida de verdad (F1)** | — |
| La copia de los clientes (3.000) | 1 o 2 | < 200 ms | < 150 KB | — |
| `dryRun` | 0 | < 5 ms | < 300 bytes | — |
| Poner al día tras un cambio de precio | 1 por tanda | < 50 ms | Unos 20 KB | — |
| Poner las huellas al día después de un evento | **1 por evento (F2)** | < 5 ms por cada 400 filas | — | — |
| Un comando al llegar | Hasta 4 propias y las de su módulo | < 30 ms sin el módulo | < 200 bytes | — |
| Mandar lo pendiente | — | — | De 1 a 3 KB por cosa; **hasta 20 por pedido (M8)** | — |
| Armar las huellas al arrancar | 1 por parte | < 2 s, después de abrir el puerto | — | — |
| Abrir lo guardado | 0 o 1 | < 10 ms | 100 bytes (computadora) | Descifrar los productos, < 1 s en el celular |
| Buscar en la copia | — | — | — | El mismo índice, en un `worker`: < 100 ms |

## Lo que cambia en los demás documentos (para la 3d)

| Documento | Qué cambia |
|---|---|
| `deploy/Caddyfile` | `application/x-ndjson` en el `encode` de `/api/*` (F1) |
| [ADR-105](adr/ADR-105-offline-copy-buckets.md), [offline-b.md](modules/offline-b.md) | Huellas por fila y suma por cubeta; `dryRun` comprimido; tandas sin cursor; comandos de a 20 (F1, F2, M6, M8) |
| [ADR-029](adr/ADR-029-documents.md), [documents.md](modules/documents.md), arquitectura («Escala») | Los documentos en `platform/workers/` desde el principio; `ETag` en la factura (F3, M11) |
| [business-overview.md](modules/business-overview.md), [sales.md](modules/sales.md), arquitectura («Los datos») | `sales_days`, `sales.day-changed`, `soldSince`, el ranking por sesión, `lastSoldAt` por página, el costo del combo (F4, M13) |
| [catalog-photo.md](modules/catalog-photo.md), [mobile-data.md](mobile-data.md) | `Cache-Control` de las fotos, achicar antes de subir, los números del celular (F5, M10, M12) |
| [catalog.md](modules/catalog.md), [catalog-c.md](modules/catalog-c.md), [ADR-022](adr/ADR-022-catalog-search.md) | La cola en tandas; tandas de 20 ms (F6, F7) |
| [sign-in.md](modules/sign-in.md), [ADR-033](adr/ADR-033-shared-platform-pieces.md) | `X-Ferrebress-Time` (M1) |
| [stock-counts.md](modules/stock-counts.md), [ADR-074](adr/ADR-074-abc-classes-computed.md), [purchases.md](modules/purchases.md) | `unitsSold(since)`, el costo de lo vendido, `anomalies.open` en lote (M2, M3) |
| [sales-quotes-orders.md](modules/sales-quotes-orders.md), [anomalies.md](modules/anomalies.md) | `arrived` y `open` en lote (M3) |
| [sales.md](modules/sales.md), [customers.md](modules/customers.md), [modules/README.md](modules/README.md) | `{ code }` en `products`; la pieza de buscar mientras se escribe; los ids como `uuid[]` (M2, M4, M5) |
| [price-lists.md](modules/price-lists.md), [processes.md](modules/processes.md) | La meta de aplicar; el borrador en tandas (M7, M9) |
| Arquitectura («Los datos», «Escala») | El grupo de conexiones y la cola de lo largo; el tope de 20 ms; arrancar en paralelo (M6, F7, M14) |
| Cada diseño de módulo | Copia sus filas de las metas de esta página en su sección «Metas de performance» |

## Lo que no se hizo y por qué

F1 a F7 y M1 a M14 están en la base, en los ADR y en los diseños. Lo que queda:

- **Copiar las filas de las metas a cada diseño:** cada «Metas de performance» dice que valen las de esta
  página, con el nombre de su tabla, y que, donde el diseño dice otra cosa, vale esta. Así la meta está una
  sola vez y no se pueden separar.
- **`deploy/Caddyfile` (F1):** es código y se cambia en la etapa 4. El diseño de `offline-b` ya lo pide,
  con la prueba de `pnpm headers`.
- **Las filas nuevas de [mobile-data.md](mobile-data.md):** están escritas con su peso y marcadas
  «Pendiente de aprobación de Carlos», como pide esa página.
