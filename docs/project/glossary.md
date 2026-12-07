# Glosario

Las palabras del negocio, qué quieren decir y cómo se nombran en el código. Cada palabra tiene
una sola traducción: la de esta tabla. Una palabra nueva se agrega acá antes de usarla en el
código (constitución, principio IX).

En el código se escriben en `camelCase` (variables, funciones), `PascalCase` (tipos) o
`snake_case` (tablas y columnas); en las rutas de la API, en plural y con guiones
(`price-lists`).

## Catálogo

| Castellano | Qué es | En el código |
|---|---|---|
| Producto | Lo que se vende, con su descripción, marca, código de barras y unidad | `product` |
| Proveedor | Quien le vende a la ferretería | `supplier` |
| Lista (de precios) | El archivo que manda un proveedor con sus productos y precios | `priceList` |
| Lector | Lo que entiende un formato de planilla de un proveedor: recibe las celdas y devuelve los productos. Un proveedor tiene varios | `reader` |
| Lector automático | El que arma el sistema solo, cuando ningún lector reconoce una planilla | `autoReader` |
| Comprobación | La revisión de lo que devuelve un lector, antes de darlo por bueno | `check` |
| Fila salteada | Una fila de la planilla que no se pudo leer como producto, con su motivo | `skippedRow` |
| Lista completa / solo cambios | Si la lista trae todo lo que vende el proveedor o solo una parte | `scope` (`full`, `partial`) |
| Leyendo / en espera / aplicándose / aplicada / descartada / no se pudo leer | Los estados de una lista | `status` (`reading`, `pending`, `applying`, `applied`, `discarded`, `unreadable`) |
| Aplicar / descartar | Guardar lo que trae una lista, o dejarla sin efecto | `apply` / `discard` |
| Cómo cobra | Lo que se configura de un proveedor para calcular el costo: IVA incluido, descuentos e IVA de arranque | `terms` |
| Dado de baja | El producto que ya no trae ningún proveedor, o el proveedor que se dio de baja | `discontinued` (producto), `inactive` (proveedor) |
| Código del proveedor | Cómo identifica un proveedor a un producto | `supplierCode` |
| Artículo del proveedor | Lo que trae un proveedor con su código: su descripción, su precio de lista y su costo. Cada uno es de un producto; un producto puede venir de varios | `supplierItem` |
| Archivo de la lista | La planilla tal como se subió, que se guarda como respaldo | `listFile` |
| Precio de lista | Lo que figura en la lista del proveedor, antes de descuentos | `listPrice` |
| Descuento | Lo que el proveedor resta al precio de lista | `discount` |
| Costo | Lo que le cuesta una unidad del producto a la ferretería, con los descuentos y sin IVA | `cost` |
| Margen | El porcentaje que se suma al costo | `margin` |
| Precio de venta | Costo más margen, redondeado | `salePrice` |
| Proveedor en uso | El proveedor del que sale el costo de un producto | `preferredSupplier` |
| Duplicados | Dos productos que son el mismo, vendidos por distintos proveedores | `duplicates` |
| Equivalencia | Que un producto es el mismo que otro; se anota al unir duplicados | `productEquivalence` |
| Unir / separar | Juntar dos duplicados en uno, o deshacerlo | `merge` / `unmerge` |
| Código de barras | El código impreso en el producto | `barcode` |
| Cargado a mano | Un código de barras, una unidad o un IVA puesto por alguien, que las listas ya no tocan | `barcodeManual`, `vatManual` |
| Cargarle un código a un producto | Guardar en un producto un código leído que ningún producto tenía | `assign` |
| Unidad | Cómo se vende: por unidad, kilo, metro, litro | `unit` |
| Fraccionado | Lo que se vende con decimales (por kilo, metro, litro) | `fractional` |
| Ficha del producto | Todo lo de un producto en una pantalla | `productDetail` |
| Foto del producto | La foto que se le saca al producto | `productPhoto` |
| Miniatura | La foto del producto achicada, cuadrada, para el renglón de la lista | `thumb` |

## Ventas

| Castellano | Qué es | En el código |
|---|---|---|
| Venta | Lo que se cobra en el mostrador | `sale` |
| Renglón | Un producto dentro de una venta, una compra o un pedido, con su cantidad | `line` |
| Cobrar | Registrar la venta con su medio de pago | `charge` |
| Medio de pago | Efectivo, Mercado Pago, tarjeta o cuenta corriente | `paymentMethod` |
| Efectivo | | `cash` |
| Mercado Pago | | `mercadoPago` |
| Tarjeta | | `card` |
| Cuenta corriente | La deuda de un cliente que paga después | `creditAccount` |
| Precio a mano | Un precio puesto para una venta, que no cambia el del producto | `manualPrice` |
| Anular | Dejar sin efecto una venta o una compra; queda registrada como anulada | `void` |
| Corregir | Cambiar una venta ya registrada, guardando lo anterior | `correct` / `correction` |
| Cambio | Devolver un producto y llevarse otro | `exchange` |
| Consulta no satisfecha / no llevó | Lo que un cliente pidió y no se vendió (no estaba en ninguna lista, no había, el precio), con el motivo | `lostSale` |
| Ventas de hoy | Las ventas del día del local | `todaySales` |
| Día del local | El día calendario en la hora del local | `businessDay` |

## Clientes

| Castellano | Qué es | En el código |
|---|---|---|
| Cliente | Quien compra; los importantes tienen cuenta corriente | `customer` |
| Pago | Lo que un cliente paga de su cuenta corriente | `payment` |
| Saldo | Lo que un cliente debe | `balance` |

## Compras y stock

| Castellano | Qué es | En el código |
|---|---|---|
| Compra / ingreso de mercadería | Lo que llega de un proveedor y suma stock | `purchase` |
| Comprobante | La factura o el remito de una compra | `voucher` |
| Factura | | `invoice` |
| Remito | | `deliveryNote` |
| Pedido (a proveedor) | Lo que se le encarga a un proveedor | `purchaseOrder` |
| Enviar / cancelar / cerrar un pedido | | `send` / `cancel` / `close` |
| Stock | Cuánto hay de cada producto | `stock` |
| Movimiento de stock | Cada suma o resta del stock, con su motivo | `stockMovement` |
| Ajuste de stock | Una corrección a mano, con su motivo | `stockAdjustment` |
| Conteo | Contar lo que hay en un sector | `stockCount` |
| Sector | Una parte del local o del depósito que se cuenta junta | `area` |
| Anomalía | Algo que el sistema encontró y alguien tiene que mirar: una diferencia con la realidad o algo que no pudo hacer solo | `anomaly` |
| Revisada / cerrada | La anomalía que alguien marcó como vista, o que dejó de valer sola | `reviewed` / `closed` |
| No inventariado | Lo que se vendió sin stock registrado: el stock queda en cero y se anota como anomalía | `uninventoried` |

## Números del negocio

| Castellano | Qué es | En el código |
|---|---|---|
| Cómo va el negocio | Los números: ventas, compras e inventario | `businessOverview` |
| Dinero invertido | Lo que vale el stock al costo | `inventoryValue` |
| Gastos | Lo que se gasta en compras y gastos fijos | `expenses` |
| Cierre de caja | El efectivo contado contra las ventas en efectivo | `cashClosing` |
| Ticket promedio | Lo que se vende en promedio por venta | `averageTicket` |

## La aplicación

| Castellano | Qué es | En el código |
|---|---|---|
| Marco | El menú, la luz de conexión y la tarjeta de la persona, alrededor de cada pantalla | `frame` |
| Parte del menú | Vender, Catálogo, Depósito, Negocio o Más | `part` (`sell`, `catalog`, `warehouse`, `business`, `more`) |
| Opción del menú | Lo que se abre desde una parte: una pestaña, o una opción de Más | `option` |
| Pronto | La marca de lo que todavía no existe, en el ambiente de pruebas | `comingSoon` |
| Minimizar el menú | Dejarlo con solo sus íconos, en la computadora | `collapse` |
| Luz de conexión | Lo que dice si hay conexión y si queda algo por enviar | `connectionLight` |
| Lo pendiente | Lo que queda guardado en el dispositivo por enviar | `pending` |
| Tarjeta de la persona | Quién entró, con su rol y «Salir» | `personCard` |
| Mejoras y errores | Donde se ven los tickets | `tickets` |
| Manual | La ayuda de la aplicación | `manual` |
| Ambiente | Pruebas o producción | `environment` (`testing` / `production`) |
| Versión nueva | Una versión de la aplicación que ya está en el servidor | `update` |
| Algo salió mal | El aviso de un error inesperado, con la captura y los últimos pasos | `crashReport` |
| Preferencia | Un valor de Configuración que se guarda en el dispositivo, para esa persona | `preference` |
| Animaciones | El movimiento por adorno de la aplicación, que se puede apagar | `animations` |
| Formato de la hora | Cómo se escribe la hora: 24 horas o a. m./p. m. | `timeFormat` (`h24`, `h12`) |
| Instalar | Dejar la aplicación con su ícono en el dispositivo | `install` |
| Nombre del dispositivo | Cómo se llama un dispositivo para todos los que lo usan («Compu del mostrador») | `deviceName` |
| Se me perdió | Cortar de un toque un celular propio: sus sesiones, las computadoras que hizo entrar y su huella | `how: 'lost'` (el corte, `cutPhone`) |
| Quitar (una huella) | Sacarle la huella a un celular; si es otro, también se cierran sus sesiones y lo que hizo entrar | `how: 'remove'`; el de la mano, `removeHere` |
| Lo mío | Lo de la persona de la sesión en Configuración: sus dispositivos, sesiones y huellas, sin permiso | `mine`; en la API, `/api/me` |
| Clave del dispositivo | El identificador opaco con que la aplicación nombra a otro dispositivo propio para cortarlo: el de su huella o el de su sesión, nunca el del dispositivo | `deviceKey` (`key`) |
| Recibo | Lo que queda en Configuración después de cortar: qué se cortó, hasta «Listo» | `receipt` |

## Usuarios y acceso

| Castellano | Qué es | En el código |
|---|---|---|
| Persona / usuario | Quien puede entrar | `user` |
| Autorizar | Dar de alta a alguien con su correo | `authorize` |
| Activar / dar de baja | Dejar entrar o no a alguien | `activate` / `deactivate` |
| Rol | Un grupo de permisos con un nombre | `role` |
| Permiso | Algo que se puede hacer; son fijos | `permission` |
| Sesión | Un dispositivo en el que alguien está adentro | `session` |
| Entrar / salir | Abrir o cerrar la propia sesión | `signIn` / `signOut` |
| Cerrar a distancia | Cerrar la sesión de otro dispositivo | `revoke` |
| Llave de prueba | Lo que prueba, sin conexión, de qué sesión salió algo | `proofKey` |
| Dispositivo | Un navegador en un celular o una computadora, con su identificador | `device` |
| Huella | Entrar con el lector del celular, sin contraseña | `passkey` |
| Celular con huella | Un celular vinculado para entrar con la huella | `passkey` |
| Entrando | La espera mientras se abre la sesión, ya confirmado quién es | `entering` |
| Cómo entra | Con Google, con la huella o con el celular (la computadora, por el QR) | `way` (`google`, `passkey`, `phone`) |
| Entrar con el celular | Entrar a la computadora leyendo su código con el celular | `codes` (la carpeta) |
| Código (de entrada) | El código QR que muestra la computadora para entrar; cambia cada minuto | `code` |
| Pantalla (de la entrada) | La entrada abierta en una computadora, que espera un código y recibe los suyos | `screen` |
| Reserva | El código leído por un celular, apartado para él mientras pone la huella | `reservation` |
| Permiso de entrada | Lo que recibe la computadora cuando el celular aprueba, y cambia una vez por su sesión | `permit` |
| Trabajar sin conexión | La opción del celular que deja entrar con la huella sin conexión (capítulo 15) | `offlineOption` |
| Entrada sin conexión | Entrar con la huella sin conexión; el servidor la confirma al volver la red | `offline sign-in` (`OfflineSignIn`, `offline_sign_ins`) |
| Último contacto | El último pedido con sesión que el servidor aceptó, del que cuentan las 24 horas | `lastContact` |
| Leer / aprobar / «No soy yo» | Lo que hace el celular con un código de entrada | `read` / `approve` / `cancel` |
| Lo apartado | Lo que hizo sin conexión alguien a quien dieron de baja, a la espera de que un Administrador lo revise | `heldChange` |
| Aprobar / rechazar | Aplicar lo apartado o dejarlo sin efecto | `approve` / `reject` |
| Administración | Los ajustes que fija un Administrador y cumplen todos los dispositivos | `administration` |
| Configuración | Lo que elige cada persona para su dispositivo | `deviceSettings` |
| Trabajar sin conexión | El ajuste de un dispositivo para seguir atendiendo sin internet | `offline` |
| Hora no confirmada | Una hora que salió del reloj del dispositivo y puede no ser cierta | `unconfirmedTime` |
| Última entrada | La última vez que una persona entró, por cualquier camino | `lastSignInAt` |
| Nunca entró | Una persona autorizada que todavía no entró ninguna vez | `neverSignedIn` |
| Cortar un celular | Cerrar las sesiones de una persona en un celular y quitarle la huella ahí, de un toque | `cutPhone` (`lost-phones`) |
| Cerrar todas | Cerrar de una vez las sesiones de una persona | `closeAll` |

## Celular y computadora

| Castellano | Qué es | En el código |
|---|---|---|
| Vínculo / emparejamiento | Un celular y una computadora de la misma persona, que trabajan juntos | `pairing` |
| Vincular / desvincular | Crear o terminar el vínculo | `pair` / `unpair` |
| Espejo | Los dos vinculados en la misma parte y con el mismo trabajo en curso | `mirror` |
| Canal | La conexión abierta por la que llegan los avisos a un dispositivo | `channel` |
| Lector | El celular leyendo códigos de barras para la computadora | `scanner` |
| Pedido de foto | La computadora pidiéndole al celular una foto, que el celular saca y le manda | `photoRequest` |
| El otro dispositivo | El vinculado, visto desde este: si está, conectado o en pausa | `otherDevice` |
| Indicador del vínculo | El punto con un texto que dice el estado del vínculo, en los dos | `pairingIndicator` |
| Directo | Vinculados y hablando por el Wi-Fi, sin pasar por el servidor | `direct` |
| Por el servidor | Vinculados y hablando por el servidor, de respaldo | `relayed` |
| Desconectar / reconectar | Seguir cada uno por su lado sin desvincular, y volver al espejo | `pause` / `resume` |
| Reemplazar un vínculo | Vincular con otro dispositivo, que termina el vínculo anterior | `replace` |
| Acción | Algo que hace la persona en la aplicación, con un nombre y su tecla (agregar un renglón, cobrar). No es lo que se espeja | `action` |
| Tema | Algo que una pantalla espera del servidor por el canal | `topic` |
| Campo de la cabecera | Un dato que viaja en `X-Ferrebress`, en las respuestas que ya llegan | `headerField` |
| Presentarse | Que los dos vinculados intercambien su oferta y su respuesta para abrir el directo | `meet` |
| Transporte | Por dónde viajan los mensajes del vínculo: directo o por el servidor | `transport` |
| Confirmación del vínculo | La respuesta del servidor de que el vínculo y la sesión del otro siguen | `pairingCheck` |
| Valor con nombre | Algo que se ve en una pantalla y se espeja | `mirroredStore` |
| Foto (del espejo) | Todos los valores con nombre de una vez, al conectarse; no es una imagen | `snapshot` |
| Parche | Un valor con nombre que cambió | `patch` |
| Diario de la conexión | Las últimas entradas de lo que le pasó al vínculo en un dispositivo, sin datos personales | `linkJournal` |
| Tira del día | Los tramos de hoy por estado del vínculo, en el detalle del indicador | `dayStrip` |

## Administración

| Castellano | Qué es | En el código |
|---|---|---|
| Ajuste (para todos) | Un valor que fija un Administrador en Administración y cumplen todos los dispositivos | `setting` |
| Redondeo | Llevar el precio calculado para arriba, al múltiplo siguiente del paso | `rounding` |
| Paso del redondeo | El múltiplo al que se redondea: $ 1.000, $ 500… o sin redondeo | `roundingStep` |
| Margen rápido | Uno de los cinco atajos para elegir el margen de un producto | `quickMargin` |
| Zona horaria del negocio | La zona de la que salen la hora que se muestra y el día del negocio | `businessTimeZone` |
| Tiempo sin uso | Lo que una sesión aguanta sin pedidos al servidor | `sessionIdle` |
| Tope de la sesión | Lo que dura una sesión desde que se entró, aunque se use | `sessionMax` |
| Días del vínculo | Lo que dura un vínculo desde el último espejo | `pairingDays` |
| Anomalía | Algo que el sistema encontró y alguien tiene que mirar | `anomaly` |

## Auditoría, mejoras y procesos

| Castellano | Qué es | En el código |
|---|---|---|
| Auditoría | El registro de cada acción, con quién la hizo. La pestaña donde se consulta se llama «Quién hizo qué» | `auditLog` |
| Hecho por / hecho a | Quién hizo una acción y a quién o a qué se la hizo | `actor` / `target` |
| Intento rechazado | Una acción que el sistema no dejó hacer, y que igual se anota | `rejected` |
| Evento | Una acción registrada | `event` |
| Ticket | Un aviso de error o un pedido de mejora | `ticket` |
| Error / mejora | Los dos tipos de ticket | `bug` / `improvement` |
| Resolver / reabrir | | `resolve` / `reopen` |
| Proceso | Un proceso del negocio dibujado con sus pasos | `process` |
| Paso | | `step` |
| Vigente / borrador | La versión que vale y la que se está cambiando | `current` / `draft` |
