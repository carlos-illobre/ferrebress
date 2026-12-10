# Revisión de seguridad de la base del diseño técnico

Revisión (3c chica, T154) de la base sobre la que siete grupos diseñan los módulos: la
[arquitectura](architecture.md), los ADR [026](adr/ADR-026-view-v15.md) a
[031](adr/ADR-031-ai-module.md) y el [plan del diseño](design-plan.md). Mirada como alguien que
quiere entrar sin permiso o subir de permiso, ver o cambiar lo ajeno, meter algo desde afuera
(documentos, IA, ARCA) o llevarse los secretos. Se leyeron además los capítulos 02 y 05 de Ferrebress
y de Zócalo (02, 05, 10, 11), y se comprobó en el código de hoy lo que la base dice que «ya existe»
(`src/server/platform/permissions.ts`, `realtime/`, `workers/pool.ts`, `modules/users/roles/`,
`routes-permissions.test.ts`, `deploy/compose.yml`).

Gravedad: **frena** (con la base tal cual, un diseño o el código que la siga deja ver o cambiar lo
ajeno o subir de permiso) o **mejora** (conviene escribirlo en la base o en el diseño del grupo antes
de que se copie).

## Resumen

| # | Gravedad | Dónde | Hallazgo | Para quién |
|---|---|---|---|---|
| 1 | **Frena** | ADR-029; arquitectura, «Los datos» | Un documento se baja con **un solo permiso por clase**: con el `id` de otra venta, un Vendedor baja (o manda por enlace) lo que su permiso no le deja ver | Base, G2, G5, G6 |
| 2 | **Frena** | ADR-027, «El arranque»; arquitectura, «El arranque de cada rol» | Nada impide que un permiso común **incluya uno de Superadministrador**, y el `addNewPermissions` que la base da por hecho suma todo permiso nuevo a todo rol fijo: el Administrador puede quedar con «Cargar el certificado de ARCA» y no se le saca nunca | Base, G1 |
| 3 | Mejora (alta) | ADR-028; arquitectura, «Los registros» | Las fachadas y los registros (funciones para una IA conectada, `render` de documentos, lugares de otra pantalla) no llevan permiso ni quién lo pide: son la puerta para saltarse el permiso de una ruta | Base, G2, G7 |
| 4 | Mejora | Arquitectura, «Cómo se pregunta» | Un tema del canal no declara su permiso: cada uno escribe su `authorize` y volver a mirarlo al cambiar los permisos es opcional (`recheckOn`) | Base, G1 |
| 5 | Mejora | ADR-028, puertos | El valor «inofensivo» de un puerto falla abierto: `CustomerActivity` sin llenar dice «sin actividad» y deja borrar o unir un cliente con deuda | Base, G5 |
| 6 | Mejora | Arquitectura, «Los datos»; ADR-028 | Los identificadores los elige el dispositivo: se puede reusar el de un dato borrado, falsear su hora o ganarle de mano a un comando sin conexión | Base, G5, G7 |
| 7 | Mejora | ADR-030 | Los secretos: la opción (a) está bien, con cinco agregados (datos asociados al cifrado, copia del `.env` en otro lugar, volver a identificarse para cargar, el pase de ARCA y los errores del SDK) | Base, G2, G5 |
| 8 | Mejora | ADR-029 | pdfmake tiene fallas conocidas de pedir direcciones y leer archivos del servidor (también por un SVG): versión mínima, políticas en «nada» y el logo como bytes | G2 |
| 9 | Mejora | ADR-029, `/d/<token>` | El enlace sin sesión: quién lo crea, cómo se corta, que el token no quede en los registros de Caddy, cabeceras y costo de armar el PDF | G2 |
| 10 | Mejora | Arquitectura, puertos `TaxIdRegistry` e `InvoiceIssuer` | ARCA: XML sin entidades, TLS sin bajar la seguridad, el padrón como buscador de personas | G5 |
| 11 | Mejora | ADR-031 | La IA: el tope se puede pasar con pedidos a la vez, sin tope por persona; las fotos de comprobantes llevan datos de personas | G2, G6 |
| 12 | Mejora | ADR-027; capítulo 05 · R3.1 | «Ver quién hizo qué» incluye solo «Ver costos», pero las acciones nuevas mostrarán caja, deuda y ganancia | Carlos, base |
| 13 | Mejora | ADR-027, `extends` | Cualquier módulo puede ensanchar el permiso de otro, y el arranque lo aplica a los roles sin anotarlo | Base, G1 |
| 14 | Mejora | ADR-029; arquitectura, «Los datos» | La factura se arma «desde los datos de hoy»: si cambia el cliente, el PDF ya no es lo que se emitió | G5 |
| 15 | Mejora (baja) | Dependencias | SheetJS 0.20.3 está copiado al repositorio y `pnpm audit` no lo ve; el SDK de Anthropic, desde 0.91.1 | Base |
| 16 | Mejora (baja) | Arquitectura, «El arranque de cada rol» | Dice «el primer Administrador del `.env`», pero es un comando | Base |

Lo que se miró y está bien, en una línea cada uno, al final («Sin hallazgos»).

## Hallazgos

### 1. Frena: un documento se baja con un solo permiso por clase

**Dónde.** ADR-029, «Decisión»: `documents.register(kind, { permission, render })`,
`GET /api/documents/<kind>/<id>` «lo baja quien tiene el permiso de esa clase» y el enlace
`/d/<token>` guarda `kind`, `subject` y `created_by`, sin decir quién puede crearlo.

**El ataque.**

1. Una persona con el rol Vendedor (02 · R8.2) tiene «Ver las ventas del día» y no «Ver ventas de
   otros días».
2. Abre la factura de una venta de hoy: `GET /api/documents/invoice/<id>`. Ve la forma de la
   dirección.
3. Cambia el `<id>` por el de una venta del mes pasado (los UUID v7 se ven en las direcciones, en la
   auditoría si la tiene, o en el espejo de la computadora de otro día). El servidor mira solo el
   permiso de la clase, que tiene, y `render` lee de la fachada de `sales` sin preguntar nada más: baja
   la factura con los importes y los datos del cliente.
4. Igual con el enlace: pide el enlace para mandar ese `<id>` y lo tiene fuera de la aplicación,
   válido los días del ajuste, aunque al día siguiente lo den de baja.

Lo mismo pasa en cualquier documento cuyo «puede verlo» depende del dato y no solo de un permiso: la
venta según su día (10), el resumen de cuenta de un cliente (13) frente a «Cobrar cuentas
corrientes», el cierre de caja (14) frente a «Ver los cierres de caja», el pedido al proveedor con
costos (11). Como la base fija la forma del registro para G2, G5 y G6, el hueco se copia en todos.

**Propuesta.** El registro de una clase lleva, además del permiso, una función que decide por el
dato: `documents.register(kind, { permission, canSee(person, id, can), render })`. `canSee` es de la
regla del módulo (la misma que usa su pantalla: «la venta es de hoy o tengo `sales.other-days`») y
`documents` la llama antes de `render`, en la descarga y al **crear** el enlace. Crear un enlace pide
lo mismo que bajar el documento, y queda anotado con quién, qué clase y qué dato. Un `id` que no
existe y uno que no se puede ver contestan lo mismo (404), para no confirmar que existe. Una prueba
por clase que pide el `id` de otro día o de otro dueño y recibe el rechazo. Costo: una función por
clase y unas líneas en `documents`; nada en las tablas.

### 2. Frena: un permiso de Superadministrador puede llegar al Administrador y no se va

**Dónde.** ADR-027, «El arranque de los roles», puntos 1 y 2: «Ya existe para el Administrador
(`addNewPermissions`)» y «ya existe: `addIncluded`». Arquitectura, «El arranque de cada rol».
Código de hoy: `src/server/modules/users/roles/writing.ts:138-169`.

**Lo que vi en el código.** `addNewPermissions` suma cada permiso nuevo a `where roles.system`, sin
mirar ninguna marca; hoy hay un solo rol `system` (índice único `roles_one_system`). `addIncluded`
copia a cada rol lo que incluyen sus permisos, sin mirar marcas tampoco, y sin anotarlo en la
auditoría. El catálogo (ADR-027) falla al arrancar por identificadores repetidos, inclusiones a
permisos que no existen y ciclos, pero no por una inclusión que lleve a un permiso `superadmin`.

**El ataque, por dos caminos.**

- *Por el arranque.* La entrega E1a suma `ai.key` y `sales.arca-certificate` al catálogo. Si se
  despliega con `addNewPermissions` como está (la base dice que «ya existe»), en el primer arranque se
  le suman al rol `system`, que hoy es el Administrador. Desde ahí, cualquier Administrador carga un
  certificado de ARCA propio (factura a nombre del negocio con un certificado que controla él) o cambia
  la clave de la IA por una suya y ve lo que se le manda. El arranque nunca saca permisos, así que el
  error queda para siempre aunque la versión siguiente lo corrija. Si G1 marca también a Vendedor
  como `system` para encontrarlo, todo permiso nuevo le llega también a Vendedor (contra 02 · R8.3).
- *Por una inclusión.* Un módulo declara en su archivo de permisos que algo común incluye un permiso
  `superadmin` (con `extends` lo puede hacer cualquiera sobre cualquier permiso, hallazgo 13). Un
  Administrador con «Administrar roles» tilda ese permiso común en su rol: R7.14 controla las casillas
  `superadmin` que se tildan, pero el cierre de inclusiones agrega la otra sola, y `addIncluded` la
  escribe en la tabla en el próximo arranque. Quedó con el permiso sin que nadie se lo diera.

**Propuesta** (todo en G1, con su prueba que intenta cada camino):

1. El catálogo falla al arrancar si un permiso sin `superadmin` incluye, directo o encadenado, uno
   con `superadmin`. Una línea más en `createPermissionCatalog`.
2. El arranque busca los roles por su clave (`superadmin`, `admin`, `seller`), no por `system`: lo
   nuevo va al Superadministrador; al Administrador, sin los `superadmin`; a Vendedor y a los demás,
   nada.
3. **El arranque además limpia:** saca de todo rol que no sea el Superadministrador cualquier permiso
   `superadmin`, y lo anota en Quién hizo qué. Así un error de una versión se corrige solo en la
   siguiente. Es la única excepción a «el arranque no saca permisos», y la pide la regla (Zócalo 02 ·
   R7.4: «es el único que los tiene»).
4. R7.14 en el servidor mira el conjunto **cerrado** de lo que se guarda (lo tildado más lo incluido),
   también al duplicar el rol Superadministrador y al darle a alguien un rol que, cerrado, tiene uno
   de esos permisos.

Costo: chico; es código que G1 ya tiene que tocar.

### 3. Mejora (alta): las fachadas y los registros no llevan permiso ni quién

**Dónde.** ADR-028, punto 1 y «Reglas que valen para todos»; arquitectura, «Cómo se pregunta» (la
regla «recibe `can(id)` de la ruta») y «Los registros» (funciones para una IA conectada, documentos,
lugares en otra pantalla, usos de la IA).

El permiso se mira en la ruta y la regla recibe `can`. Las fachadas no reciben ni la persona ni `can`:
devuelven todo lo que piden (`catalog.costOf(ids)`, `customers.forSale(id)` con saldo y límite,
`purchases.report`). Eso está bien entre rutas, pero los registros nuevos llaman a las fachadas **sin
ruta**:

**El ataque.** Una persona sin «Ver costos» conecta una IA (tiene «Conectar una IA»). El grupo que
escribe la función «buscar productos» para la IA la arma sobre `catalog.forSale` y `costOf`, porque es
lo que ofrece la fachada; nada en la base le dice que la función pide un permiso ni que tiene que
sacar el costo. La IA recibe los costos que la pantalla le esconde (contra Zócalo 11 · R2.2 y E15). Lo
mismo con una función que cambia algo: si no declara que cambia, una conexión «Solo leer» la usa
(Zócalo 11 · R2.3). Y una tarjeta en `catalog.product-sheet` (la de compras, con costo y deuda) se
dibuja para quien abre la ficha si su registro no dice qué permiso pide.

**Propuesta.** En la base, que todo registro que expone datos lleve su permiso, igual que el menú:

- funciones para una IA conectada: `{ id, permission | anyOf, changes: boolean, run(person, can, input) }`;
  `mcp` mira el permiso de la persona en ese momento, rechaza `changes` en «Solo leer» y manda lo que
  cambia a «Lo que pide la IA»; la prueba de «cerrado por defecto» (`routes-permissions.test.ts`)
  recorre también estas funciones;
- lugares de otra pantalla: `{ slot, permission | anyOf, card }`, y el servidor de esa tarjeta, su
  ruta con su permiso;
- documentos: hallazgo 1;
- las fachadas que **escriben** reciben quién lo hace (`actor`: persona, dispositivo, dirección) para
  que lo anotado en la auditoría diga quién, cuándo y desde dónde, aunque lo escriba otro módulo.

Y una línea en ADR-028: «una fachada devuelve datos sin filtrar; quien los saca del servidor (una
ruta, una función para la IA, un documento) aplica su permiso». Costo: un campo en tres registros y
una prueba que los recorre.

### 4. Mejora: un tema del canal no declara su permiso

**Dónde.** Arquitectura, «Cómo se pregunta» («Lo declara al registrarse»); ADR-027, igual. Código:
`src/server/platform/realtime/topics.ts:17-32`: cada tema escribe su `authorize`, y `recheckOn` es
opcional (hoy lo usan solo `audit-log` y `price-lists`).

**El ataque.** A una persona le sacan un permiso mientras tiene abierta una pantalla que escucha un
tema (por ejemplo, un tema futuro de la caja o de lo cobrado en el día). Las rutas la frenan en el
próximo pedido (eso está bien: los permisos se leen en cada pedido, `permissions.ts`), pero el SSE ya
abierto sigue mandándole lo publicado hasta que cierre la pestaña o se cierre la sesión, si el
arquitecto de ese tema se olvidó de `recheckOn`.

**Propuesta.** `TopicDefinition` suma `permission | anyOf`; el canal lo mira al suscribirse y vuelve a
mirarlo solo con `users.permissions-changed` en todos los temas que lo declaran (sin que cada uno lo
pida). `authorize` queda para lo que depende del dato (la clave). La prueba de cerrado por defecto
falla si un tema con sesión no declara permiso ni dice «solo la sesión». Costo: chico, en
`platform/realtime/`.

### 5. Mejora: el valor de un puerto sin llenar falla abierto

**Dónde.** ADR-028, punto 2 («un valor que no rompe nada»); arquitectura, «Los puertos»:
`CustomerActivity` → «Sin actividad».

**El ataque.** En el monolito todos los módulos están; un puerto sin llenar es un error de armado en
`server/modules.ts` (una línea que falta al sumar un módulo). Con `CustomerActivity` sin llenar,
`customers` cree que nadie le vendió a nadie: quien tiene «Administrar clientes» borra o une un
cliente que tiene ventas en cuenta corriente, y su deuda queda colgando de un identificador que ya no
existe. No hace falta mala intención; con ella, alcanza con que el armado tenga el error.

**Propuesta.** Distinguir «el módulo todavía no se construyó» (valor inofensivo, solo mientras se
entrega por partes) de «el módulo está y no se conectó» (error al arrancar). Un control al arrancar:
todo puerto cuyo dueño está registrado tiene que estar lleno. Y para los puertos que deciden si se
puede borrar algo, el valor sin llenar es «no se puede», no «no hay nada». Costo: unas líneas en
`modules.ts`.

### 6. Mejora: los identificadores los elige el dispositivo

**Dónde.** Arquitectura, «Los datos» («Los identificadores los genera quien crea el dato») y «La plata
y lo que se hace sin conexión»; ADR-028, último punto.

**El ataque, en tres formas.**

- *Reusar un identificador.* Las referencias entre módulos son identificadores sin clave foránea, y
  «lo que deja de valer se borra». Quien tiene «Administrar clientes» ve el identificador de un
  cliente borrado a pedido (13) en una venta vieja; crea un cliente nuevo mandando ese mismo
  identificador. Las ventas, cobros y documentos que nombran el identificador viejo pasan a mostrarse
  como del nuevo (`activityOf`, el resumen de cuenta).
- *Falsear la hora.* Un UUID v7 lleva la hora adentro. Si algún diseño ordena o filtra por el
  identificador («las ventas del día», «lo último»), el dispositivo elige en qué día cae.
- *Ganarle de mano a un comando.* «El servidor lo aplica una sola vez» por su identificador. Si la
  unicidad es global, quien conoce el identificador de un comando de otro dispositivo antes de que
  llegue (por ejemplo, porque lo vio en el espejo o en la cola compartida) manda otro comando con ese
  identificador y el verdadero se descarta como repetido.

**Propuesta.** En la base: el servidor valida que el identificador sea un UUID v7 cuya hora esté
cerca de la suya (minutos con conexión; para sin conexión, la ventana que fije 15 b); nunca saca la hora
del identificador; y la unicidad de un comando es por dispositivo y sesión, con la huella de lo que
trae: el mismo identificador con otro contenido se rechaza y se anota. Lo creado con conexión que no
se repite (un cliente, un proveedor) puede llevar identificador del servidor. Costo: una función en
`platform/ids.ts` y una línea en cada diseño que recibe identificadores.

### 7. Mejora: los secretos (ADR-030)

**Dónde.** ADR-030, «Decisión»; plan, «Lo que falta decidir», 2.

La opción (a), `SECRETS_KEY` en el `.env`, es razonable para una ferretería y la recomiendo: separa el
secreto de la base y de sus copias, que es el riesgo que el ADR quiere cubrir. Comprobé que los
procesos lectores arrancan con el ambiente vacío (`workers/pool.ts:33`, `env: {}`) y que `images` no
recibe el `.env` (`compose.yml`): un lector o una imagen maliciosa no ven la llave. Lo que falta:

- **Datos asociados al cifrado.** Sin ellos, quien puede escribir en la base (una inyección, una
  copia restaurada a mano) copia el cifrado de un lado a otro y el servidor lo abre igual. Que
  `seal`/`open` reciban `{ module, name }` como datos asociados de GCM. Costo: un parámetro.
- **El `.env` respaldado en otro lugar que la base.** Si la copia del `.env` viaja con la de la base
  (T107), el cifrado no protege nada. Escribirlo en ADR-030 y en T107. Costo: cero.
- **Volver a identificarse para cargar o cambiar un secreto** (Google en la computadora, huella en el
  celular, como Zócalo 02 · R7.13 para dar acceso): quien encuentra una sesión de Superadministrador
  abierta no cambia el certificado de ARCA sin estar ella. Costo: usar el paso que ya existe.
- **El pase de ARCA.** WSAA devuelve un `token` y un `sign` que valen 12 horas y alcanzan para
  facturar: van solo en memoria, o sellados igual que el certificado; nunca en registros ni en la
  auditoría.
- **Los errores de los proveedores.** Un error del SDK de Anthropic o del cliente de ARCA puede traer
  la configuración del pedido. Lo que se anota de un error se arma a mano (código y mensaje), nunca
  el objeto entero. Costo: una regla en los dos adaptadores y una prueba que busca la clave en lo
  anotado.

Que la llave esté en la misma máquina es un riesgo aceptado: quien entra al servidor con permiso de
leer el `.env` o `docker inspect` la tiene. Para eso, la opción (b) (un servicio de llaves) no alcanza
tampoco: el proceso igual puede pedirle que abra.

### 8. Mejora: pdfmake trae fallas de leer archivos y pedir direcciones del servidor

**Dónde.** ADR-029, «Consecuencias» («con la versión fija y bajo el control de fallas conocidas»), y
«el logo y los datos del negocio, de Administración».

pdfmake 0.3 resuelve imágenes, letras y adjuntos por dirección o por ruta de archivo. Se publicaron
una falla de pedir direcciones desde el servidor (CVE-2026-26801, de 0.3.0-beta.2 a 0.3.5, arreglada en
0.3.6 con `setUrlAccessPolicy`) y una que lee archivos locales a través de las imágenes de un SVG
aunque la política lo prohíba (CVE-2026-114491, de 0.3.8 a antes de 0.3.12). Hay reportes de terceros
de otras hasta 0.3.14 que no pude confirmar en una fuente oficial.

**El ataque.** Quien puede cambiar el logo del negocio en Administración sube un SVG con una imagen que
apunta a `/proc/self/environ` o a `/run/secrets/...`; el próximo PDF con el logo trae el contenido
(con `SECRETS_KEY` y la clave de la base), y lo baja cualquiera con el enlace. Con una dirección en
vez de un archivo, el servidor pide lo que el atacante elija dentro de la red interna.

**Propuesta.** En ADR-029: la última 0.3.x (nunca menos de 0.3.12); `setUrlAccessPolicy` y
`setLocalAccessPolicy` en «nada», puestos una vez en `documents`; imágenes y letras siempre como
bytes ya leídos por el servidor, nunca un texto que venga de la base; el logo se guarda en PNG o
WebP pasado por `images` (ADR-023), sin SVG. Una prueba que arma un documento con un SVG que apunta a
un archivo y comprueba que no sale. Costo: chico.

### 9. Mejora: el enlace sin sesión

**Dónde.** ADR-029, `/d/<token>`.

El token (128 bits al azar, solo su SHA-256 guardado) está bien; adivinarlo no es un ataque real.
Lo que falta escribir:

- **Quién lo crea y cuándo deja de valer.** Crear pide lo mismo que bajar (hallazgo 1). Un enlace se
  puede cortar antes de vencer desde donde se creó, y los de una persona dada de baja se cortan.
  Hoy, quien se va con enlaces creados los sigue teniendo los días del ajuste.
- **El token en los registros.** Caddy y el proxy de la máquina anotan la dirección pedida: el token
  queda en texto en sus registros. `/d/*` sin registro de la ruta en Caddy (o con la ruta tapada).
- **Cabeceras de la respuesta:** `Cache-Control: no-store`, `Referrer-Policy: no-referrer`,
  `X-Robots-Tag: noindex`, `Content-Disposition: inline; filename=...` sin datos personales en el
  nombre, y `Content-Security-Policy: sandbox` para que el visor del navegador no corra nada.
- **El costo.** Armar el PDF es CPU del servidor, sin sesión. Además del límite por dirección, uno
  por token (quien tiene un enlace no puede tener al servidor armándolo sin parar), y la respuesta
  de un enlace que no existe igual de rápida que la de uno vencido.
- **Lo que se anota:** cada apertura, con la dirección, en Quién hizo qué del dueño del documento; los
  rechazos, una vez por ventana (`recordOnce`).

Costo: unas líneas en `documents` y en el `Caddyfile`; la revisión de 3c de `documents.md` lo comprueba.

### 10. Mejora: ARCA

**Dónde.** Arquitectura, puertos `TaxIdRegistry` e `InvoiceIssuer`; plan, «Lo que falta decidir», 1.

- **XML.** WSAA, WSFEv1 y el padrón hablan SOAP. El adaptador lee XML de afuera: con un lector que
  no resuelve entidades ni DTD, con tope de tamaño de la respuesta y de tiempo.
- **TLS.** Es conocido en la comunidad que los servidores de ARCA (antes AFIP) piden una seguridad de
  TLS baja y que los clientes de Node fallan con «dh key too small»; la salida habitual es bajar el
  `SECLEVEL` o apagar la verificación para todo el proceso. No lo comprobé contra los servidores de
  hoy. Que el diseño diga: verificación siempre prendida; si hace falta bajar el nivel, solo en el
  agente HTTPS del adaptador, para los nombres de ARCA, con la prueba que lo comprueba.
- **El padrón como buscador de personas.** `customers.fromTaxRegistry(cuit)` devuelve nombre y
  domicilio de cualquier CUIT, también de personas. Quien tiene «Vender» (por el alta rápida)
  podría recorrer CUIT y armarse una lista. Límite de consultas por persona y por día, y cada consulta
  anotada con quién y qué CUIT.
- **Lo que llega del padrón** se valida como lo que escribe una persona (largo, caracteres) antes de
  guardarlo o ponerlo en un PDF.

### 11. Mejora: la IA (ADR-031)

**Dónde.** ADR-031, «Una sola puerta».

- **El tope se pasa.** `ai.run` mira el tope antes de llamar y suma lo gastado al volver. Diez
  pedidos a la vez (diez listas subidas juntas, o una persona con «Chatear con la IA» mandando
  mensajes seguidos) pasan todos el control y gastan diez veces. Reservar antes el gasto máximo del
  pedido (los tokens de entrada más `max_tokens` por el precio del modelo) en la misma transacción
  que mira el tope, y ajustar al volver. Costo: una columna o una cuenta en memoria.
- **Sin tope por persona.** Una persona con el permiso agota el mes de todos (la IA se apaga para la
  ferretería entera). Un límite por persona y por día, con su anomalía, aunque el capítulo no lo pida:
  es protección, no regla (si Carlos no lo quiere, se anota como riesgo aceptado).
- **Lo que sale.** La foto de un comprobante de compra (11 · R7) lleva el CUIT y el nombre del
  proveedor, que puede ser una persona (monotributista), y a veces quién recibió. El ADR dice
  «nunca datos personales que no hagan falta»; el diseño de 11 tiene que decir cuáles hacen falta y
  que la persona lo sabe al usarlo (como los avisos de Zócalo 11 · R3.2).
- **Lo que vuelve.** Lo que contesta la IA es texto de afuera, que puede venir manipulado por lo
  que había en la planilla o la foto. La base ya lo cubre en lo grave (los lectores corren encerrados
  en QuickJS, ADR-021, y la primera lista espera revisión, 08 · R10.6; la aplicación no arma HTML con
  texto, `pnpm lint`); falta escribir en ADR-031 que lo que devuelve la IA se valida con el mismo
  esquema que lo que escribe una persona y nunca decide un permiso ni un importe sin que alguien lo
  confirme.

### 12. Mejora: «Ver quién hizo qué» incluye solo «Ver costos»

**Dónde.** Arquitectura, catálogo: `audit-log.view` incluye `users.view` y `price-lists.costs`;
capítulo 05 · R3.1; Zócalo 05 · R3.1 y R3.2.

Zócalo 05 · R3.1 dice que «Ver quién hizo qué» incluye «los permisos de ver que la aplicación le sume
cuando sus acciones muestran lo que esos permisos esconden». Hoy solo se suma «Ver costos». Con los
módulos nuevos, las acciones mostrarán movimientos y cierres de caja, pagos y deuda con proveedores,
saldos de clientes y ventas de otros días, que esconden «Ver los cierres de caja», «Ver la deuda con
proveedores», «Ver ventas de otros días» y «Ver cómo va el negocio».

**El ataque.** Un rol con «Ver quién hizo qué» y sin «Ver los cierres de caja» ve, en el detalle de
un cierre, lo contado y la diferencia. Por R3.2 es lo esperado («ve todo»), pero el catálogo no lo
dice: R7.11 («nadie actúa sobre quien tiene más») compara permisos cerrados, y quien tiene «Ver quién
hizo qué» parece tener menos de lo que ve. Y el ojo tapa importes solo si están marcados sensibles en
lo que muestra la auditoría.

**Propuesta.** Preguntarle a Carlos (el capítulo 05 · R3.1 lo dice cerrado): que cada grupo, si sus
acciones muestran lo que esconde un permiso suyo, declare `extends: audit-log.view` con ese permiso,
como hace `price-lists`. La base lo escribe como regla para los siete grupos. Costo: una línea por
módulo.

### 13. Mejora: cualquier módulo ensancha el permiso de otro, sin que quede anotado

**Dónde.** ADR-027: «Una inclusión sobre un permiso de otro módulo la declara quien la necesita»
(`extends`); código: `addIncluded` no anota nada.

**El ataque.** No hace falta un atacante: un diseño suma `extends` sobre un permiso de otro módulo
(por ejemplo, que «Vender» incluya «Ver clientes» para el buscador), se despliega, y en el arranque
**todos** los roles con «Vender» reciben «Ver clientes» en la tabla, sin que nadie lo vea en Quién hizo
qué ni en la revisión del módulo dueño del permiso, que no se tocó.

**Propuesta.** Una prueba que fija el catálogo cerrado entero (cada permiso con todo lo que incluye)
contra una tabla escrita: un `extends` nuevo cambia la tabla, y el cambio se ve en el commit y en la
revisión. `addIncluded` anota en Quién hizo qué lo que sumó, a qué rol, como ya hace
`role.permissions-added`. Costo: una prueba y una línea.

### 14. Mejora: la factura se arma «desde los datos de hoy»

**Dónde.** ADR-029: «el PDF se arma cada vez que se pide, desde los datos de hoy [...] La factura no
cambia una vez emitida, así que se arma igual».

La factura no cambia, pero sus datos salen de otras fachadas que sí: el nombre y el domicilio del
cliente (13), el nombre del producto (07), los datos del negocio (06). Quien tiene «Administrar
clientes» cambia el nombre de un cliente y el PDF de una factura ya emitida sale con otro receptor
que el que tiene ARCA: un documento fiscal falseado, mandado por enlace con la marca del negocio. Y
si el cliente se borra a pedido (13), la factura no se puede volver a armar.

**Propuesta.** Para G5: lo que el documento fiscal muestra se guarda al emitirlo, con la factura
(es parte de la factura, no una copia del cliente), y `render` lee solo eso. Lo demás (el
presupuesto, el resumen) puede seguir saliendo de hoy.

### 15. Mejora (baja): dependencias

- **SheetJS** está copiado al repositorio (`src/server/vendor/xlsx-0.20.3.tgz`), así que
  `pnpm audit --prod` no lo mira. Para 0.20.3 no encontré una falla publicada por SheetJS; un fork de
  terceros dice haber arreglado en 0.20.4 dos que estarían en 0.20.3 (contaminar el prototipo y una
  expresión regular lenta), y no lo pude confirmar. Que ADR-016 diga quién mira a mano
  `cdn.sheetjs.com/advisories` en cada entrega. Para **escribir** planillas (ADR-029): cada celda con
  tipo, el texto como texto (`t: 's'`), nunca una fórmula armada con lo que escribió alguien, y nunca
  CSV.
- **pdfmake:** hallazgo 8.
- **`@anthropic-ai/sdk`:** las dos fallas publicadas (CVE-2026-34451 y CVE-2026-41686) son de la
  herramienta de memoria en archivos, que este uso no necesita; igual, versión fija desde 0.91.1, y
  sin usar esa herramienta. Ojo con los nombres parecidos (`anthropic-sdk` fue marcado como paquete
  malicioso).

### 16. Mejora (baja): «el primer Administrador del `.env`»

**Dónde.** Arquitectura, «El arranque de cada rol», última oración.

El primer Administrador no sale del `.env`: lo carga un comando (`src/server/first-administrator.ts`)
solo si no hay nadie, y el `.env` tiene solo `E2E_FIRST_ADMIN_EMAIL`, que falla fuera de las pruebas
de punta a punta. Escribirlo así: «el primer Administrador que carga el comando recibe el
Superadministrador». Si G1 lo lee al pie de la letra y le da Superadministrador a un correo del `.env`
en cada arranque, quien pueda cambiar el `.env` se vuelve Superadministrador sin dejar rastro en la
aplicación.

## Sin hallazgos

- **Sacar un permiso con la sesión abierta:** las rutas leen los permisos en cada pedido
  (`platform/permissions.ts`, `onSession`), y la aplicación se entera por la huella de la cabecera. El
  único hueco es el canal (hallazgo 4).
- **El espejo:** une dos dispositivos de la misma persona (Zócalo 03 · R1.1, R1.6), así que lo que
  copia no cruza permisos entre personas.
- **El ojo, la paleta y las preferencias en el dispositivo:** son de presentación; lo que esconden de
  verdad lo esconde el servidor («lo que no se puede ver no se arma en la respuesta»).
- **`?view=v15`** se lee solo en el ambiente de pruebas (ADR-026): no abre nada en producción.
- **Los lectores escritos por la IA** corren encerrados en QuickJS, sin base, red, archivos ni claves
  (08 · R5.10, ADR-021), y los procesos lectores arrancan sin ambiente.
- **El despliegue:** la base no cambia Caddy, puertos ni contenedores; suma salidas del servidor hacia
  la API de Anthropic y ARCA, que ya tenía permitidas (sale a Google).
- **Lo que hace el servidor solo** sin mirar permisos (02 · R9.3) no expone nada: no tiene persona que
  lo pida.

## Fuentes de las dependencias

- [CVE-2026-26801, pdfmake (NVD)](https://nvd.nist.gov/vuln/detail/CVE-2026-26801)
- [pdfmake 0.3.8 a 0.3.12, lectura de archivos por SVG (VulnCheck)](https://www.vulncheck.com/advisories/pdfmake-0.3.8-before-0.3.12-local-file-policy-bypass-via-svg-images)
- [Avisos de pdfmake en OSV](https://osv.dev/list?q=pdfmake&ecosystem=npm)
- [Avisos de xlsx (GitLab)](https://advisories.gitlab.com/pkg/npm/xlsx/)
- [Notas de un fork de SheetJS sobre 0.20.4](https://git.sheetjs.com/fmoralesaliaga/sheetjs/src/branch/master/SECURITY_FIXES_0.20.4.md)
- [CVE-2026-34451, `@anthropic-ai/sdk` (GitLab)](https://advisories.gitlab.com/npm/@anthropic-ai/sdk/CVE-2026-34451/)
- [CVE-2026-41686, `@anthropic-ai/sdk` (GitLab)](https://advisories.gitlab.com/npm/@anthropic-ai/sdk/CVE-2026-41686/)
- [MAL-2026-405, `anthropic-sdk` (OSV)](https://osv.dev/vulnerability/MAL-2026-405)
