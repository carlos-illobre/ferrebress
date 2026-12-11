# Capítulos

Un capítulo por módulo del negocio, con el mismo nombre que el módulo en el código. El número es
fijo y sigue el orden en que se construye ([roadmap](../project/roadmap.md)); un capítulo nuevo va
al final.

Cada uno tiene `summary.md` (se lee primero), `rules.md` (las reglas vigentes, con sus
escenarios) y `screens.md` (qué se tiene que poder hacer en cada pantalla y qué maqueta de
[docs/design](../design/README.md) vale). Describen el estado actual; la historia está en los
commits.

Los capítulos se escriben de a uno, cuando le toca a su módulo. El analista de negocio le pregunta a Carlos
todo lo que falte (constitución, paso 1).

| Capítulo | Qué cubre | Estado |
|---|---|---|
| 00 · La aplicación ([`00-app`](00-app/summary.md)) | El marco, el menú (con «Pedidos de clientes» en Vender y «Pedidos a proveedores» en Depósito), el foco y «Otras cosas», la luz de conexión, la versión nueva, el manual, los formatos, lo privado, el ojo, la marca y los colores, también los de los medios de pago | Reglas aprobadas; sus pantallas se diseñan con el módulo que las necesita |
| 01 · Entrar ([`01-sign-in`](01-sign-in/summary.md)) | Entrar y salir, con los textos de la entrada | Programado; Carlos lo probó y lo aprobó |
| 02 · Personas ([`02-users`](02-users/summary.md)) | Personas, roles, permisos y sesiones, con el rol fijo Vendedor | Etapas a y b programadas |
| 03 · Celular y computadora ([`03-device-link`](03-device-link/summary.md)) | Vincular, espejo, lector de códigos y fotos para la computadora: qué pantallas leen códigos de corrido y piden fotos | Etapas a y b programadas; Carlos las probó |
| 04 · Configuración del dispositivo ([`04-device-settings`](04-device-settings/summary.md)) | Lo que cada persona elige para sí misma, y lo suyo | Etapa a programada y probada; etapa b aprobada |
| 05 · Quién hizo qué ([`05-audit-log`](05-audit-log/summary.md)) | El registro de cada acción y cómo se consulta, con sus grupos, sus datos privados y la historia de un producto | Programado; Carlos lo probó y lo aprobó |
| 06 · Administración ([`06-administration`](06-administration/summary.md)) | Los ajustes para todos, las anomalías, Archivos de listas y la IA: la clave, los modelos, el tope, los interruptores y sus usos | Etapa a: Carlos la probó y la aprobó, con su manual; etapa b (anomalías): reglas aprobadas; se construye con el capítulo 08 |
| 07 · Catálogo ([`07-catalog`](07-catalog/summary.md)) | Productos, proveedores, costo, margen, precio, búsqueda, duplicados, en tres etapas: a. catálogo base; b. código y foto; c. duplicados e historia | Etapas a y b: el detalle, en su resumen; etapa c: reglas y pantallas aprobadas (etapa 1) |
| 08 · Listas de precios ([`08-price-lists`](08-price-lists/summary.md)) | Proveedores y sus listas, de donde salen los productos, en tres etapas: a. la lista a mano; b. los lectores generados por IA; c. otros formatos y ofertas | Etapa a: el detalle, en su resumen; etapas b y c: reglas y pantallas aprobadas (etapa 1) |
| 09 · Stock ([`09-stock`](09-stock/summary.md)) | Cuánto hay, correcciones y anomalías de stock | Reglas y pantallas aprobadas (etapa 1) |
| 10 · Vender ([`10-sales`](10-sales/summary.md)) | Vender, cobrar, ventas del día, corregir, anular, cambio, consultas no satisfechas | Reglas y pantallas aprobadas (etapa 1) |
| 11 · Compras ([`11-purchases`](11-purchases/summary.md)) | Ingreso de mercadería y pedidos a proveedores | Reglas y pantallas aprobadas (etapa 1) |
| 12 · Mejoras y errores ([`12-tickets`](12-tickets/summary.md)) | Avisar de un error o pedir una mejora, y atender los avisos | Aprobado |
| 13 · Clientes ([`13-customers`](13-customers/summary.md)) | Clientes importantes y cuenta corriente | Reglas y pantallas aprobadas (etapa 1) |
| 14 · Números del negocio ([`14-business-overview`](14-business-overview/summary.md)) | Ventas, compras, inventario y cierre de caja | Reglas y pantallas aprobadas (etapa 1) |
| 15 · Sin conexión ([`15-offline`](15-offline/summary.md)) | Entrar y trabajar sin internet: qué se hace sin conexión en la ferretería, la copia y lo que revisa el servidor de cada cosa al volver | Etapa a (entrar sin conexión): Carlos la probó y anda, falta el manual; etapa b: reglas y pantallas aprobadas (etapa 1) |
| 16 · Conteos ([`16-stock-counts`](16-stock-counts/summary.md)) | Contar por sector | Reglas y pantallas aprobadas (etapa 1) |
| 17 · Procesos ([`17-processes`](17-processes/summary.md)) | Los procesos del negocio, dibujados, con los que trae Ferrebress | Reglas y pantallas aprobadas (etapa 1) |
| 18 · Tienda de extensiones ([`18-extension-store`](18-extension-store/summary.md)) | El catálogo de Ferrebress y sus extensiones | **Fuera de esta etapa:** no hay extensiones ni tienda; cada extensión es un permiso (02 · R9). Sus reglas y su maqueta 1.5 quedan aprobadas |
| 19 · Conectar una IA ([`19-mcp`](19-mcp/summary.md)) | Una IA de afuera usa la aplicación por MCP, como la persona que la conectó, y qué funciones de la ferretería ve | Reglas y maqueta 1.5 aprobadas |
| 21 · Atajos de teclado ([`21-keyboard-shortcuts`](21-keyboard-shortcuts/summary.md)) | La navegación con las flechas, las letras con Alt, las teclas de cada pantalla y cambiarlas, en la computadora | Reglas aprobadas; maqueta 1.5 hecha |

**En esta etapa no hay extensiones:** en el servidor está todo, y lo que ve cada rol lo deciden los
roles y los permisos que da el administrador. La equivalencia, una sola vez, en [02 · R9](02-users/rules.md):
donde un capítulo dice «la extensión X», vale «el permiso X». Qué ve cada rol, por capítulo: la sección
«Lo que ve cada rol» de las reglas de cada uno y la línea del mismo nombre de su resumen.

Qué funciona sin internet y qué no: [what-needs-internet.md](what-needs-internet.md).

Los requerimientos no funcionales generales (disponibilidad, seguridad, ambientes, performance)
están en la [constitución](../project/constitution.md) y en [docs/technical](../technical/architecture.md).
