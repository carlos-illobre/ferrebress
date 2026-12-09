# Versión 1.5 · Lo corregido contra las reglas

La versión 1.5 es la maqueta final (constitución, etapa 2b). Se revisó pantalla por pantalla contra
las reglas aprobadas de cada capítulo y se corrigió en su lugar. Acá está en qué se aparta hoy de lo
que había hecho el diseñador, y por qué. Las preguntas que quedan para Carlos y lo que falta
corregir en el kit están al final.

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
- Vive en el kit, que es solo de lectura. Lo que no cumple está más abajo, en «Lo del kit».

### 04 · Configuración (`device-settings`)
- **Computadora:** que lo elegido vale solo para esa persona en ese dispositivo estaba escondido en el «?». Ahora se ve arriba, como en el celular: «Así la tenés · Solo para Lucía en esta computadora» (04 · R1.2).
- **Los dos:** el renglón «Colores» no decía que vale para todos los que usan el dispositivo. Ahora dice debajo de su nombre «Para todos en esta computadora» o «Para todos en este celular» (04 · R11.3).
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
- **`list-files` y `ai-settings`:** nada más que el acceso directo.

### 07 · Catálogo
- **`products`, computadora:** con una búsqueda escrita, el resumen se cambiaba por «1 de 37» y se perdían «sin precio» y «sin foto». Sin búsqueda, el resumen entero no entraba al lado de los filtros y se cortaba. Ahora dice siempre «37 productos · 6 sin precio · 27 sin foto», como el celular, chico y en su renglón debajo de los filtros (07 · pantalla 1).
- **`duplicates`:** sin cambios.

### 09 · Stock
- **`stock`, celular:** en la ficha de stock, el sector y el mínimo se veían como dos renglones abiertos. Ahora están en «Sector y mínimo», plegado, con los dos valores en su resumen («Pasillo 2 · Herramientas · mín. 4 un.»), como en la computadora. Adentro siguen los dos renglones, que se tocan para cambiar cada uno. El cambio está en `phone/stock/depot-phone.js` y `depot-phone.css`, que también usan otras pantallas del depósito para abrir esta ficha (09 · pantalla 2).
- **`faulty`:** sin cambios.

### Lo que pidió Carlos de las maquetas anteriores (02 a 05), en funcionamiento
Lo comparé con «De consulta, la maqueta anterior y lo que Carlos pidió de ella»:
- **02, el rol en el celular:** faltaba «Otras cosas» con «Duplicar» y «Borrar» al lado de «Guardar». Ya está corregido (ver arriba).
- **02, `users`:** se cumple todo lo demás de Usuarios y de los roles de una persona (02 · pantalla 3).
- **02, Sin permiso:** el aviso del kit tiene «Ir a…», «Copiar el pedido» y el desplegable cerrado.
- **04:** se cumplen «Así la tenés», «Volver a como viene», «Por dispositivo» y el recibo de fondo rojo suave.
- **05:** se cumple todo (ver arriba).
- **03:** el aviso «No se pudo» al probar la conexión directa no está. Es del kit y va en «Lo del kit».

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
- El aviso de sin conexión dice lo mismo en los dos dispositivos: «Sin conexión · catálogo de hoy 9:15. Vendés igual.», con «?» (sin costos; sale al volver internet). El del tope: «Hace 25 horas sin internet: buscá conexión», con «?» (R8.2, R8.5; 00 · R3.2 y R3.5).
- Celular: el vacío dice «Buscá o escaneá un producto», como la computadora (10 · pantalla 1, «Vacía»).
- El costo del renglón, con «Ver costos», va con centavos (00 · R8.2).

#### `charge`
- El medio que no se puede usar dice el motivo en tres o cuatro palabras («Falta el permiso», «Elegí un cliente», «Cuenta no habilitada»). El detalle va en un «?» del medio, en los dos dispositivos (**10 · R5.7**). Antes eran frases largas y distintas en cada dispositivo, sin «?».
- Celular: «Crédito» se cortaba en dos renglones («Crédit / o»); se arregló en `phone/charge/charge.css`.

#### `today-sales`
- «Cambiar o devolver» lleva Alt + C, no Alt + D (**10 · pantalla 4, teclado**).
- Vacíos: la explicación va en el «?» (00 · R3.6).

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
- Cumplen; sin cambios.

### 12 · Mejoras y errores

#### `tickets`
- Vacía: a la vista va una sola línea, «Desde acá o con «Avisar», en cualquier pantalla», y lo de para qué sirve, en el «?». Estaba al revés (**12 · pantalla 1, «Vacía»**). En la computadora, el «Nuevo aviso» del vacío pasó a botón liso: el turquesa ya está en la cabecera (00 · R1.12).
- Los mismos textos en los dos dispositivos: «Sale solo cuando vuelva internet», «Me frena el trabajo», «Cambió de estado» (00 · R3.2).

#### `ticket`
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

**`to-remember`**, en los dos: la explicación de «No hay nadie atrasado» pasó a un «?» (00 · R3.6).

### 14 · Caja y Negocio

**`cash-register`**, en los dos, en el cierre abierto desde la caja:
- La nota pasó de la cabecera a un bloque propio, «La nota» (14 · R8.3).
- Los bloques secundarios quedan plegados: llegó después, ajustes, recuentos, fondo, movimientos, medios, personas y nota. El de la comparación viene abierto solo si falta comparar, y el de reintegros pendientes, abierto (minimalismo 1.5; 14 · R8.3).

**`cash-register`**, en los dos, en la caja:
- El estado vacío quedó igual en los dos: «Todavía no pasó nada desde el último cierre», con un «?» y la línea de qué se puede anotar (00 · R3.6).
- El aviso sin conexión es más corto y lleva un «?»: «Sin conexión · lo que anotes queda «Sin mandar». Lo demás, como a las 11:32.» (15 · R4.2; 00 · R3.6).

**`close-register`**, en la computadora: el aviso sin conexión rompía el panel lateral. Ahora se corta en renglones.

**`register-closings`**, en los dos: la explicación del estado vacío pasó a un «?» (00 · R3.6).

**`overview`**, `business-sales`, `business-purchases`, `inventory` y `expenses`:
- En la computadora, la comparación con el año anterior ya no se ve siempre: aparece en la explicación del número al tocarlo, como en el celular (14 · R10.2).
- En la computadora saqué la letra «B» y el Alt+B de «Bajar planilla»: no estaba entre las letras fijas (00 · R2.8).
- Los estados vacíos llevan su explicación en un «?», y los textos del celular quedaron iguales a los de la computadora (00 · R3.6; textos iguales, 00).
- En `business-purchases`, el subtítulo «Incluye los 7» pasó a «Con las de 7» (14 · R15.1).

**`accountant`**, en los dos:
- El aviso visible «Aproximada: sin…» pasó a un «?» junto a «La cuenta aproximada» (14 · R16.4; 00 · R3.6).
- Los totales de comprobantes van con punto de miles.
- En el celular, el subtítulo es más corto.

### 15 · Sin conexión (en las pantallas de 13 a 17)

- Lo que no anda sin conexión se ve gris: «Dar de alta» y «Anular» en clientes, y «Dibujar» y «Borrar» en procesos (00 · R4.4).
- En `process`, en los dos, «Bajar» sigue andando sin conexión (17 · R1.5). Ahora solo se ve gris lo que lo necesita, y no toda la cabecera.
- El aviso de copia vieja (15 · R6.6) está en `customers` y en `count`, en los dos, con el estado «La copia del dispositivo».
- **`sign-in`, solo mirada:** sin conexión y sin la opción, dice «Para entrar hace falta internet» y apaga todo (15 · R2.4). Con la huella, deja solo la huella y dice hasta cuándo (15 · R2.1). No encontré nada que rompa una regla.

### 16 · Conteos

**`count`**

En el celular:
- «Revisar y cerrar» se ve siempre (16 · R6.1). Es suave mientras falta contar y principal cuando ya se contó todo.
- Lo saqué del «…».

En la computadora:
- «Descartar» pasó al «…», como «Descartar el conteo» (00 · R2.14).

En los dos: el aviso de copia vieja (15 · R6.6).

### 17 · Procesos

**`process-editor`**, en la computadora: las letras quedaron como en 17·3 (P agregar un paso, D agregar una decisión, B borrar, U publicar), y la ayuda dice «Alt U publica».

**`processes`**, en los dos: la explicación del estado vacío y de «sin resultados» pasó a un «?» (00 · R3.6).

**`process`**:
- En los dos, «Bajar» anda sin conexión (17 · R1.5), como dice la parte 15.
- En el celular, «Seguir dibujando» pasó a «Dibujar», como en la computadora (mismos textos).

## Lo que falta en el kit (`common/`)

Lo que rompe una regla y vive en el kit compartido; se corrige en una pasada del kit.

- **El número de Más (00 · R1.9).** Suma lo de Mejoras y errores: dice 15 = 9 anomalías + 6 avisos, cuando debería contar solo las anomalías abiertas. Con Vendedor dice 2, todo de Mis avisos. Está en `common/frame.js` y `phone-frame.js`, en `countOf` de la parte «more» y su `optionCount`.
- **El número de Catálogo (00 · R1.9).** No muestra el de Duplicados (6) al lado de la parte, como sí lo hace Depósito con el stock bajo: falta el `countOf: ["duplicates"]` en la parte Catálogo.
- **El dibujo del indicador del vínculo (03 · R4.1).** No es el teléfono de latas con el hilo tenso, con nudo, flojo o cortado: es un ícono de celular o computadora con un punto de color.
- **El estado «Sin internet» del vínculo (03 · R4.1).** Falta en la computadora, en `LINK` y en el panel; el celular sí lo tiene.
- **El aviso «No se pudo» (pedido de Carlos en 03 · pantalla 1).** Debería reemplazar la frase de «Por el servidor» cuando falla «Probar conexión directa». En la computadora, probar solo muestra «no hace nada más», y en el celular siempre sale bien.
- **El «…» de la pantalla.** Lista los campos con `data-key` que no son letras fijas usando su valor como nombre (por ejemplo, «Abre y cierra el local»). Lo evité en Roles poniendo las letras por vista, pero el kit tendría que tomar el nombre de la etiqueta del campo.

- **El celular no pone Caja al lado de Vender** (00 · R1.1 y R1.11). En `common/phone-frame.js`, Caja es la quinta pestaña de Vender (después de Pedidos de clientes) y termina en «Más». La regla pide «Vender · Caja · Ventas del día · Presupuestos · Pedidos de clientes», con Caja siempre en la tira.
- **Un título largo en el celular saca el «…» de la pantalla.** «Pedidos a proveedores» como título empuja el «…» fuera de los 390 px (queda en x = 389). Por eso el título de `phone/purchase-orders` sigue siendo «Pedidos»: la regla pide el nombre entero en la pestaña, y la pestaña ya lo tiene. El kit debería cortar el título o dejarlo bajar de renglón.
- **El número de «Mis avisos»** (2) se sigue viendo en la pestaña con la lista vacía (estado «Ninguno todavía»). Lo pone el marco, no la pantalla.
- **Los datos del depósito en el celular** (`phone/stock/depot-data.js`, compartido con 09): el proveedor `hid` se muestra como «Sanitarios del Parque» y en la computadora como «Hidráulica Oeste». El pedido 0141 y sus renglones «HO-…» cambian de proveedor entre un dispositivo y el otro. No lo toqué porque es del bloque de Stock.

- **La luz en rojo, en el celular, pone todo gris.** 15 · R10.3 dice «Se sigue pudiendo trabajar», y la computadora no lo pone gris. Además, el texto del kit no es «Hace 4 horas que hay cosas sin mandar: buscá internet».
- **Falta el estado del tope de horas** (15 · R4.4). Debería ponerse gris con «Pasaron 24 horas sin conexión: para seguir hace falta internet».
- **Falta «En revisión»** (15 · R10.5) en toda la v1.5: ni el kit ni las pantallas lo tienen.
- **Los pagos de la ficha del cliente nunca muestran «Sin mandar»** (13 · R11.2). No lo agregué porque haría falta una marca común del kit.
- **El «…» no tiene títulos de grupo** (00 · R2.14).
- **`SC.empty`** (`phone/customers/customers-data.js`) todavía pone la explicación del vacío en un párrafo (00 · R3.6). Lo usan pantallas de otros grupos, así que no lo cambié: en las mías le paso el texto vacío y pongo la ayuda en el título.
- **El aviso sin conexión del kit pone gris toda la cabecera**, sin excepciones. Para que «Bajar» siga andando (17 · R1.5), lo resolví en la pantalla. Haría falta una marca del kit, del tipo `data-offline="works"` por botón.
- **La capa de letras con Alt** se monta encima de la barra de herramientas del editor de procesos y la corta en dos renglones.
