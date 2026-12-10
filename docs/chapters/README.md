# Capítulos

Un capítulo por módulo del negocio, con el mismo nombre que el módulo en el código. El número es
fijo y sigue el orden en que se construye ([roadmap](../project/roadmap.md)); un capítulo nuevo va
al final.

**Las reglas genéricas están en Zócalo** ([sus capítulos](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/README.md)),
congeladas como están en su `main` mientras Zócalo esté en pausa (ADR-025): Ferrebress las cita y no
las copia, y su código se programa entero en Ferrebress. El marco, entrar, las personas, el vínculo, la configuración, Quién hizo qué, Administración, la tienda,
sin conexión, mejoras y errores, la IA, conectar una IA, procesos y los atajos de teclado son de Zócalo. Los capítulos 00 a 03,
05, 06, 15, 17, 18 y 19 de Ferrebress tienen solo lo que la ferretería pone en el capítulo de Zócalo que
les corresponde, con sus mismos números de regla, y nombran las reglas de Zócalo como «Zócalo 02 ·
R7.4». **No hay capítulo 04 de Zócalo ni 12, ni uno de atajos de teclado:** todo lo de Configuración del
dispositivo (Zócalo 04), de Mejoras y errores (Zócalo 09) y de Atajos de teclado (Zócalo 13) es de
Zócalo; lo privado de la ferretería que tapa la captura de un aviso está en 00 · R9.4, y los atajos
de arranque de Ferrebress, en las pantallas de cada capítulo (00 · R12.2). Los números de Zócalo que cambian: Mejoras y errores es Zócalo 09; Sin conexión, Zócalo 08;
Procesos, Zócalo 12; la tienda, Zócalo 07; Conectar una IA, Zócalo 11; la IA (la clave, los modelos,
el tope y los interruptores), Zócalo 10; y Atajos de teclado, Zócalo 13.

Cada uno tiene `summary.md` (se lee primero), `rules.md` (las reglas vigentes, con sus
escenarios) y `screens.md` (qué se tiene que poder hacer en cada pantalla y qué maqueta de
[docs/design](../design/README.md) vale). Describen el estado actual; la historia está en los
commits.

Los capítulos se escriben de a uno, cuando le toca a su módulo. El analista de negocio le pregunta a Carlos
todo lo que falte (constitución, paso 1).

| Capítulo | Qué cubre | Estado |
|---|---|---|
| 00 · La aplicación ([`00-app`](00-app/summary.md)) | Lo que pone en el marco de Zócalo 00: las partes del menú (con «Pedidos de clientes» en Vender y «Pedidos a proveedores» en Depósito), los formatos, lo privado, el ojo, la marca y los colores de los medios de pago | Reglas aprobadas; sus pantallas se diseñan con el módulo que las necesita |
| 01 · Entrar ([`01-sign-in`](01-sign-in/summary.md)) | Los textos de la entrada (Zócalo 01) | Programado; Carlos lo probó y lo aprobó; paso 9: el manual |
| 02 · Personas ([`02-users`](02-users/summary.md)) | Sus permisos y el rol fijo Vendedor (Zócalo 02) | Etapa a: reglas, pantallas y diseño aprobados; se programa |
| 03 · Celular y computadora ([`03-device-link`](03-device-link/summary.md)) | Qué pantallas leen códigos de corrido y piden fotos (Zócalo 03) | Etapa a: reglas y pantallas aprobadas; diseño técnico; etapa b: por escribir |
| 05 · Quién hizo qué ([`05-audit-log`](05-audit-log/summary.md)) | Sus grupos, sus datos privados y la historia de un producto (Zócalo 05) | Programado; paso 7: las revisiones del código |
| 06 · Administración ([`06-administration`](06-administration/summary.md)) | Sus ajustes para todos, sus anomalías, Archivos de listas y los usos de la IA (Zócalo 06 y 10) | Etapa a: Carlos la probó y la aprobó, con su manual; etapa b (anomalías): reglas aprobadas; se construye con el capítulo 08 |
| 07 · Catálogo ([`07-catalog`](07-catalog/summary.md)) | Productos, proveedores, costo, margen, precio, búsqueda, duplicados, en tres etapas: a. catálogo base; b. código y foto; c. duplicados e historia | Etapas a y b: el detalle, en su resumen; etapa c: reglas y pantallas aprobadas (etapa 1) |
| 08 · Listas de precios ([`08-price-lists`](08-price-lists/summary.md)) | Proveedores y sus listas, de donde salen los productos, en tres etapas: a. la lista a mano; b. los lectores generados por IA; c. otros formatos y ofertas | Etapa a: el detalle, en su resumen; etapas b y c: reglas y pantallas aprobadas (etapa 1) |
| 09 · Stock ([`09-stock`](09-stock/summary.md)) | Cuánto hay, correcciones y anomalías de stock | Reglas y pantallas aprobadas (etapa 1) |
| 10 · Vender ([`10-sales`](10-sales/summary.md)) | Vender, cobrar, ventas del día, corregir, anular, cambio, consultas no satisfechas | Reglas y pantallas aprobadas (etapa 1) |
| 11 · Compras ([`11-purchases`](11-purchases/summary.md)) | Ingreso de mercadería y pedidos a proveedores | Reglas y pantallas aprobadas (etapa 1) |
| 13 · Clientes ([`13-customers`](13-customers/summary.md)) | Clientes importantes y cuenta corriente | Reglas y pantallas aprobadas (etapa 1) |
| 14 · Números del negocio ([`14-business-overview`](14-business-overview/summary.md)) | Ventas, compras, inventario y cierre de caja | Reglas y pantallas aprobadas (etapa 1) |
| 15 · Sin conexión ([`15-offline`](15-offline/summary.md)) | Qué se hace sin conexión en la ferretería, la copia y lo que revisa el servidor de cada cosa (Zócalo 08) | Etapa a (entrar sin conexión): Carlos la probó y anda, falta el manual; etapa b: reglas y pantallas aprobadas (etapa 1) |
| 16 · Conteos ([`16-stock-counts`](16-stock-counts/summary.md)) | Contar por sector | Reglas y pantallas aprobadas (etapa 1) |
| 17 · Procesos ([`17-processes`](17-processes/summary.md)) | Los procesos del sistema que trae Ferrebress (Zócalo 12) | Reglas y pantallas aprobadas (etapa 1) |
| 18 · Tienda de extensiones ([`18-extension-store`](18-extension-store/summary.md)) | El catálogo de Ferrebress y sus extensiones (Zócalo 07) | **Fuera de esta etapa:** no hay extensiones ni tienda; cada extensión es un permiso (02 · R9). Sus reglas y su maqueta 1.5 quedan aprobadas |
| 19 · Conectar una IA ([`19-mcp`](19-mcp/summary.md)) | Qué funciones de la ferretería ve una IA conectada (Zócalo 11) | Reglas y maqueta 1.5 aprobadas |

**En esta etapa no hay extensiones:** en el servidor está todo instalado, y cada extensión de Zócalo
y de Ferrebress es un permiso de rol. La equivalencia, una sola vez, en [02 · R9](02-users/rules.md):
donde Zócalo o un capítulo dice «la extensión X», vale «el permiso X». Qué ve cada rol, por capítulo:
la sección «Lo que ve cada rol» de las reglas de cada uno y la línea del mismo nombre de su resumen.

Qué funciona sin internet y qué no, en lo que suma Ferrebress: [what-needs-internet.md](what-needs-internet.md); lo de Zócalo, en su tabla.

Los requerimientos no funcionales generales (disponibilidad, seguridad, ambientes, performance)
están en la [constitución](../project/constitution.md) y en [docs/technical](../technical/architecture.md).
