# Revisión 3c del diseño técnico entero: diseño

La revisión de diseño de la etapa 3 (tarea T163 del roadmap), sobre la [arquitectura](architecture.md),
los [ADR](adr/README.md), el [plan del diseño](design-plan.md), [los datos del celular](mobile-data.md) y
todos los diseños de [modules/](modules/README.md) (no las revisiones viejas). Se revisó contra la
[constitución](../project/constitution.md), los capítulos (con las reglas de Zócalo que citan), la maqueta
1.5 y las 52 respuestas de Carlos a las preguntas de los grupos, que valen como reglas aunque el capítulo
todavía no las diga. La seguridad va aparte, en `security-review.md`; aquí van solo los puntos de
seguridad que salen de lo que cruza entre diseños.

Cada punto dice dónde está, qué propone el diseño, qué se ve y qué tan grave es:

- **Frena:** no se puede aprobar el diseño así; hay que corregirlo en la 3d (T164) o preguntárselo a
  Carlos.
- **Corregir en la 3d:** dos diseños dicen cosas distintas de lo mismo, o uno pide algo que el dueño ofrece
  con otra forma. Por sí solo no frena, pero el que programe va a tener que adivinar.
- **Mejora:** se puede aprobar así; lo haría distinto, y digo por qué.

**Lo que no pude comprobar:** la maqueta la miré por su índice (`screens.md`) y en los puntos donde un
diseño la nombra; no abrí cada pantalla para comparar cada botón con su modelo. Tampoco leí entero cada
`rules.md`: comprobé los escenarios y las reglas que nombran los puntos de abajo, y la cobertura que dice
cada tabla de escenarios de los diseños, sin contar uno por uno los cientos de escenarios de 09, 10, 11, 13,
14 y 16. La revisión de performance (3b, `performance-review.md`) todavía no existe, así que las metas
que dicen «las fija la 3b» no tienen número aprobado.

## 1. Lo que frena la aprobación

### F1. Deshacer una unión: el ADR-060 dice una cosa y la arquitectura y `stock`, otra

- **Dónde:** [ADR-060](adr/ADR-060-merge-confirmed-after-undo.md); arquitectura, «Los eventos»
  (`catalog.products-unmerged { mergeId }`); [stock.md](modules/stock.md) § 4 (escucha `products-unmerged`
  y guarda «el estado de antes en `stock.undo` con `mergeId`») y § 12, tarea 10;
  [catalog-c.md](modules/catalog-c.md) § 10, «Lo que me piden» (los eventos con `mergeId` y
  `products-unmerged`).
- **Qué propone:** el ADR-060 decide que la unión queda pendiente durante el «Deshacer» y se hace al
  vencer, justamente para que **ningún módulo escriba código para deshacerla**. La arquitectura, en cambio,
  tiene un evento al revés que escuchan `stock` «y los demás que movieron algo», y `stock` guarda la foto de
  antes para reponerla.
- **Qué veo:** son las dos opciones que el ADR comparó, diseñadas a la vez. La que eligió el ADR es la
  simple; la otra suma un evento, una foto por módulo y sus pruebas en seis módulos por una ventana de 5
  segundos. `catalog-c.md` § 5 (lo que publica) no tiene ni `products-unmerged` ni `mergeId`.
- **Propuesta:** vale el ADR-060. Se sacan `catalog.products-unmerged` y `mergeId` de la arquitectura, y de
  `stock` lo que guarda para deshacer la unión. Separar (R13) sigue siendo lo que vuelve atrás una unión
  firme.

### F2. Las tareas de Cobrar y de la cuenta de la venta se esperan una a la otra

- **Dónde:** [payments.md](modules/payments.md) § 12 (P1 «depende de ADR-080, `src/shared/sales/`, la
  `Bill`»); [sales.md](modules/sales.md) § 12 (S1, `src/shared/sales/`, depende de P1);
  [customers.md](modules/customers.md) § 12 (CL7, los pagos, depende de P1).
- **Qué veo:** P1 necesita la `Bill` de S1 y S1 necesita P1: un ciclo. Además, `customers` (E4) cobra con
  el diálogo de `payments`, que necesita `src/shared/sales/` (E5): la entrega E4 depende de una pieza de E5,
  y el plan dice que E4 va «sin vender todavía». `payments.md` § 2 pone `Bill` en sus propios `types.ts`,
  lo que contradice su propia dependencia.
- **Propuesta:** la `Bill` y el reparto proporcional (ADR-080) en una tarea propia, antes de P1 y de S1, en
  `src/shared/payments/` (o una carpeta común de las dos), sin depender de la venta. Que el diseño de
  `payments` diga en qué entrega va (E4).

### F3. El orden de entregas no se puede cumplir con las tareas como están

- **Dónde:** [design-plan.md](design-plan.md), «Las entregas»; las tablas de tareas de cada diseño; las
  «tareas de lo que piden los demás diseños (T164)» al final de cada diseño.
- **Qué veo:**
  - **E2 (Stock) necesita piezas de 07 c**, que el plan pone mucho después («duplicados e historia (07 c)»):
    `search(text, { stocked, withDiscontinued })` y `cardsOf` (stock § 3, «Cómo se arma la lista»), el
    evento `products-discontinued`, `setListedWithStock` con la columna `listed_with_stock` de la
    migración `007-merge` y el puerto `StockReader` (catalog-c § 14, tareas 2 y 3).
  - **E5 (Vender) necesita** `forSale` ampliado (catalog.md § 13, tarea 2, «depende de la migración
    `008`») y `resolve` sobre `product_equivalences` (catalog-c).
  - **E9 (Compras, sin IA)**: la aplicación (P18) depende de P7 a P15, y P15 depende de P14, la foto con
    IA, que el plan pone después de E9. Compras usa además `sales.customerOrders` y `notSold` (E8), y el
    plan dice que E9 depende solo de E2 y E6.
  - **Tareas sin entrega:** S9 (depende de la caja, E6), S12 (la foto, 07 c), S13 (combos, 08 c), S14
    (sin conexión, 15 b) y S17 (dólares) están en la lista de `sales` sin decir que van después de E5;
    lo mismo CL12 y CL16 en `customers` (E4) y C12 en la caja, que depende de `purchases` (E9).
  - **«La tarea de lo que piden los demás diseños (T164)»:** cada diseño termina con una tarea de código
    que lleva el número de la tarea de la 3d (que es de diseño), sin lugar en el orden de sus tareas ni
    entrega. Algunas son de E2 (`setListedWithStock`, la parte `stock.levels`) y otras de las últimas
    (`take` con los combos abiertos).
- **Propuesta:** una tabla en el plan, «tarea → entrega», que parta catalog-c y catalog.md § 13 en lo que
  va con E1b o E2 y lo que va con 07 c; que diga en qué entrega va cada tarea que depende de otra entrega; y
  que las tareas «T164» se numeren dentro de su diseño, con su entrega.

### F4. Los sectores llegan con Stock (respuesta 6), pero sus rutas y pantallas están en Conteos

- **Dónde:** [stock-counts.md](modules/stock-counts.md) § 3 (las rutas de los sectores, con `need: SEE` y
  `COUNT`), § 12 (tarea 3, que depende de las tareas 1 y 2 de los conteos) y «Lo que decidió Carlos», 1;
  arquitectura, «El orden y los dueños de los datos».
- **Qué veo:** Carlos decidió que los sectores, con sus pantallas 2 y 3 de 16, llegan en E2. El diseño
  lo anota, pero:
  - las rutas que crean, renombran, ordenan y borran sectores son de `stock-counts` y su tarea depende del
    contrato y de las migraciones de los conteos;
  - ver la pantalla de los sectores pide «Conteos» (`SEE`), un permiso del capítulo que todavía no llega;
  - en la maqueta, a «Los sectores» se entra desde «Para contar» (16, pantalla 1), que no está en E2. No
    hay otra entrada diseñada.
- **Propuesta:** decidir en la 3d qué parte de `stock-counts` va en E2 (la tabla `sectors` ya es de
  `stock`; las rutas, si van en `stock-counts`, en una tarea sin los conteos), por dónde se entra en E2 y
  con qué permiso (por ejemplo, desde el «…» de Stock con «Contar stock»), y preguntarle a Carlos la
  entrada si cambia la maqueta.

### F5. «Hay N» sobre lo ya contado y lo vendido bajo 0 (respuestas 7 y 8) no tienen mecanismo

- **Dónde:** [stock-counts.md](modules/stock-counts.md) § 3 («Cerrar», paso 3) y § 4 (lo que escucha);
  [stock.md](modules/stock.md) § 3 («Hay N») y § 10 (`setCounted`);
  [ADR-073](adr/ADR-073-count-expected-quantity.md), «Consecuencias».
- **Qué propone:** al cerrar, cada renglón aplica `max(actual + contado − esperado, 0)`. El ADR-073 dice que
  un «Hay N» sobre un producto ya contado «también se aplica encima» y deja como pregunta abierta qué pasa
  con lo que falta bajo 0.
- **Qué veo:** Carlos contestó las dos: **gana el «Hay N»** (ese renglón ya no cambia el stock al cerrar) y
  **lo que falta bajo 0 va a «no inventariado»**. El diseño lo anota en «Lo que decidió Carlos», pero:
  - nada marca el renglón: `stock-counts` no escucha `stock.products-counted` (que `stock` ya publica con
    cada «Hay N», § 4, y hoy solo escucha `purchases`), y el renglón no guarda nada para saberlo;
  - `setCounted` deja en 0 y no abre ni suma a la «no inventariado»;
  - el ADR-073 sigue diciendo lo contrario.
- **Propuesta:** `stock-counts` escucha `stock.products-counted` y marca `superseded` los renglones de esos
  productos en conteos abiertos; `setCounted` saltea los marcados y suma a la «no inventariado» lo que
  faltó, como `take`. Corregir las consecuencias del ADR-073.

### F6. «Ver lo que no se vendió» y «Cómo va el negocio completo» se incluyen al revés según quién lo diga

- **Dónde:** arquitectura, tabla del catálogo de permisos (`sales.not-sold` incluye
  `business-overview.full`); 02 · R7.1 (dice lo mismo); [business-overview.md](modules/business-overview.md)
  § 10 («`full`, que incluye `sales.not-sold`»); 14 · R18.3 y 10 · R20.2 («Lo que no se vendió» es de «Cómo
  va el negocio completo»); [sales-quotes-orders.md](modules/sales-quotes-orders.md) § 3 (las rutas piden
  `sales.not-sold`).
- **Qué veo:** con la tabla de la arquitectura, quien tiene solo «Cómo va el negocio completo» no ve «Lo que
  no se vendió» (las rutas piden `sales.not-sold`), contra 14 · R18.3; y darle a alguien solo «Ver lo que no
  se vendió» le da todo lo de la versión completa (Ventas, Compras, Inventario, el contador, las
  planillas): un permiso chico que incluye uno grande. `business-overview.md` dice lo contrario de la tabla,
  y la prueba del catálogo cerrado se fija contra la tabla.
- **Propuesta:** preguntarle a Carlos, con la contradicción entre 02 · R7.1 y 14 · R18.3 a la vista.
  Opciones: (a) que no exista `sales.not-sold` y las rutas pidan `business-overview.full` (lo más simple, y
  lo que dicen 10 · R20.2 y 14 · R18.3); (b) que `full` incluya `sales.not-sold`, como dice
  `business-overview.md`.

### F7. El teléfono de un envío por WhatsApp sigue yendo a Quién hizo qué (respuesta 31)

- **Dónde:** [sales-invoicing.md](modules/sales-invoicing.md) § 4 (`invoice.sent`, «al 11 5555-0000», lleva
  el teléfono) y § 8 («va en Quién hizo qué, como pide R11.9»);
  [sales-quotes-orders.md](modules/sales-quotes-orders.md) § 4 (`quote.sent` con el teléfono) y § 8;
  [documents.md](modules/documents.md) § 12, tarea 2 («E162, el envío anotado con el teléfono»).
- **Qué veo:** Carlos decidió que el envío se anota **sin** el teléfono, y lo dicen [sales.md](modules/sales.md)
  («Lo que decidió Carlos», 5) y `documents.md` § 11. Tres lugares quedaron con la regla vieja. Es un dato
  personal en la auditoría.
- **Propuesta:** sacar el teléfono de `invoice.sent`, `quote.sent` y `customer-order.notified`, y de la
  prueba de `documents`.

### F8. Dos correcciones sin conexión de la misma venta: «por su hora» contra «la que llega primero»

- **Dónde:** [sales-after-sale.md](modules/sales-after-sale.md) § 6 («se aplica la primera por su hora»);
  [offline-b.md](modules/offline-b.md), «Lo que decidió Carlos», 4; [ADR-104](adr/ADR-104-offline-commands.md).
- **Qué veo:** Carlos decidió «se aplica la que llega primero y la otra va a revisión» (respuesta 43), que es
  lo que hace `version` sola. «Por su hora» obligaría a deshacer una corrección ya aplicada si llega otra
  hecha antes.
- **Propuesta:** corregir `sales-after-sale.md` § 6.

### F9. Sin «Productos propios y combos», lo escondido se esconde solo en la aplicación (respuesta 16)

- **Dónde:** [catalog-c.md](modules/catalog-c.md) § 10 (`useProductSearch` «deja afuera» combos, propios y
  servicios); [price-lists-c.md](modules/price-lists-c.md), «Lo que decidió Carlos», 2; catalog.md § 13.
- **Qué veo:** Carlos decidió que sin el permiso no se ven «en ningún lado». El único lugar diseñado es el
  buscador de la aplicación, que no es un control. No hay regla del servidor para la lista y la ficha de
  Productos, la lista de Stock (los propios sí tienen stock), las líneas de «Ventas del día», la parte
  `catalog.products` de la copia sin conexión ni la función `catalog.search-products` de una IA conectada.
  La arquitectura dice que las fachadas devuelven sin filtrar y que filtra quien saca el dato: falta que
  cada ruta, parte y función lo diga.
- **Propuesta:** un `need` sobre `kind` y `own` en la regla de lectura del catálogo (`rules/views.ts` o el
  equivalente), que usen todas las rutas que arman productos, la parte de la copia y la función de la IA,
  con una prueba por salida.

### F10. El tope de la IA por persona lo cambia «IA», y Carlos dijo «Cambiar los ajustes» (respuesta 40)

- **Dónde:** [ai.md](modules/ai.md) § 12, tarea 3 («el ajuste se cambia con `ai.use` y no pide
  `settings.change`»).
- **Propuesta:** `change: 'settings.change'` en el `SettingDef` del tope por persona, y la prueba al revés.

### F11. Lo que decidió Carlos para lo hecho sin conexión no tiene dónde ir en el registro

- **Dónde:** [offline-b.md](modules/offline-b.md) § 2 (`offline.notices.kind`), § 4 (lo que corre al
  llegar), § 7.2 (`OfflineCommandDef` y `Outcome`) y «Lo que decidió Carlos», 3, 6 y 8;
  [business-overview-cash.md](modules/business-overview-cash.md) § 6.
- **Qué veo:**
  - **El cierre de caja que choca (respuesta 32)** va a «Hecho sin conexión» solo con «Rechazar» o
    «Visto». El registro exige `accept` en todos los comandos y la tarjeta tiene «Aceptar» y «Aceptar las
    N»: nada impide aceptar ese cierre, y «Visto» no existe.
  - **Avisar también lo que va a revisión (respuesta 47):** `notices.kind` es `rejected`, `lost` o
    `arrived`; no hay aviso de revisión, y el paso 8 de § 4 no lo crea.
  - **Lo que llega más de 30 días después (respuesta 45)** «se rechaza y se avisa»: hoy termina en
    `unproven`, que solo se anota como intento rechazado, sin aviso a nadie.
- **Propuesta:** `accept` opcional en `OfflineCommandDef` (sin él, la tarjeta muestra «Visto» en lugar de
  «Aceptar» y «Aceptar las N» lo saltea); `notices.kind` con `review` y su creación en el paso 8; y un
  resultado `expired` con aviso, distinto de `unproven`, para lo firmado por una sesión cerrada hace más de
  30 días.

### F12. Borrar los datos de un cliente no llega a las ventas sin factura (respuesta 25)

- **Dónde:** [customers.md](modules/customers.md) § 4 y § 8 (`customer-erased`: «sus presupuestos y
  pedidos»); [sales.md](modules/sales.md) § 4 (lo que escucha: «presupuestos y pedidos»).
- **Qué veo:** los dos diseños anotan en «Lo que decidió Carlos» que también se borran de las ventas sin
  factura (el `buyer` de `sales.sales`), pero sus tablas de eventos y su seguridad siguen con lo viejo, y
  ninguna tarea lo prueba.
- **Propuesta:** que el oyente de `sales` vacíe `buyer` de las ventas del cliente sin factura emitida, con su
  prueba en CL10 o en S-algo.

## 2. Lo que hay que corregir en la 3d

| # | Dónde | Qué propone el diseño | Qué veo |
|---|---|---|---|
| C1 | [catalog-c.md](modules/catalog-c.md) § 10; [price-lists-c.md](modules/price-lists-c.md) § 5; [catalog.md](modules/catalog.md) § 13 | «Combo sin precio» | Dos nombres (`catalog.combo-without-price` y `catalog.bundle-no-price`) y otra carpeta (`src/shared/contracts/anomaly-types/` en lugar de `anomalies/<module>.ts`, la de la arquitectura) |
| C2 | [purchases.md](modules/purchases.md) § 12; [documents.md](modules/documents.md) § 10; [sales-invoicing.md](modules/sales-invoicing.md) § 10 | Las clases de documentos | `purchases` registra `purchase-order`, que no empieza con su módulo (el registro no arranca); `documents` espera `sales.credit-note`, que `sales` no registra (la nota va como `sales.invoice`) |
| C3 | [sales.md](modules/sales.md) § 10; arquitectura, «Las fachadas»; [sales-quotes-orders.md](modules/sales-quotes-orders.md) § 3.1 y § 10 | La fachada de `sales` | Dos versiones en el mismo § 10 (`report(from, to)` y `topProducts` arriba; `report(ranges, parts)` y `ranking` abajo); `arrived` reparte también lo pedido por descripción y a la vez existe `arrivedByDescription`; `describeHolders` en la fachada repite el puerto `ReservationHolders.describe` |
| C4 | [purchases.md](modules/purchases.md) § 12; arquitectura, «Los puertos» | `cashBetween` y `pendingRefunds` | En la fachada de `purchases` y a la vez como fuente del puerto `CashSources`. Una sola forma: el puerto, como `sales` y `customers` |
| C5 | [price-lists-c.md](modules/price-lists-c.md) § 3 y § 10 | El proveedor en uso; `suppliers.of` | La ruta pide `{ all: ['catalog.margins', 'catalog.duplicates'] }`, el texto y la seguridad dicen solo `catalog.margins`; `suppliers.of(productId)` arriba y `of(productIds)` en lote abajo |
| C6 | [offline-b.md](modules/offline-b.md) § 7.6 y § 13 | Lo que ponen los módulos | Dice que `sales-after-sale.md` y `sales-quotes-orders.md` «todavía no están»; llama `sales.not-sold` al comando que `sales` llama `sales.lost-sale`; deja E85 «pendiente». La tabla tiene que pasar a «ya diseñado» con los cuatro comandos |
| C7 | [sales-invoicing.md](modules/sales-invoicing.md) § 10; arquitectura, «Los lugares con nombre» | El CUIT y el certificado de ARCA | En `administration.screens` (§ 10) y en `administration.panels` («Lo que me piden» y la arquitectura) |
| C8 | [catalog-c.md](modules/catalog-c.md) § 5; [catalog.md](modules/catalog.md) § 13; arquitectura, «Los eventos» | Lo que publica `catalog` | Ninguna lista de lo que publica tiene `catalog.products-discontinued`, que `stock` necesita en E2; queda solo en «Lo que me piden» |
| C9 | Arquitectura, «Las paletas, el modo oscuro y los «Para vos»» | El nombre del dispositivo sigue `effective(elegido, tiene el permiso, de arranque)` | Contra la respuesta 2 y [device-settings-b.md](modules/device-settings-b.md) § 13.5: el nombre se ve siempre; solo ponerlo pide el permiso |
| C10 | [purchases.md](modules/purchases.md) § 12; [price-lists-b.md](modules/price-lists-b.md) § 10; [ai.md](modules/ai.md) § 12 | Los usos de la IA | `purchases` lo escribe como llamada `ai.uses.register({…})`, sin `group`, `model` ni `maxTokens`, en lugar del archivo de `ai-uses/`; `price-lists.readers` pide `price-lists.ai-readers` sin `ai.use` escrito, y `ai.md` dice que un uso «sin `ai.use` en su `need`» no deja arrancar: decir que se mira sobre lo cerrado |
| C11 | [stock.md](modules/stock.md) § 2, § 3 y § 10 | Quién pierde primero lo apartado | El índice y el paso 4 de «Hay N» dicen «el más nuevo» por `created_at`; § 10, «el de rango más alto» de `ReservationHolders`. Uno solo |
| C12 | [sales-invoicing.md](modules/sales-invoicing.md) § 3.1, paso 4, y «Lo que decidió Carlos», 1 | La fecha que ARCA ya no acepta | El paso 4 siempre la rechaza con anomalía y «Emitir con la fecha de hoy»; la respuesta 26 dice que la venta sin conexión se factura sola con la de hoy. Falta decir cuándo es sola y cuándo con la acción (¿una venta con conexión que quedó pendiente días por ARCA caída?) |
| C13 | [sales-invoicing.md](modules/sales-invoicing.md), «Lo que decidió Carlos», 2 | Sin el monto para pedir el DNI | La anomalía que avisa hasta cargarlo (respuesta 27) no está entre los tipos registrados (§ 10) ni en una tarea |
| C14 | [customers.md](modules/customers.md) § 10 | `possible-duplicate` con la acción «Unir» | La acción no lleva `need: 'customers.manage'`: quien solo revisa anomalías vería una acción que el servidor le rechaza |
| C15 | [mobile-data.md](mobile-data.md) | Los pedidos que la aplicación hace sola | Faltan los temas `sales.counter` y `sales.invoice:<id>` (los dos `temporary`) y las letras `s`, `d`, `o`, `n` y `k` de la cabecera; la sección de Mejoras y errores dice que no tiene diseño, y `tickets.md` existe. La página pide que Carlos apruebe cada fila nueva |
| C16 | Arquitectura, «El código» | El árbol de `src/shared/` | No tiene `sales/` (ADR-080), `purchases/` (ADR-091), `business/`, `tax-id/`, `phone/` ni `search/`, que usan los diseños |
| C17 | [stock.md](modules/stock.md) § 4 | Al unir dos productos | El mínimo del principal o, si no tiene, el del otro (respuesta 4) está solo en «Lo que decidió Carlos»; el oyente de `products-merged` no lo dice |
| C18 | [mcp.md](modules/mcp.md) § 4.4 contra cada dueño | Las funciones para una IA conectada | `mcp` espera `sales.summary`, `sales.pending-customer-orders`, `customers.debts`, `purchases.debts`, `purchases.pending-orders` y `business-overview.summary`; los dueños registran `sales.today-total`, `sales.find`, `sales.lost-sales` y `customers.balance-of`, y `purchases` y `business-overview` no nombran ninguna |
| C19 | [price-lists-c.md](modules/price-lists-c.md) § 5 | `products.preferred-chosen` | Lo publica `price-lists` en el grupo «Catálogo», cuyo archivo es de `catalog`: el grupo queda con dos dueños. Mejor en su propio grupo, o que lo anote `catalog` dentro de `setCosts` (la causa `preferred` ya existe) |

## 3. Mejoras

| # | Dónde | Qué veo | Qué haría |
|---|---|---|---|
| M1 | [customers.md](modules/customers.md) § 3 (ADR-081) y [purchases.md](modules/purchases.md) § 2 (ADR-091) | **Repetición.** Imputar un crédito a lo más viejo y dejar el resto a favor está escrito dos veces: `rules/account.ts` de `customers` y `src/shared/purchases/allocate.ts`. `purchases` dice que es «una regla parecida» | Una sola función pura en `src/shared/` (deudas, créditos, elegidas primero, lo que sobra), que usan los dos |
| M2 | `stock` (ADR-072), la caja § 4.3, `customers` (10 s), `purchases` (pagos y «unsend», 5 s), presupuestos (`deleted_at`, 10 s) | **Repetición.** Cinco formas de «Deshacer» dentro de unos segundos: una tabla con `need` (`stock.undo`), borrar la fila con `undoMs` más `undoGraceMs`, una marca de borrado que se limpia en la próxima escritura | Una pieza de `platform/` para la ventana (quién, hasta cuándo, el margen de la red) y un solo valor de los segundos en `settings`; `stock.undo` queda para lo que de verdad junta varios efectos |
| M3 | `stock.sectors.name_key` (`searchKey`), `expense_categories` (`lower(unaccent(name))`), `description_key` y `contact_key` de `sales` | **Repetición.** Dos normalizaciones distintas para «no se repite sin acentos ni mayúsculas»: la de SQL y la de `src/shared/` pueden no coincidir | Todas con la misma función de `src/shared/search/` guardada en una columna, como los sectores |
| M4 | [sales-quotes-orders.md](modules/sales-quotes-orders.md) § 9 | **Performance.** `customerOrders.arrived` hace «2 + 1 consulta por producto con pedidos» dentro de la recepción: una consulta en un bucle, que crece con los renglones | Una consulta que trae todos los renglones abiertos de los productos recibidos, ordenados, y un reparto en memoria |
| M5 | [stock.md](modules/stock.md) § 10 | **Performance.** Para saber quién pierde lo apartado, `stock` llama al puerto `ReservationHolders.describe` dentro de `take`; el diseño no dice si es una llamada por producto o una por transacción | Una llamada en lote por transacción, solo con los productos cuyo apartado queda sin cubrir; o, más simple, el más nuevo por `created_at` (C11) |
| M6 | Las metas de cada diseño | **Metas sin número aprobado.** La mayoría dice «las fija la 3b», y la 3b no está | Que la 3b (T162) llegue antes de la 3d; hasta entonces, no aprobar metas |
| M7 | [offline-b.md](modules/offline-b.md) § 7.6; [customers.md](modules/customers.md) § 6 | **Nombres que no funcionan como índice.** El comando `customers.collect` se llama igual que el permiso `customers.collect` | Un verbo propio para los comandos (`customers.collect-payment`), así buscar el identificador lleva a una sola cosa |
| M8 | [sales.md](modules/sales.md) § 3.1 y § 4 | **Fronteras.** Cobrar llama a `stock.take`, que publica `stock.reservation-reduced`, que escucha `sales` dentro de la misma transacción de cobrar: el módulo se reentra a sí mismo por un evento | Que `take` devuelva lo apartado que se redujo y `sales` lo resuelva en su regla; el evento queda para cuando el que llama no es `sales` (un «Hay N», una compra anulada) |
| M9 | Arquitectura, «Escala» | **Escala.** Lista lo que vive en memoria, pero no las huellas de las cubetas de la copia sin conexión ni el último cierre de la caja | Sumarlos a la lista, con lo que pasa con varias copias del servidor |

## 4. Lo que se pidió mirar, punto por punto

1. **Escenarios sin cubrir.** Cada diseño trae su tabla de escenarios por tarea; no encontré un rango sin
   tarea en los que conté (09, 16, 10, 13, 14 caja, 15 b). Lo que no está cubierto son las reglas nuevas de
   Carlos: F5, F11, F12, C12, C13 y C17. No pude comprobar uno por uno los escenarios de 11 y de la segunda
   parte de 14.
2. **Performance.** M4, M5 y M6. Las consultas por pedido están contadas en todos los diseños nuevos
   (cobrar, 10 a 14; recibir, unas 12 fijas; la caja, 1 más 1 por fuente; un renglón contado, 5); el resto,
   en la 3b.
3. **Simpleza.** F1 (deshacer la unión, dos veces), C3 y C4 (fachada y puerto para lo mismo), M8.
4. **Repetición.** M1, M2 y M3. Lo demás que se repetía ya está una sola vez: la cuenta de la venta
   (ADR-080), Cobrar, el tapado (`hide.ts`), el cambio de día (`clock.onBusinessDay`), el lector y la foto.
5. **Seguridad** (lo que cruza; el resto, en `security-review.md`). F6 (un permiso chico que incluye uno
   grande), F7 y F12 (datos personales), F9 (lo escondido solo en la aplicación), F10 (quién cambia el tope
   de la IA), C14 (una acción sin su permiso) y F11 (un cierre de caja que se podría aceptar).
6. **Fronteras.** No encontré una llamada a un módulo de número mayor por su fachada ni un módulo genérico
   que nombre a la ferretería: lo de adelante va por puerto, evento o registro. Lo que falla es la forma de
   lo que se pide y se ofrece (C1 a C8, C10, C18, C19) y M8.
7. **Sin conexión, hora y escala.** Todo lo que atiende clientes o proveedores está escrito como comando
   con identificador del dispositivo y hora del servidor (o la estimada, con su marca); `offline` no conoce
   a ningún módulo. Faltan F8, F11 y C6; la escala, M9.
8. **Mejoras.** § 3.

### Lo que cruza entre grupos, con lo que pide la tarea

- **Fachada, evento o puerto que se usa y el dueño no ofrece, o con otra forma:** F1, C1, C2, C3, C4, C5,
  C8, C10, C18.
- **Tablas o datos con dos dueños:** no encontré tablas con dos dueños (los sectores, el mínimo, «viene de
  a N» y el plazo de pago tienen un solo dueño y una ruta). Sí un grupo de la auditoría con dos (C19).
- **Transacciones que cruzan módulos sin decir quién las abre:** todas lo dicen (cobrar, recibir, cerrar
  un conteo, aplicar un comando sin conexión, unir). La única rara es M8.
- **Escenarios sin tarea:** los de las respuestas de Carlos de § 4, punto 1.
- **Dependencias que no cierran y orden de entregas:** F2, F3 y F4.
- **Complejidad de más:** F1, C3, C4, M2.
- **Código repetido:** M1, M2, M3.
- **Contradicciones con la maqueta o las reglas:** F4 (la entrada a los sectores), F5 a F12, C9, C12. Las
  tres que `stock-counts.md` ya lista en «Lo que no cierra entre reglas» siguen abiertas para Carlos
  («Encontrado sin producto» desde «Otras cosas», «con cuánto» en la pantalla 4, y el resumen de 09).

## Lo que no se hizo y por qué

Lo demás de esta revisión quedó corregido en la base y en los diseños.

- **M2, una sola pieza para «Deshacer»:** las cinco formas andan y cada una está probada en su diseño;
  juntarlas toca cinco módulos por una mejora de orden. Se vuelve a mirar en la etapa 4, si al programar se
  repite el código.
- **F4, la entrada a los sectores desde el «…» de Stock:** el diseño ya la tiene, pero cambia la maqueta y
  la tiene que ver Carlos. Queda en sus preguntas.
- **F6:** no hizo falta preguntar: Carlos ya lo había decidido (`sales.not-sold` incluye
  `business-overview.full`). Se corrigió `business-overview.md`.
- **C12, la factura con conexión que ARCA ya no acepta por la fecha:** sigue con la acción «Emitir con la
  fecha de hoy», como dice 10 · R10.8. Solo la venta sin conexión se emite sola (respuesta 26). No se
  inventó otra regla.
- **C18, `sales.find` y `sales.lost-sales` para una IA:** se sacaron, porque 19 · R4.1 no las nombra. Si
  Carlos las quiere, es un cambio de regla de 19.
