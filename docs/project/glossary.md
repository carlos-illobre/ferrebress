# Glosario

Las palabras del negocio, qué quieren decir y cómo se nombran en el código. Cada palabra tiene
una sola traducción: la de esta tabla. Una palabra nueva se agrega acá antes de usarla en el
código (constitución, principio X).

En el código se escriben en `camelCase` (variables, funciones), `PascalCase` (tipos) o
`snake_case` (tablas y columnas); en las rutas de la API, en plural y con guiones
(`price-lists`).

## Catálogo

| Castellano | Qué es | En el código |
|---|---|---|
| Producto | Lo que se vende, con su descripción, marca, código de barras y unidad | `product` |
| Proveedor | Quien le vende a la ferretería | `supplier` |
| CUIT del proveedor | El CUIT de un proveedor, opcional, en su ficha: lo lee la foto de un comprobante y lo lleva la planilla para el contador | `supplierTaxId` |
| Lista (de precios) | El archivo que manda un proveedor con sus productos y precios | `priceList` |
| Lector | Lo que entiende un formato de planilla de un proveedor: recibe las celdas y devuelve los productos. Un proveedor tiene varios | `reader` |
| Lector automático | El que arma el sistema solo, cuando ningún lector reconoce una planilla | `autoReader` |
| Lector generado | El que escribe la IA cuando ningún lector reconoce una planilla y el automático no alcanza | `generatedReader` |
| Chat con la IA | La conversación con la IA sobre un lector: sus preguntas y lo que se le pide corregir | `readerChat` |
| Comprobación | La revisión de lo que devuelve un lector, antes de darlo por bueno | `check` |
| Fila salteada | Una fila de la planilla que no se pudo leer como producto, con su motivo | `skippedRow` |
| Lista completa / solo cambios | Si la lista trae todo lo que vende el proveedor o solo una parte | `scope` (`full`, `partial`) |
| Leyendo / con una pregunta / en espera / aplicándose / aplicada / descartada / no se pudo leer | Los estados de una lista | `status` (`reading`, `asking`, `pending`, `applying`, `applied`, `discarded`, `unreadable`) |
| Aplicar / descartar | Guardar lo que trae una lista, o dejarla sin efecto | `apply` / `discard` |
| Cómo cobra | Lo que se configura de un proveedor para calcular el costo: IVA incluido, descuentos e IVA de arranque | `terms` |
| Dado de baja | El producto que ya no trae ningún proveedor, o el proveedor que se dio de baja | `discontinued` (producto), `inactive` (proveedor) |
| Código del proveedor | Cómo identifica un proveedor a un producto | `supplierCode` |
| Artículo del proveedor | Lo que trae un proveedor con su código: su descripción, su precio de lista y su costo. Cada uno es de un producto; un producto puede venir de varios | `supplierItem` |
| Archivo de la lista | La planilla tal como se subió, que se guarda como respaldo | `listFile` |
| Precio de lista | Lo que figura en la lista del proveedor, antes de descuentos | `listPrice` |
| Descuento | Lo que el proveedor resta al precio de lista | `discount` |
| Costo | Lo que le cuesta una unidad del producto a la ferretería, con los descuentos y sin IVA | `cost` |
| Costo viejo | El que sale de una lista de más días que los que fija Administración; no cuenta para elegir el proveedor más barato | `staleCost` |
| Oferta | Un descuento por porcentaje con fecha de fin, de un proveedor, que baja el costo mientras dura | `offer` |
| Moneda | En qué viene la lista de un proveedor: pesos o dólares | `currency` |
| Cotización (del dólar) | Cuántos pesos vale un dólar: una sola para todo el negocio, con la que un costo en dólares se pasa a pesos | `exchangeRate` |
| Lista propia | La lista de la ferretería, de donde salen sus productos propios y sus servicios | `ownList` |
| Producto propio | Lo que hace la ferretería y vende como un producto más, con costo, margen y stock | `ownProduct` |
| Servicio | Lo que la ferretería hace y cobra (copiar una llave): sin stock, costo ni margen; su precio es el de la lista propia | `service` |
| Planilla modelo | La planilla vacía, con sus columnas, que se baja para cargar la lista propia | `listTemplate` |
| Combo / componente | Varios productos que se venden juntos a un precio, y cada producto que lo forma | `bundle` / `component` |
| Margen | El porcentaje que se suma al costo | `margin` |
| Precio de venta | Costo más margen, redondeado | `salePrice` |
| Proveedor en uso | El proveedor del que sale el costo de un producto: el más barato, o el que se eligió a mano | `preferredSupplier` |
| Duplicados | Dos productos que son el mismo, vendidos por distintos proveedores | `duplicates` |
| Sugerencia de duplicado | Un par de productos que puede ser el mismo, encontrado por reglas o por Claude, a la espera de que una persona decida | `duplicateSuggestion` |
| Principal | De dos productos que se unen, el que queda, con sus datos | `primaryProduct` |
| Equivalencia | Que un producto es el mismo que otro; se anota al unir duplicados | `productEquivalence` |
| Unir / separar | Juntar dos duplicados en uno (dos productos, o dos clientes), o sacar un proveedor de un producto unido | `merge` / `unmerge` |
| Código de barras | El código impreso en el producto | `barcode` |
| Cargado a mano | Un código de barras, una unidad o un IVA puesto por alguien, que las listas ya no tocan | `barcodeManual`, `vatManual` |
| Cargarle un código a un producto | Guardar en un producto un código leído que ningún producto tenía | `assign` |
| Unidad | Cómo se vende: por unidad, kilo, metro, litro | `unit` |
| Fraccionado | Lo que se vende con decimales (por kilo, metro, litro) | `fractional` |
| Ficha del producto | Todo lo de un producto en una pantalla | `productDetail` |
| Historia del producto | Todo lo que le pasó a un producto: su precio, su stock y sus datos, hasta los 5 años que guarda Quién hizo qué | `productHistory` |
| Buscar con una foto | Sacarle una foto a una pieza para que Claude la describa y buscar con esas palabras | `photoSearch` |
| Foto del producto | La foto que se le saca al producto | `productPhoto` |
| Miniatura | La foto del producto achicada, cuadrada, para el renglón de la lista | `thumb` |

## Ventas

| Castellano | Qué es | En el código |
|---|---|---|
| Venta | Lo que se cobra en el mostrador | `sale` |
| Renglón | Un producto dentro de una venta, una compra o un pedido, con su cantidad | `line` |
| Cobrar | Registrar la venta con su medio de pago | `charge` |
| Medio de pago | Efectivo, Débito, Crédito, Transferencia o QR, Cuenta corriente o Saldo a favor; una venta puede llevar más de uno | `paymentMethod` |
| Efectivo | | `cash` |
| Débito / Crédito | Las tarjetas; Crédito lleva sus cuotas | `debit` / `credit` |
| Transferencia o QR | | `transfer` |
| Cuotas | En cuántos pagos va lo cobrado con Crédito; cada cantidad tiene su recargo | `installments` |
| Recargo por medio de pago | El porcentaje que suma o resta cada medio a la parte que se paga con él | `paymentSurcharge` |
| Vuelto / paga con | Lo que se le devuelve a quien paga en efectivo, y el billete que entrega | `change` / `tendered` |
| Cuenta corriente | La deuda de un cliente que paga después | `creditAccount` |
| Redondeo de la venta | Llevar el total de la venta al múltiplo del paso, sin tocar lo puesto a mano | `saleRounding` |
| Ítem libre | Lo que se vende sin estar en el catálogo, con una descripción y un precio escritos en la venta | `freeItem` |
| Venta en espera | Una venta a medio armar que se deja para atender a otro | `heldSale` |
| Pasar a la caja | Mandar una venta armada en el celular a una computadora, para cobrarla ahí | `sendToCounter` |
| Precio a mano | Un precio puesto para una venta, que no cambia el del producto | `manualPrice` |
| Anular | Dejar sin efecto una venta o una compra; queda registrada como anulada | `void` |
| Corregir | Cambiar una venta ya registrada, guardando lo anterior | `correct` / `correction` |
| Cambio | Devolver un producto y llevarse otro | `exchange` |
| Devolución | Devolver un producto sin llevarse otro | `return` |
| Reintegro | El dinero que se le devuelve al cliente por una devolución o una anulación | `refund` |
| Cambio sin la venta | Un cambio o una devolución que se acepta sin encontrar la venta | `exchangeWithoutSale` |
| Fallado | Lo que no anda o llegó roto: no vuelve al stock ni se vende, y se le reclama al proveedor | `faulty` |
| Presupuesto | Los productos y sus precios para un cliente, sin vender; vigente, vencido o convertido en venta | `quote` (`valid`, `expired`, `converted`) |
| Pedido de cliente | Lo que un cliente encarga porque no hay, con uno o más productos; en el menú, «Pedidos de clientes» | `customerOrder` |
| Pendiente / llegó en parte / llegó / sin retirar / retirado / cancelado | Los estados de un pedido de cliente; «Llegó en parte» es cuando algo está apartado y algo falta | `status` (`pending`, `partlyArrived`, `arrived`, `notCollected`, `collected`, `cancelled`) |
| Vender sobre el límite | El permiso que deja cobrar en cuenta corriente pasándose del límite de deuda del cliente | `sellOverLimit` |
| Seña | Lo que el cliente adelanta al encargar un pedido | `deposit` |
| Apartado | El stock guardado para el pedido de un cliente, que no se le vende a otro | `reserved` |
| Factura | La de ARCA que se emite por cada venta, A o B; también la que manda un proveedor por una compra | `invoice` |
| Nota de crédito | El comprobante que deja sin efecto una factura o parte de ella: de ARCA, por una venta, o de un proveedor | `creditNote` |
| Punto de venta | El número con el que el negocio factura en ARCA | `pointOfSale` |
| Padrón | El registro de ARCA del que se traen los datos de un CUIT | `taxRegistry` |
| No llevó / lo que no se vendió | Lo que un cliente pidió y no se vendió (no estaba en ninguna lista, no había, el precio), con el motivo | `lostSale` |
| Ventas del día | Las ventas del día del local | `todaySales` |
| Día del local | El día calendario en la hora del local | `businessDay` |

## Clientes

| Castellano | Qué es | En el código |
|---|---|---|
| Cliente | Quien compra; los importantes tienen cuenta corriente | `customer` |
| Pago | Lo que un cliente paga de su cuenta corriente | `payment` |
| Recibo de pago | El PDF que se le da al cliente por un pago; no es factura | `paymentReceipt` |
| Saldo | Lo que un cliente debe o lo que tiene a favor: un solo número, nunca los dos a la vez | `balance` |
| Saldo a favor | Lo que el negocio le debe a un cliente (pagó de más, devolvió algo, canceló un pedido con seña); se usa como medio de pago o se le devuelve | `storeCredit` |
| Límite de deuda | Hasta cuánto puede deber un cliente en su cuenta corriente | `creditLimit` |
| Deuda anterior | Lo que un cliente ya debía en el cuaderno, cargado al empezar | `openingDebt` |
| Atrasado / atrasada | La deuda de un cliente, o el pedido a un proveedor, que pasó los días que fija Administración | `late` |
| Antigüedad | La deuda de un cliente repartida por los días que lleva | `debtAging` |
| Alta rápida | Dar de alta un cliente desde la venta, con lo mínimo | `quickAdd` |
| Resumen de cuenta | Lo que se le manda a un cliente con su deuda y sus movimientos | `accountStatement` |
| Para recordar | La lista de clientes atrasados, para reclamarles | `reminders` |
| Cliente borrado | El cliente al que se le borraron los datos personales a su pedido; sus ventas y pagos quedan | `erasedCustomer` |

## Compras y stock

| Castellano | Qué es | En el código |
|---|---|---|
| Compra / ingreso de mercadería | Lo que llega de un proveedor y suma stock | `purchase` |
| Comprobante | La factura o el remito de una compra | `voucher` |
| Lectura de la foto | Lo que la IA lee de la foto o el PDF de un comprobante, para revisar antes de guardar | `voucherReading` |
| Remito | | `deliveryNote` |
| Recepción | Recibir la mercadería de una compra, con o sin pedido | `goodsReceipt` |
| Renglón sin producto | Un renglón recibido que todavía no se unió a un producto del catálogo | `unmatchedLine` |
| No pedido | Lo que llega sin haber estado en el pedido | `unordered` |
| Pedido a proveedor | Lo que se le encarga a un proveedor; en el menú, «Pedidos a proveedores» | `purchaseOrder` |
| Enviar / cancelar / cerrar un pedido | | `send` / `cancel` / `close` |
| Cerrado incompleto | El pedido que se cerró sin que llegara todo | `closedIncomplete` |
| Para comprar | Lo que conviene pedir: lo que está con stock bajo y lo que se anotó para comprar | `toBuy` |
| Cantidad sugerida | Cuánto propone pedir «Para comprar», sin lo ya pedido | `suggestedQuantity` |
| Viene de a N | De a cuántas unidades vende el proveedor un producto | `packSize` |
| Plazo de pago | Los días que da un proveedor para pagar una factura | `paymentTerm` |
| Vencimiento / vencida | La fecha hasta la que se paga una factura de un proveedor, y la factura que la pasó | `dueDate` / `overdue` |
| Pago a proveedor | Lo que se le paga a un proveedor por sus facturas | `supplierPayment` |
| Otros impuestos y percepciones | El importe de una factura de proveedor que no es neto ni IVA (percepciones, impuestos internos), cargado en un solo campo | `otherTaxes` |
| Descuento al pie | El descuento que una factura de proveedor trae sobre el total; se guarda como importe y se reparte entre los renglones para comparar con la lista | `footerDiscount` |
| Descuento por pronto pago | Lo que descuenta un proveedor por pagar antes | `earlyPaymentDiscount` |
| Saldo a favor con el proveedor | Lo que un proveedor le debe al negocio, por un pago o una nota de crédito mayor que la deuda | `supplierCredit` |
| Deuda con proveedores | Lo que el negocio les debe a sus proveedores | `payables` |
| Stock | Cuánto hay de cada producto | `stock` |
| Sin contar | El producto del que todavía nadie dijo cuánto hay | `uncounted` |
| Mínimo | La cantidad por debajo de la cual un producto está con stock bajo | `minStock` |
| Stock libre | Lo que hay de un producto menos lo apartado para pedidos de clientes; es lo que cuenta para el aviso de que no alcanza y para «stock bajo» | `availableStock` |
| Stock bajo | El producto cuyo stock libre, sin lo apartado, está por debajo de su mínimo | `lowStock` |
| Movimiento de stock | Cada suma o resta del stock, con su motivo | `stockMovement` |
| Historia del stock | Los movimientos de stock de un producto, del más nuevo al más viejo | `stockHistory` |
| Ajuste de stock | Una corrección a mano, con su motivo | `stockAdjustment` |
| Hay N / Sacar N | Las dos formas de ajustar: decir cuántas hay, o restar una cantidad | `setStock` / `removeStock` |
| Motivo | Por qué se hace un ajuste, un retiro o una anulación, elegido de una lista o escrito | `reason` |
| Devolución al proveedor | El motivo de «Sacar N» para la mercadería sana que se le devuelve a un proveedor; no va a «Fallados» | `supplierReturn` |
| Ajuste grande | El ajuste que pasa el porcentaje y la cantidad de Administración, y va a las anomalías | `largeAdjustment` |
| Conteo | Contar lo que hay en un sector | `stockCount` |
| Conteo abierto / cerrado / descartado | Los estados de un conteo | `open` / `closed` / `discarded` |
| Contado / esperado / diferencia | Lo que se contó, lo que el sistema decía que había y lo que va de uno a otro; vale para un conteo y para el cierre de caja | `counted` / `expected` / `difference` |
| Recontar / recuento | Volver a contar antes de cerrar un conteo o una caja | `recount` |
| Encontrado sin producto | Lo que aparece al contar y no está en el catálogo | `unlistedFind` |
| Para contar | Los sectores con productos que tienen el conteo vencido | `dueCounts` |
| Letra A, B o C | El grupo de un producto según lo que mueve, que dice cada cuánto se cuenta | `abcClass` |
| Conteo vencido | El producto que pasó el tiempo de su letra sin contarse | `countOverdue` |
| Sector | Una parte del local o del depósito que se cuenta junta | `area` |
| Sin sector | El producto que no tiene sector | `unassigned` |
| Anomalía | Algo que el sistema encontró y alguien tiene que mirar: una diferencia con la realidad o algo que no pudo hacer solo | `anomaly` |
| Revisada / cerrada | La anomalía que alguien marcó como vista, o que dejó de valer sola | `reviewed` / `closed` |
| No inventariado | Lo que se vendió sin stock registrado: el stock queda en cero y se anota como anomalía | `uninventoried` |

## Números del negocio

| Castellano | Qué es | En el código |
|---|---|---|
| Cómo va el negocio | Los números: ventas, ganancia, inventario, gastos, compras y lo del contador | `businessOverview` |
| Dinero invertido | Lo que vale el stock al costo | `inventoryValue` |
| Lo que no rota | Los productos con stock y sin ventas en los días que fija Administración | `slowMovers` |
| Ganancia bruta | Lo vendido menos el costo de lo vendido | `grossProfit` |
| Resultado | La ganancia bruta menos los gastos | `netResult` |
| Gastos | Lo que se gasta y no es mercadería: los gastos de la caja y los que se cargan aparte, cada uno con su categoría | `expenses` |
| Categoría de gasto | El rubro de un gasto (sueldos, alquiler, flete), de la lista que se arma en Administración | `expenseCategory` |
| Todos los meses | La marca del gasto que se repite, para proponerlo cada mes | `recurring` |
| Para el contador | Las ventas y las compras del mes con su IVA, y la cuenta aproximada | `accountantReport` |
| Caja | Todo el efectivo que entra y sale entre un cierre y el siguiente; hay una sola para el local | `cashRegister` |
| Retiro | Efectivo que se saca de la caja, con su motivo | `withdrawal` |
| Gasto de caja | Un gasto que se paga con efectivo de la caja | `cashExpense` |
| Ingreso (de caja) | Efectivo que entra a la caja sin ser una venta | `cashDeposit` |
| Ajuste de caja | El movimiento que corrige en la caja abierta lo mal contado de un cierre | `cashAdjustment` |
| Ajustar la caja | El permiso que deja anotar un «Ajuste de caja» | `adjustCash` |
| Fondo | El efectivo que se deja en el cajón al cerrar, para el cambio | `float` |
| Cierre de caja | Contar el efectivo y compararlo con lo esperado: lo que quedó del cierre anterior más lo que entró y menos lo que salió en efectivo | `cashClosing` |
| Comparación con el posnet | Lo cobrado con medios electrónicos contra el cierre del posnet y lo que entró al banco | `terminalCheck` |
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
| Sin mandar / lo pendiente | Lo que queda guardado en el dispositivo por enviar | `unsent` |
| Tarjeta de la persona / menú de la persona | Quién entró, con sus roles, «Avisar» y «Salir» | `personCard` |
| Mejoras y errores | Donde se mandan y se ven los avisos | `tickets` |
| Manual | La ayuda de la aplicación | `manual` |
| Ambiente | Pruebas o producción | `environment` (`testing` / `production`) |
| Versión nueva | Una versión de la aplicación que ya está en el servidor | `update` |
| Algo salió mal | El aviso de un error inesperado, con la captura y los últimos pasos | `crashReport` |
| Preferencia | Un valor de Configuración que se guarda en el dispositivo, para esa persona | `preference` |
| Animaciones | El movimiento por adorno de la aplicación, que se puede apagar | `animations` |
| Formato de la hora | Cómo se escribe la hora: 24 horas o a. m./p. m. | `timeFormat` (`h24`, `h12`) |
| Fecha | Un día, escrito siempre dd/mm/aaaa («09/12/2026»), en pantalla, en las planillas y en lo impreso | `date` |
| Instalar | Dejar la aplicación con su ícono en el dispositivo | `install` |
| Nombre del dispositivo | Cómo se llama un dispositivo para todos los que lo usan («Compu del mostrador») | `deviceName` |
| Se me perdió | Cortar de un toque un celular propio: sus sesiones, las computadoras que hizo entrar y su huella | `how: 'lost'` (el corte, `cutPhone`) |
| Quitar (una huella) | Sacarle la huella a un celular; si es otro, también se cierran sus sesiones y lo que hizo entrar | `how: 'remove'`; el de la mano, `removeHere` |
| Lo mío | Lo de la persona de la sesión en Configuración: sus dispositivos, sesiones y huellas, sin permiso | `mine`; en la API, `/api/me` |
| Clave del dispositivo | El identificador opaco con que la aplicación nombra a otro dispositivo propio para cortarlo: el de su huella o el de su sesión, nunca el del dispositivo | `deviceKey` (`key`) |
| Recibo | Lo que queda en Configuración después de cortar: qué se cortó, hasta «Listo» | `receipt` |
| Modo (claro / oscuro) | Cómo se ve la aplicación, de día o de noche; se cambia con el botón de sol y luna y queda en el dispositivo | `theme` (`light`, `dark`) |
| Colores / paleta | El juego de colores de la aplicación, que se elige en Configuración y queda en el dispositivo: Lavanda, Arcilla, Acero o Bosque | `palette` (`lavender`, `clay`, `steel`, `forest`) |

## Usuarios y acceso

| Castellano | Qué es | En el código |
|---|---|---|
| Persona / usuario | Quien puede entrar | `user` |
| Autorizar | Dar de alta a alguien con su correo | `authorize` |
| Activar / dar de baja | Dejar entrar o no a alguien | `activate` / `deactivate` |
| Rol | Un grupo de permisos con un nombre | `role` |
| Superadministrador | El rol que tiene todos los permisos, también los dos que el Administrador no tiene: cambiar la clave de la IA y cargar el certificado de ARCA; no se borra y siempre lo tiene alguna persona activa | `superAdministrator` |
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
| Trabajar sin conexión | La opción de un dispositivo, de cada persona, para seguir atendiendo sin internet; en el celular deja además entrar con la huella sin conexión (capítulo 15) | `offlineOption` |
| Entrada sin conexión | Entrar con la huella sin conexión; el servidor la confirma al volver la red | `offline sign-in` (`OfflineSignIn`, `offline_sign_ins`) |
| Último contacto | El último pedido con sesión que el servidor aceptó, del que cuentan las 24 horas | `lastContact` |
| Leer / aprobar / «No soy yo» | Lo que hace el celular con un código de entrada | `read` / `approve` / `cancel` |
| Administración | Los ajustes que fija un Administrador y cumplen todos los dispositivos | `administration` |
| Configuración | Lo que elige cada persona para su dispositivo | `deviceSettings` |
| Última entrada | La última vez que una persona entró, por cualquier camino | `lastSignInAt` |
| Nunca entró | Una persona autorizada que todavía no entró ninguna vez | `neverSignedIn` |
| Cortar un celular | Cerrar las sesiones de una persona en un celular y quitarle la huella ahí, de un toque | `cutPhone` (`lost-phones`) |
| Cerrar todas | Cerrar de una vez las sesiones de una persona | `closeAll` |

## Sin conexión

| Castellano | Qué es | En el código |
|---|---|---|
| Copia | Lo que el dispositivo guarda del catálogo y de los clientes para trabajar sin conexión, sin costos | `localCopy` |
| Hecho sin conexión | Lo que se hizo sin internet y se manda al volver; también la marca que lleva en Quién hizo qué y el tipo de anomalía de lo que el servidor no aplicó | `offlineWork` |
| Envío | Todo lo que un dispositivo manda junto al volver la conexión | `batch` |
| En revisión | Lo hecho sin conexión que el servidor no aplicó y espera que alguien lo acepte o lo rechace | `inReview` |
| Aceptar / rechazar | Aplicar lo que está en revisión, o dejarlo sin efecto | `accept` / `reject` |
| Hora imposible | La anomalía de algo hecho sin conexión cuya hora del reloj es anterior al último contacto o posterior a la llegada; se toma la hora de llegada | `impossibleTime` |
| Hora no confirmada | La hora de algo hecho sin conexión que no se pudo calcular con la del servidor y salió del reloj del dispositivo | `unconfirmedTime` |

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
| Indicador del vínculo | El teléfono de latas, con su color y un texto, que dice el estado del vínculo, en los dos | `pairingIndicator` |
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
| Clave de la IA | La clave de API de Claude, que carga solo el Superadministrador | `aiKey` |
| Uso de la IA | Cada cosa para la que el sistema usa la IA: los lectores, el chat con la IA, los comprobantes de compra, los duplicados y buscar con una foto; cada uno con su interruptor, su gasto y su modelo | `aiUse` |
| Interruptor de la IA | Lo que prende o apaga la IA en Administración: el general, para toda la IA, y uno por cada uso; un uso anda solo con los dos prendidos, y de arranque están todos prendidos | `aiEnabled` (el general), `aiUseEnabled` (el de un uso) |
| Tope de la IA | Lo más que se puede gastar en IA por mes, en dólares, entre todos los usos | `aiMonthlyCap` |
| Anomalía | Algo que el sistema encontró y alguien tiene que mirar | `anomaly` |

## Núcleo y extensiones

| Castellano | Qué es | En el código |
|---|---|---|
| Instalación (de Ferrebress) | El servidor de una ferretería, con su base, su auditoría y sus archivos: una por ferretería | `installation` |
| Núcleo | Lo que tiene toda instalación y no se desinstala. Es solo del negocio: lo del código que no conoce a las capas enchufables es «el centro del código» (ADR-020) | `core` |
| Extensión | Una funcionalidad que se suma al núcleo desde la tienda y se puede quitar; también la versión completa de lo que el núcleo trae simplificado | `extension` |
| Versión simplificada / completa | De un capítulo partido: lo que trae el núcleo, y lo que suma su extensión | `simplified` / `full` |
| Tienda de extensiones | La pantalla donde se ven las extensiones y se instalan o se desinstalan | `extensionStore` |
| Instalar / desinstalar (una extensión) | Sumar una extensión a esta instalación, o quitarla. Se dice siempre con su objeto («instalar una extensión», «instalar Conteos»), nunca «instalar» solo, para no confundirlo con «Instalar en este dispositivo» (`install`), que deja la aplicación con su ícono | `installExtension` / `uninstallExtension` |
| Rol fijo | Uno de los roles que trae el núcleo y que, sin «Usuarios completo», no se cambian: Superadministrador, Administrador y Vendedor | `fixedRole` |
| Vendedor | El rol fijo de quien atiende: vende (también en cuenta corriente), ve las ventas del día, registra devoluciones, cobra cuentas corrientes, mueve el dinero de la caja y la cierra; no anula ventas | `seller` |
| Datos de una extensión | Lo que guardó una extensión, que se conserva al desinstalarla y se borra aparte | `extensionData` |
| Catálogo de Ferrebress | El servicio de Ferrebress en la nube del que cada instalación baja las extensiones | `extensionCatalog` |
| Paquete (de una extensión) | Una versión de una extensión, firmada por Ferrebress, con su código, sus pantallas y los cambios de su base | `extensionPackage` |
| Para vos / Para toda la ferretería | Para quién es una extensión: la instala cada persona solo para sí, o vale para todos | `personal` / `storeWide` |
| Pedido de una extensión | Lo que manda quien no puede instalar una extensión «Para toda la ferretería», para que la instale el administrador | `extensionRequest` |
| Precio de la extensión | Lo que cuesta instalarla; hoy todas son gratis | `extensionPrice` |
| Conectar una IA (MCP) | Que una IA de afuera use las funciones de Ferrebress como la persona que la conectó, por el protocolo MCP | `mcp` |
| Conexión de una IA | La autorización que una persona le da a una IA para usar Ferrebress en su nombre, que se puede cortar | `aiConnection` |
| Herramienta (de la IA) | Cada función de Ferrebress que una IA conectada puede usar | `mcpTool` |
| Vía IA | La marca en Quién hizo qué de lo que hizo una IA por una persona | `viaAi` |
| Confirmación (de la IA) | El sí de la persona, antes de que se haga algo que pidió la IA y que cambia algo | `aiConfirmation` |

## Auditoría, mejoras y procesos

| Castellano | Qué es | En el código |
|---|---|---|
| Auditoría | El registro de cada acción, con quién la hizo. La pestaña donde se consulta se llama «Quién hizo qué» | `auditLog` |
| Hecho por / hecho a | Quién hizo una acción y a quién o a qué se la hizo | `actor` / `target` |
| Intento rechazado | Una acción que el sistema no dejó hacer, y que igual se anota | `rejected` |
| Evento | Una acción registrada | `event` |
| Aviso | Lo que manda una persona para decir que algo anda mal o pedir una mejora | `ticket` |
| Algo anda mal / quiero una mejora | Los dos tipos de aviso | `bug` / `improvement` |
| Nuevo / visto / en el plan / resuelto / no se hace | Los estados de un aviso | `new`, `seen`, `planned`, `resolved`, `declined` |
| Resolver / reabrir | | `resolve` / `reopen` |
| Me frena el trabajo | La marca que pone quien avisa, para que su aviso vaya primero | `blocking` |
| Captura | La imagen de la pantalla que lleva un aviso, con lo sensible tapado | `screenshot` |
| Últimos pasos | Lo último que se tocó antes de avisar, y en qué pantalla | `lastSteps` |
| Error sin aviso | Un error que la persona no avisó: llega solo su código, sin decir quién fue | `silentError` |
| Unir / separar (un aviso) | Marcar un aviso como repetido de otro, que queda como principal, o deshacerlo. No es unir duplicados (`merge`): los dos avisos siguen existiendo | `join` / `split` |
| Proceso | Un proceso del negocio dibujado con sus pasos | `process` |
| Proceso del sistema | Un proceso que viene cargado (vender, cobrar, cerrar la caja), para adaptarlo | `builtInProcess` |
| Paso | | `step` |
| Decisión / respuesta | La caja del dibujo que pregunta algo («¿Hay conexión?») y cada salida suya | `decision` / `outcome` |
| Flecha | Lo que une un paso con el que sigue | `arrow` |
| Vigente / borrador | La versión que vale y la que se está cambiando | `current` / `draft` |
| Publicar / descartar el borrador | Hacer vigente el borrador, o tirarlo | `publish` / `discardDraft` |
