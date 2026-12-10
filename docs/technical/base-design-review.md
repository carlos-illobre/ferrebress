# Revisión del diseño de la base (3c chica, T154)

Revisión de `design-reviewer` sobre la base común del diseño técnico, antes de que los siete grupos
diseñen los módulos: [architecture.md](architecture.md) («La vista 1.5», «Los permisos de rol», «Lo que
cruza entre módulos», «Pasar un módulo hecho a la 1.5», «Lo genérico y lo de la ferretería» y los
controles), los ADR [026](adr/ADR-026-view-v15.md) a [031](adr/ADR-031-ai-module.md) y el
[plan del diseño técnico](design-plan.md). Se compara con la
[constitución](../project/constitution.md), los capítulos de Ferrebress, los de Zócalo (congelados) y
la maqueta 1.5.

**Gravedad:** «Frena» = hay que corregirlo en la base antes de lanzar los grupos, porque se copiaría
en varios diseños o los haría chocar. «Mejora» = conviene, pero no impide empezar.

**Lo que no se pudo comprobar:** si Carlos ya contestó T153 (en el plan figura sin tildar; T154
depende de ella); la arquitectura de Zócalo en GitHub (no se leyó: la base dice que esta página
describe el monolito entero); la revisión de seguridad, que hace `security-reviewer` aparte (acá solo
lo que se ve desde el diseño).

## Resumen

| # | Hallazgo | Gravedad |
|---|---|---|
| 1 | Faltan dos inclusiones de permisos que dicen los capítulos | Frena |
| 2 | El menú y las rutas no pueden pedir «A y (B o C)» | Frena |
| 3 | La regla del ojo («algún permiso `sensitive`») contradice 00 · R1.13 y 13 · R1.3 | Frena |
| 4 | «Viene de a N» y el mínimo: dueño y forma contrarios al capítulo | Frena |
| 5 | Datos sin dueño en la tabla: combos, ofertas, lista propia, ítems libres, cotización, plazo y CUIT del proveedor | Frena |
| 6 | Un solo lugar con nombre (`slots/`), cuando la maqueta y los capítulos piden al menos ocho, y dos diálogos compartidos sin dueño | Frena |
| 7 | La forma de los registros (ajustes, anomalías, documentos) no está fijada; `documents.register` con un solo permiso no alcanza | Frena |
| 8 | Todos los genéricos tienen el orden «1»: el control de quién llama a quién no puede decidir entre ellos | Frena |
| 9 | La base da por contestadas preguntas abiertas de T153 | Frena hasta T153 |
| 10 | El plan no manda a leer los capítulos de Zócalo, y la sección de pedidos tiene dos nombres | Frena (arreglo de minutos) |
| 11 | Grupos que se pisan o tareas sin grupo | Frena |
| 12 | Contratos incompletos: actividad del cliente, anulaciones después del cierre, cambio de unidad | Mejora alta |
| 13 | Los números del menú en memoria: solo están contadas las anomalías | Mejora |
| 14 | Contradicciones menores de forma (tipo de la plata, archivos del módulo, armado) | Mejora |
| 15 | Complejidad: cinco mecanismos de cruce y tres lugares de armado; e2e en claro y oscuro | Mejora |
| 16 | Seguridad vista desde el diseño | Mejora |
| 17 | Vendedor sin Caja en las entregas E1 a E8 | Pregunta para Carlos |
| 18 | Detalles de texto | Mejora |

## 1. Escenarios y reglas sin cubrir (permisos)

### 1.1 Faltan dos inclusiones — Frena

- **Dónde:** architecture.md, «Los permisos de rol → El catálogo», tabla y el párrafo de debajo («Las
  inclusiones son las de 02 · R7.1, 02 · R9.2, 10 · R1.3 y 16 · R1.2»).
- **Qué propone:** `customers.manage` sin inclusiones; `catalog.merge` incluye solo `catalog.duplicates`.
- **Qué veo:**
  - 13 · R1.2: «Administrar clientes» incluye «Ver clientes». Falta `customers.view`.
  - 07 · R16.1: «Unir productos» incluye «Ver costos». Falta `price-lists.costs` (además de
    `catalog.duplicates`, de 02 · R7.1).
  - Las fuentes que cita el párrafo dejan afuera 07 · R2.7, R4.3, R16.1; 08 · R1.2, R10.14, R17.2;
    11 · R1.2; 13 · R1.2; 14 · R1.2, R9.2. El resto de la tabla coincide con los capítulos (lo revisé
    renglón por renglón, también contra Zócalo 02 · R7.1, R7.4 y 10 · R2.4).
- **Por qué frena:** G1 arma el catálogo y los roles desde esta tabla; G3 y G5 la copian. Sin la
  inclusión, el servidor dejaría unir productos a quien no ve costos, y la historia de la unión
  muestra costos (07 · R16.3).

### 1.2 El registro del menú y las rutas no expresan «A y (B o C)» — Frena

- **Dónde:** architecture.md, «El marco» (`permission` o `anyOf`) y «Cómo se pregunta»
  (`require` / `requireAny`); ADR-027.
- **Qué veo:** varias reglas piden dos permisos a la vez, o uno y alguno de otros:
  - Conteos se ve con «Contar stock» o «Ajustar stock» (16 · R1.3), pero el capítulo entero es el
    permiso «Conteos» (16 · R10.1): `stock-counts.use` **y** (`stock-counts.count` **o**
    `stock.adjust`).
  - «Una parte que pedía además otra extensión la ve quien tiene los dos permisos» (02 · R9.3), por
    ejemplo buscar con una foto: «Duplicados e historia» **e** «IA» (07 · R17.3).
  - Contestar el chat del lector: «Chatear con la IA» **y** «Cargar listas» (08 · R10.8).
  - La cotización del dólar en Administración, con «Productos en dólares» (06 · R23.6).
- **Qué propongo:** una sola forma para el menú, las rutas y el modelo: una condición
  (`{ all: [...], any: [...] }`) o una función `(can) => boolean` con un permiso «que nombrar» para
  «Sin permiso». Decidirla en la base; si no, G1, G3 y G4 inventan tres.

### 1.3 Cuándo se ve el ojo — Frena

- **Dónde:** architecture.md, «El marco», el ojo («se ve solo si la persona tiene algún permiso
  marcado `sensitive`»); ADR-027, la marca `sensitive`.
- **Qué veo:** Zócalo 00 · R1.15 dice que lo ve toda persona que pueda ver algún importe sensible.
  En Ferrebress son sensibles los saldos de los clientes (00 · R1.13), y la lista de clientes con su
  saldo la ve **cualquiera con sesión**, sin permiso (13 · R1.3). Entonces cualquiera con sesión ve
  importes sensibles y el ojo tiene que estar, aunque no tenga ningún permiso marcado. Pasa algo
  parecido con la caja (sensible en 00 · R1.13): «Mover dinero de la caja» muestra los retiros, los
  gastos y los ingresos de la caja abierta (14 · R1.3) y no lleva la marca.
- **Qué propongo:** o el ojo está siempre para quien entró (lo más simple: hoy todos ven algún saldo),
  o la marca vale también para «lo que ve cualquiera con sesión» y se suma a los permisos de caja.
  Es una decisión de lectura de la regla: si hay duda, se le pregunta a Carlos. Lo que no puede
  quedar es la regla actual, que G1 programaría en el marco.

## 2. Contratos entre módulos: dueños, fachadas, eventos y lugares

### 2.1 «Viene de a N» y el mínimo — Frena

- **Dónde:** architecture.md, «El orden y los dueños de los datos» (`purchases`: «bultos y condiciones
  de cada proveedor») y «Las fachadas» (`purchases.packSizeOf(productId, supplierId)`).
- **Qué veo:**
  - 11 · R4.3 y 07 · R9.5: «Viene de a N» es **un dato del producto**, no del proveedor; se carga en la
    ficha del producto con «Cambiar los datos de un producto» (permiso de `catalog`). La firma con
    `supplierId` y el dueño «de cada proveedor» lo contradicen.
  - El mínimo (09 · R8.1) se carga igual, en la ficha y con el permiso de `catalog`, y lo usa `stock`
    en sus consultas (stock bajo, el número del menú). La tabla no dice de quién es.
  - Además `packSizeOf` no tiene quien la llame: está en `purchases` (orden 7) y solo la podrían usar
    8 y 9, que no la necesitan.
- **Qué propongo:** aplicar la regla de ADR-028 («el dueño es el que lo usa en sus consultas») y
  escribirlo: el mínimo es de `stock`, «Viene de a N» de `purchases` (o de `catalog`, si se prefiere que
  esté con el producto), los dos por producto; se ven y se cambian en la ficha por el lugar
  `catalog.product-sheet`, con una ruta del dueño que pide `catalog.products`. Sin esto, G3, G4 y G6
  diseñan tres formas del mismo campo.

### 2.2 Datos sin dueño — Frena

- **Dónde:** architecture.md, «El orden y los dueños de los datos».
- **Qué falta:** los combos y sus componentes (10 · R7; 07 · R9.6), las ofertas (08 · R13), la lista
  propia y los servicios (08 · R14; 10 · R7.6), los ítems libres (10 · R2.9, en Catálogo → Ítems
  libres, con «Cargar listas»), la cotización del dólar (06 · R14; 08 · R15), el plazo de pago y el CUIT
  del proveedor (11, «Lo que se agrega a otras pantallas»: en la ficha de 08) y «Para recordar»
  (13 · R9.3).
- **Por qué frena:** los combos cruzan tres grupos (G3 los arma, G5 los vende y descuenta el stock de
  sus componentes, G4 descuenta); el evento `catalog.products-merged` no los nombra entre quienes
  escuchan, y unir un producto que es componente de un combo tiene que pasar al combo. Con dueño fijado,
  hace falta también la fachada (`componentsOf(ids)` o lo que dé `forSale`).

### 2.3 Lugares con nombre y diálogos compartidos — Frena

- **Dónde:** architecture.md, «Cómo usa una pantalla el kit» y «Los registros» (solo
  `catalog.product-sheet`); ADR-026.
- **Qué veo**, en la maqueta 1.5 (`screens.md`) y en las secciones «Lo que se agrega a otras pantallas»
  de los capítulos:
  - la ficha del cliente recibe las ventas, presupuestos y pedidos (10) → `customers.customer-sheet`;
  - la ficha del proveedor recibe el plazo de pago y el CUIT (11) → `price-lists.supplier-sheet`;
  - Administración (genérica) recibe pantallas enteras: Archivos de listas y Lectores (08), IA (`ai`),
    IA conectadas (`mcp`), Anomalías con «Hecho sin conexión» (`offline`);
  - Configuración (genérica) recibe «Trabajar sin conexión» (`offline`), «Mis IA conectadas» (`mcp`) y
    Atajos de teclado;
  - Anomalías (genérica) abre «Hay N» de `stock` a un toque (09, «Lo que se agrega a Administración»;
    maqueta: `stock-adjust` lo abren `stock`, `products` y `anomalies`);
  - «Sacar N» (09) recibe el motivo «Devolución al proveedor» (11 · R9.4);
  - Cobrar (`charge`) lo usan `sale`, `customer-orders` y `collect-account` (13). Si es de `sales`,
    `customers`, que va antes, no lo puede usar.
- **Qué propongo:** una tabla en la base con cada lugar (quién lo ofrece, quién pone algo, qué recibe)
  y el dueño de cada diálogo compartido (Cobrar: en `customers` o en una pieza de `payments`; «Hay N»:
  en `stock`, ofrecido a Anomalías por el registro del tipo de anomalía). Quien ofrece el lugar es otro
  grupo que quien lo llena: si no está en la base, nadie lo diseña.

### 2.4 La forma de los registros — Frena

- **Dónde:** architecture.md, «Los registros»; ADR-029 (`documents.register(kind, { permission, render })`).
- **Qué veo:** los siete grupos registran ajustes, tipos de anomalía y documentos, y la base fija solo
  la forma de los permisos y del menú.
  - **Ajustes:** cada uno necesita, por lo menos, si está en la versión simplificada o en la completa
    (06 · R23.1, R23.4; constitución XIII), el permiso para verlo (06 · R23.6) y el permiso para
    cambiarlo (el CUIT y el certificado, solo el Superadministrador: 02 · R7.4), el valor de arranque,
    el rango y su grupo.
  - **Tipos de anomalía:** su texto, el enlace a lo que la causa, la acción a un toque («Hay N»), el
    permiso para verla y cómo se cuenta para el número de Más.
  - **Documentos:** un solo `permission` por clase no alcanza. «Vender» manda la factura de **una venta
    propia de hoy** (10 · R1.2); «Cerrar la caja» manda el resumen **del cierre que está haciendo** y «Ver
    los cierres de caja» el de cualquiera (14 · R1.2). Hace falta `canRead(person, id)` por clase, que
    decida con el dato, y que se use al bajar y al crear el enlace.
- **Qué propongo:** fijar los tres tipos (`SettingDef`, `AnomalyTypeDef`, `DocumentKind`) en la base,
  como ya está `PermissionDef`.

### 2.5 Contratos incompletos — Mejora alta

- **La actividad del cliente.** El puerto `CustomerActivity` se usa «si se puede borrar o unir», pero
  la ficha del cliente muestra sus ventas, presupuestos, pedidos y lo que más compra (13 · R1.2). Y la
  fachada `sales.activityOf(customerId)` no tiene quién la llame: `customers` va antes. Decir si la
  ficha usa el puerto o un lugar (2.3), y sacar la fachada sobrante.
- **Las anulaciones después del cierre.** 14 · R7.3 y 13 · R7.9: anular un cobro en efectivo después
  del cierre «deja un Ajuste de caja en la caja abierta; lo hace la anulación». `customers` (5) no puede
  escribir en `business-overview` (8). Lo mismo con un pago a proveedor (14 · R7.8). La base no tiene
  evento ni regla. Propongo escribir que se **deriva** (14 lee de las fachadas lo anulado con su hora y
  lo pone en la caja abierta), como dice ADR-028 para los totales: así no se pierde nada si 14 llega
  después.
- **El cambio de unidad.** `catalog.unit-changed { productId, from, to }` lo escucha solo `stock`, pero
  «Deshacer» vuelve a «12 un.» (09 · E86) y el evento no lleva lo que había. Tampoco dice qué pasa con
  las cantidades de pedidos a proveedores, pedidos de clientes y conteos abiertos en la unidad vieja.

### 2.6 Los números del menú en memoria — Mejora

- **Dónde:** architecture.md, «El marco» (los números por `piggyback`, «calculado de la memoria del
  servidor») y «Escala» (solo nombra las anomalías abiertas).
- **Qué veo:** los duplicados pendientes, el stock bajo, las facturas vencidas y lo nuevo en Mejoras y
  errores también tienen que vivir en memoria. Las vencidas cambian solas al pasar el día, sin ninguna
  escritura. Escribir la regla común (se cuentan al arrancar, se ajustan al confirmar, y lo que depende
  de la fecha se recalcula al cambiar el día del negocio) y sumarlos a «Escala».

## 3. Simpleza

### 3.1 Cinco mecanismos y tres lugares de armado — Mejora

- Fachada, puerto, evento, registro y lugar con nombre: cada uno se justifica, pero el armado está
  repartido entre `src/server/main.ts`, `src/server/modules.ts` (que la arquitectura no muestra en el
  árbol), `src/shared/assembly/`, `src/app/main.ts` y `src/app/assembly/`. Propongo un `assembly/` por
  lado (servidor y aplicación) más el de `shared/`, y que `main.ts` solo lo llame. Los nombres funcionan
  mejor como índice.

### 3.2 El módulo estándar no tiene todos sus archivos — Mejora

- La tabla «Un módulo del servidor» no tiene `context.ts` (los puertos, ADR-028), `settings.ts` (la
  constitución, XII), `realtime.ts` (los campos de la cabecera) ni dónde va lo que se registra para sin
  conexión. Cada grupo los pondría en otro lado.

### 3.3 Las pruebas del paso a la 1.5 — Mejora

- «Pasar un módulo hecho», paso 3: las de punta a punta «en claro y oscuro». El modo es CSS: alcanza
  con las de captura en los dos modos. Correr las e2e dos veces va contra «todas juntas lo mínimo
  posible» (constitución, VII).

## 4. Repetición

- `sales.activityOf` y el puerto `CustomerActivity` dicen lo mismo dos veces (ver 2.5).
- `src/shared/payments/` y Cobrar los usan ventas, clientes, compras y 14, pero ningún grupo diseña la
  pieza común (ver 5).
- Fuera de eso, no encontré lógica que la base mande a escribir dos veces: precios, plata, pagos y
  permisos están una vez.

## 5. Los grupos del plan

### 5.1 Se pisan o falta dueño — Frena

- **Combos y dólares:** G3 lee «10 (combos y dólares)» para `price-lists-c.md`; G5 diseña `sales.md`,
  que cubre `rules.md` de 10 con R7 (combos, servicios, dólares). No dice quién diseña vender un combo
  ni el precio en dólares en `src/shared/pricing/`.
- **Atajos:** `keyboard-shortcuts.md` (G1) cubre «los de cada pantalla», pero cada módulo tiene sus
  `shortcuts/<screen>.ts` y cada capítulo, sus teclas. Que G1 diseñe la capa y el mapa, y cada grupo
  los comandos de sus pantallas.
- **Sin conexión:** G2 cambia `offline.md` y G7 escribe `offline-b.md`, sobre el mismo módulo.
- **Sin grupo:** la caja de Vender mientras no está 14 (plan, «Las entregas»); Ítems libres (pantalla de
  Catálogo, reglas de 10); `src/shared/payments/` y el diálogo Cobrar; los archivos de armado comunes
  (`src/app/assembly/menu.ts`, `src/shared/assembly/*`) que todos llenan.
- **El glosario:** G4 y G6 comparten la sección «Compras y stock».

### 5.2 Lo que falta para diseñar — Frena (arreglo de minutos)

- **Los capítulos de Zócalo:** la columna «Lee además» nombra solo capítulos de Ferrebress. G1 necesita
  Zócalo 00, 01, 02, 03, 04 y 13; G2, Zócalo 05, 06, 08, 09 y 10; G7, Zócalo 08, 11 y 12; G3, Zócalo 10.
  Ahí está casi toda la regla de los genéricos. Decir dónde se leen (el `main` congelado).
- **La sección de pedidos:** el plan la llama «Lo que pido a otros módulos»; ADR-028, «Lo que cambia en
  otros módulos». Y la plantilla de `modules/README.md` (diez secciones) no la tiene, ni la de «Lo que
  ofrezco» (fachada, eventos, lugares, registros). Fijar un nombre y sumarla a la plantilla: 3d la junta
  de siete diseños.

## 6. Fronteras

- Ver 6.1 (orden de los genéricos) y 2.3 (Cobrar y «Hay N» cruzarían hacia adelante).
- La regla «lo genérico no importa la ferretería» está bien puesta y se controla.
- `rules.ts` sin tecnología, vistas sin `platform/`: bien.

### 6.1 El orden entre los genéricos — Frena

- **Dónde:** architecture.md, «El orden y los dueños de los datos»: todos los genéricos en «1».
- **Qué veo:** el control «un módulo llama solo a la fachada de los que están antes» no puede decidir
  entre ellos, y se llaman: `users` anota en `audit-log` y `audit-log` muestra nombres de `users`;
  `ai` abre anomalías; `documents` usa los datos del negocio de `administration`; `frame` pregunta a
  `users` quién tiene un permiso («Sin permiso» completo); `tickets` usa la foto pedida al celular.
  Fijar el orden de los genéricos (o la regla de cómo se rompe un ciclo entre ellos) antes de que G1 y
  G2 los diseñen.

## 7. Sin conexión, hora y escala

- La regla de ADR-028 (todo comando que atiende clientes o proveedores nace con su UUID v7, la hora
  estimada y si está confirmada) es buena y alcanza para sumar 15b sin rehacer.
- La hora la pone el servidor: está en la base.
- **Escala a 100 personas:** lo que no escalaría está listado, salvo los números del menú (2.6). Los
  PDF se arman en el proceso principal (ADR-029): con 100 personas mandando facturas, pdfmake bloquea
  el proceso mientras arma; el grupo de procesos (`platform/workers/`) ya existe. Mejora: decir que
  pasa ahí si la meta de 3b no se cumple.
- **Lo que crece con la historia:** «Cómo va el negocio» compara con el año anterior leyendo las
  fachadas (`cashBetween`, `report`). Depende de la pregunta 3 del plan (cuánto se guarda). Mejora:
  que la base deje dicho que el dueño puede guardar un resumen por día **en su propio esquema** si la
  meta de 3b lo pide, sin romper «14 no copia».

## 8. Decisiones abiertas que la base da por tomadas — Frena hasta T153

- La tabla del orden ya pone `customers` antes de `sales` (pregunta 4), y el roadmap sigue diciendo que
  13 depende de 10. Con la opción b, cambian la tabla, `customers.accounts.charge` y el control de
  imports.
- `?view=v15` (pregunta 5) está escrito en ADR-026 y en la arquitectura como decidido.
- ARCA (pregunta 1) define si `TaxIdRegistry` e `InvoiceIssuer` son un adaptador propio o un servicio.
- ADR-030 está «propuesto».
- T154 depende de T153 y T153 figura sin tildar: no pude comprobar si Carlos contestó. Si contestó, la
  base tiene que reflejarlo antes de los grupos; si no, los grupos de G5 y G2 no deberían empezar.

## 9. Seguridad, vista desde el diseño

- **El arranque amplía roles sin dejarlo anotado** (ADR-027, paso 2): «cada rol recibe lo que incluyen
  sus permisos, aunque la inclusión sea más nueva que el rol». Si mañana una inclusión nueva suma «Ver
  costos» a «Ver quién hizo qué», todos los roles con ese permiso pasan a ver costos al arrancar. El
  paso 1 queda en Quién hizo qué; el 2 no lo dice. Mejora: anotarlo igual.
- **`/d/<token>`:** el `render` corre sin sesión, así que no puede depender de los permisos de quien
  abre; y crear el enlace tiene que pasar por el `canRead` de 2.4 (hoy solo hay un permiso por clase).
- **`ai.run`:** dos pedidos a la vez pueden pasar el tope (se mira antes y se suma después). Mejora:
  decir si se acepta pasarse por un pedido o se reserva antes. La base no dice si cada uso queda en
  Quién hizo qué (07 · R16.3 sí lo pide para los suyos).
- **La paleta antes de entrar** (la aplicación lee del dispositivo si la última persona tenía el
  permiso): está bien para algo estético; que el ADR diga que no es un control de seguridad.
- Secretos (ADR-030): bien planteado. Lo demás lo mira `security-reviewer`.

## 10. Otras observaciones

### 10.1 Contradicciones menores de forma — Mejora

- La plata: la arquitectura dice `bigint` en la base y `number` entero en TypeScript; ADR-028, «en
  centavos (`bigint`)». Una sola frase igual en los dos.
- E1b dice «01 a 08 a»; ADR-026, «01 a 06, 07a y b, 08a y 15a».
- La arquitectura nombra los «de Ferrebress 12», y el índice de capítulos dice que no hay capítulo 12
  (Mejoras y errores es Zócalo 09); el plan pone `tickets.md` con «12».

### 10.2 Vendedor sin Caja en E1 a E8 — Pregunta para Carlos

- El rol fijo Vendedor «atiende, cobra y cierra la caja» (02 · R8.2, E84), y Caja es «la única [parte]
  de quien no administra» (00 · R1.1). El plan pone 14 (la caja y sus cierres) después de E8, y dice
  que con E1 a E8 «está el juego para empezar a usarlo». Si la ferretería empieza sin cerrar la caja
  en el sistema, que lo decida Carlos; si no, la caja (sin «Cómo va el negocio») tendría que ser una
  entrega antes.

## Lo que está bien

- «Fachada hacia atrás, puerto o evento hacia adelante» (ADR-028) evita ciclos y deja construir por
  entregas; los dueños opacos de las reservas (`holder`) son simples y desacoplan bien.
- El catálogo de permisos armado por cada módulo, con la inclusión declarada por quien la necesita
  (ADR-027), resuelve «Ver quién hizo qué incluye Ver costos» sin que lo genérico nombre a la
  ferretería.
- La IA en una sola puerta con su tope (ADR-031) y los documentos que no se guardan (ADR-029) siguen la
  constitución (V y XIV).
- La vista 1.5 como vista nueva sobre los mismos modelos (ADR-026) no toca reglas ni servidor.
