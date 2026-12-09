# Capítulos

Un capítulo por módulo del negocio, con el mismo nombre que el módulo en el código. El número es
fijo y sigue el orden en que se construye ([roadmap](../project/roadmap.md)); un capítulo nuevo va
al final.

Cada uno tiene `summary.md` (se lee primero), `rules.md` (las reglas vigentes, con sus
escenarios) y `screens.md` (qué se tiene que poder hacer en cada pantalla y qué maqueta de
[docs/design](../design/README.md) vale). Describen el estado actual; la historia está en los
commits.

Los capítulos se escriben de a uno, cuando le toca a su módulo. El analista de negocio parte de
lo que había en el proyecto anterior (la guía de migración), le pregunta a Carlos todo lo que falte y dice qué se tomó, qué
se dejó y qué propone mejorar (constitución, paso 1).

| Capítulo | Qué cubre | Estado |
|---|---|---|
| 00 · La aplicación ([`00-app`](00-app/summary.md)) | El marco, el menú (con «Pedidos de clientes» en Vender y «Pedidos a proveedores» en Depósito), el teclado, la luz de conexión, la versión nueva, el manual | Reglas aprobadas; sus pantallas se diseñan con el módulo que las necesita |
| 01 · Entrar ([`01-sign-in`](01-sign-in/summary.md)) | Entrar y salir, y el marco vacío al que se llega | Programado; Carlos lo probó y lo aprobó; paso 9: el manual |
| 02 · Personas ([`02-users`](02-users/summary.md)) | Personas, roles, permisos y sesiones, en dos etapas: a. personas y sesiones; b. roles y permisos | Etapa a: reglas, pantallas y diseño aprobados; se programa |
| 03 · Celular y computadora ([`03-device-link`](03-device-link/summary.md)) | Vincular, espejo, lector de códigos, fotos, en dos etapas: a. vínculo y espejo; b. lector de códigos y fotos | Etapa a: reglas y pantallas aprobadas; diseño técnico; etapa b: por escribir |
| 04 · Configuración del dispositivo ([`04-device-settings`](04-device-settings/summary.md)) | Lo que cada persona elige para sí misma, en dos etapas: a. preferencias del dispositivo; b. lo mío | Etapa a: Carlos la probó y anda, con su manual; etapa b: por escribir |
| 05 · Quién hizo qué ([`05-audit-log`](05-audit-log/summary.md)) | El registro de cada acción y cómo se consulta, en Más → Usuarios | Programado; paso 7: las revisiones del código |
| 06 · Administración ([`06-administration`](06-administration/summary.md)) | Lo que un Administrador fija para todos, en dos etapas: a. ajustes para todos; b. anomalías | Etapa a: Carlos la probó y la aprobó, con su manual; etapa b (anomalías): reglas aprobadas; se construye con el capítulo 08 |
| 07 · Catálogo ([`07-catalog`](07-catalog/summary.md)) | Productos, proveedores, costo, margen, precio, búsqueda, duplicados, en tres etapas: a. catálogo base; b. código y foto; c. duplicados e historia | Etapas a y b: el detalle, en su resumen; etapa c: reglas y pantallas aprobadas (etapa 1) |
| 08 · Listas de precios ([`08-price-lists`](08-price-lists/summary.md)) | Proveedores y sus listas, de donde salen los productos, en tres etapas: a. la lista a mano; b. los lectores generados por IA; c. otros formatos y ofertas | Etapa a: el detalle, en su resumen; etapas b y c: reglas y pantallas aprobadas (etapa 1) |
| 09 · Stock ([`09-stock`](09-stock/summary.md)) | Cuánto hay, correcciones y anomalías de stock | Reglas y pantallas aprobadas (etapa 1) |
| 10 · Vender ([`10-sales`](10-sales/summary.md)) | Vender, cobrar, ventas del día, corregir, anular, cambio, consultas no satisfechas | Reglas y pantallas aprobadas (etapa 1) |
| 11 · Compras ([`11-purchases`](11-purchases/summary.md)) | Ingreso de mercadería y pedidos a proveedores | Reglas y pantallas aprobadas (etapa 1) |
| 12 · Mejoras y errores ([`12-tickets`](12-tickets/summary.md)) | Avisar de un error o pedir una mejora | Reglas y pantallas aprobadas (etapa 1) |
| 13 · Clientes ([`13-customers`](13-customers/summary.md)) | Clientes importantes y cuenta corriente | Reglas y pantallas aprobadas (etapa 1) |
| 14 · Números del negocio ([`14-business-overview`](14-business-overview/summary.md)) | Ventas, compras, inventario y cierre de caja | Reglas y pantallas aprobadas (etapa 1) |
| 15 · Sin conexión ([`15-offline`](15-offline/summary.md)) | Atender sin internet y lo que llega de alguien dado de baja | Etapa a (entrar sin conexión): Carlos la probó y anda, falta el manual; etapa b: reglas y pantallas aprobadas (etapa 1) |
| 16 · Conteos ([`16-stock-counts`](16-stock-counts/summary.md)) | Contar por sector | Reglas y pantallas aprobadas (etapa 1) |
| 17 · Procesos ([`17-processes`](17-processes/summary.md)) | Los procesos del negocio, dibujados | Reglas y pantallas aprobadas (etapa 1) |
| 18 · Tienda de extensiones ([`18-extension-store`](18-extension-store/summary.md)) | Ver las extensiones e instalarlas o desinstalarlas en esta ferretería | Reglas y pantallas por aprobar (etapa 1) |
| 19 · Conectar una IA ([`19-mcp`](19-mcp/summary.md)) | Una IA de afuera usa Ferrebress por MCP, como la persona que la conectó; primero solo para leer | Reglas y pantallas por aprobar (etapa 1) |

Qué es del núcleo y qué es una extensión, por capítulo: la sección «El núcleo y las extensiones» de
las reglas de cada uno y la línea «Entrega» de su resumen; la lista de las extensiones, en
[18 · R7.2](18-extension-store/rules.md).

Qué funciona sin internet y qué no, en toda la aplicación: [what-needs-internet.md](what-needs-internet.md).

Los requerimientos no funcionales generales (disponibilidad, seguridad, ambientes, performance)
están en la [constitución](../project/constitution.md) y en [docs/technical](../technical/architecture.md).

## Reglas ya confirmadas de los capítulos que faltan

Carlos ya las confirmó. El analista de negocio de cada capítulo parte de acá y las pasa a su
`rules.md`.

- **02 · Personas:** se arranca con dos roles: Administrador y Superadministrador, que además
  cambia la clave de la IA y carga el certificado de ARCA, no se borra y siempre lo tiene alguna
  persona activa. La pantalla para crear roles, darles
  permisos y asignarlos a las personas existe desde el principio; cada módulo define solo los
  permisos que justifica.
- **03 · Celular y computadora:** se vinculan con un botón en la computadora, y solo dos
  dispositivos con la misma persona adentro. Vinculados, muestran exactamente la misma pantalla,
  como un control remoto; al desvincularse, cada uno sigue por su lado. La cámara del celular lee
  códigos de barras para la computadora y saca fotos. Lo que se toca en uno se ve en el otro en
  menos de 50 ms. Es un módulo enchufable: ningún otro depende de él (ADR-003).
- **04 · Configuración del dispositivo:** «Instalar en este dispositivo», solo donde el navegador lo
  permite; se desinstala desde el sistema. Cada persona elige el formato de la hora (por omisión,
  el del sistema). Trabajar sin conexión se habilita acá, en el celular y en la computadora, con su
  permiso (15). El vínculo entre celular y
  computadora no está acá: va solo en su indicador (03).
- **06 · Administración:** la pantalla de anomalías, a la que cada módulo le suma las suyas (etapa b;
  los ajustes de la etapa a ya están en su capítulo). Se abre solo desde Más → Administración →
  Anomalías: no es una opción de Más. Cada ajuste que es un número tiene su rango y su valor de
  arranque.
- **07 · Catálogo:** todo producto viene de la lista de precios de un proveedor; no se dan de alta
  productos a mano. El proveedor en uso es el más barato según la última lista de cada proveedor,
  sin contar los costos viejos (los de una lista de más días que los que fija Administración), y se
  puede cambiar a mano. El precio de venta se guarda junto al producto y
  se recalcula cuando cambia su costo o su margen. Con el catálogo se suma a Configuración (04) si cada persona ve los
  importes con decimales (por omisión, no). Unir duplicados es experimental y chico: una
  sola tabla de equivalencias, que no toca otras tablas.
- **09 · Stock:** ya pasaron a su [resumen](09-stock/summary.md), que las reemplaza.
- **10 · Vender:** ya pasaron a su [resumen](10-sales/summary.md), que las reemplaza.
- **13 · Clientes:** ya pasaron a su [resumen](13-customers/summary.md), que las reemplaza.
- **15 · Sin conexión:** vale solo para atender clientes y proveedores (ADR-007), en el celular y
  en la computadora que tienen prendido «Trabajar sin conexión»; entrar sin conexión, solo en el
  celular, con la huella. Si dos dispositivos corrigen la misma venta sin conexión, se aplica la
  primera, por su hora, y la segunda va a la anomalía «Hecho sin conexión» con los dos lados a la
  vista; las dos quedan en Quién hizo qué. Lo que llega de una persona dada de baja queda sin
  aplicar, en esa misma anomalía, hasta que lo acepta o lo rechaza quien tiene «Revisar las
  anomalías», nunca quien lo hizo. Lo demás, en su [resumen](15-offline/summary.md).
