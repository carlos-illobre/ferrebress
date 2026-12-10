# Versión 1.5 · Lo corregido contra las reglas

La versión 1.5 es la maqueta final (constitución, etapa 2b). Se revisó pantalla por pantalla contra
las reglas aprobadas de cada capítulo y se corrigió en su lugar. Acá está en qué se aparta hoy de lo
que había hecho el diseñador, y por qué. Lo que vale para todas las pantallas está en «El kit» y en
«En todas las pantallas»; lo que contestó Carlos, al final.

## El kit (`common/`)

Lo corregido en el marco y las piezas comunes vale para todas las pantallas, en los dos dispositivos.

- **El número de cada parte del menú (00 · R1.9).** Más cuenta solo las anomalías abiertas (no suma Mejoras y errores) y Catálogo muestra el de Duplicados, como Depósito muestra el stock bajo. La parte toma el número de su opción con `countOf`.
- **El indicador del vínculo es el teléfono de latas (03 · R4.1).** Dos latas con el hilo tenso (Directo), con nudo (Por el servidor), flojo (Esperando al celular) o cortado (Desconectado y Sin internet), en el color del estado. Antes era un ícono de celular o computadora con un punto. Los KB por minuto van debajo, en chico.
- **«Sin internet» en la computadora (03 · R4.1)**, en el vínculo y en el panel, como ya lo tenía el celular.
- **«No se pudo» al probar la conexión directa (pedido de Carlos en 03 · pantalla 1).** Si falla, el aviso reemplaza la frase de «Por el servidor»; si sale bien, pasa a Directo. El panel tiene «Al probar la conexión directa» (sale bien o falla). Antes, en la computadora probar no hacía nada, y en el celular siempre salía bien.
- **Celular: Caja al lado de Vender (00 · R1.1, R1.11).** Las pestañas de Vender son «Vender · Caja · Ventas del día · Presupuestos · Pedidos de clientes», con Caja siempre a la vista. Cierres dejó de ser pestaña: se abre desde Caja, con «Cierres ›» al lado de «Abierta desde…» y en el «…», y vuelve a Caja.
- **La luz en rojo (15 · R10.3).** Dice «Hace 4 horas que hay cosas sin mandar: buscá internet», el texto de la regla, y en el celular ya no pone todo gris: se sigue trabajando, como en la computadora.
- **El tope de 24 horas (15 · R4.4).** Estado nuevo de la conexión, «Pasaron 24 horas sin conexión (tope)»: cartel rojo «Pasaron 24 horas sin conexión: para seguir hace falta internet» y gris en lo que lo necesita. Las pantallas lo leen con `FB.limit()`; Vender lo usa para apagar «Cobrar».
- **«En revisión» (15 · R10.5).** Marca nueva del kit, `FB.reviewPill()` (urgente, con reloj de arena), junto a `FB.unsentPill()` («Sin mandar»).
- **El «…» (00 · R2.14).** Nombra los campos por su etiqueta, no por lo que tienen escrito, y con más de un grupo y más de tres opciones los separa con su título («Filtros», «Acciones»).
- **Un título largo en el celular** se corta con «…» y ya no empuja los botones fuera de la pantalla. Por eso `purchase-orders` puede titular «Pedidos a proveedores».
- **`SC.empty` y `PD.empty`** (los vacíos que comparten Clientes, Caja, Negocio y el depósito en el celular) llevan la explicación en el «?» del título (00 · R3.6).
- **«Mis avisos» sin avisos** no muestra número en la pestaña.
- **Lo que anda sin conexión.** Sin conexión, el marco pone gris la pantalla y los botones de la cabecera, salvo lo marcado con `data-offline="works"`. Se sacaron los arreglos de cada pantalla (`process`).
- **La letra con Alt** sobre un botón de la pantalla va en su esquina, encima: ya no ensancha el botón ni corta en dos renglones la barra del editor de procesos.
- **Los pagos de la ficha del cliente** pueden llevar «Sin mandar» (13 · R11.2): el cobro hecho sin conexión aparece primero, con la marca y sin «Recibo» ni «Anular» hasta que salga.
- **Un permiso que pide dos (14 · R9.3).** `FB.can("a+b")` pide los dos; `"a,b"`, alcanza con uno. Se suma el permiso «Cómo va el negocio completo» (`businessFull`, de la extensión del mismo nombre) y, en «Quién entró», la persona «Compras» (Marcos Paz: «Ver la deuda con proveedores», «Encargar compras» y «Recibir mercadería», sin «Cómo va el negocio»), para ver 14 · E123.
- **El aviso de lo que fue a revisión (15 · R10.4).** «Avisos del marco» suma «Algo sin conexión quedó para revisar»: qué fue, el motivo («Sesión cortada») y que quedó en «Hecho sin conexión» para quien tiene «Revisar las anomalías», mientras se ve «En revisión». El de «Algo sin conexión no pasó» ahora es el de algo rechazado de verdad (lo rechazaron al revisarlo, y qué pasó con el stock y la caja): antes decía que lo habían dejado para revisar, que es el otro aviso.
- **Los sectores no son de la extensión Conteos (16 · R10.1).** `sectors` salió de las pantallas de «Conteos»: se abre aunque no esté instalada.
- **Los mismos datos de muestra en los dos dispositivos.** En el depósito de la computadora, los proveedores son los del catálogo y del celular (Sanitarios del Parque, no «Hidráulica Oeste»; sus códigos son «SP-…»), y el pedido 0141 es el mismo en los dos, con los mismos renglones y cantidades. Herrajes Oeste y la distribuidora tienen 60 días de plazo en los dos.

## En todas las pantallas

- **Las fechas (00 · R8.5).** En las listas, «hoy», «ayer» y el día y el mes con dos cifras («07/12»); en las fichas, en lo que se baja y en lo que se imprime, dd/mm/aaaa («08/12/2026»). Antes había fechas en palabras («3 mar 2026», «jueves 3», «1 al 8 de noviembre») y días de una cifra («5/12»). Se cambiaron los datos de muestra y las funciones que arman las fechas: la de Caja y Cierres, la de los números del negocio (los períodos dicen «del 01/12 al 08/12») y la del catálogo. Los nombres de las listas de precios llevan su fecha corta («Lista del 05/12»).
- **Los centavos (00 · R8.2).** La deuda con proveedores y los importes de sus comprobantes van siempre con centavos, en los dos dispositivos: `suppliers-debt`, `supplier-account`, `purchase` (el total, los pagos y lo que se debe) y `receive-goods` (lo que suma a la deuda). Antes iban en pesos enteros. Los costos ya los tenían; las deudas de los clientes y los totales siguen en pesos enteros.
- **Los vacíos de la computadora (00 · R3.6).** En `count`, `counts`, `sectors`, `readers`, `products` (la lista y la historia), `faulty`, `duplicates`, `stock` y `process-editor`, la explicación pasó del párrafo al «?» del título.

## Lo corregido, por capítulo

### 01 · Entrar (`sign-in`)
- Sin cambios. Cumple 01 · R7 y E38, E46 a E49, y Carlos ya la aprobó.

### 02 · Personas
- **`roles`, computadora:** «Duplicar» y «Borrar» estaban a la vista en la cabecera del rol. Ahora están en «Otras cosas» del rol (el «…», Alt + .), y a la vista queda solo «Guardar rol» (02 · R7.13; 00 · R1.12, R2.14).
- **`roles`, computadora:** las letras fijas eran las de la lista (N, B) también dentro del rol, así que Alt G no guardaba y los campos aparecían en el «…» con su texto como nombre. Ahora cada vista tiene sus letras: en la lista, N y B; en el rol, G (guardar), N, D, V, A y R (volver) (00 · R2.8; 02 · R7.13).
- **`roles`, celular:** «Borrar» y «Duplicar» eran botones a la vista al lado de «Guardar». Ahora hay un «…» (Otras cosas) al lado de «Guardar», con «Duplicar» y «Borrar» (02 · R7.13, y el pedido de Carlos en 02 · pantalla 2).
- **`roles` y `users`, celular:** solo se veía la descripción corta, y la larga no se podía abrir. Ahora la corta lleva debajo la larga, plegada, y se abre al tocarla. Vale en la lista de roles, en los roles de la tarjeta de la persona y al elegir los roles de alguien. Abrirla no prende ni apaga el rol, y la tarjeta del rol se sigue abriendo desde el resto (02 · R7.3).
- **`users`:** nada más. Cumple lo que pidió Carlos: «Se perdió un celular» como botón secundario o como fila de una línea, la primera de la lista elegida al abrir, «Buscar usuario» en un diálogo, primero el correo y el nombre opcional, «¿Qué puede hacer…?» e «Igual que alguien».

### 03 · Celular y computadora
- Vive en el kit: el teléfono de latas, «Sin internet» y «No se pudo» están en «El kit», arriba.

### 04 · Configuración (`device-settings`)
- **Computadora:** que lo elegido vale solo para esa persona en ese dispositivo estaba escondido en el «?». Ahora se ve arriba, como en el celular: «Así la tenés · Solo para Lucía en esta computadora» (04 · R1.2).
- **Los dos:** el renglón «Colores» no decía que vale para todos los que usan el dispositivo. Ahora dice debajo de su nombre «Para todos en esta computadora» o «Para todos en este celular» (04 · R11.3).
- **Celular:** las computadoras que entraron con el código de este celular estaban en «En otros dispositivos». Ahora van en la tarjeta «Este celular», debajo de «Mi huella» (pedido de Carlos).
- **Celular:** «Se me perdió» no decía cuánto corta. Ahora dice «Se me perdió · corta N», sumando las sesiones, la huella y las computadoras que hizo entrar (04 · R8.1, R1.8, pantalla 3).

### 05 · Quién hizo qué (`audit-log`, `audit-tape`)
- Sin cambios. Están el ícono de cada tipo, «Actualizar solo» con solo su ícono y la llave, «3 nuevas», los KB por minuto (en el celular, en «Otras cosas» y solo con el selector prendido) y «Ver el día». La cinta está tal cual la aprobó Carlos.

### 06 · Administración
- **`anomalies`, `list-files`, `ai-settings` y `readers`, en los dos dispositivos:** faltaba el acceso directo de una pantalla a las otras; solo se podía volver a «Administración». Ahora hay una fila chica con Ajustes, Anomalías (con su número), IA, Archivos y Lectores, cada una solo para quien puede abrirla. En la computadora va en la cabecera, en botones lisos; en el celular, en una tira que se corre de costado, debajo del título. La pieza está una sola vez por dispositivo, en `desktop/administration/admin-jump.js` y `phone/administration/admin-jump.js` (06 · R1.10).
- **`administration`, computadora:** «Márgenes rápidos» no mostraba su rango; el celular sí. Ahora dice «1 a 10.000 %» (06 · R1.3).
- **`administration`, celular:** sin permiso, el aviso decía solo «Solo para ver». Ahora dice, como en la computadora, «Solo para ver: cambiarlos pide «Cambiar los ajustes»», y quién lo tiene queda en el «?» (06 · R1.2; 00 · R3.5).
- **`anomalies`, computadora:**
  - «Marcar revisada» iba con Alt R; ahora va con Alt M. Las letras fijas quedan en E y M: los filtros pasan a «Otras cosas», como pide la pantalla (06 · pantalla 2).
  - En el envío de «Hecho sin conexión», se aceptaba y rechazaba con A y R sin Alt. Ahora es con Alt + A y Alt + R sobre la cosa marcada, y las dos letras se ven con Alt sobre los botones de esa cosa (06 · pantalla 2).
  - Al pie del envío había una fila fija con las teclas («↑ ↓ recorren · A acepta · R rechaza»). Ahora está en un «?» (00 · R2.9).
- **`readers`, los dos:** no se podía elegir el proveedor de un lector de un programador que todavía no tiene uno. Ahora el lector «Sin proveedor todavía» tiene «Elegir el proveedor», para quien tiene «Cambiar los ajustes»: en la computadora también está en el «…», y en el celular es una hoja con los proveedores. Se puede deshacer (08 · R5.1, R5.8; 08 · pantalla 5).
- **`anomalies`, los dos, «Hecho sin conexión» (15 · R8.2, R11.3, R11.4):**
  - Tres envíos nuevos, cada uno con su estado en el panel: una venta con el motivo «Sesión cortada», una con «Pasado el tope de horas» y un cierre de caja que chocó con otro. El motivo va a la vista, entre comillas, en «Por qué no pasó».
  - El cierre que chocó no tiene «Aceptar»: tiene «Rechazar» y «Visto», con el porqué a la vista. «Visto» lo deja como recuento del cierre que valió (en la computadora, Alt + V sobre el marcado); «Aceptar las N» no lo toma. Al rechazarlo, la confirmación dice lo de un cierre: no cuenta como cierre y lo que se sacó del cajón queda como diferencia de caja (R11.5).
  - Lo decide quien tiene «Revisar las anomalías», sin otro permiso (R11.4): ya era así.
- **`anomalies`, los dos, «Factura sin emitir» (10 · R10.7, R10.8):** no hay un botón para emitir con otra fecha. El ejemplo es una factura que ARCA rechazó por el DNI del comprador, que se corrige desde la venta y se cierra sola al emitirse. La factura que solo esperaba por la fecha no llega a la anomalía: sale emitida sola con la fecha del día, de una venta con conexión o sin ella, como en `today-sales`; lo explica el «?» del aviso.
- **`ai-settings`, los dos (06 · R13.4):** faltaba el tope por persona y por día. Está debajo del tope del mes, en «Topes e intentos»: en dólares, entero de 1 a 100, de arranque US$ 2, con su «?». Lo cambia solo quien tiene «Cambiar los ajustes»; quien tiene «IA» y no ese permiso lo ve sin poder cambiarlo (estado «Permisos de quien entró»).
- **`administration`, los dos (19 · R3.6):** «IA conectadas», en la lista y en el acceso directo, solo para quien tiene «Conectar una IA» o «Cambiar los ajustes».
- **`list-files`:** nada más que el acceso directo.

### 07 · Catálogo
- **`products`, computadora:** con una búsqueda escrita, el resumen se cambiaba por «1 de 37» y se perdían «sin precio» y «sin foto». Sin búsqueda, el resumen entero no entraba al lado de los filtros y se cortaba. Ahora dice siempre «37 productos · 6 sin precio · 27 sin foto», como el celular, chico y en su renglón debajo de los filtros (07 · pantalla 1).
- **`duplicates`:** sin cambios.

### 09 · Stock
- **`stock`, celular:** en la ficha de stock, el sector y el mínimo se veían como dos renglones abiertos. Ahora están en «Sector y mínimo», plegado, con los dos valores en su resumen («Pasillo 2 · Herramientas · mín. 4 un.»), como en la computadora. Adentro siguen los dos renglones, que se tocan para cambiar cada uno. El cambio está en `phone/stock/depot-phone.js` y `depot-phone.css`, que también usan otras pantallas del depósito para abrir esta ficha (09 · pantalla 2).
- **`stock`, computadora:** la ficha de stock se abría en una hoja lateral que tapaba la lista. Ahora la pantalla está dividida, como Productos: la lista a la izquierda, que sigue a la vista, y la ficha al costado; sin nada elegido, «Elegí un producto». Para que entre, los nombres largos se cortan con «…» y las marcas se apilan. «Hay N» (Y), «Sacar N» (S) y la historia (T) pasaron a letras fijas, y «Ponerles un sector» pasó a la P para no chocar con «Sacar N» (pedido de Carlos). Las demás pantallas (Para comprar) siguen abriendo la ficha en la hoja lateral.
- **`stock`, los dos (09 · R11.2; 16 · R10.1):** «Los sectores» está en «Otras cosas» (el «…») de Stock, para cualquiera, sin «Conteos». Abre la pantalla de los sectores con Stock como pestaña y para volver.
- **`faulty`:** sin cambios.

### Lo que pidió Carlos de las maquetas anteriores (02 a 05), en funcionamiento
Lo comparé con «De consulta, la maqueta anterior y lo que Carlos pidió de ella»:
- **02, el rol en el celular:** faltaba «Otras cosas» con «Duplicar» y «Borrar» al lado de «Guardar». Ya está corregido (ver arriba).
- **02, `users`:** se cumple todo lo demás de Usuarios y de los roles de una persona (02 · pantalla 3).
- **02, Sin permiso:** el aviso del kit tiene «Ir a…», «Copiar el pedido» y el desplegable cerrado.
- **04:** se cumplen «Así la tenés», «Volver a como viene», «Por dispositivo» y el recibo de fondo rojo suave.
- **05:** se cumple todo (ver arriba).
- **03:** el aviso «No se pudo» al probar la conexión directa ya está (ver «El kit»).

### 08 · Listas de precios

#### `price-lists`
- Vacía: «El primer paso es subir la primera lista…» pasó al «?» del título (00 · R3.6).
- Celular: «8 proveedores» pasó a «8 proveedores y la lista propia», como en la computadora (los mismos textos, 00 · R3.2).

#### `price-list-review`
- La variación promedio salió de la pastilla «Cambian de costo» y va en el «?» del detalle, con «sin contar los «Para revisar»» (08 · pantalla 3, «El resumen…»; R6.2). Lo mismo en el celular.
- Computadora: el estado «Ninguna elegida» rompía la pantalla («Cannot read properties of undefined»); ahora muestra el vacío.
- Vacíos («Elegí una lista en espera», «No hay productos con…»): la explicación va en el «?» (00 · R3.6).

#### `supplier` y `own-list` (el mismo archivo)
- Vacíos (sin listas, sin productos, la lista propia vacía, sin ofertas, búsqueda): la explicación va en el «?» (00 · R3.6; 08 · pantallas 7 y 8).
- Celular: «Última lista:» pasó a «Última lista aplicada:» y «Subir la lista» a «Subir una lista», como en la computadora (00 · R3.2).

### 10 · Vender

#### `sale`
- Celular: faltaba el estado «Pasado el tope de horas» (**10 · R8.5**). Se sumó al panel «Estados»: aviso rojo y «Cobrar» apagado con el motivo.
- El aviso de sin conexión dice lo mismo en los dos dispositivos: «Sin conexión · catálogo de hoy 9:15. Vendés igual.», con «?» (sin costos; sale al volver internet). Pasado el tope, el cartel rojo lo pone el marco, «Pasaron 24 horas sin conexión: para seguir hace falta internet», y «Cobrar» dice «Pasaron 24 horas sin conexión: para cobrar hace falta internet» (R8.2, R8.5; 15 · R4.4; 00 · R3.2 y R3.5).
- Celular: el vacío dice «Buscá o escaneá un producto», como la computadora (10 · pantalla 1, «Vacía»).
- El costo del renglón, con «Ver costos», va con centavos (00 · R8.2).

#### `charge`
- El medio que no se puede usar dice el motivo en tres o cuatro palabras («Falta el permiso», «Elegí un cliente», «Cuenta no habilitada»). El detalle va en un «?» del medio, en los dos dispositivos (**10 · R5.7**). Antes eran frases largas y distintas en cada dispositivo, sin «?».
- Celular: «Crédito» se cortaba en dos renglones («Crédit / o»); se arregló en `phone/charge/charge.css`.

#### `today-sales`
- «Cambiar o devolver» lleva Alt + C, no Alt + D (**10 · pantalla 4, teclado**).
- Vacíos: la explicación va en el «?» (00 · R3.6).
- La venta que llegó de un dispositivo sin conexión y espera que la acepten lleva «En revisión», con su aviso y su «?», y no se puede cambiar ni devolver mientras tanto (15 · R10.5). Se ve con el estado «Lo hecho sin conexión».
- El selector de días dice «Hoy, 08/12», «Ayer, 07/12» y «06/12» (00 · R8.5).
- **La venta hecha sin conexión que llegó cuando ARCA ya no aceptaba su fecha (R10.8, E300)** no tiene un botón para emitirla, ni en el aviso ni en el «…» del celular: la factura salió sola, con la fecha del día. La venta conserva la suya; la factura dice «del 07/12», un aviso tranquilo lo cuenta con su «?», y «Lo que le pasó» dice que se emitió sola. Se ve con «Lo hecho sin conexión» → «Una que llegó tarde para ARCA». La factura rechazada de una venta con conexión conserva «Cambiar los datos y reintentar» (R10.7).

#### `quotes`
- Las cinco pastillas de estado pasaron a **un solo selector**, a la vista, que arranca en «Sin convertir» (**10 · R17.7**). Sus opciones son las de la regla: Sin convertir, Vigente, Vencido, Convertido y Todos. En la computadora también está en el «…» (lo pone el kit). El celular no tenía «…»: se le sumó uno, con el filtro y «Presupuesto nuevo».
- Vacíos: la explicación va en el «?» (00 · R3.6).

#### `customer-orders`
- La lista va agrupada por estado, en el orden de R18.3 (Pendiente, Llegó en parte, Llegó, Sin retirar, Retirado, Cancelado), y en cada estado del más viejo al más nuevo (**10 · R18.11**). Antes iba solo por número. Por eso la captura abre ahora el 0088, que es Pendiente.
- Vacíos: «cómo tomar uno» va en el «?» (00 · R3.6).

#### `not-sold`
- Computadora: las letras fijas son las de la regla, Alt + C, Alt + 5 a Alt + 8 para los motivos (en el orden de R19.2) y Alt + P (**10 · R19.4**). Antes tenía solo C, y M para «Todos los motivos».
- Vacía: «cómo se anota» va en el «?» (00 · R3.6).

#### `free-items`
- Celular: «Es este producto…» se destaca (turquesa) solo en el primer renglón; los demás quedan en lila suave (**00 · R1.12**).
- Vacíos: la explicación va en el «?» (00 · R3.6).

### 11 · Compras

#### `to-buy`
- Computadora: los costos van con centavos (**00 · R8.2**), como ya los tenía el celular.
- Vacía: por qué aparece algo acá va en el «?» en los dos dispositivos (11 · pantalla 1, «Vacía»; 00 · R3.6). El celular no lo decía en ningún lado.

#### `purchase-order`
- Con «Ver costos», el costo de cada renglón (total y «c/u»), en los dos dispositivos (**11 · pantalla 3, «Muestra»**). Antes había solo el costo estimado del pedido. En la computadora, los costos van con centavos (00 · R8.2).
- Celular: la vuelta dice «Pedidos a proveedores», no «Pedidos» (00 · R1.2).
- Vacío: la explicación va en el «?» (00 · R3.6).

#### `receive`
- Celular: la búsqueda sin resultados lleva la explicación en el «?» (00 · R3.6).

#### `receive-goods`
- El botón dice «Recibir · suma $ X a la deuda», en los dos dispositivos (**11 · R5.11**). Antes decía «Recibir y sumar…», y en el celular sin «a la deuda». Sin conexión, el celular dice «Guardar en este dispositivo», como la computadora.
- Computadora: el neto, el IVA, el precio de lista y la diferencia del total van con centavos, como en el celular (00 · R8.2).
- Vacío: la explicación va en el «?» (00 · R3.6).

#### `purchase`
- Computadora: los precios, los subtotales y los importes de la factura van con centavos, como en el celular (00 · R8.2).

#### `supplier-account`
- Computadora: «A favor $ 0» aparecía siempre, también con deuda. Ahora el saldo a favor se ve solo si lo tiene, con de dónde sale en una línea corta y el detalle en «?», como en el celular (**11 · R8.10**; pantalla 8).
- Celular: los vacíos dicen solo el título (00 · R3.6).

#### `purchase-orders` y `suppliers-debt`
- Celular: `purchase-orders` titula «Pedidos a proveedores», como la computadora (00 · R1.2); el kit ya no deja que el título empuje el «…».
- `suppliers-debt`: lo que se debe, con centavos (ver «En todas las pantallas»).

### 12 · Mejoras y errores

#### `tickets`
- Sin avisos, la pestaña «Mis avisos» no lleva número.
- Vacía: a la vista va una sola línea, «Desde acá o con «Avisar», en cualquier pantalla», y lo de para qué sirve, en el «?». Estaba al revés (**12 · pantalla 1, «Vacía»**). En la computadora, el «Nuevo aviso» del vacío pasó a botón liso: el turquesa ya está en la cabecera (00 · R1.12).
- Los mismos textos en los dos dispositivos: «Sale solo cuando vuelva internet», «Me frena el trabajo», «Cambió de estado» (00 · R3.2).

#### `ticket`
- Celular: «Un mensaje mandado no se cambia ni se borra» pasó a un «?» al lado del campo, como en la computadora (pedido de Carlos).
- Celular: la conversación va guardada en un desplegable, «Cómo sigue · 3 mensajes», que se abre solo al mandar un mensaje (**12 · R6.5, E71**). Antes se veía abierta.

#### `all-tickets`
- Celular: «Con un mensaje sin abrir» y «Me frena el trabajo», como en la computadora (00 · R3.2).
- Vacía: la explicación va en el «?» (00 · R3.6).

#### `unreported-errors`
- Vacía: la explicación va en el «?» (00 · R3.6).
- Celular: la barra de cuántas veces era turquesa, el color de la acción. Ahora va en el rosa del error, como en la computadora (un solo turquesa por pantalla).

### 13 · Clientes

**`customers`**

Computadora:
- Los totales de arriba y los chips de filtro se excluyen entre sí: tocar uno saca el otro (00 · R3.7).
- Un total en 0 se oculta, salvo que sea el filtro activo (00 · R3.7).
- «Dar de alta» se ve gris sin conexión (00 · R4.4; 13 · R11).
- El estado vacío muestra solo el título y la acción. La explicación pasó a un «?» y se sacó «Probá con otro dato…» (00 · R3.6).
- Agregué el aviso de copia vieja, con el estado `?copy=old` (15 · R6.6).

Celular:
- Los mismos arreglos de filtros, de totales en 0 y de estados vacíos.
- «Dar de alta» se ve gris sin conexión (`data-net`).
- El texto «con deuda o saldo» quedó igual al de la computadora.
- Saqué la píldora «Cuenta corriente» de los renglones, que la computadora no tiene (mismos textos en los dos, 00).
- El aviso de copia vieja, con el botón en su propio renglón.

**`customer`**

Computadora:
- Las letras de las partes van con su inicial, U/D/P/F/M, y no con 1 a 5. Las fijas son `U:Cuenta, D:Datos, F:Saldo, P:Pagos, M:Compras, C:Cobrar` (00 · R2.8; 13 · pantalla 13·2).
- «Cargar deuda anterior» y «Devolver saldo a favor» ya no tienen letra: van en «Otras cosas» (00 · R2.14).
- Corregí un error: la parte «Saldo a favor» aparecía también en clientes sin saldo.
- El «…» quedó en el orden de 13·2: Resumen, Recordar, Devolver saldo a favor, Habilitar o quitar la cuenta corriente, Poner el límite, Poner el descuento, Cargar la deuda anterior, Unir con… o Reactivar, Dar de baja y Borrar sus datos.
- «Anular» un pago o la deuda anterior se ve gris sin conexión (00 · R4.4).
- En los estados vacíos «No debe nada» y «Todavía no hay pagos», la explicación pasó a un «?» (00 · R3.6).

Celular:
- El mismo arreglo de «Saldo a favor».
- Los mismos estados vacíos con «?».

En los dos: un cobro hecho sin conexión aparece primero en los pagos, «hoy 12:41», con «Sin mandar» (13 · R11.2).

**`to-remember`**, en los dos: la explicación de «No hay nadie atrasado» pasó a un «?» (00 · R3.6). Marta Funes, dada de baja, ya no aparece: la lista deja afuera a los clientes dados de baja (pedido de Carlos).

### 14 · Caja y Negocio

**`cash-register`**, en los dos, en el cierre abierto desde la caja:
- La nota pasó de la cabecera a un bloque propio, «La nota» (14 · R8.3).
- Los bloques secundarios quedan plegados: llegó después, ajustes, recuentos, fondo, movimientos, medios, personas y nota. El de la comparación viene abierto solo si falta comparar, y el de reintegros pendientes, abierto (minimalismo 1.5; 14 · R8.3).

**`cash-register`**, en los dos, en la caja:
- El estado vacío quedó igual en los dos: «Todavía no pasó nada desde el último cierre», con un «?» y la línea de qué se puede anotar (00 · R3.6).
- El aviso sin conexión es más corto y lleva un «?»: «Sin conexión · lo que anotes queda «Sin mandar». Lo demás, como a las 11:32.» (15 · R4.2; 00 · R3.6).

**`close-register`**:
- En la computadora, el aviso sin conexión rompía el panel lateral. Ahora se corta en renglones.
- En el celular, sin conexión, los pasos dicen «Sin conexión: lo esperado y la diferencia se ven cuando vuelva.», como la computadora (pedido de Carlos).

**`register-closings`**, en los dos: la explicación del estado vacío pasó a un «?» (00 · R3.6).

**`overview`**, `business-sales`, `business-purchases`, `inventory` y `expenses`:
- En la computadora, la comparación con el año anterior ya no se ve siempre: aparece en la explicación del número al tocarlo, como en el celular (14 · R10.2).
- En la computadora saqué la letra «B» y el Alt+B de «Bajar planilla»: no estaba entre las letras fijas (00 · R2.8).
- Los estados vacíos llevan su explicación en un «?», y los textos del celular quedaron iguales a los de la computadora (00 · R3.6; textos iguales, 00).
- En `business-purchases`, el subtítulo «Incluye los 7» pasó a «Con las de 7» (14 · R15.1).
- **La pestaña Compras pide «Ver la deuda con proveedores» y «Cómo va el negocio completo», los dos** (R9.3, R9.10, R15.1, R16.5), en los dos dispositivos; antes alcanzaba con la deuda. Quien tiene solo la deuda no ve Compras y ve la deuda en Negocio → Proveedores (E123): «Quién entró» → «Compras».
- En `inventory`, el celular dice lo mismo que la computadora: el subtítulo del número, «Quedan afuera», «Lo que no rota», cómo se calcula y «Total parado en…» (pedido de Carlos).

**`accountant`**, en los dos:
- El aviso visible «Aproximada: sin…» pasó a un «?» junto a «La cuenta aproximada» (14 · R16.4; 00 · R3.6).
- Los totales de comprobantes van con punto de miles.
- En el celular, el subtítulo es más corto.

### 15 · Sin conexión (en las pantallas de 13 a 17)

- Lo que no anda sin conexión se ve gris: «Dar de alta» y «Anular» en clientes, y «Dibujar» y «Borrar» en procesos (00 · R4.4).
- En `process`, en los dos, «Bajar» sigue andando sin conexión (17 · R1.5): lleva `data-offline="works"` y el marco no lo pone gris. Lo demás que necesita conexión, sí.
- El aviso de copia vieja (15 · R6.6) está en `customers` y en `count`, en los dos, con el estado «La copia del dispositivo».
- Los motivos «Sesión cortada» y «Pasado el tope de horas» (R8.2, R4.3), el cierre de caja que chocó con «Rechazar» y «Visto» (R11.3) y quién lo revisa (R11.4) están en `anomalies` (ver 06). El aviso de lo que fue a revisión (R10.4) está en el kit.
- **`sign-in`, solo mirada:** sin conexión y sin la opción, dice «Para entrar hace falta internet» y apaga todo (15 · R2.4). Con la huella, deja solo la huella y dice hasta cuándo (15 · R2.1). No encontré nada que rompa una regla.

### 16 · Conteos

**`count`**

En el celular:
- «Revisar y cerrar» se ve siempre (16 · R6.1). Es suave mientras falta contar y principal cuando ya se contó todo.
- Lo saqué del «…».

En la computadora:
- «Descartar» pasó al «…», como «Descartar el conteo» (00 · R2.14).

En los dos:
- El aviso de copia vieja (15 · R6.6).
- **«Encontrado sin producto» también en «Otras cosas» del conteo** (R4.8), para lo que no tiene código: en la computadora, en el «…» de la cabecera; en el celular, en el «…» del conteo. Sin código, el diálogo explica para qué es. Después de leer un código que no es de ningún producto se sigue ofreciendo con su letra (R4.6).
- El aviso de que el producto está en otro sector y ya se contó ahí no dice con cuánto (R4.12, E83): ya era así.

**`sectors`**, en los dos (16 · R10.1; 09 · R11.2): se ve sin permiso y sin la extensión Conteos, y se llega desde Stock. Crear, renombrar, ordenar, borrar y mover productos siguen pidiendo «Contar stock» (R1.2). «Contar», el PDF para contar y los conteos cerrados aparecen solo para quien ve Conteos.

### 17 · Procesos

**`process-editor`**, en la computadora: las letras quedaron como en 17·3 (P agregar un paso, D agregar una decisión, B borrar, U publicar), y la ayuda dice «Alt U publica». Con Alt, la barra ya no se corta en dos renglones (ver «El kit»).

### El manual (`manual`)

- **El color del manual** es un magenta propio, el mismo en las cuatro paletas: `#C21BB5` con letra blanca en claro (5,1:1 sobre blanco) y `#F06AE6` con letra `#2A0626` en oscuro (7,6:1 sobre el fondo). Está lejos de los medios de pago (verde, azul, violeta, celeste, naranja) y de las acciones (turquesa, lila, rosa del error), así que no se confunde con ninguno (pedido de Carlos).
- Sin Alt 1 a 9, como ya estaba. El estado del tope cuenta como sin conexión.

**`processes`**, en los dos: la explicación del estado vacío y de «sin resultados» pasó a un «?» (00 · R3.6).

**`process`**:
- En los dos, «Bajar» anda sin conexión (17 · R1.5), como dice la parte 15.
- En el celular, «Seguir dibujando» pasó a «Dibujar», como en la computadora (mismos textos).

### 18 · Tienda de extensiones (`extension-store`, nueva)

- **Más → Extensiones**, en los dos dispositivos, después de Administración y antes del Manual (00 · R12.3); la ve todo el mundo. En la computadora, la lista a la izquierda y la ficha al costado, como Productos (↑ ↓, Enter; Alt I instala, Alt D desinstala, Alt P la pide); en el celular, la lista en tarjetas y la ficha en una página.
- **La ficha:** «Gratis», «Para vos» o «Para toda la ferretería», cuánto pesa la descarga, qué agrega, qué necesita (con las extensiones que hacen falta, que se instalan juntas) y capturas. El botón grande es la tarea: «Instalar», «Desinstalar» (o «… para vos») o, sin «Instalar extensiones», «Pedírsela al administrador» con un renglón opcional; después, «Pedida» o «El administrador dijo que no por ahora», y se puede volver a pedir.
- **Los pedidos sin contestar**, arriba de la lista, para quien tiene el permiso: quiénes, cuándo y para qué, con «Instalar» y «Ahora no»; el número va en la opción Extensiones y suma en Más.
- **Instalar:** si hay que reiniciar el servidor, primero el aviso con Instalar y Cancelar; después «Descargando…» con su avance, «Instalando…» y «Reiniciando el servidor…», mientras el marco muestra «Reconectando…» (pieza nueva del kit, `FB.reconnecting`, también en el panel como aviso del marco). Si falla, «No se pudo instalar <extensión>» con «Probar de nuevo».
- **Desinstalar** confirma con lo que deja de verse, los datos que se guardan, lo que está en curso y, en «Conectar una IA», que se cortan las conexiones; el Superadministrador puede «Borrar sus datos».
- **Sin catálogo:** «La tienda de Ferrebress no contesta; lo instalado sigue andando»: no se instala, se desinstala. Sin conexión, nada.
- **El panel «Estados»** suma: la ficha abierta, el catálogo, al instalar (sale bien o falla), lo que está en curso, Superadministrador, «dos a la vez», los pedidos y el pedido del Vendedor. La tienda vista por un Vendedor es «Quién entró: Vendedor».

### Lo que no está instalado (18 · R3.4), en el kit

- **Estado nuevo del panel, «Extensiones instaladas»:** todas, ninguna (solo el núcleo), todas menos IA y Lectores, o como quedaron en la tienda. Se guarda en la sesión del navegador (`fb-v15-ext`), así lo que se instala o desinstala en la tienda cambia el menú en la próxima pantalla. Se puede forzar con `?ext=all|core|noai|-id,-id`.
- **De arranque está todo menos «Lectores generados por IA»,** que es la pedida del ejemplo.
- **Más se abría con error en la computadora:** el marco buscaba la parte Más por su lugar en la lista, que cambió cuando Caja pasó a ser parte; ahora la busca por su id.
- **Lo de una extensión que no está no aparece:** opciones del menú, pestañas, permisos (`FB.can` devuelve que no), el vínculo del celular (Espejo) y «Avisar» (Mejoras y errores). Si se abre una pantalla de una extensión que no está, dice «Ya no está instalada» y a los 5 segundos va a la primera opción.

### Las versiones del núcleo de 02, 04, 06 y 14 (con «Extensiones instaladas: ninguna»)

- **Usuarios (02):** solo los roles fijos, sin roles a medida, sin el filtro por rol ni las sesiones y los celulares de cada persona.
- **Configuración (04):** solo «Instalar» y «Sin conexión»; los dispositivos con el nombre del navegador; sin «Así la tenés».
- **Administración (06):** los ajustes del núcleo (redondeo, márgenes, el tope del DNI, ARCA, rubros y el negocio); sin IA, IA conectadas ni Archivos; Anomalías sin filtros.
- **Cómo va el negocio (14):** sin el resumen en palabras, el gráfico, el rango libre, el año pasado ni bajar planillas; en su lugar, «Por medio de pago».

### 19 · Conectar una IA (`ai-authorize` y `ai-connections`, nuevas; «Mis IA conectadas» en `device-settings`)

- **`ai-authorize`**, sin el marco: «Entrar con Google» en ese momento (R11.3, con el porqué en «?»), y después la tarjeta con qué IA pide conectarse, quién entró, «Actúa con tus permisos», «Lo que lea sale hacia <IA>» y «El costo de la IA es tuyo» (cada uno con su «?»), el interruptor «Solo leer», «No autorizar» y «Autorizar». Estados: el paso, qué IA, el Vendedor (dice qué permiso falta y no deja) y sin la extensión. El marco suma `data-states="on"` para que una página sin marco tenga su panel.
- **Mis IA conectadas**, en Configuración → Lo tuyo, con el interruptor «Dispositivos · IA conectadas»: cada conexión con desde cuándo, último uso, cuándo vence y «Solo leer»; «Cortar» con confirmación; la dirección para una IA nueva, con «Copiar».
- **`ai-authorize`, el dominio (R3.2, R3.3):** arriba de todo y grande, «Vuelve a claude.ai». Si el dominio no está en la lista, no se llega a autorizar: el dominio en rojo, «Ese dominio no está permitido» y a quién pedírselo. Con 5 IA vigentes, «Autorizar» dice «Ya tenés 5 IA conectadas: cortá una antes», con «Mis IA conectadas», y no conecta. Estados «Adónde vuelve» y «Sus IA conectadas».
- **`ai-connections`**, en Más → Administración: el interruptor «Conectar una IA», con «Deshacer» (apagado: «ninguna IA anda; las conexiones siguen»), las conexiones de todos, con su dueño y «Cortar», y **los dominios permitidos** (R3.2): de arranque los de Claude, con «Sumar» (rechaza el repetido o lo que no es un dominio, en el lugar) y «Sacar», al tocarlos y con «Deshacer». La ve quien tiene «Conectar una IA» o «Cambiar los ajustes» (R3.6); cortar, el interruptor y los dominios, solo el segundo: sin él, se ven sin poder cambiarlos.
- **«Lo que pide la IA» (pantalla 3) no se hizo:** llega con las funciones que cambian algo.

### El logo

- **El oficial es la F de cintas (Mejorada A)**, en `common/brand/` (y en `docs/design/common/brand/`), con sus `.png` vueltos a sacar del vector. Va en el menú lateral (40 px; minimizado, el isotipo, con su versión oscura), en la entrada y la portada (96 px en la computadora), en el favicon (`isotype-small.svg`) y en el ícono de la aplicación (`isotype.svg`). La hoja `logo/` marca la A como la elegida.

#### El cierre: la revisión independiente

Lo que encontró una revisión independiente contra las reglas. Capturas nuevas en `shots/`, claras y
oscuras (`-light.png` y `-dark.png`).

**Faltas**
- **El lector y la foto con el vínculo desconectado (Zócalo 03 · pantallas 2 y 3, R9.6, R10.6, E56).**
  No hay un estado «en pausa»: es el vínculo «Desconectado» del panel «El celular», el de «Desconectar»
  (R5.1). Con él, «Escanear», «Buscar con una foto» y «Sacar con el celular» de la ficha dicen «Están
  desconectados: reconectá para usar el celular», con «Reconectar» (R5.2), y siguen la caja para tipear
  o «Archivo». «Reconectar» vuelve a «Directo»: el lector pasa a «Leyendo con el celular…» y la foto, a
  esperarla. Con el celular cerrado («Esperando al celular») sigue «Abrí Ferrebress en el celular»: la
  regla de Zócalo dice «la aplicación» y cada aplicación pone su nombre. «Desconectar» y «Reconectar» del
  indicador ahora cambian el vínculo de verdad. Ya no están «Reanudar», «El espejo está en pausa» ni el
  estado «El espejo está en pausa» de la ficha. Capturas: `desktop-sale-scanner-disconnected`,
  `desktop-products-photo-disconnected`.
- **El alta rápida del cliente (13 · pantallas 3 y 8, R3.1, R3.2).** En el celular, el botón se llama
  «Cliente nuevo» (antes, «Dar de alta rápido»; la hoja también) y avisa del repetido por nombre o
  teléfono, sin acentos, mayúsculas ni espacios, con «Usar este» y «Es otro», como la computadora. En la
  computadora ya se llamaba «Cliente nuevo»; el teléfono deja de ser obligatorio (R3.1: solo el nombre lo
  es) y, si se escribe, tiene que parecer un teléfono. Captura: `phone-sale-new-customer-repeated`.
- **«vía IA» en Quién hizo qué (Zócalo 05 · R7.3, R7.4), en los dos.** Tres acciones de hoy las hizo
  Claude conectada por una persona (una consulta de ventas, un presupuesto y un pedido rechazado sin
  permiso): llevan la marca «vía IA · Claude» en el renglón y en el detalle. El filtro «Vía IA» (un
  interruptor al lado de «Tipo»; en el celular, un chip) está solo con «Conectar una IA» instalada; la
  marca se ve igual sin ella (R7.2). Capturas: `desktop-audit-log-via-ai`, `phone-audit-log-via-ai`.
- **Los errores de la foto.** En la foto que pide la computadora (`phone-frame.js`, panel «La computadora
  pide»), además de la HEIC: «Una foto JPEG, PNG o WebP», «La foto es demasiado grande», «No se pudo leer
  la foto» y «No se pudo achicar la foto» (Zócalo 03 · R10.4), con el pedido abierto para elegir otra. En
  la ficha del producto, «No se pudo leer la foto», «No hay lugar para más fotos: avisale al
  administrador» y «Muchos pedidos seguidos: esperá un momento.» (07 · R8.4): en la computadora, estado
  «Al subir una foto» (vale para el archivo y para la foto del celular); en el celular, en «La foto».
  Capturas: `phone-photo-request-too-big`, `desktop-products-photo-no-space`,
  `phone-products-photo-unreadable`.

**Textos, como dice la regla y en los dos**
- Cliente atrasado: «Atrasado: debe $ 85.000, lo más viejo es de hace 47 días» (13 · R5.6), una sola
  marca en vez de «Debe…» y «Cuenta atrasada · 47 días»; también en el aviso al elegirlo en el celular y
  en la cuenta corriente al cobrar (`charge`). Capturas: `desktop-sale-late-customer`,
  `phone-sale-late-customer`.
- Anular una compra: «Anular y restar 166 unidades del stock», más «y $ … de la deuda» si es una factura
  (11 · R10.1); en el celular el botón baja de renglón. Capturas: `desktop-purchase-void`,
  `phone-purchase-void`.
- Ficha del producto, celular: «Sacar otra foto» y «Elegir de la galería» (07 · R8.3; antes, «Otra foto»
  y «Galería»).
- Publicar un proceso, celular: «Publicar: lo van a ver todos» (Zócalo 12 · R5.4).
- Dar de baja un proveedor, celular: «Dar de baja: 1.231 pierden el costo, 1.230 quedan dados de baja»
  (08 · R2.4). Captura: `phone-supplier-drop`.
- Vender, celular: «Dado de baja: último precio» (10 · R2.6).
- Recibir mercadería, computadora: el renglón sin elegir dice «Elegí el producto o dejalo sin producto»
  (11 · R7.4), y el motivo de no confirmar, lo mismo.
- Configuración, celular: «Instalar en este dispositivo», «Tocá Compartir y después Agregar a inicio» y,
  a la vista, «Ya está instalada: abrila desde su ícono» (Zócalo 04 · R4.1 a R4.3). Captura:
  `phone-device-settings-install-iphone`.
- El aviso del único Superadministrador (Zócalo 02 · R7.11; 02 · R7.4), igual en los dos: nombra solo los
  permisos propios que hay según lo instalado: «la clave de la IA», con la extensión «IA», y «el
  certificado de ARCA», siempre (es del núcleo de Ferrebress: no depende de ninguna extensión). Con «IA»,
  «Es el único que puede cargar la clave de la IA y el certificado de ARCA»; sin ella, «Es el único que
  puede cargar el certificado de ARCA». Sin ninguno, el aviso no aparecería (en Ferrebress no pasa, porque
  ARCA siempre está).
- Revisado: no queda «Sin conexión no se puede entrar» (Zócalo 01) ni «Lo mío» (Zócalo 04; quedaba en
  `screens.md`, ahora «Lo tuyo»).

**Teclas y etiquetas**
- La ayuda «Diferencias» de `count-review`: «Enter en una vuelve a contarla» solo con «Atajos de
  teclado»; sin la extensión, «Tocá una para volver a contarla».
- `screens.md`: `Alt L`, `Alt R/G/I` y `Alt T`, marcadas «con la extensión «Atajos de teclado»»; «Mejoras y
  errores» es Zócalo 09 y Configuración, Zócalo 04; Archivos de listas, 06 · 3; IA, Zócalo 10 · 1; las
  teclas a la vista y la marca, Zócalo 13 · pantallas 3 y 4.
- `../index.json`: «Mejoras y errores» pasa a «Zócalo 09» y «Configuración del dispositivo» a «Zócalo
  04». Suma `v15-soon` («Próximamente: el marco vacío…», en «00 · La aplicación»): el visor lo muestra
  como cualquier pantalla.
- `phone/audit-tape`: con panel «Estados» (modo, paleta y «La cinta»), aunque no tiene marco. Captura:
  `phone-audit-tape-states`.

## Lo que contestó Carlos (extensiones y logo)

- **El número de Más suma las anomalías y los pedidos de extensiones sin contestar** (estos, solo para quien tiene «Instalar extensiones»: el Vendedor no los ve). Los pedidos viven en la sesión del navegador; el panel tiene «Pedidos de extensiones sin contestar» (uno o ninguno). Instalar la pedida o decir «Ahora no» los contesta y el número baja en todo el menú.
- **«Desinstalar» queda en rosa suave**, y los tres avisos de autorizar una IA, como renglones cortos con su «?».
- **«Nueva» durante 30 días, arriba de la lista:** «Lectores generados por IA» salió hace 12 días, va primera y lleva la marca, en la lista y en la ficha. Estado de la tienda: «Extensión nueva (30 días)».
- **El punto en Más → Extensiones** hasta que la persona abre la tienda (al abrirla, se apaga). Estado del panel: «La tienda, para quien entró» (con punto o ya abierta).
- **Lo que da una extensión no instalada tampoco se ve adentro de las pantallas (00 · R12.2).** Se ve con «Extensiones instaladas: ninguna» y, en lo de la IA en Listas, ya de arranque, porque «Lectores generados por IA» no está instalada:
  - *Lectores generados por IA:* en Listas y en el proveedor no hay listas «Con una pregunta» ni «Leyendo con la IA», ni «Probar de nuevo con la IA»: la que ningún lector reconoce dice «No se pudo leer · Ningún lector la reconoce: espera el de una versión nueva». Al subir una planilla de formato nuevo pasa lo mismo, sin el estado de la IA. En «Ver qué cambia», sin «Decile a la IA qué leyó mal»; en Lectores, sin «Lo conversado con la IA».
  - *Otros formatos y ofertas:* sin la parte Ofertas del proveedor, sin «Cargar una oferta» y sin ofertas en los costos.
  - *Productos propios y combos:* sin la lista propia en Listas, ni servicios ni combos en Productos y en Vender (la venta de ejemplo los saca y sus totales se recalculan).
  - *Productos en dólares:* sin el proveedor que lista en dólares, sus listas y sus productos, y sin «La moneda de su lista».
  - *Duplicados e historia:* sin «Historia» en la ficha del producto (la historia del stock es del núcleo y queda).
  - *Conteos:* en la historia del stock, el ajuste de un conteo queda, pero sin ir al conteo.
  Los datos de muestra lo hacen al armarse (`catalog-data.js`, `phone-data.js`, Vender) leyendo lo instalado como el marco; las pantallas, con `FB.ext.installed`.
- **Las maquetas viejas usan el logo anterior:** se copió `logo/previous/` a `docs/design/common/brand-previous/` y las 72 páginas y piezas fuera de la 1.5 que tomaban `docs/design/common/brand/` (entrada, marco, ajustes, listas, usuarios, manual…) apuntan ahí. v1 y v2 tienen su propia copia en su `common/brand/` y no cambiaron.
- **Negocio en el celular, en el núcleo,** daba error (faltaba el punto del medio de pago y un renglón vacío): corregido.

### Atajos de teclado (extensión), el ojo y la captura tapada

- **El núcleo no tiene teclado (00 · R12, Zócalo 13).** «Atajos de teclado» es una extensión más (`shortcuts`, «Para vos», en la tienda). Sin ella no aparecen la letra de Alt en las esquinas, las teclas dentro de los botones (Enter, Esc, /) ni el mapa de atajos, y las teclas de las pantallas no hacen nada: el marco deja pasar solo Tab, Espacio, Enter y Esc, y los campos se siguen escribiendo. Estado del panel: «Atajos de teclado» (instalada o no); de arranque, instalada. Las ayudas «?» que nombran una tecla, sin la extensión, explican solo con el mouse (ver «El cierre»).
- **`keyboard-shortcuts`, nueva (solo en la computadora):** Configuración → Atajos de teclado (el renglón aparece en Configuración solo con la extensión). Las acciones por parte, cada una con su tecla: se toca, se aprieta la tecla nueva y queda. Si la usa otra acción de la misma pantalla o de toda la aplicación, el aviso «Alt + S ya es «En espera»» con «Cambiarlas de lugar» y «Cancelar»; las teclas del navegador (Ctrl + W, Ctrl + T, F5…) y las de moverse (flechas, Tab) se rechazan con su porqué. «Volver a como viene» en cada atajo cambiado y para todos (con «Deshacer»), «Sin tecla», el buscador e «Imprimir» (el mapa). Estados: con atajos cambiados o ninguno, sin tecla, esperando la tecla, el choque, una del navegador y una de moverse. Las teclas que elige la persona no se reflejan en las demás pantallas de la maqueta.
- **El ojo, en la barra de arriba de todas las pantallas (Zócalo 00 · R1.13 a R1.16; 00 · R1.13).** Al tocarlo, los importes sensibles pasan a «$ ••••»: costos, márgenes (y los precios de los márgenes rápidos), la ganancia, la caja y los cierres, las ventas del día, la deuda con proveedores, las cuentas corrientes y «Cómo va el negocio». Los precios de venta y el total de la venta en curso siguen a la vista. Queda cerrado o abierto en el dispositivo (`FB.eye`). No se ve para quien no puede ver ningún importe sensible; el panel tiene «El ojo» (abierto, cerrado o sin ojo). En la computadora, con la extensión, Alt + Mayús + O.
- **Vender ya no tiene ojo propio** (10 · R2.3): ni el botón de la computadora ni «Ver costos» en el menú del celular; los costos se tapan con el ojo de arriba.
- **Cerrar la caja (14 · R4.1):** cada paso tiene «Siguiente» y el último, «Guardar», en los dos dispositivos (antes, «Ver la diferencia», «Seguir con el fondo»… y «Guardar el cierre»).
- **El chat con la IA (08 · R10.18):** un campo de un solo renglón que se manda con «Mandar» o con Enter, con o sin la extensión (antes, un texto de varios renglones con Mayús + Enter).
- **El dibujo de un proceso (Zócalo 12 · R4.6):** los botones dicen «−» y «+» (antes, lupas), siempre a la vista, y la rueda del mouse achica y agranda, en el editor y al mirarlo; con la extensión, también + y −. En el celular, también pellizcando (ver «El cierre»).
- **Listas:** el orden de los descuentos ya no se cambia con Alt y las flechas (quedaba una variable sin uso en el proveedor; se sacó).
- **La captura de «Algo salió mal» y de un aviso (00 · R9.4):** al agrandarla en el aviso (`ticket`, los dos dispositivos) se ve una ficha con el producto y su precio a la vista, y tapados el costo, el margen, el proveedor, el cliente, el CUIT y el saldo, con «Se tapan los datos personales y todo lo que pide un permiso, aunque quien avisa lo vea». El «?» de «Algo salió mal» y el de «Avisar» dicen lo mismo (antes, «sin datos de clientes ni costos»).

### El cierre: lo que faltaba de la auditoría

Lo último que faltaba contra las reglas, para cerrar el diseño. Las capturas de los estados que no se ven
al abrir la pantalla están en `shots/` (claras y oscuras, `<pantalla>-<caso>-light.png` y `-dark.png`);
las de `products` (computadora), `sale` y `accountant` (los dos), rehechas en su carpeta.

**El kit**
- **Buscar con una foto, también en la computadora (07 · R15.1; 10 · R2.16).** Antes, «Solo celular». Ahora
  la cámara está al lado de la búsqueda de Productos y de Vender, y la foto la saca el celular vinculado,
  como los códigos del lector: «Sacale la foto con el celular», después «Claude está mirando la foto…» en
  la caja (tipear lo cancela) y las palabras quedan escritas y buscadas; si no la reconoce, «No pude
  reconocerla: escribí qué es». Sin celular vinculado, la cámara dice «Vinculá el celular» y al tocarla
  ofrece vincularlo; con el celular esperando o desconectado, «Abrí Ferrebress en el celular». Apagada,
  diciendo por qué, sin conexión, sin clave, con el tope o con la IA apagada. Es una pieza del kit
  (`[data-photo-slot]` en `frame.js`), con dos estados nuevos del panel: «Buscar con una foto» y «La
  foto, al mirarla Claude». Capturas: `desktop-products-photo-search`, `desktop-sale-photo-search-result`,
  `desktop-sale-photo-search-no-phone`.
- **Sin «Duplicados e historia» o sin «IA», no hay cámara (07 · R17.2, R17.3)**, en los dos dispositivos
  (antes, el celular la mostraba igual).
- **«Para vos» es de cada persona (Zócalo 07 · R11.1, R11.2).** Antes lo instalado era uno solo para
  todos. Ahora lo «Para toda la ferretería» se guarda una vez (`fb-v15-ext`) y lo «Para vos»
  (Configuración completa, Espejo, Atajos de teclado), por persona (`fb-v15-ext-me-<persona>`): si el
  Administrador desinstala Espejo, el Vendedor la sigue teniendo. Los valores del panel «Extensiones
  instaladas» valen para las dos personas. El Vendedor ve una «Para toda la ferretería» instalada como
  «Instalada», sin botón (antes, «Instalada para toda la ferretería»). Captura:
  `desktop-extension-store-seller-installed` y `phone-…`.
- **Las ayudas «?» que nombran teclas (18; Zócalo 13 · R1.3).** Lo que habla del teclado va marcado una
  vez y el marco lo muestra solo con «Atajos de teclado»: `.key-only` en las ayudas de `<template>` y
  `{{…}}` en las de texto, con `{{con teclas||con el mouse}}` cuando hace falta decirlo de otro modo
  (`.mouse-only`). Sin la extensión, la ayuda explica solo con el mouse. Se marcaron las 17 de la
  auditoría (`ai-settings`, `anomalies` —esa ayuda es solo del teclado: sin la extensión no está—,
  `process-editor`, `sale`, `ticket`, `all-tickets`, `counts`, `duplicates`, `manual`,
  `price-list-review`, `price-lists`, `processes`, `products`, `stock`, `to-buy`, `unreported-errors`),
  más el pie de teclas de los resultados de Vender, el «↑ ↓ y + −» de Cambiar o devolver y el «↑ ↓ o su
  número» de los motivos de stock. Ctrl + V para pegar la foto queda: es del navegador. Capturas:
  `desktop-sale-help-no-shortcuts`, `desktop-sale-help-shortcuts`, `desktop-process-editor-help-no-shortcuts`.

**07 · Catálogo**
- **`products`, celular: el proveedor elegido a mano (07 · R10.4).** Antes solo estaba «Ponerlo en uso».
  Ahora, si hay uno más barato que cuenta, el aviso «Distribuidora Norte lo tiene a $ 3.362,00, un 21 %
  menos» con «Volver al más barato» (un solo botón: el que avisa es el más barato, Carlos); sin uno más barato, «Elegido a mano ·
  Volver al más barato». Con «Cambiar márgenes», con «Deshacer». El «…» de cada proveedor está también
  para quien solo tiene «Cambiar márgenes». Captura: `phone-products-cheaper-supplier`.
- **`products`, celular: «Su proveedor se dio de baja»**, como en la computadora (antes, todos decían «desde
  la lista del 04/11/2026»). Captura: `phone-products-supplier-gone`.
- **`products`, computadora: el catálogo vacío**, como estado del panel («El catálogo»), con «Todavía no
  hay productos» y su «?». Captura: `desktop-products-empty-catalog`.

**10 · Vender**
- **`sale`, celular: la cámara al lado de la búsqueda (10 · R2.16)**, como en Productos; antes estaba en el
  «…».
- **`free-items`, los dos: «Volver a revisar» (10 · R2.9).** Cada revisado lo tiene; vuelve a «Por revisar»
  con «Deshacer». En la computadora, con el teclado, en «Otras cosas» del ítem (no es letra fija). Capturas:
  `desktop-free-items-back-to-review`, `phone-free-items-back-to-review`.
- **`today-sales`, los dos: «Elegir fecha» (10 · pantalla 4).** Antes, «Otro día» también en el campo de
  la fecha; el botón sigue siendo «Otro día» y abre los últimos 7 días (antes, 5) y «Elegir fecha». En el
  celular, «Elegir fecha» es nueva: una hoja con el calendario. Capturas: `desktop-today-sales-pick-date`,
  `phone-today-sales-pick-date`.

**13 · Clientes**
- **`charge`, celular:** después de cobrar una cuenta, el aviso dice «Enviar recibo» (antes, «Recibo») y
  abre «Enviar el recibo», como en la computadora (13 · pantalla 4).

**14 · Negocio**
- **`accountant`, los dos: «IVA incluido» (14 · pantalla 12, R16.3).** Las compras con factura B y C llevan
  su total como neto con la marca «IVA incluido» (antes, la C decía «sin IVA discriminado» y no había
  ninguna B). Capturas: `desktop-accountant-vat-included`, `phone-accountant-vat-included`.

**05 · Quién hizo qué**
- **`audit-tape`, celular:** el panel «Estados» suma «La cinta: con demasiadas acciones», como la
  computadora. Captura: `phone-audit-tape-too-many`.

**16 · Conteos**
- **`count`, celular:** el panel suma «Recién empezado» (nada contado, «Abierto por vos», el aviso de que
  no se ve el stock) y «Al escanear: un código que no es de ningún producto» (el aviso con «Encontrado sin
  producto» y «Ahora no»), como la computadora. Capturas: `phone-count-just-started`,
  `phone-count-unknown-code`.
- **`sectors`, celular:** los botones dicen «Subir» y «Bajar» con su texto (antes, solo flechas con ese
  nombre para el lector de pantalla), como en la computadora y en Listas (16 · R2.2). La barra lo
  dice («Subir» y «Bajar» lo mueven un lugar) y el «?» nombra «Cambiar el orden», que es como se llama en el
  «…». En la computadora ya no hay Alt y las flechas: solo «Subir», «Bajar» y arrastrar. Captura:
  `phone-sectors-up-down`.
- **`supplier-account`, celular:** el panel ya dejaba elegir el proveedor («El proveedor»); se revisó y
  anda igual que en la computadora.

**17 · Procesos**
- **`process-editor`, los dos: «¿Después de qué respuesta?» (Zócalo 12 · pantalla 3, R4.1).** Al agregar un
  paso o una decisión después de una decisión con más de una respuesta, se elige de cuál cuelga, con lo que
  hoy sigue a cada una; antes colgaba de la primera libre. Capturas:
  `desktop-process-editor-which-answer`, `phone-process-editor-which-answer`.
- **`process` y `process-editor`, celular: pellizcar achica y agranda (Zócalo 12 · R4.6)**, además de «−» y
  «+»; cada 12 % de cambio entre los dedos es un paso.

**El inventario (`screens.md`)**
- `photo-search` dejó de ser «Solo celular».
- La cuenta de las carpetas: 64 con página en `desktop/` y 63 en `phone/` (las mismas, menos
  `keyboard-shortcuts`), más `soon/`. `soon/` no es una pantalla de `v1/screens.md` (toma el id
  que le pidan); en `index.json` va como `v15-soon` (ver «La revisión independiente»), y `send-invoice/` es solo el módulo de «Mandar la factura»,
  sin página ni capturas propias.

## Lo que contestó Carlos

- **«Para vos» es por persona**: cada persona tiene las suyas; lo «Para toda la ferretería» es igual para
  todos. Hecho (ver «El cierre»).
- **El Vendedor ve «Instalada», sin botón**, en una «Para toda la ferretería» ya instalada. Hecho.
- **Los lectores que ya escribió la IA siguen leyendo** sin «Lectores generados por IA» instalada; se
  esconde solo lo conversado (08 · R17.8). Queda como estaba.
- **La tecla del ojo es Alt + Mayús + O.** Queda.
- **«Avisar» va en Alt + Mayús + A.** Queda.
- **La rueda del mouse achica y agranda el dibujo de un proceso**; para recorrerlo se arrastra o se usan las
  barras. Queda.
- **Los sectores del depósito se ordenan solo con «Subir» y «Bajar»**, sin Alt y las flechas (ya sacado de
  `desktop/sectors/sectors.js`), en los dos dispositivos.
- **«Buscar con una foto» va también en la computadora**, con la foto del celular vinculado. Hecho.
- **Las ayudas que nombran teclas**, solo con «Atajos de teclado». Hecho.
- **El aviso del proveedor elegido a mano lleva un solo botón, «Volver al más barato»**: el que avisa
  es el más barato, así que «Pasar a…» hacía lo mismo (07 · R10.4). Hecho en los dos dispositivos.
- **La factura que ARCA ya no acepta por su fecha sale sola con la del día**, también la de una venta con
  conexión que esperó a ARCA (10 · R10.7): se sacó «Emitir con la fecha de hoy» de «Factura sin emitir» en
  los dos dispositivos.
- **La cámara de «Buscar con una foto» en la computadora no tiene letra fija**: las 8 de Productos ya
  están usadas; se llega con Tab y cada persona le puede poner una en Configuración → Atajos de teclado.

## Lo que queda para Carlos

- **Quién arma los sectores sin la extensión Conteos.** Crear, renombrar, ordenar y borrar un sector pide «Contar stock» (16 · R1.2), que es de Conteos; los sectores existen sin ella (R10.1). Sin Conteos instalada, la maqueta los muestra y nadie los puede cambiar.
- **Qué cambia quien tiene «IA» sin «Cambiar los ajustes».** 06 · R13.4 dice que ve los topes sin cambiarlos; de los interruptores y los modelos no dice nada. La maqueta deja toda la pantalla solo para ver, como ya estaba.
