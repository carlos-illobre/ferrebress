# Plan del diseño técnico

Cómo se escribe el diseño técnico de toda la aplicación (constitución, «Las etapas del proyecto»,
etapa 3) sobre la base común: la [arquitectura](architecture.md) y los ADR 026 a 032. La base fija lo
que cruza (el orden de los módulos, los dueños de los datos, las fachadas, los eventos, los puertos, la
forma de cada registro, los lugares con nombre y los diálogos compartidos); cada diseño de módulo fija
lo suyo y no cambia lo de la base: si necesita otra cosa, lo pide (abajo, «Cómo no se pisan»).

**Lo que ya está decidido y cada grupo toma como dado:** ARCA se habla directo, con un adaptador propio
([ADR-032](adr/ADR-032-arca.md)); los secretos se cifran con la llave del `.env`
([ADR-030](adr/ADR-030-business-secrets.md)); las ventas, las compras y los pagos se guardan todos
(arquitectura, «Los datos»); `customers` va antes que `sales`; la 1.5 va detrás de `?view=v15` hasta
que pasen todos los módulos hechos ([ADR-026](adr/ADR-026-view-v15.md)); los sectores existen siempre y
los asigna quien recibe mercadería; «Ver quién hizo qué» no incluye ningún permiso de ver, y cada importe
de una acción se tapa según el permiso de la pantalla de donde viene (05 · R3.1, R3.2).

## Los diseños que faltan

**Nuevos**, uno por módulo o por etapa de un módulo, en `docs/technical/modules/`, con la plantilla de
su [README](modules/README.md):

| Diseño | Capítulo | Qué cubre |
|---|---|---|
| `frame.md` | 00; Zócalo 00 | El marco de la 1.5: el menú, la barra de abajo, «Más», los números, el ojo, la tarjeta de la conexión, el registro del menú y los lugares con nombre (`slots/`) |
| `keyboard-shortcuts.md` | Zócalo 13 | La capa del teclado, su mapa y los atajos de arranque; los de cada pantalla los pone el diseño de su módulo |
| `anomalies.md` | 06 b; Zócalo 06 | Hoy dentro de `administration.md` y `price-lists.md`: el registro de tipos de anomalía, su acción a un toque, sus números y su pantalla en la 1.5 |
| `tickets.md` | Zócalo 09 (módulo 12) | Mejoras y errores, con la captura pedida al celular |
| `ai.md` | Zócalo 10 | El módulo de la IA: la clave, el tope con su reserva, los usos y el gasto (ADR-031) |
| `documents.md` | 10, 11, 13, 14 | Los PDF, las planillas, los enlaces para mandar y WhatsApp (ADR-029) |
| `stock.md` | 09 | Cuánto hay, el mínimo, reservas, fallados, sectores, ajustes, «Hay N» y sus anomalías |
| `stock-counts.md` | 16 | Los conteos por sector, su revisión y las clases de productos |
| `payments.md` | 10, 13 | El diálogo Cobrar y la regla de `src/shared/payments/`: medios, recargos, lo que falta y el vuelto |
| `customers.md` | 13 | Los clientes, su cuenta corriente, los cobros, «Para recordar» y el padrón de ARCA |
| `sales.md` | 10, `rules.md` | Vender y cobrar (también un combo y en dólares, con la regla de precio de G3), las ventas del día, corregir, anular y los ítems libres |
| `sales-invoicing.md` | 10, `rules-invoicing.md` | La factura electrónica de ARCA, lo que guarda al emitirse y el adaptador (ADR-032) |
| `sales-after-sale.md` | 10, `rules-after-sale.md` | Cambios, devoluciones, reintegros y notas de crédito |
| `sales-quotes-orders.md` | 10, `rules-quotes-orders.md` | Presupuestos, pedidos de clientes y «No llevó» |
| `purchases.md` | 11 | Pedidos, recepción con el sector, facturas, pagos, «viene de a N» y el plazo de pago |
| `business-overview-cash.md` | 14, la caja | Abrir la caja, mover dinero, cerrarla, sus cierres y ajustes, leyendo lo cobrado y lo pagado por `CashSources` |
| `business-overview.md` | 14, lo demás | «Cómo va el negocio», los gastos y lo que no rota |
| `catalog-c.md` | 07 c | Duplicados, uniones, la historia del precio y buscar por foto |
| `price-lists-b.md` | 08 b | Los lectores generados por IA y el chat |
| `price-lists-c.md` | 08 c; 10 · R7 | Otros formatos, ofertas, la lista propia con los servicios, los combos (sus datos y su precio, en `catalog`) y los dólares (la cotización y el precio, en `src/shared/pricing/`) |
| `offline-b.md` | 15 b; Zócalo 08 | Trabajar sin conexión: lo que se baja, la cola y la revisión al volver |
| `processes.md` | 17; Zócalo 12 | Ver y dibujar los procesos |
| `mcp.md` | 19; Zócalo 11 | Conectar una IA por MCP, con el registro de funciones |

**Cambios en los que existen**, para la 1.5 y los permisos de rol:

| Diseño | Qué cambia |
|---|---|
| `sign-in.md` | La entrada de la 1.5; entrar sin conexión pide «Trabajar sin conexión» |
| `users.md` | El catálogo con `Need`, los roles fijos por su clave, el arranque que anota y limpia los `superadmin`, R7.14 sobre lo cerrado (ADR-027); Roles y la tarjeta de sesiones y huellas detrás de su permiso |
| `device-link.md` | El indicador en la 1.5; el espejo pide «Espejo» |
| `device-settings.md`, `device-settings-b.md` | La pantalla simplificada y la completa; las paletas detrás de «Configuración completa»; el lugar `device-settings.sections` |
| `audit-log.md` | La pantalla en la 1.5; `shownWith` y el «$ •••» en cada importe; el filtro «vía IA» con «Conectar una IA» |
| `administration.md` | Simplificada y completa; los ajustes desde `SettingDef`; el lugar `administration.screens`; la pantalla IA pasa a `ai.md` |
| `offline.md` | La 1.5; el permiso «Trabajar sin conexión» |
| `manual.md` | Los capítulos nuevos y el marco de la 1.5 |
| `catalog.md`, `catalog-app.md`, `catalog-barcode.md`, `catalog-photo.md`, `catalog-photo-request.md` | La 1.5; el lugar `catalog.product-sheet`; el puerto `StockReader`; los eventos de unir, separar y cambiar la unidad; `forSale` con los componentes de un combo; `shownWith` en su grupo de la auditoría |
| `price-lists.md` | La 1.5; el CUIT del proveedor; `suppliers.namesOf`, `of` y `byTaxId`; el lugar `price-lists.supplier-sheet`; el evento `list-applied`; los permisos de 08 b y c; `shownWith` en su grupo de la auditoría |
| `mobile-data.md` | Lo que baja cada módulo nuevo al celular |

## Los grupos

Siete grupos, cada uno a cargo de un arquitecto, que pueden ir a la vez. Cada uno lee la
constitución, el glosario, la arquitectura, los ADR, la maqueta 1.5 de sus pantallas y, de los
capítulos que toca, el `summary.md` (el `rules.md` y el `screens.md`, en lo que diseña). **Las reglas
de los módulos genéricos están en Zócalo:** se leen en `docs/chapters/` del `main` de Zócalo
(repositorio `carlos-illobre/zocalo`), congelado mientras Zócalo esté en pausa (ADR-025); Ferrebress
guarda solo lo que pone la ferretería.

| Grupo | Diseños | Lee además, de Ferrebress | Lee de Zócalo | ADR |
|---|---|---|---|---|
| G1. El marco y los permisos | `frame.md`, `keyboard-shortcuts.md`; cambios en `users.md`, `device-settings.md`, `device-settings-b.md`, `device-link.md`, `sign-in.md`, `manual.md` | 00, 01, 02, 03, `common/` de la 1.5 | 00, 01, 02, 03, 04 y 13 | 040 a 049 |
| G2. Administración y servicios genéricos | `anomalies.md`, `tickets.md`, `ai.md`, `documents.md`; cambios en `administration.md`, `audit-log.md` | 05, 06, y lo que piden los demás de la IA y los documentos | 05, 06, 09 y 10 | 050 a 059 |
| G3. Catálogo y listas | `catalog-c.md`, `price-lists-b.md`, `price-lists-c.md`; cambios en `catalog*.md` y `price-lists.md` | 07, 08, 10 · R7 (combos, servicios y dólares) | 10 | 060 a 069 |
| G4. Depósito | `stock.md`, `stock-counts.md` | 07, 09, 11 (recibir), 16 | — | 070 a 079 |
| G5. Vender y clientes | `payments.md`, `customers.md`, `sales.md`, `sales-invoicing.md`, `sales-after-sale.md`, `sales-quotes-orders.md` | 09, 10, 13 | — | 080 a 089 |
| G6. Compras y la caja | `business-overview-cash.md`, `purchases.md`, `business-overview.md` | 09, 10, 11, 13, 14 | — | 090 a 099 |
| G7. Sin conexión, procesos y MCP | `offline-b.md`, `processes.md`, `mcp.md`; cambios en `offline.md` y `mobile-data.md` | 15, 17, 19, y los diseños de G4 a G6 en lo que se hace sin conexión | 08, 11 y 12 | 100 a 109 |

G6 empieza por `business-overview-cash.md`, que va en una entrega temprana. G7 empieza con procesos y
MCP; `offline-b.md` lo termina cuando G4, G5 y G6 tienen sus comandos.

### Lo que reparte la base entre grupos

- **Combos y dólares:** G3 diseña sus datos (los combos en `catalog`, la cotización en `price-lists`) y
  la regla del precio (`src/shared/pricing/`); G5 diseña venderlos (tomar el stock de los componentes,
  cobrar en dólares) con la fachada de G3.
- **Los atajos:** G1 diseña la capa, el mapa y los atajos de arranque; cada grupo, las teclas de sus
  pantallas en su propio diseño.
- **Sin conexión:** todo el módulo `offline` es de G7 (`offline.md` y `offline-b.md`); cada grupo dice en
  su diseño qué comandos acepta sin conexión, con la forma de la base.
- **Los ítems libres** son de G5 (`sales.md`), aunque su pantalla esté en la parte Catálogo.
- **Cobrar** es de G5 (`payments.md`); **«Hay N»**, de G4 (`stock.md`).
- **Los archivos de armado** (`src/*/assembly/`) los diseña G1 en su forma; cada grupo lista en su
  diseño lo que registra, y la 3d lo junta.

### Cómo no se pisan

- **Cada grupo escribe solo sus archivos,** sus filas en el [índice de ADR](adr/README.md) (en su
  rango) y sus palabras en el [glosario](../project/glossary.md), en su sección: G1, G2 y G7 en «Lo
  que viene de Zócalo»; G3 en «Catálogo»; G5 en «Ventas» y «Clientes»; G6 en «Números del negocio» y,
  en «Compras y stock», las de compras; G4, en «Compras y stock», las de stock y conteos. Dos grupos en
  la misma sección suman sus palabras sin cambiar las del otro.
- **Cada diseño tiene dos secciones para lo que cruza** (la plantilla de `modules/README.md`): «Lo que
  ofrezco» (su fachada, sus eventos, los puertos que llena, sus lugares y lo que registra) y «Lo que
  pido a otros módulos» (una función más, un evento, un permiso, un dato en una pantalla de otro). Lo
  que pide no se escribe en el diseño ajeno: el arquitecto de la base lo junta en la 3d.
- **La base no se toca:** si un grupo encuentra que la arquitectura o un ADR de la base no le alcanza,
  lo dice en «Lo que pido a otros módulos»; la corrección usa los ADR 033 a 039.
- **Los capítulos no se tocan.** Una regla que no alcanza para diseñar, o dos que no cierran, se
  listan para Carlos; el diseño sigue con lo demás.

## Las revisiones

1. **La 3c de la base** está hecha ([diseño](base-design-review.md) y
   [seguridad](base-security-review.md)) y corregida en la arquitectura y los ADR 026 a 032.
2. **Con todos los grupos terminados, las tres revisiones del diseño entero:** 3b, performance
   (`performance-review.md`, con las metas de cada pantalla, que los diseños copian en su sección de
   metas); y 3c, diseño y seguridad (`design-review.md` y `security-review.md`), que miran además lo que
   cruza entre grupos: lo pedido con lo ofrecido, los eventos con quien los escuche, los lugares con
   quien los ofrezca, los permisos del catálogo usados por alguien y que cada registro declare su `need`.
3. **3d:** el arquitecto de la base junta los pedidos entre módulos, corrige con lo que encontraron
   los revisores y se lo presenta a Carlos.

## Las entregas

El orden de la etapa 4. Cada entrega deja algo que se puede probar en la ferretería y no necesita las
que le siguen.

| Entrega | Qué trae | Depende de |
|---|---|---|
| E1a. La base de la 1.5 | El marco, las piezas, las paletas, los registros y el armado (con T152), el catálogo de permisos con `Need`, los roles fijos, y «Ver quién hizo qué» sin «Ver costos», con `shownWith` | — |
| E1b. Lo hecho, en la 1.5 | 01 a 06, 07a y b, 08a y 15a en `views/v15/`, con lo que piden sus permisos; Anomalías (06 b) con su registro de tipos; los documentos (el PDF, el enlace y la hoja para mandar); el CUIT del proveedor; al final se borra `views/basic/` | E1a |
| E2. Stock (09) | Cuánto hay, el mínimo, ajustes, fallados y sectores; en la ficha del producto; las funciones de proveedores de `price-lists` que piden los fallados | E1b |
| E3. Mejoras y errores (12) | Avisar y atender; puede ir a la vez que E2 | E1b |
| E4. Clientes (13) | Los clientes y su cuenta corriente, sin vender todavía; Cobrar (`payments`) llega acá, con el pago de una cuenta | E1b |
| E5. Vender (10, primera parte) | Vender, Cobrar con todos los medios, en cuenta corriente, ventas del día, anular, cambios y devoluciones | E2, E4 |
| E6. La caja (14, primera parte) | Abrir la caja, mover dinero y cerrarla, con sus cierres y ajustes; lo de Compras se suma cuando llega | E5; de E8, E8.07 (los dos llenan puertos en el armado del servidor) |
| E7. La factura (10, segunda parte) | ARCA, la factura y la nota de crédito, el PDF de la factura y mandarla (con los documentos de E1b) | E5; E4 (el padrón) |
| E8. Presupuestos y pedidos (10, tercera parte) | Presupuestos, pedidos de clientes con sus reservas, la seña y el retiro facturados, y «No llevó» | E5; de E7, E7.05 (los contratos de `sales`), E7.07 (la cola de facturas) y E7.08b |
| E9. Compras (11, sin IA) | Pedidos, recepción con el sector, facturas, pagos y deuda con los proveedores; el pago en efectivo entra en la caja; los productos propios | E2, E6, E8 (los pedidos de clientes y «No llevó» que usa «Para comprar»); su cierre espera a los de E1a a E8 |
| E11. Cómo va el negocio (14) | Las seis pestañas de Negocio y los gastos | E9; E14.01 (`namesOf` y `costOf`) |
| E12. Los conteos (16) | Contar por sector, revisar y cerrar; la hoja para contar en papel | E9; E13 (el comando sin conexión) y E14 (E14.01 y E14.07) |
| E13. Trabajar sin conexión (15 b) | La copia cifrada y los comandos de cada módulo: vender, cobrar, clientes, recibir y la caja sin internet; «Hecho sin conexión» | E9 |
| E14. Duplicados e historia (07 c) | Duplicados por reglas, unir y separar, la historia del precio | E9; E13.03 |
| E16. Otros formatos, propios, combos y dólares (08 c) | Ofertas, la lista propia con sus servicios, combos y dólares; el proveedor en uso | E13 y E14 |
| E17. Los procesos (17) | Los procesos dibujados y su editor | E9 |
| E18. Conectar una IA (19) | Una IA conectada que lee con los permisos de la persona | E9; E13.03 (`verifyGoogle`) |
| E10. La IA y la foto de la factura de compra (11 con `ai`) | La clave de Claude con sus topes y sus usos; la foto del remito o la factura llena la recepción; duplicados con Claude y buscar con una foto (07 c) | Los cierres de E11 a E14 y de E16 a E18 |
| E15. Los lectores con IA (08 b) | La IA escribe el lector de una planilla nueva; las listas en PDF (08 c) | E10 y los cierres de E11 a E14 y de E16 a E18 |

Con E1 a E9 está lo necesario para empezar a usarlo en la ferretería (roadmap, «Etapas del
producto»). Después, en este orden: «Cómo va el negocio» y lo demás de 14, los conteos (16), trabajar sin
conexión (15 b), duplicados e historia (07 c, sin lo de la IA), otros formatos, propios, combos y dólares
(08 c, con lo suyo en 10, sin el PDF), los procesos (17) y conectar una IA (19), que empiezan cuando cerró
E9; y al final de todo, lo que necesita la clave de IA: la IA y la foto de la factura de compra (11 con `ai`, con los
duplicados con Claude y buscar con una foto) y los lectores con IA (08 b, con las listas en PDF), que
empiezan cuando cerraron todas las demás. El [plan de trabajo](../project/work-plan/README.md) parte cada
entrega en paquetes, con sus hitos, y la tabla de arriba va en ese orden.

### Cada tarea, en su entrega

Cada diseño numera sus tareas; esta tabla dice en qué entrega va cada una cuando no es la de su capítulo.
La tarea «Lo que piden los demás diseños» de cada diseño dice la suya al lado del número.

| Entrega | Tareas que van en ella aunque su diseño sea de otra |
|---|---|
| E1a | `frame` 1 a 16 (14: las piezas comunes del servidor; 15: los estilos y `platform/appearance/theme.ts`; 16: las piezas del kit); `keyboard-shortcuts`; `administration` 1 a 5 (el registro de ajustes); `audit-log` 1 a 6 sin `stockMovements`; `users` 1 a 17 (la 12 declara el catálogo de permisos entero); de `sign-in` 14, solo el paso `reauth` |
| E1b | `catalog.md` § 13 lo que ya existe; `catalog-photo` 5 a 7 (la vista 1.5, la caché `immutable` y achicar antes de subir); `device-settings`; `sign-in` 1 a 13; `anomalies` 1 a 7 sin la función para una IA; `documents` 1 a 3, 5 y lo de la 6 que no es de una clase; de `price-lists` 2, el CUIT del proveedor (`006-supplier-tax-id`) y `src/shared/tax-id/` |
| E2 | Todo `stock`, con sus sectores (tarea 11: la ABM y la asignación sin «Conteos»), salvo `take` con los combos abiertos (08 c); de `catalog-c`: `search` con `stocked` y `withDiscontinued`, `cardsOf`, `catalog.products-discontinued`, `setListedWithStock` con la migración `007-listed-with-stock` y el puerto `StockReader`; `audit-log` con `stockMovements`; de `price-lists-c` 12, las funciones de proveedores (las piden los fallados) |
| E3 | `tickets`; de `sign-in` 14, `pendingKey` |
| E4 | `customers` CL1 a CL11, CL14, CL15 y CL17, CL18 sin los comandos (CL13 va en E13); `payments` P0 a P5 (la `Bill`, el reparto y `allocate` primero) |
| E5 | `sales` S1 a S8, S10, S11, S15, S16, S18 y la parte de S19 que es de vender; de `catalog.md` § 13, `forSale` ampliado (con la migración `008-for-sale`, que crea también `products.kind`); de `catalog-c`, la tabla `product_equivalences` y `resolve` (sin uniones todavía, devuelve el mismo `id`); `customers` CL16; `sales-after-sale` D1 a D10 |
| E6 | `business-overview-cash` C1 a C11 y C13 a C16; C12 con `sales` y `customers`; `sales` S9; `customers` CL12 |
| E7 | `sales-invoicing` sin F7; de `documents`, las clases de la factura y la nota de crédito |
| E8 | `sales-quotes-orders`; de `sales-invoicing`, F7 (la seña y el retiro facturados, con Q6) |
| E9 | `purchases` P1 a P13, P15, P16, P18 (sin la foto) y P19 a P21; C12 con `purchases`; de `price-lists-c` 12, `ownProductIds` con las migraciones `009-own` del catálogo y `007-own` de las listas |
| E11 | `business-overview`; de `sales` S19, `report`, `ranking`, `soldSince` y `lastSoldAt`; lo que quedaba de `business-overview-cash` (`cashExpensesBetween`) |
| E12 | `stock-counts`; de `sales` S19, `unitsSold` |
| E13 | `offline-b` (la 11: todos los comandos sin conexión de cada módulo); `sign-in` 14 sin `reauth` ni `pendingKey`; `device-link` 18; `sales` S14 y los comandos de S19; `sales-after-sale` D8 y D11; `customers` CL13 y los comandos de CL18; `purchases` P17; los comandos de `tickets` y de la caja |
| E14 | Lo demás de `catalog-c` (las migraciones `010-merge` y `011-duplicates`) sin lo de la IA; `catalog-photo` § 14, unir |
| E16 | `price-lists-c` (las migraciones `009-offers-dollars` y `012-bundles`) sin la 5 (el PDF); `sales` S13 y S17; `stock` 17, `take` con los combos abiertos |
| E17 | `processes` |
| E18 | `mcp` (la 5: todas las funciones para una IA, con la de `anomalies` 7 y la de `business-overview` N13) |
| E10 | `ai`; `purchases` P14 y la parte de P18 de la foto; de `catalog-c`, los usos de la IA de la 1, la 9 (duplicados con Claude y buscar con una foto) y lo de la IA de la 10; `catalog-photo` § 14, buscar con una foto; `sales` S12 |
| E15 | `price-lists-b` (la migración `008-ai-readers`); de `price-lists-c`, la 5 (el PDF) y la subida que acepta PDF de la 11 |

