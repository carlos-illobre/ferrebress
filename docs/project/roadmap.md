# Plan del proyecto

Lo previsto, por etapa y por módulo. Lo que falta se hace en las etapas de trabajo de la
constitución («Las etapas del proyecto»): el análisis de todo, la maqueta de todo, el diseño técnico
de todo y la construcción por entregas. Este archivo es la fuente de verdad de las tareas: los issues
de GitHub no se usan.

## Etapas de trabajo

| Etapa | Qué abarca | Estado |
|---|---|---|
| 1. Análisis | Las reglas y las pantallas de todo lo que no tiene reglas aprobadas: 07c, 08b, 08c, 09 a 14, 15b, 16 y 17, y las ideas T100 a T108, T113, T119 y T120, cada una en el capítulo que le toque o en uno nuevo. Empieza por Vender (10), que es el que más toca a los demás. Además, la tienda de extensiones (18, fuera de esta etapa), conectar una IA (19) y las versiones simplificadas de Usuarios (02), Configuración (04), Administración (06) y «Cómo va el negocio» (14), para quien no tiene el permiso que las completa («Las extensiones son permisos», abajo) | Aprobado |
| 2. Diseño gráfico | Las versiones de todas las pantallas, también la entrada; la maqueta final. | Versiones aprobadas: Carlos eligió la 1.5, con el logo actual. Las otras (1, 2 y 3) y las propuestas de logo quedan en `docs/design/mockups/` como consulta. La maqueta final es la 1.5, en su carpeta (`docs/design/mockups/v15/`). Hecha la 2b: su revisión pantalla por pantalla contra las reglas, con dos revisiones independientes de cobertura, corregida ahí mismo y anotada en su `changes.md`. Aprobada: el análisis y el diseño UI/UX están cerrados |
| 2c. Separar Zócalo | Las reglas genéricas están en Zócalo (ADR-025), reescritas sin palabras de ferretería, y Ferrebress las cita. El código no se separa: Ferrebress se construye entero como un monolito, y un módulo pasa a Zócalo recién cuando otra aplicación lo necesite. Las tareas, en «Separar Zócalo», abajo | **En pausa, con Zócalo, hasta que otra aplicación necesite un módulo.** La documentación está hecha (T146) y las reglas genéricas quedan congeladas como están en el `main` de Zócalo; lo que quedó a medio hacer está en la rama `pausa-librerias` de los dos repositorios |
| 3. Diseño técnico | El diseño de toda la aplicación, con sus revisiones de performance, de diseño y de seguridad, y las entregas. Los diseños de los módulos ya hechos pasan de las maquetas viejas a la 1.5. Cómo se reparte, en el [plan del diseño técnico](../technical/design-plan.md); las tareas, en «Diseño técnico (etapa 3)», abajo | Aprobado, con el [plan de trabajo](work-plan/README.md) (3e) |
| 4. Construcción | Las entregas, en el orden que fije Carlos, de a un paquete del [plan de trabajo](work-plan/README.md). Ferrebress entero, como un monolito, también lo que dicen los capítulos de Zócalo (con el MCP, 19, como cualquier módulo); sin extensiones: cada una es un permiso de rol (02 · R9). La interfaz nueva de lo que ya está hecho | Pendiente |
| 5. Manual y despliegue | El manual de toda la aplicación y las instrucciones de despliegue | Pendiente |

## Etapas del producto

| Etapa | Qué pasa | Termina cuando |
|---|---|---|
| a. Desarrollo | Se construyen los módulos, en el orden de abajo. Hay un solo ambiente: pruebas | Están los módulos para empezar a usarlo en la ferretería: entrar (01), usuarios con personas y roles (02), la auditoría (05), los ajustes para todos (06a), el catálogo (07a), las listas a mano (08a), stock (09), vender (10), compras (11), mejoras y errores (12), clientes con su cuenta corriente (13) y la caja (de 14: abrirla, mover dinero y cerrarla) |
| b. Pruebas reales | El empleado de la ferretería usa el sistema y se corrige lo que reporta. Se diseña el plan de copias de la base | No queda nada reportado sin resolver |
| c. Producción | Primera versión en producción. Empiezan las copias de la base | — |

## Módulos, en orden

El mismo nombre se usa en el capítulo (`docs/chapters/NN-<module>/`), en el diseño técnico
(`docs/technical/modules/<module>.md`) y en el código (`src/server/modules/<module>/`,
`src/app/modules/<module>/`).

| # | Módulo | Qué cubre | Por qué en este lugar | Depende de | Estado |
|---|---|---|---|---|---|
| 00 | `app` | Las reglas generales de la aplicación: el marco, el menú, el foco y «Otras cosas», el ojo, la conexión, la versión nueva, el manual, las esperas, los formatos | No se construye solo: cada regla se construye con el primer módulo que la necesita | — | Reglas aprobadas |
| 01 | `sign-in` | Entrar (Google en la computadora y en el celular, huella en el celular, entrar a la computadora con el celular) y salir. Con él nace la base: el servidor, la aplicación, el marco vacío al que se llega al entrar y el despliegue al ambiente de pruebas. El primer Administrador sale del `.env` | Sin entrar no hay nada que probar: es lo primero | 00 | Hecho: Carlos lo probó y lo aprobó, con su manual |
| 02 | `users` | En dos etapas. **a. Personas y sesiones:** autorizar, cambiar y dar de baja personas, y cerrar a distancia sus sesiones y quitar sus celulares con huella, todavía con el único rol Administrador. **b. Roles y permisos:** permisos fijos que define cada módulo, roles armados por el negocio, la aplicación y el servidor que respetan los permisos, y las protecciones para no quedarse sin quien administre | La a, para que entre alguien más que el primer Administrador y para resolver un celular perdido; la b, justo después, porque la usan todos los módulos que siguen | a: 01; b: 02a | a: hecha, con su manual en el capítulo «Usuarios»; b: hecha, con su manual en el capítulo «Roles» |
| 03 | `device-link` | En dos etapas. **a. Vínculo y espejo:** vincular el celular y la computadora, la conexión entre los dos (directa por el Wi-Fi, con el servidor de respaldo), el indicador del vínculo, el espejo, desconectar, reconectar y desvincular, cuánto dura y qué lo termina. El vínculo dura 30 días fijos hasta que exista 06, que lo vuelve un ajuste. El mecanismo de conexión es reutilizable: lo usa cualquier funcionalidad futura que reciba datos del servidor sin pedirlos, con el menor consumo de datos posible. **b. Lector de códigos y fotos:** la cámara del celular lee códigos para la computadora y saca fotos que ella pide; la foto de la factura de compra se suma con 11. Las fotos de remitos, facturas y códigos de barras no se guardan: solo lo que se lee de ellas | La a, para tener el mecanismo de conexión antes de los módulos que lo usan; la b, con el catálogo, que es donde caen los códigos y las fotos | a: 01, 02b; b: 03a, 07a | a: hecha: Carlos la probó y la aprobó, con su manual en el capítulo «Celular y computadora»; b: hecha con 07b1 y 07b2b: Carlos la probó (la foto de la factura, con 11) |
| 04 | `device-settings` | En dos etapas, en la misma pantalla (Más → Configuración). **a. Preferencias del dispositivo:** animaciones, formato de la hora, «Instalar en este dispositivo» y «Trabajar sin conexión», que se muda acá desde Más. **b. Lo tuyo:** mis celulares con huella (verlos, quitar uno y vincular el que se tiene en la mano), mis sesiones en otros dispositivos, cortar mi propio celular perdido y el nombre del dispositivo. El vínculo entre celular y computadora no está acá: va solo en su indicador (03). Los importes con decimales van con el catálogo (07) | Prioridad de Carlos; la usan los módulos siguientes | a: 01, 15a; b: 04a, 02b | a: hecha: Carlos la probó y anda, con su manual en el capítulo «Configuración»; b: hecha: Carlos la probó y anda, con su manual en el capítulo «Configuración» |
| 05 | `audit-log` | La auditoría (lo que hacen las personas): guardarla, con el dato afectado de cada acción, y consultarla en Más → Usuarios → Auditoría. La historia de un dato se muestra con el catálogo (T115) y cuánto se guarda se decide con las copias (T116) | Va antes del catálogo porque lo usan los que siguen: la historia de precios y de stock se lee de acá, y Carlos ve en la auditoría lo que hace cada módulo mientras lo prueba | 01 | Hecho: Carlos lo probó y lo aprobó, con su manual |
| 06 | `administration` | En dos etapas, en Más → Administración. **a. Ajustes para todos:** lo que fija un Administrador y cumplen todos los dispositivos (redondeo, márgenes rápidos, zona horaria, días del vínculo, los tiempos de la sesión). **b. Anomalías:** la pantalla de anomalías, a la que cada módulo le suma las suyas; se construye con 08a | La a, antes del catálogo, que necesita el redondeo y los márgenes: mejor editarlos de entrada que dejar valores fijos; la b, con las listas de precios, el primer módulo que suma anomalías | a: 02b, 05; b: 06a | a: hecha: Carlos la probó y la aprobó, con su manual en el capítulo «Administración»; b: hecha con 08a: Carlos la probó y la aprobó (el manual, en pausa) |
| 07 | `catalog` | En tres etapas. **a. Catálogo base**, en dos partes: **a1. El servidor y buscar:** el producto con su unidad, su IVA y su margen, el precio de venta con su cuenta y el redondeo nuevo (T136), los permisos y la búsqueda; **a2. Las pantallas:** la lista, la ficha con «Así se calcula» y el teclado. **b. Código y foto,** junto con 03b, que usa la misma cámara del celular, en dos partes: **b1. El código de barras:** leerlo con la cámara del celular, el celular como lector de la computadora y cargárselo a un producto desde la ficha; **b2. La foto**, en dos: **b2a. Desde el mismo dispositivo:** sacarle la foto a un producto con el celular o ponérsela desde un archivo, guardarla achicada, verla en la lista y en la ficha, y el filtro «Sin foto»; **b2b. Pedírsela al celular:** que la computadora le pida la foto al celular vinculado, un servicio que después usan Compras (la factura) y Tickets (la captura). **c. Duplicados e historia:** unir en uno el mismo artículo de varios proveedores (sugeridos o a mano) y volver a separarlos, con el proveedor en uso (el más barato, sin contar un costo de más de 90 días), y la historia del precio de un producto (T115) | La base de vender. La a, después de las listas, porque los productos salen solo de ellas; la c, también después de las listas, porque los duplicados aparecen al comparar listas de varios proveedores | a: 08a; b: 07a, 03a; c: 07a, 08a | a1: hecha: Carlos la probó; a2: hecha: Carlos la probó; b1: hecha: Carlos la probó; b2a: hecha: Carlos la probó; b2b: hecha: Carlos la probó; c: libre |
| 08 | `price-lists` | En tres etapas. **a. La lista a mano:** los proveedores (datos de contacto y cómo cobran: IVA y descuentos), subir el Excel o el CSV de un proveedor, reconocer de quién es, leerlo con el lector de ese formato o con el lector automático, ver qué cambia, aplicarlo o descartarlo, y el archivo original; aplicar una lista da de alta los productos, les pone o cambia el costo y da de baja los que ya no trae ningún proveedor, que es la única forma de crear productos; los productos de cada proveedor se ven en una lista simple hasta que exista el catálogo; Administración → Lectores. **b. Los lectores generados por IA:** cuando ningún lector entiende una planilla, una IA escribe el lector, que queda guardado; la clave y el modelo, en Administración, con el rol «Superadministrador». **c. Otros formatos y ofertas:** listas en PDF y las ofertas de un proveedor, que bajan el costo mientras duran. No se reciben listas solas (por correo o por portal) ni hay aviso de qué remarcar: si cambian los precios, se sube la lista nueva | Sin listas no hay productos: va antes del catálogo | a: 06a; b: 08a; c: 08a | a: hecha: Carlos la probó y la aprobó (el manual, en pausa); b: libre; c: libre |
| 09 | `stock` | Cuánto hay de cada producto, correcciones a mano y las anomalías de stock | Vender lo descuenta | 07, 08a | Libre |
| 10 | `sales` | Vender, cobrar, ventas del día, corregir, anular, cambio de producto, consultas no satisfechas | El corazón del mostrador | 07, 09, 13 | Libre |
| 11 | `purchases` | Ingreso de mercadería y pedidos a proveedores. De la foto de un remito o una factura se guardan solo los datos leídos, nunca la foto (cómo leerla: T142) | Atender proveedores | 07, 09 | Libre |
| 12 | `tickets` | Avisar de un error o pedir una mejora | Listo para la etapa de pruebas reales | 01 | Libre |
| 13 | `customers` | Clientes importantes y su cuenta corriente | Va antes que vender: la venta en cuenta corriente carga la cuenta del cliente en la misma transacción | 02b | Libre |
| 14 | `business-overview` | Los números del negocio y el cierre de caja | La caja (abrirla, mover dinero y cerrarla) va antes, para empezar a usarlo; lo demás, después | La caja: 10, 13; lo demás: 10, 11 | Libre |
| 15 | `offline` | En dos etapas. **a. Entrar sin conexión** con la huella del celular (T109). **b. Trabajar sin conexión** al atender clientes y proveedores: lo hecho se guarda en el dispositivo, cifrado, y al volver la conexión el servidor lo revisa; lo que pasa se aplica y lo que no, va a anomalías (T110) | La etapa a, ahora, por pedido de Carlos; la b, desde el módulo 10 todo se programa para poder sumarla sin rehacer nada | a: 01; b: 10, 11 | a: hecha, con su manual en el capítulo «Entrar»; b: libre |
| 16 | `stock-counts` | Contar por sector | | 09 | Libre |
| 17 | `processes` | Los procesos del negocio, dibujados | Muy importante, pero puede ir al final | 02b | Libre |
| 18 | `extension-store` | La tienda de extensiones: ver las extensiones, instalarlas y desinstalarlas en esta ferretería; cada una preparada para tener un precio | Fuera de esta etapa: no hay extensiones; cada una es un permiso de rol (02 · R9) | 02b, 06a | Fuera de esta etapa: reglas y maqueta 1.5 aprobadas |
| 19 | `mcp` | Conectar una IA: una IA de afuera se conecta a Ferrebress por MCP y usa sus funciones como la persona que la conectó, primero solo para leer. Se programa acá, como cualquier módulo, con lo de Zócalo 11 | Lo usa quien tiene el permiso «Conectar una IA» (02 · R9.2) | 02b, 05 | Libre: reglas y maqueta 1.5 aprobadas |

**Las reglas de los capítulos 00 a 06, 12, 15, 17, 18 y 19 están en Zócalo** (en Zócalo, 00 a 06, 09,
08, 12, 07 y 11; la IA de 06, 08 y 18, en su capítulo 10), congeladas como están en su `main` mientras
Zócalo esté en pausa (ADR-025). Ferrebress guarda de cada uno, con su número, lo que pone la
ferretería, y 04 y 12 no tienen nada propio, así que no tienen capítulo acá. **Su código se programa
acá,** como el de cualquier módulo, y su estado se lleva en este plan.

Se pueden hacer a la vez dos módulos cuando ninguno depende del otro, ni directa ni
indirectamente, y los dos tienen terminados los módulos de los que dependen. Por ejemplo, con 01 cerrado,
pueden ir a la vez 02, 03, 04, 05 y 12. Cómo se trabaja en paralelo está en la
constitución, «Trabajo en paralelo».

## Las extensiones son permisos

**En esta etapa no hay extensiones ni tienda de extensiones.** En el servidor está todo instalado, y el
Administrador, al armar los roles, decide qué puede ver y usar cada uno. Cada extensión de Zócalo y de
Ferrebress es un permiso de rol, o un grupo de permisos; la equivalencia está una sola vez, en
[02 · R9](../chapters/02-users/rules.md), y donde Zócalo o un capítulo dice «la extensión X», vale «el
permiso X». La tienda (18), el catálogo firmado y el precio de las extensiones quedan fuera de esta
etapa.

Cada ferretería tiene su propio servidor, que Ferrebress aloja en la nube a nombre de ella (ADR-024; la
[arquitectura](../technical/architecture.md), «Una instalación por ferretería»).

| # | Módulo | Para cualquiera que use la pantalla, con sus permisos | Con su permiso (02 · R9.2) |
|---|---|---|---|
| 00 | `app` | Entero | Los atajos de teclado, con «Atajos de teclado» (Zócalo 13): las flechas, las letras con Alt y las teclas de cada pantalla |
| 01 | `sign-in` | Entero, salvo entrar sin conexión | Entrar sin conexión, con «Trabajar sin conexión» |
| 02 | `users` | Simplificado: personas, con los roles fijos Superadministrador, Administrador y Vendedor | Armar roles, con «Administrar roles»; las sesiones y huellas de cada persona, con «Cortar sesiones y huellas» |
| 03 | `device-link` | El vínculo, el lector de códigos y las fotos para la computadora | «Espejo» |
| 04 | `device-settings` | Simplificado: instalar y lo mío | «Configuración completa» |
| 05 | `audit-log` | Entero | El filtro «vía IA», con «Conectar una IA» |
| 06 | `administration` | Simplificado: lo mínimo e indispensable y las anomalías abiertas | «Administración completa»; la pantalla IA, con «IA» |
| 07 | `catalog` | Las etapas a y b | «Duplicados e historia» |
| 08 | `price-lists` | La etapa a | «Lectores generados por IA»; «Otros formatos y ofertas»; la lista propia, con «Productos propios y combos»; las listas en dólares, con «Productos en dólares» |
| 09 | `stock` | Entero | — |
| 10 | `sales` | Vender, con presupuestos, pedidos de clientes, la factura de ARCA, cambios y devoluciones | «Productos propios y combos»; «Productos en dólares»; sin conexión, con «Trabajar sin conexión» |
| 11 | `purchases` | Entero, salvo sin conexión y la foto leída con IA | «Trabajar sin conexión»; «IA» |
| 12 | `tickets` | Avisar un error o pedir una mejora y ver los avisos propios | Atender los avisos, con «Atender mejoras y errores» |
| 13 | `customers` | Entero, salvo sin conexión | «Trabajar sin conexión» |
| 14 | `business-overview` | La caja y «Cómo va el negocio» simplificado | «Cómo va el negocio completo» |
| 15 | `offline` | — | «Trabajar sin conexión» |
| 16 | `stock-counts` | — | «Conteos» |
| 17 | `processes` | — | «Ver procesos» y «Dibujar procesos» |
| 18 | `extension-store` | Fuera de esta etapa | Fuera de esta etapa |
| 19 | `mcp` | — | «Conectar una IA» |
| — | `keyboard-shortcuts` (Zócalo 13) | — (sin el permiso, todo con el mouse y el teclado del navegador) | «Atajos de teclado»; los atajos de arranque, en las pantallas de cada capítulo |

Cada capítulo lo dice en sus reglas («Lo que ve cada rol»), con cómo andan sus pantallas para quien no
tiene cada permiso.

**Lo ya programado que pasa a pedir un permiso** (Roles y la tarjeta con sesiones y huellas de 02, los
colores y las demás preferencias de 04, los ajustes y Archivos de listas de 06, entrar sin conexión de
15) se ajusta al rehacer la interfaz con la versión 1.5, en la etapa 4.

## Partes compartidas

Se toman igual que un módulo, cambiando su estado, antes de tocarlas (constitución, «Trabajo en
paralelo»).

| Parte | Qué incluye | Estado |
|---|---|---|
| Código común | `src/shared/`, `src/server/platform/`, `src/app/platform/`, `src/app/views/basic/ui/`, `src/app/views/basic/styles/` | Libre |
| Documentos del proyecto | La constitución, la arquitectura y los ADR, este plan (salvo la columna de estado) | Libre |

## Tareas pendientes de la base

- [x] T001 [agente] Traer del proyecto anterior el director de arte (`.claude/skills/art-director/`)
  y el revisor, dividido en dos: `design-reviewer` y `code-reviewer` (`.claude/agents/`).
- [x] T002 [agente] Pasar a `docs/design/` el lenguaje visual «Mostrador», las capturas de la
  pantalla de entrada y las maquetas v2 de cada pantalla.
- [x] T003 [agente] Armar el esqueleto: workspace de pnpm, `pnpm check`, el `.env` de ejemplo, el
  compose (Caddy, servidor, PostgreSQL) y la CI que despliega `main` en el ambiente de pruebas. Va
  en el paso 6 del módulo 01, el primero que se programa: sus límites y su configuración son parte
  de su diseño técnico, que Carlos aprueba antes.
- [x] T004 [carlos] Habilitar GitHub Pages en el repositorio (Settings → Pages → Source: «GitHub
  Actions»), para que se publique el visor de maquetas.
- [x] T006 [agente] Cuando el último capítulo tenga sus reglas aprobadas, borrar la guía de
  migración y toda mención del proyecto anterior (`CLAUDE.md`, `README.md`, la constitución, el
  índice de capítulos, el roadmap y `docs/design/README.md`).
- [x] T112 [agente] Limpieza para poder extraer lo no funcional a una librería algún día (sin
  crearla): los nombres propios de `platform/` (la cabecera, lo guardado, la base y la caché, los
  ambientes) pasan a configuración, y el límite de pedidos, el valor de un solo uso y la
  auditoría de cada ruta del servidor pasan a un paso común que la ruta declara. Sin cambiar lo
  que hace la aplicación.
- [x] T005 [agente] El revisor de seguridad (`.claude/agents/security-reviewer.md`), en los pasos 4
  y 7 de cada módulo.
- [x] T117 [agente] Revisión del código entero (arreglo y ajuste, sin cambiar lo que se ve): las
  respuestas viejas que pisan a las nuevas (la tarjeta de Usuarios, la auditoría), el service worker
  (no guarda errores, no frena la página nueva), las funciones que se quedaban con datos viejos, las
  hojas de estilo fuera de las capas; en el servidor, un solo paso para anotar un rechazo una vez por
  ventana, una sola tabla de errores, la transacción con lo de después en un solo lugar y las
  consultas de más; en la aplicación, las piezas repetidas (cargar bajo demanda, cargando y
  reintentar, lo angosto, el buscador, la tarjeta, las pastillas) y los valores fuera de los tokens.

- [ ] T152 [agente] El control de lo genérico, en `pnpm check`: el código de los módulos que vienen
  de capítulos de Zócalo (00 a 06, 12, 15, 17 y 19, en el servidor y en la aplicación, y `platform/`)
  no importa nada de los módulos propios de la ferretería (catálogo, listas de precios, stock, ventas,
  compras, clientes, números del negocio y conteos). Va en `pnpm imports` (dependency-cruiser), como una
  regla más junto a «`platform/` sin negocio», con la lista de los módulos genéricos en un solo lugar;
  qué carpeta de `src/shared/` es de cuál se decide ahí. Lo que hoy lo rompe se arregla en la misma
  tarea, sin cambiar lo que hace la aplicación (arquitectura, «Lo genérico y lo de la
  ferretería»; ADR-025). Toca código común: se toma «Código común» antes. Antes de seguir programando
  módulos genéricos (etapa 4).

- [ ] T121 [agente] Bajar el tiempo de despliegue de ~5 min a ~2 min (análisis del 2026-11-04, sobre 17
  corridas), sin desplegar nada que no pasó el control: (1) construir las imágenes en paralelo con el
  control, con una etiqueta provisoria que `deploy.sh` no busca, y publicarlas con la etiqueta del
  commit recién cuando pasa, en un solo workflow (sale la espera de `workflow_run`); (2) partir
  `pnpm check` en jobs paralelos que llamen a los mismos scripts: los controles rápidos, las unitarias
  en partes con `vitest --shard` y la cobertura juntada al final, y las capturas en el contenedor de
  Playwright; (3) Vitest más rápido en la aplicación (`pool: 'vmThreads'` o `isolate: false`, con el
  riesgo de pruebas que fallan a veces). Antes, `deploy.sh` reintenta al terminar el minuto en vez de
  descartar el aviso. Cambia lo que dicen ADR-014 y ADR-016. Sin costo: el repositorio es público, y
  las máquinas comunes de GitHub (x86 y ARM) no cobran minutos; las más grandes sí, y quedan afuera. Después del 03a, o en paralelo en otra
  sesión (toca la CI, no el vínculo).

- [ ] T122 [agente] El manual en los dos dispositivos (03 · R6.2): que la tarea y el paso viajen al
  otro, cada uno con el contenido de su forma. Hoy el manual escribe en la dirección también qué forma
  muestra, y solo lee la dirección al abrirse: hay que sacar la forma de lo que viaja y que el manual
  siga los cambios de la dirección. Después del 03a.
- [ ] T123 [agente] Que el celular no pida por internet lo que ya trajo la computadora (diseño de 03,
  § 5.3, `forward`): las listas de Usuarios y de Roles y la tarjeta de la persona pasan a
  `useMirroredQuery`. Hoy cada dispositivo pide lo suyo: anda igual, pero el celular gasta datos que
  por el directo se ahorraría. Después del 03a.
- [ ] T124 [agente] El diario del vínculo en «Algo salió mal» y `tools/device-link/replay.ts`, que pasa
  un diario por la máquina de estados (diseño de 03, § 15; revisión del código, 4.13): hoy el diario
  queda en el dispositivo, y para un error que no se puede reproducir es la única pista.
- [ ] T125 [agente] Que `pnpm check` controle que ningún tiempo ni tope se escriba fuera del
  `settings.ts` de su módulo (constitución, XII): hoy es una regla sin herramienta.
- [ ] T126 [agente] La simulación de los dos dispositivos (diseño de 03, § 20) suma cerrar sesiones y
  mira que nada salga sin una confirmación vigente; y el reemplazo al entrar con el celular anota las
  direcciones de las dos computadoras (§ 11.2), que el aviso de la entrada todavía no trae.
- [x] T127 [agente] Que las capturas salgan siempre iguales: la del código del vínculo esperaba el ícono
  de «Volver» en lugar del QR, y el botón de Google tardaba más de 5 s con todas en paralelo.
- [x] T128 [carlos] Los detalles gráficos de Quién hizo qué con «Actualizar solo» que quedaron
  desprolijos: Carlos los marca cuando quiera verlos. Hecho: los reemplaza la maqueta 1.5 (`audit-log`, `audit-tape`).
- [x] T129 [carlos] Decidir ADR-018: que los tipos de las tablas se generen desde las migraciones
  con `kysely-codegen` sobre PGlite, en lugar de escribirlos a mano en cada `data.ts`.
- [x] T130 [agente] Si se acepta ADR-018: `pnpm db:types`, un `tables.generated.ts` por esquema, los
  `data.ts` de `users`, `sign-in` y `device-link` tomando sus tipos de ahí y el control en
  `pnpm check`. Sin cambiar lo que hace la aplicación. Toca código común y tres módulos cerrados: se
  toma «Código común» antes. Depende de T129.
- [ ] T131 [agente] En el paso 3 del catálogo (07), decidir con un ADR si la aplicación pide sus datos
  con TanStack Query (`@tanstack/preact-query`) en lugar del código propio de `platform/` (pedir al
  abrir, `useLatest`, `useMirroredQuery`). A favor: la caché entre pantallas (los productos se ven en
  ventas, compras, stock y listas), marcar como viejo lo que cambió en lugar de corregir la lista a
  mano, las listas por páginas y las búsquedas, y que es conocida; pesa unos 11 KB con gzip. En contra:
  no sabe del espejo entre el celular y la computadora, sus valores de fábrica (reintentos, volver a
  pedir al volver a la ventana) gastan datos y chocan con los límites de pedidos, su caché guardada
  choca con no guardar nada en el dispositivo, y 15b sigue siendo propio. Antes de decidir, una
  prueba chica: una lista con `useQuery` que ande con el espejo (el que sigue recibe por el Wi-Fi) y
  con los avisos por SSE. Si encaja, se usa desde el catálogo y resuelve T123; si no, el catálogo
  suma la caché entre pantallas al código propio. Las pantallas que ya existen no se pasan por esto.
- [x] T132 [agente] Que los números del negocio que hoy están fijos en los capítulos cerrados pasen a
  Administración (constitución, XIII): por ejemplo, las 24 horas sin conexión (15) y los topes de
  entradas (01). Primero, la lista completa para que Carlos la vea; cada uno es un cambio de regla
  en su capítulo.
- [x] T133 [agente] El avance a la vista pasado 1 segundo, en toda la aplicación (Zócalo 00 · R7.3), también
  en la entrada con Google (Zócalo 01 · R2.1) y con las animaciones apagadas (Zócalo 04 · E14).
- [x] T134 [agente] **Antes de programar 08a.** Que la interfaz se pueda rehacer entera sin tocar nada más: en la aplicación, lo
  gráfico (las pantallas, sus estilos, las piezas de `ui/` y los tokens) queda separado de todo lo
  demás (las reglas, los datos, la sesión, sin conexión, el espejo, el teclado), que se usa sin
  cambios desde una interfaz nueva o desde varias vistas a la vez (ADR-019, con sus controles en
  `pnpm check`). Lo que queda de la revisión (`docs/technical/ui-separation-review.md`) sigue en
  T137 (la navegación sobre los roles de accesibilidad) y en T138 («Algo salió mal», que lee la
  página, y la actividad que mira el vínculo en cada pestaña).
- [ ] T135 [carlos] La interfaz gráfica de toda la aplicación: las etapas de trabajo 2 (la maqueta:
  Carlos eligió la 1.5, que es la maqueta final; la 2b, hecha y aprobada) y 4
  (ponerla, con vistas nuevas sobre la misma lógica; falta esta). Depende de T134.
- [x] T136 [agente] El redondeo nuevo (06 · R3.2 y R3.6, 00 · R8.2): los pasos de $ 0,05 a
  $ 10.000 con un 1 o un 5, «sin redondeo» como un centavo y los precios con los decimales del
  paso. Hoy la lista es la vieja. Con 07a, que es donde se ven los precios.
- [ ] T137 [carlos] Las reglas de navegación con el teclado (Zócalo 13 · R2.1 a R2.7), del permiso
  «Atajos de teclado» (Zócalo 13; 02 · R9.2), iguales para toda la aplicación: Carlos las va pasando a medida que
  usa la aplicación, hasta llegar al juego que le sirve. Cada una se escribe en las reglas de Ferrebress con el
  número de Zócalo 13, que está congelado (ADR-025), y es un archivo de `keyboard/navigation/rules/`, que es parte de los atajos de teclado. Con
  ellas, la navegación pasa a trabajar sobre los roles de accesibilidad (ADR-019) en vez de las
  marcas de hoy (`data-mark`, `data-layer`): cambia qué recorren las flechas, así que va con sus
  reglas.
- [ ] T138 [agente] Las capas enchufables (ADR-020): sin conexión (con instalar y la versión
  nueva), el vínculo con su espejo, «Algo salió mal», el medidor de datos y la anotación de la
  auditoría en el servidor pasan a sus carpetas, enganchados en puntos con nombre del centro del código, con los controles de `pnpm check`. Y
  el tiempo real, en sus tres partes: el protocolo en `src/shared/realtime/`, el hub y el canal sin
  nada de la ferretería, y los temas de cada módulo en su `realtime.ts`.
  Sin cambiar lo que hace la aplicación. Después de T134, que hace lo mismo con el teclado.
- [x] T139 [agente] Sacar la lógica que quedó en las vistas de los módulos ya cerrados (constitución,
  «La vista es intercambiable»): Usuarios y roles (lo que se dice de cada persona y cada rol, los
  permisos, los largos, qué problemas tiene un rol), Quién hizo qué (cada renglón, el detalle, los
  permisos por su nombre), Configuración (el largo del nombre), Administración (el redondeo, su
  confirmación, los márgenes, la zona) y «Sin permiso» del marco. Quedan en la vista la geometría de
  la cinta de Quién hizo qué (dónde va cada marca), que es de ese dibujo, y el manual, en pausa.
- [x] T141 [agente] Que las pruebas de las listas de precios lleguen a cada estado por la API y no
  escribiendo la base con SQL (revisión del código de 08, M9): una lista «aplicándose» de verdad para
  E15 y E85 (las pruebas retienen aplicar con `beforeApply`), volver a leer con cada motivo producido
  de verdad y los pasos de la lectura probados por lo que se ve. Con SQL quedan solo las fallas a
  propósito, el paso del tiempo, el arranque después de un corte (necesitaría otro servidor sobre la
  misma base) y los datos de partida de las pruebas de proveedores y cómo cobran.
- [x] T144 [agente] Confirmar que el proxy de la máquina (el HTTPS de todas las aplicaciones, ADR-011)
  acuerda las claves con X25519MLKEM768, que resiste a una computadora cuántica: así lo que se graba
  hoy no se puede descifrar mañana. El de pruebas lo hace (Caddy 2.11.4 con Go 1.26.3, sin nada que
  lo apague; Chrome muestra TLS 1.3 con X25519MLKEM768). Producción, cuando nazca en la tercera
  etapa, va en la misma máquina y detrás del mismo proxy (ADR-014): lo hereda.

## Diseño técnico (etapa 3)

Cómo se reparte y en qué orden, en el [plan del diseño técnico](../technical/design-plan.md).

- [x] T153 [carlos] Leer la base (la arquitectura y los ADR 026 a 031) y contestar las preguntas del
  plan, «Lo que falta decidir»: ARCA, la llave de los secretos (ADR-030, propuesto), cuánto se
  guardan las ventas, clientes antes de vender y cómo se prueba la 1.5.
- [x] T154 [agente] La 3c de la base: `design-reviewer` y `security-reviewer` sobre la arquitectura y
  los ADR 026 a 031; el arquitecto corrige, con lo que contestó Carlos en T153 (ADR-030 aceptado y
  ADR-032, ARCA). Depende de T153.
- [x] T155 [agente] G1, el marco y los permisos. Depende de T154.
- [x] T156 [agente] G2, Administración y servicios genéricos. Depende de T154.
- [x] T157 [agente] G3, catálogo y listas. Depende de T154.
- [x] T158 [agente] G4, depósito. Depende de T154.
- [x] T159 [agente] G5, vender y clientes. Depende de T154.
- [x] T160 [agente] G6, compras y la caja; primero `business-overview-cash.md`. Depende de T154.
- [x] T161 [agente] G7, sin conexión, procesos y MCP; `offline-b.md` con los comandos de T158 a T160.
  Depende de T154.
- [x] T162 [agente] La 3b, performance del diseño entero, con las metas de cada pantalla. Depende de
  T155 a T161.
- [x] T163 [agente] La 3c del diseño entero, diseño y seguridad, también lo que cruza entre grupos.
  Depende de T155 a T161.
- [x] T164 [agente] La 3d: juntar lo que cada diseño pide a otros módulos, corregir con las
  revisiones y presentarle a Carlos el diseño y las entregas. Depende de T162 y T163.
- [x] T165 [carlos] Aprobar el diseño final, con las entregas en el orden del plan. Depende de T164.
- [ ] T166 [carlos] Sacar el certificado de homologación de ARCA para probar la factura en el ambiente
  de pruebas (ADR-032). Antes de la entrega de la factura (E7).
- [ ] T167 [agente] Al borrar `views/basic/`, pasar las rutas del código común («Partes compartidas»,
  arriba, y la constitución) a `views/v15/`. Con la entrega E1b.
- [ ] T168 [carlos] Juntar unas 20 fotos de remitos y facturas de proveedores de la ferretería, para
  elegir el modelo de la IA que lee los comprobantes ([purchases.md](../technical/modules/purchases.md)).
  Antes de la entrega de la IA, la última (E10).
- [x] T169 [agente] El plan de trabajo de la construcción (etapa 3e): cada entrega en paquetes, con
  sus dependencias, olas, hitos y el índice de lo que lee cada paquete
  ([plan de trabajo](work-plan/README.md)). Depende de T165.
- [x] T170 [carlos] Aprobar el plan de trabajo. Depende de T169.
- [ ] T171 [agente] Sacar la transición de la hora en la cabecera (ADR-033): subir `minContractVersion`
  a `timeApartSince` y dejar de sumarle `t=` a `X-Ferrebress` para las aplicaciones viejas. Cuando
  ninguna aplicación de antes de la hora aparte pueda seguir abierta; cuándo, lo decide Carlos.
- [x] T172 [agente] Las capturas de las piezas del kit de la 1.5 (E1a.08, E1a.09 y E1a.12), en claro y
  oscuro, en la computadora y el celular, en `tests/screens/` con la imagen de Playwright de Docker: van en
  el «Terminado cuando» de E1a.34. Los paquetes dejaron las pruebas de cada pieza, pero no las capturas:
  la 1.5 todavía no se monta y la sesión no tenía Docker para sacar las de referencia.
- [x] T173 [carlos] Los datos del negocio como ajustes (06 · R16.2; administration.md, tarea 5): el ajuste
  `business` en `settings/administration.ts`, en el grupo «El negocio», sin valor de arranque (06 · E67),
  con los largos, las condiciones frente al IVA y el logo de 06 · R16.2, y sus claves en el glosario. Subir
  y achicar el logo es de E1a.24.
- [x] T174 [carlos] Qué son `name` y `countryCode` en `business.get()` (administration.md § 13.8): los datos
  del negocio de 06 · R16.2 no tienen un nombre aparte de la razón social ni un país. Hace falta antes de
  E1a.24, que arma `business.get()`.
- [ ] T175 [agente] Que lo que eligió cada persona en Configuración (`modules/device-settings/preferences.ts`)
  se guarde con `platform/device/by-person.ts`, como la copia de los atajos (E1a.27): las dos guardan lo
  de cada persona en el dispositivo, con tope de 20 y validado al leer, y hoy lo hacen cada una a su modo.
- [ ] T176 [agente] Las capturas del marco de la 1.5 (E1a.25 y E1a.26), en claro y oscuro, en la computadora
  y el celular, y tocando en el navegador de verdad Más, el «…» y la tarjeta de la conexión, en
  `tests/screens/` con la imagen de Playwright de Docker: van en E1a.44, cuando E1a.35 monte la 1.5. Los
  paquetes dejaron las pruebas del marco, pero la sesión no tenía Docker ni navegador.
- [x] T177 [carlos] «Quién lo tiene» fuera de «Sin permiso», ahora que `holders` pide «Ver las personas»
  (02 · R9.2; E1a.22). Administración dice a cualquiera los nombres de los roles que cambian los ajustes con
  una ruta de solo sesión que no da personas (06 · R1.2, E113), y Quién hizo qué trae la huella nueva con
  `GET /api/session` (audit-log.md, «Si le sacan el permiso»): ninguna de las dos anota un rechazo.
- [ ] T178 [agente] 06 · E101 y E107 con el tope de descuento de verdad, cuando `sales` lo declare: E1a.24
  los prueba con los ajustes de la versión completa de hoy (el tiempo sin uso), porque el tope todavía no
  existe; la regla es la misma (lo que no se ve vale igual), pero el escenario nombra el tope.
- [ ] T179 [agente] El PDF de la factura con el logo en WebP: E1a.24 guarda el logo como lo achica el
  proceso de las imágenes, una WebP de 600 px. Quien arme el PDF (sales-invoicing.md) mira que su biblioteca
  lea WebP o lo convierte al armarlo; si no, se agrega a `platform/images/` una salida PNG. La factura
  guarda en su foto la imagen del logo, no su huella: al arrancar se borran los logos que el ajuste no nombra.
- [x] T180 [carlos] Un ajuste de «Administración completa» pedido por quien no la tiene: contesta `404`,
  como una clave que no existe, y anota el intento como `administration.rejected` (06 · R23.4, E114;
  administration.md § 13.3); a quien lo ve sin «Cambiar los ajustes», `403` anotado.
- [ ] T181 [agente] Quién hizo qué y la cinta en la 1.5 (E1a.29), en un navegador de verdad: las capturas en
  claro y oscuro, en la computadora y el celular, con una acción tapada y una «vía IA», van con las de T176,
  en E1a.44, cuando E1a.35 monte la 1.5; que la pantalla, la cinta y sus íconos se bajen al abrir la
  pestaña (audit-log.md § 10) va con E1a.39, que pone la pestaña en Usuarios de la 1.5. El paquete dejó las
  pruebas de los escenarios con la 1.5, pero la 1.5 todavía no se abre y la sesión no tenía navegador.
- [ ] T182 [agente] Lo que la maqueta de Quién hizo qué en la 1.5 muestra y el modelo no da (audit-log.md
  § 14.5), con E1a.39: «Otras N» en la cinta del celular, que pide la regla (Zócalo 05 · R4.11, E63), y las
  fechas como botones juntos, cada uno con el cambio del diseño de 05 y su prueba. El texto «Borró o sacó
  algo» ya es el de la maqueta; «Rechazos» queda, porque es la palabra de la regla (Zócalo 05 · E35c).
- [ ] T183 [agente] Los textos que quedaron de cuando había un solo rol fijo (E1a.21): en Quién hizo qué,
  `role.permissions-added` dice «Le sumó al rol Administrador los permisos nuevos», y ahora los recibe
  también el Superadministrador; y en Usuarios, `system-role` dice «El Administrador no se borra», y ahora
  no se borra ninguno de los tres fijos. Los catálogos son de E1a.23 (`src/shared/audit-log/`) y de las
  pantallas de Usuarios (E1a.30, E1a.39). E1a.30 ya cambió `system-role`, en Quién hizo qué y en Usuarios;
  falta `role.permissions-added`.
- [ ] T184 [agente] Los botones de la pantalla en la cabecera de la 1.5 (frame.md § 7.2): `Header/` ya
  recibe `actions` y `dots`, pero `Frame/` no se los pasa y ningún diseño dice cómo una pantalla le da al
  marco sus botones y lo que va a su «…» (la arquitectura muestra un `<Screen title actions>` que no
  existe). Hay que fijarlo en frame.md antes de la primera pantalla de la 1.5 que los ponga arriba (hoy
  Quién hizo qué dibuja «Actualizar solo» en su cuerpo). Lo dejó anotado E1a.35.
- [ ] T185 [agente] El único Superadministrador activo y sus propias sesiones (Zócalo 02 · R7.11, «tampoco él
  mismo»): la aplicación ya no muestra cerrar sus sesiones ni quitar su celular en Usuarios, pero el servidor
  (`sign-in/access/users-routes.ts`) solo lo rechaza a quien tiene menos (`outranked`); que lo rechace
  también cuando lo pide él mismo, con su texto, y su prueba. Quedó fuera de E1a.30, que no toca `sign-in`.
  **Antes, Carlos:** así escrita, la regla tampoco le deja cortar su propio celular perdido («Se perdió un
  celular» es quitarle el celular con huella), y las pruebas de 02 · R5.6 (`sign-in/codes/codes.test.ts`,
  `sign-in/access/access.test.ts`) hacen justo eso con el único Superadministrador: con un celular robado,
  la única cuenta con todo no lo podría cortar. Opciones: que «tampoco él mismo» valga solo para cerrar
  sesiones y quitar la huella desde la tarjeta, no para el celular perdido; o que valga para todo, y esas
  pruebas cambien.
- [x] T186 [carlos] Lo cerrado en otro rol: el arranque de los roles se lo saca a todo rol que no sea el
  Superadministrador, y se podía sumar a otro rol. Decidido: los permisos propios del Superadministrador son
  solo de su rol (02 · R7.16); la pantalla del rol no los ofrece en otro (T187) y el servidor rechaza
  sumárselos (`superadmin-only`); el arranque sigue como está.
- [ ] T187 [agente] La pantalla de un rol y lo cerrado (02 · E96; Zócalo 02 · R7.14, R7.15), con E1a.39: en el
  rol Superadministrador, sus permisos propios tildados y sin poder destildarse; para quien no los tiene, esas
  casillas sin poder tocarse, con el porqué en «?», también en el selector de roles. El servidor ya lo
  rechaza (`superadmin-permissions`, `forbidden`) y el selector ya apaga los roles cerrados (E1a.30); a
  `RoleRow` le falta decir cuál es el Superadministrador (su clave), que hoy no viaja. En otro rol, esos
  permisos no se ofrecen (02 · R7.16, E104): el servidor ya los rechaza (`superadmin-only`) y duplicar el
  Superadministrador ya da un rol sin ellos.

- [ ] T188 [agente] Administración en la 1.5 (E1a.32), en un navegador de verdad: las capturas en claro y
  oscuro, en la computadora y el celular (con el panel de cada ajuste, la confirmación del redondeo y sin
  permiso), y la medida de la pantalla, unos 12 KB (administration.md § 9), van con las de T176 y T181 en
  E1a.44, con la 1.5 montada. La sesión no tenía navegador y la 1.5 todavía no se abría.
- [x] T189 [carlos] Las pruebas de hoy de Administración con la 1.5 (ADR-026, «las pruebas de los escenarios
  no cambian»): la maqueta final es por grupos y no tiene lo que esas pruebas miran de la vista básica (lo
  que haría cada opción al pasar el mouse, el deslizador y el calendario de los días del vínculo, la tira
  del día del mostrador). Decidido: la 1.5 los suma, con el estilo de la maqueta (la regla manda sobre la
  maqueta), y esas pruebas corren también con la 1.5. Lo hace E1a.45.
- [ ] T190 [agente] Lo que Administración de la 1.5 espera de otros (administration.md § 13.5 y § 13.8): que
  Anomalías (con su número), Lectores, Archivos de listas, IA e IA conectadas se registren en
  `administration.screens` con su pantalla de la 1.5, cada una con su módulo; la opción de Más con
  `need: { any }` en el armado (E1a.35); los días de un costo viejo (06 · R14.4) en el grupo de los precios
  (06 · E96 lo prueba sin ellos); y, de la maqueta, el ícono de cada grupo y la línea de cada grupo en el
  celular («Redondeo $ 1.000 · márgenes…»), que hoy muestra los valores de sus dos primeros ajustes.
- [ ] T191 [agente] La ayuda «?» (frame.md § 7.6) escribe la tecla de cada acción con la marca de las teclas
  (`keysInText` y `keyResolver`, keyboard-shortcuts.md § 7.4; Zócalo 13 · E44 a E46): E1a.38 dejó la pieza y
  la prueba con un texto armado en la prueba, pero ninguna ayuda la usa y ningún paquete la conecta. El
  manual la toma en E1b.05; la ayuda va con la entrega de la pieza de ayuda de cada pantalla.
## Separar Zócalo (etapa 2c)

**En pausa, con Zócalo** (ADR-025). Las tareas que faltan (T147, T148, T149 y T151) se retoman cuando
otra aplicación necesite un módulo, y entonces se mudan de a un módulo por vez; T150 queda decidida
para ese día. Lo que quedó a medio hacer está en la rama `pausa-librerias` de Ferrebress y de Zócalo.
Mientras tanto, las reglas genéricas quedan congeladas como están en el `main` de Zócalo, Ferrebress
las cita sin copiarlas, y su código se programa acá; T152 cuida que mudarlo después sea barato.

- [x] T146 [agente] La documentación: los capítulos genéricos (00 a 06, 12, 15, 17, 18 y 19, y la IA
  de 06, 08 y 18) pasaron a Zócalo reescritos sin palabras de ferretería, con la constitución, el
  glosario, la arquitectura, los ADR 001 a 020, la instalación y las extensiones (ADR-024) y el
  lenguaje visual. Acá quedan, con su número, lo que pone la ferretería y las referencias «Zócalo NN ·
  Rx»; los ADR genéricos apuntan al de Zócalo.
- [ ] T151 [agente] En pausa: cuando otra aplicación necesite un módulo. El diseño técnico de la separación, primera pieza de la etapa 3, con sus revisiones
  de diseño y de seguridad, que aprueba Carlos: qué va en Zócalo y qué queda en
  Ferrebress, el kit visual con Zócalo (Zócalo ADR-022) y cómo lo toman las maquetas y el
  visor publicado, la aplicación de ejemplo de Zócalo, cómo se fija la versión, que al servidor vaya
  solo el núcleo y qué controles
  corren en cada repositorio. T147 y T149 dependen de esta.
- [ ] T147 [agente] En pausa: cuando otra aplicación necesite un módulo. Mudar a Zócalo el kit visual y las maquetas genéricas de `docs/design/` (el kit de
  la 1.5, sus muestrarios, sus notas y las maquetas de las pantallas de los capítulos de Zócalo); acá
  quedan el logo, la escena de la entrada, los colores de los medios de pago y las maquetas de la
  ferretería. El kit viaja con Zócalo y las maquetas de Ferrebress lo toman de ahí
  (ADR-025). Depende de T151.
- [ ] T148 [agente] En pausa: cuando otra aplicación necesite un módulo. Los diseños técnicos de los módulos genéricos (`docs/technical/modules/`, con sus
  revisiones), lo genérico de `mobile-data.md` y la revisión de la separación de la vista: no se mudan
  tal cual, se rehacen sin palabras de ferretería en Zócalo con el diseño técnico de cada módulo
  (etapa 3). Cuáles van, en el índice de `docs/technical/modules/`.
- [ ] T149 [agente] En pausa: cuando otra aplicación necesite un módulo, y de a un módulo. Mudar el código a Zócalo: la plataforma, las piezas de la vista, los
  módulos de sus capítulos, `packages/` y los controles; Ferrebress pasa a usar Zócalo como submódulo sin cambiar
  lo que hace. Depende de T150 y T151.
- [x] T150 [carlos] Dónde se publica el paquete de Zócalo y cómo se prueba un cambio en Zócalo y en
  Ferrebress a la vez: Zócalo adentro de Ferrebress como submódulo de git, fijado en una etiqueta de
  versión, sin publicar un paquete (ADR-022 de Zócalo). En pausa, con Zócalo: vale para cuando se
  retome.

## Tareas futuras

No se construyen ahora; el diseño no les cierra la puerta.

- [ ] T140 [agente] Leer un `.xlsx` de a partes, con un lector SAX de su XML (ADR-021): los textos
  compartidos, los formatos de número y fecha para el texto que se ve, y el ZIP descomprimido de a
  pedazos con el mismo tope. Hoy un `.xlsx` se abre entero con SheetJS; se hace si una lista real no
  entra en la memoria del proceso lector.
- [ ] T142 [agente] Analizar cómo leer remitos y facturas de compra desde una foto (11, con 03b): un OCR
  contra una IA, comparando lo que acierta con fotos reales del mostrador, el costo por foto, qué sale
  de la ferretería y qué pasa sin conexión. La foto del documento nunca se guarda: solo los datos
  leídos, que la persona confirma.
- [ ] T143 [agente] Mandarle un correo al Administrador cuando el disco del servidor se acerca al límite
  (el de las fotos de los productos, 07b2a: con menos de 2 GB libres no se aceptan más), antes de
  llegar, para que lo agrande o libere lugar a tiempo.
- [ ] T145 [agente] Pasar las firmas a ML-DSA (CNSA 2.0) cuando los navegadores y WebAuthn la
  ofrezcan: la huella (hoy ES256), la llave que prueba el dispositivo (hoy ECDSA P-256) y el
  certificado de la conexión directa. Hoy no se puede: lo deciden los celulares y los navegadores; el
  acuerdo de claves de HTTPS ya resiste con T144.
- [x] T100 [carlos] Factura electrónica de ARCA. Hecho: analizada en Vender (10, la facturación).
- [ ] T101 [carlos] Venta online, con devoluciones. Fuera de esta versión.
- [x] T102 [carlos] Licencias para otras ferreterías, cada una con su instalación. Hecho: analizada: una instalación por ferretería (ADR-024); la tienda de extensiones (18), fuera de esta etapa.
- [x] T103 [carlos] Buscar un producto sacándole una foto. Hecho: analizada en Catálogo (07), como parte de «Duplicados e historia».
- [x] T104 [carlos] Devoluciones con reintegro o saldo a favor. Hecho: analizada en Vender (10, después de la venta).
- [x] T105 [carlos] Productos propios y combos armados por la ferretería, con su código y su
  precio, cuando haya datos de producción. Hecho: analizada en Listas (08) y Vender (10), con el permiso «Productos propios y combos» (02 · R9.2).
- [ ] T106 [carlos] Análisis de los datos guardados (rotación, combos), con una herramienta de
  análisis que lea la auditoría (ADR-004). Fuera de esta versión.
- [x] T108 [carlos] Productos que se venden en dólares: cómo se muestran y se cobran los importes
  en otra moneda. Hecho: analizada en Listas (08), Vender (10) y Administración (06), con el permiso «Productos en dólares» (02 · R9.2).
- [x] T109 [agente] Módulo 15, etapa a (Entrar sin conexión): entrar sin conexión con la huella del
  celular, verificada en el dispositivo con la llave pública guardada; la firma viaja con lo que se
  manda como prueba y el servidor la verifica al volver la conexión. Solo la cuenta vinculada a ese
  celular, solo si en el último contacto el servidor dijo que estaba activa, y como mucho 24 horas
  desde ese contacto. La opción la prende cada persona en su celular, si un Administrador le dio
  permiso.
- [x] T110 [agente] Módulo 15, etapa b (Trabajar sin conexión), lo que ya decidió Carlos: el sistema
  no frena, revisa. Al volver la conexión el servidor revisa todo: lo que pasa se aplica tal cual,
  con los precios que puso quien vendió (la última palabra la tiene el vendedor, no la aplicación),
  y lo que no pasa va a anomalías para un Administrador. Rechazar una anomalía ajusta el stock o
  deja la diferencia de caja, según corresponda. Lo de alguien dado de baja (también un celular
  robado y denunciado) va a anomalías, diga la hora que diga el celular. La factura de una venta hecha
  sin conexión se emite sola al volver, con la fecha de la venta; no hay talonario (capítulo 10). Lo guardado en el celular va cifrado con una clave que solo da
  la huella (PRF de la passkey), si no es costoso. Perder lo no enviado (el celular roto o borrado)
  es un riesgo aceptado.
  Cómo se guarda, para el diseño técnico (paso 3): IndexedDB con `idb`, ya elegido en ADR-013, para
  lo bajado (buscar por código y por texto sin cargarlo todo) y para la cola (que un comando quede
  guardado antes de decir «listo», en orden, mandado una sola vez aunque haya dos pestañas, y
  cifrado). Dexie (índices, consultas y avisos cuando algo cambia) se mira solo si `idb` no alcanza
  para buscar en lo bajado. Zustand queda descartado: es estado en memoria, como
  `platform/store.ts`; su `persist` guarda todo el estado como un solo JSON en cada cambio, sin
  índices ni cifrado, rompe lo que no es JSON (la llave de prueba, los bytes cifrados), no es una
  cola y con Preact necesita la capa de compatibilidad de React. Hecho: analizada en Sin conexión (15 y Zócalo 08).
- [ ] T113 [agente] Quién está en línea, en vivo: un punto de color junto a las iniciales de cada
  persona, en la lista y en la tarjeta de Usuarios, en el celular y en la computadora, que cambia
  solo cuando la persona abre o deja la aplicación (el servidor sabe quién la tiene abierta). Fuera
  de esta versión.

- [x] T118 [agente] La auditoría que se actualiza sola (Zócalo 05 · R4.6, R4.12; Zócalo 03 · R4.5): «Actualizar
  solo», «3 nuevas», la marca de lo que entra y los medidores de lo que manda el servidor por los
  canales. Carlos la probó y anda; los detalles gráficos de la pantalla quedan para T128.
- [ ] T119 [carlos] Avisarle al celular vinculado con la aplicación cerrada (03). Fuera de esta versión.
- [ ] T120 [carlos] Usar la huella del celular vinculado para confirmar algo en la computadora (03).
  Fuera de esta versión.
- [ ] T107 [carlos] Plan de copias de la base y de la carpeta de las fotos de los productos (07b2a: sin
  ella, la base nombra fotos que no están), antes de la etapa de pruebas reales: una copia cada noche
  de la base, la auditoría y las fotos, cifrada, en un servicio de almacenamiento de otra empresa
  (lo elige el diseño técnico, con su ADR); se guardan las 7 últimas diarias, 4 semanales y 12
  mensuales; si una falla, llega un correo al Administrador; una vez por mes se prueba que una copia
  se recupera. El `.env` (con `SECRETS_KEY`) se respalda en otro lugar que la copia de la base: si
  viajaran juntos, el cifrado de los secretos no protegería nada (ADR-030).
- [x] T115 [agente] La historia de un dato (05, con el módulo 07): todo lo que le pasó a una cosa,
  como el precio o el stock de un producto, leído de la auditoría. La auditoría ya guarda el dato
  afectado con su índice; falta la pantalla y su consulta, que se diseñan con un producto real. Hecho: analizada en Catálogo (07), como parte de «Duplicados e historia».
- [ ] T116 [carlos] Cuánto se guarda la auditoría (05, con T107): entera, 5 años; lo más viejo se
  archiva fuera de la base. Con ella se revisa cuánto se guardan las ventas, las compras y los pagos,
  que hoy se guardan todos.
- [ ] T111 [carlos] Probar en el ambiente de pruebas que la sesión vence (Zócalo 01 · R3.1, R3.5). Ya
  probado: vence a los 60 minutos sin usarla. Falta: que vence a las 8 horas desde que se entró, y
  que al volver a entrar se sigue donde se estaba.
