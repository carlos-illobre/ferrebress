# Plan del diseño técnico

Cómo se escribe el diseño técnico de toda la aplicación (constitución, «Las etapas del proyecto»,
etapa 3) sobre la base común: la [arquitectura](architecture.md) y los ADR 026 a 031. La base fija lo
que cruza; cada diseño de módulo fija lo suyo y no cambia lo de la base: si necesita otra cosa, lo
pide (abajo, «Cómo no se pisan»).

## Los diseños que faltan

**Nuevos**, uno por módulo o por etapa de un módulo, en `docs/technical/modules/`:

| Diseño | Capítulo | Qué cubre |
|---|---|---|
| `frame.md` | 00, Zócalo 00 | El marco de la 1.5: el menú, la barra de abajo, «Más», los números, el ojo, la tarjeta de la conexión, el registro del menú |
| `keyboard-shortcuts.md` | Zócalo 13 | Los atajos de arranque y los de cada pantalla, detrás del permiso |
| `anomalies.md` | 06 b, Zócalo 06 | Hoy dentro de `administration.md` y `price-lists.md`: el registro de tipos de anomalía, sus números y su pantalla en la 1.5 |
| `tickets.md` | 12, Zócalo 09 | Mejoras y errores, con la captura pedida al celular |
| `ai.md` | Zócalo 10 | El módulo de la IA: la clave, el tope, los usos y el gasto (ADR-031) |
| `documents.md` | 10, 11, 13 | Los PDF, las planillas, los enlaces para mandar y WhatsApp (ADR-029) |
| `stock.md` | 09 | Cuánto hay, reservas, fallados, sectores, ajustes y sus anomalías |
| `stock-counts.md` | 16 | Los conteos por sector, su revisión y las clases de productos |
| `customers.md` | 13 | Los clientes, su cuenta corriente, los cobros y el padrón de ARCA |
| `sales.md` | 10, `rules.md` | Vender y cobrar, las ventas del día, corregir y anular |
| `sales-invoicing.md` | 10, `rules-invoicing.md` | La factura electrónica de ARCA y el adaptador |
| `sales-after-sale.md` | 10, `rules-after-sale.md` | Cambios, devoluciones, reintegros y notas de crédito |
| `sales-quotes-orders.md` | 10, `rules-quotes-orders.md` | Presupuestos, pedidos de clientes y «No llevó» |
| `purchases.md` | 11 | Pedidos, recepción, facturas, pagos y saldos con los proveedores |
| `business-overview.md` | 14 | La caja, sus cierres, los gastos y «Cómo va el negocio» |
| `catalog-c.md` | 07 c | Duplicados, uniones, la historia del precio y buscar por foto |
| `price-lists-b.md` | 08 b | Los lectores generados por IA y el chat |
| `price-lists-c.md` | 08 c | Otros formatos, ofertas, productos propios, combos y dólares |
| `offline-b.md` | 15 b | Trabajar sin conexión: lo que se baja, la cola y la revisión al volver |
| `processes.md` | 17 | Ver y dibujar los procesos |
| `mcp.md` | 19 | Conectar una IA por MCP |

**Cambios en los que existen**, para la 1.5 y los permisos de rol:

| Diseño | Qué cambia |
|---|---|
| `sign-in.md` | La entrada de la 1.5; entrar sin conexión pide «Trabajar sin conexión» |
| `users.md` | Los roles fijos Superadministrador y Vendedor, los permisos `superadmin` y el catálogo nuevo (ADR-027); Roles y la tarjeta de sesiones y huellas detrás de su permiso |
| `device-link.md` | El indicador en la 1.5; el espejo pide «Espejo» |
| `device-settings.md`, `device-settings-b.md` | La pantalla simplificada y la completa; las paletas detrás de «Configuración completa» |
| `audit-log.md` | La pantalla en la 1.5; el filtro «vía IA» con «Conectar una IA» |
| `administration.md` | Simplificada y completa; los ajustes desde el registro; la pantalla IA pasa a `ai.md` |
| `offline.md` | La 1.5; el permiso «Trabajar sin conexión» |
| `manual.md` | Los capítulos nuevos y el marco de la 1.5 |
| `catalog.md`, `catalog-app.md`, `catalog-barcode.md`, `catalog-photo.md`, `catalog-photo-request.md` | La 1.5; el lugar `catalog.product-sheet`; el puerto `StockReader`; los eventos de unir y separar; las fachadas para vender |
| `price-lists.md` | La 1.5; `suppliers.namesOf` y `of`; el evento `list-applied`; los permisos de 08 b y c |
| `mobile-data.md` | Lo que baja cada módulo nuevo al celular |

## Los grupos

Siete grupos, cada uno a cargo de un arquitecto, que pueden ir a la vez. Cada uno lee la
constitución, el glosario, la arquitectura, los ADR, la maqueta 1.5 de sus pantallas y el `summary.md`
de los capítulos que toca (el `rules.md`, en lo que diseña), y escribe solo en sus archivos.

| Grupo | Diseños | Lee además | ADR |
|---|---|---|---|
| G1. El marco y los permisos | `frame.md`, `keyboard-shortcuts.md`; cambios en `users.md`, `device-settings.md`, `device-settings-b.md`, `device-link.md`, `sign-in.md`, `manual.md` | 00, 01, 02, 03, `common/` de la 1.5 | 040 a 049 |
| G2. Administración y servicios genéricos | `anomalies.md`, `tickets.md`, `ai.md`, `documents.md`; cambios en `administration.md`, `audit-log.md`, `offline.md` | 05, 06, 15 a, y lo que piden los demás de la IA y los documentos | 050 a 059 |
| G3. Catálogo y listas | `catalog-c.md`, `price-lists-b.md`, `price-lists-c.md`; cambios en `catalog*.md` y `price-lists.md` | 07, 08, 10 (combos y dólares) | 060 a 069 |
| G4. Depósito | `stock.md`, `stock-counts.md` | 07, 09, 11 (recibir), 16 | 070 a 079 |
| G5. Vender y clientes | `customers.md`, `sales.md`, `sales-invoicing.md`, `sales-after-sale.md`, `sales-quotes-orders.md` | 09, 10, 13 | 080 a 089 |
| G6. Compras y números | `purchases.md`, `business-overview.md` | 09, 10, 11, 13, 14 | 090 a 099 |
| G7. Procesos, MCP y sin conexión | `processes.md`, `mcp.md`, `offline-b.md`; `mobile-data.md` | 15, 17, 19 y los diseños de G4 a G6 en lo que se hace sin conexión | 100 a 109 |

G7 empieza con procesos y MCP; `offline-b.md` lo termina cuando G4, G5 y G6 tienen sus comandos.

### Cómo no se pisan

- **Cada grupo escribe solo sus archivos,** sus filas en el [índice de ADR](adr/README.md) (en su
  rango) y sus palabras en el [glosario](../project/glossary.md), en su sección: G1, G2 y G7 en «Lo
  que viene de Zócalo»; G3 en «Catálogo»; G4 en «Compras y stock», en lo de stock y conteos; G5 en
  «Ventas» y «Clientes»; G6 en «Compras y stock», en lo de compras, y en «Números del negocio».
- **Lo que cambia en otro módulo** (una función más en una fachada, un evento, un permiso, un dato en
  una pantalla de otro) no se escribe en el diseño ajeno: va en una sección «Lo que pido a otros
  módulos» del propio diseño, y el arquitecto de la base lo junta en 3d.
- **La base no se toca:** si un grupo encuentra que la arquitectura o un ADR de la base no le
  alcanza, lo dice en esa misma sección; la corrección usa los ADR 032 a 039.
- **Los capítulos no se tocan.** Una regla que no alcanza para diseñar, o dos que no cierran, se
  listan para Carlos; el diseño sigue con lo demás.

## Las revisiones

1. **Antes de los grupos, una 3c chica de la base:** `design-reviewer` y `security-reviewer` leen la
   arquitectura y los ADR 026 a 031, para que un error de la base no se copie en siete diseños. Lo que
   encuentran lo corrige el arquitecto de la base.
2. **Con todos los grupos terminados, las tres revisiones del diseño entero:** 3b, performance
   (`performance-review.md`, con las metas de cada pantalla, que los diseños copian en su sección 9);
   y 3c, diseño y seguridad (`design-review.md` y `security-review.md`), que miran además lo que cruza
   entre grupos: las fachadas pedidas y las ofrecidas, los eventos con quien los escuche, los permisos
   del catálogo usados por alguien.
3. **3d:** el arquitecto de la base junta los pedidos entre módulos, corrige con lo que encontraron
   los revisores y se lo presenta a Carlos con el orden de las entregas.

## Las entregas

Lo que se propone a Carlos para la etapa 4; el orden lo fija él. Cada entrega deja algo que se puede
probar en la ferretería y no necesita las que le siguen.

| Entrega | Qué trae | Depende de |
|---|---|---|
| E1a. La base de la 1.5 | El marco, las piezas, las paletas, los registros (con T152), el catálogo de permisos y los roles fijos | — |
| E1b. Lo hecho, en la 1.5 | 01 a 08 a en `views/v15/`, con lo que piden sus permisos; al final se borra `views/basic/` | E1a |
| E2. Stock (09) | Cuánto hay, ajustes, fallados, sectores y sus anomalías; en la ficha del producto | E1b |
| E3. Mejoras y errores (12) | Avisar y atender; puede ir a la vez que E2 | E1b |
| E4. Clientes (13) | Los clientes y su cuenta corriente, sin vender todavía | E1b |
| E5. Vender (10, primera parte) | Vender, cobrar con todos los medios, en cuenta corriente, ventas del día, anular, cambios y devoluciones | E2, E4 |
| E6. La factura (10, segunda parte) | ARCA, la factura y la nota de crédito, el PDF y mandarla por WhatsApp | E5 |
| E7. Presupuestos y pedidos (10, tercera parte) | Presupuestos, pedidos de clientes con sus reservas y «No llevó» | E5 |
| E8. Compras (11, sin IA) | Pedidos, recepción, facturas, pagos y deuda con los proveedores | E2 |

Con E1 a E8 está el juego para empezar a usarlo en la ferretería (roadmap, «Etapas del producto»).
Después, en este orden: la IA y la foto de la factura de compra (11 con `ai`), «Cómo va el negocio» y
la caja con sus cierres (14), los conteos (16), trabajar sin conexión (15 b), duplicados e historia
(07 c), los lectores con IA (08 b), otros formatos, propios, combos y dólares (08 c, con lo suyo en
10), los procesos (17) y conectar una IA (19).

Mientras no está 14, la caja de Vender muestra lo cobrado del día leído de las fachadas, sin cierre;
el cierre llega con 14.

## Lo que falta decidir

Lo que el diseño necesita de Carlos para seguir, cada pregunta con sus opciones (la recomendada,
primero):

1. **ARCA.** a) Hablar directo con los servicios de ARCA (WSAA, WSFEv1 y el padrón): gratis y sin
   terceros, con un adaptador propio que hay que mantener cuando ARCA cambie. b) Un servicio
   intermediario: más rápido de programar, pero se paga por mes y otra empresa ve cada factura.
2. **La llave de los secretos** ([ADR-030](adr/ADR-030-business-secrets.md)). a) En el `.env` del
   servidor, fuera de la base y de las copias. b) En un servicio de llaves de la nube: más seguro si
   alguien se lleva el servidor, pero cuesta y suma un servicio externo por ferretería.
3. **Cuánto se guardan las ventas, las compras y los pagos en la base.** 14 compara con el año
   anterior. a) Todo, y se revisa junto con T116. b) Dos años, y lo más viejo solo en la auditoría.
4. **Clientes antes de Vender.** El plan dice que 13 depende de 10; el diseño los invierte porque la
   venta en cuenta corriente carga la cuenta en la misma transacción. a) Primero lo central de 13
   (E4) y después vender. b) Vender sin cuenta corriente, y 13 la suma después, con un cambio en 10.
5. **La 1.5 en el ambiente de pruebas.** a) Detrás de `?view=v15` hasta que pasen todos los módulos,
   y entonces reemplaza a la de hoy de una vez. b) Módulo por módulo, con las dos interfaces mezcladas
   en la misma aplicación mientras dura.
