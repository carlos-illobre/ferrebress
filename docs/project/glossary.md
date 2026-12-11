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
| Borrador del lector | Lo que la IA va escribiendo para una lista: sus intentos, lo conversado y el código; si la lista se aplica, pasa a ser un lector | `readerDraft` |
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
| Costo efectivo | El costo de un proveedor con su oferta vigente y, si está en dólares, pasado a pesos: el que se compara para elegir el proveedor en uso | `effectiveCost` |
| Oferta | Un descuento por porcentaje con fecha de fin, de un proveedor, que baja el costo mientras dura | `offer` |
| Oferta grande | La anomalía de una oferta que baja el costo más que el porcentaje «para revisar» | `bigOffer` |
| Precio normal | El precio de venta sin la oferta, el que vuelve cuando termina | `regularSalePrice` |
| Moneda | En qué viene la lista de un proveedor: pesos o dólares | `currency` |
| Cotización (del dólar) | Cuántos pesos vale un dólar: una sola para todo el negocio, con la que un costo en dólares se pasa a pesos | `exchangeRate` |
| Cotización sin actualizar | La anomalía de una cotización que no se cambió en los días que fija Administración | `staleExchangeRate` |
| Pasada del día | Lo que corre al cambiar el día del negocio: termina las ofertas vencidas y vuelve a elegir el proveedor en uso por los costos que se pusieron viejos | `dailyPass` |
| Lista propia | La lista de la ferretería, de donde salen sus productos propios y sus servicios | `ownList` |
| Producto propio | Lo que hace la ferretería y vende como un producto más, con costo, margen y stock | `ownProduct` |
| Servicio | Lo que la ferretería hace y cobra (copiar una llave): sin stock, costo ni margen; su precio es el de la lista propia | `service` |
| Planilla modelo | La planilla vacía, con sus columnas, que se baja para cargar la lista propia | `listTemplate` |
| Combo / componente | Varios productos que se venden juntos a un precio, y cada producto que lo forma | `bundle` / `component` |
| Combo sin precio | La anomalía de un combo con un componente sin precio o dado de baja | `bundleNoPrice` |
| Margen | El porcentaje que se suma al costo | `margin` |
| Precio de venta | Costo más margen, redondeado | `salePrice` |
| Proveedor en uso | El proveedor del que sale el costo de un producto: el más barato, o el que se eligió a mano | `preferredSupplier` |
| Elegido a mano | El proveedor en uso que eligió una persona en lugar del más barato | `manualPreferred` |
| Proveedor de los datos | De un producto unido, el proveedor cuya lista pone la descripción, la marca y el código de barras | `dataSupplier` |
| Causa (de un cambio de precio) | Qué cambió el precio de un producto: una lista, una oferta, la cotización, el redondeo, el proveedor elegido, unir, separar o un costo viejo | `priceChangeCause` |
| Duplicados | Dos productos que son el mismo, vendidos por distintos proveedores | `duplicates` |
| Sugerencia de duplicado | Un par de productos que puede ser el mismo, encontrado por reglas o por Claude, a la espera de que una persona decida | `duplicateSuggestion` |
| Son distintos | Un par de productos que una persona o Claude dijo que no son el mismo: no se vuelve a sugerir | `distinctPair` |
| Principal | De dos productos que se unen, el que queda, con sus datos | `primaryProduct` |
| Equivalencia | Que un producto es el mismo que otro; se anota al unir duplicados | `productEquivalence` |
| Unir / separar | Juntar dos duplicados en uno (dos productos, o dos clientes), o sacar un proveedor de un producto unido | `merge` / `unmerge` |
| Unión pendiente | Una unión durante sus 5 segundos de «Deshacer»: se hace recién cuando vencen | `pendingMerge` |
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
| Ventas del día | Las ventas del día del negocio | `todaySales` |
| Día del negocio | El día calendario en la hora del negocio | `businessDay` |
| Movimiento de dinero | Cada cobro (de la venta, la seña o una diferencia) y cada reintegro de una venta, con su medio; no se cambia, se anula | `payment` (en `sales.payments`) |
| Cola de facturas | Las facturas y notas de crédito que esperan salir a ARCA, en el orden en que se cobraron | `invoiceQueue` |
| CAE | El código con el que ARCA autoriza una factura | `cae` |
| Comprador | Los datos de quien compra que van en la factura (CUIT o DNI, nombre, condición frente al IVA), con o sin cliente | `buyer` |
| Condición frente al IVA | Responsable inscripto, monotributo, exento o consumidor final; decide si la factura es A o B | `vatCondition`; las del negocio: `registered`, `simplified` (Monotributista) y `exempt` |
| Razón social | El nombre fiscal de un CUIT | `legalName` |
| Nombre de fantasía | El nombre que dice el cartel del negocio; sin él, va la razón social | `name` (en `business`) |
| Datos del negocio | La razón social, el nombre de fantasía, el domicilio, la condición frente al IVA, el punto de venta, el teléfono y el logo que llevan la factura y su PDF (06 · R16.2) | `business` (`legalName`, `name`, `address`, `vatCondition`, `pointOfSale`, `phone`, `logo`) |
| Día prometido | El día en que se le dijo al cliente que llega su pedido | `promisedOn` |
| Avisar | Mandarle al cliente que su pedido llegó | `notify` |
| Motivo de No llevó | No había, el precio, no lo tenemos, lo piensa | `reason` (`noStock`, `price`, `notCarried`, `thinking`) |

## Clientes

| Castellano | Qué es | En el código |
|---|---|---|
| Cliente | Quien compra; los importantes tienen cuenta corriente | `customer` |
| Pago | Lo que un cliente paga de su cuenta corriente | `accountPayment` (en `customers.account_payments`; `payment` es el movimiento de dinero de una venta) |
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
| Movimiento de la cuenta | Cada cosa que cambia la cuenta de un cliente: un débito (venta, deuda anterior, uso o reintegro del saldo) o un crédito (pago, reducción de una venta, saldo a favor) | `accountEntry` |
| Imputación | Cuánto de un crédito de la cuenta cancela cada débito | `allocation` |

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
| Imputación | Lo que un pago, una nota de crédito o un saldo a favor le baja a una factura de un proveedor | `allocation` |
| Recepción a medio cargar | Una recepción guardada sin confirmar, que se retoma desde cualquier dispositivo | `goodsReceiptDraft` |
| Lo ya pedido | Lo que está en pedidos a proveedores enviados y todavía no llegó | `onOrder` |
| Lo que había | La versión de una compra antes de su última corrección | `previousVersion` |
| Precio distinto al de la lista | El renglón de una compra cuyo precio pasa el porcentaje contra el costo de la lista del proveedor | `priceDiffers` |
| El total no coincide | La compra cuyo total del comprobante no da con sus renglones | `totalMismatch` |
| La anulación dejó el stock en 0 | Lo que no se pudo restar al anular o corregir una compra porque ya no estaba | `voidZeroedStock` |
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
| Sector | Una parte del local o del depósito que se cuenta junta | `sector` |
| Sin sector | El producto que no tiene sector | `unassigned` |
| Anomalía | Algo que el sistema encontró y alguien tiene que mirar: una diferencia con la realidad o algo que no pudo hacer solo | `anomaly` |
| Revisada / cerrada | La anomalía que alguien marcó como vista, o que dejó de valer sola | `reviewed` / `closed` |
| No inventariado | Lo que se vendió sin stock registrado: el stock queda en cero y se anota como anomalía | `uninventoried` |
| Entró sin contar | Lo que entró por compras a un producto sin contar; se muestra hasta que alguien lo cuenta | `received` / `receivedSince` |
| Los motivos de un ajuste | Contado, rotura, robo o pérdida, uso del local, regalo, fallado, devolución al proveedor y otro | `counted` / `breakage` / `theftOrLoss` / `storeUse` / `gift` / `faulty` / `supplierReturn` / `other` |
| Fallado | Lo que se sacó del stock por roto o defectuoso y espera qué se hace con él | `faulty` |
| Lo cambió / lo pagó el proveedor / se descartó | Las tres formas de cerrar un fallado | `replaced` / `credited` / `discarded` |
| Cierre de un fallado | Lo que se anota al cerrar un fallado, con su forma y su cantidad | `faultyClose` |
| Quién lo apartó | El pedido o el cliente que tiene apartada una cantidad de un producto | `holder` |
| Deshacer | Volver atrás un ajuste en los segundos que siguen | `undo` |
| Sumar / Reemplazar | Lo que se hace con un producto que se vuelve a contar en el mismo conteo | `add` / `replace` |
| Contar escaneando | Contar pasando el código de barras de cada unidad | `scanCount` |
| No se contó / No hay ninguno | Un renglón del conteo que quedó sin cantidad, y uno contado en cero | `skipped` / `none` |
| Diferencia grande en un conteo | La diferencia de un renglón que pasa el porcentaje y la cantidad de Administración, y va a las anomalías | `largeDifference` |
| Conteo abierto hace mucho | El conteo que sigue abierto pasado el tiempo que fija Administración, y va a las anomalías | `openTooLong` |
| Hoja del sector | El PDF con los productos de un sector para contar en papel | `sectorSheet` |
| Último conteo | Cuándo se contó por última vez un producto | `lastCountedAt` |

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
| Movimiento de caja | Un retiro, un gasto, un ingreso o un ajuste de caja | `cashMovement` |
| Corte | El momento en que se toca «Cerrar la caja»: lo de antes es de ese cierre, lo de después, de la caja siguiente | `cut` |
| Caja abierta | Lo que pasó desde el último cierre | `openRegister` |
| Lo que se sacó | El efectivo que se lleva quien cierra: lo contado menos el fondo | `takenOut` |
| Llegó después del cierre | Lo hecho sin conexión que cuenta en una caja ya cerrada | `lateArrival` |
| Medios electrónicos | Débito, crédito, transferencia y QR, que se comparan con el posnet y el banco | `electronicMethods` |
| Período / período anterior / año pasado | Los días que se miran y contra cuáles se comparan | `period` / `previousPeriod` / `lastYear` |
| Resumen en palabras | Las frases de reglas fijas que cuentan los números del período | `summarySentences` |
| Lo que más se vende | El ranking de productos por unidades, por pesos o por ganancia | `ranking` |
| Vendido sin costo | Lo vendido como ítem libre o servicio, que no tiene costo y va aparte en la ganancia | `noCostSales` |
| Retiro del dueño | El retiro de caja que se lleva el dueño; no resta del resultado | `ownerWithdrawal` |
| Gasto propuesto / Este mes no | El gasto de «todos los meses» que se ofrece confirmar, y la respuesta para no cargarlo ese mes | `proposedExpense` / `skipMonth` |
| Cómo va el negocio completo | El permiso que suma las pestañas, el rango, el año pasado, el gráfico, las palabras y las planillas | `full` |

## La aplicación

| Castellano | Qué es | En el código |
|---|---|---|
| Marco | El menú, la luz de conexión y la tarjeta de la persona, alrededor de cada pantalla | `frame` |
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
| Zona horaria del negocio | La zona de la que salen la hora que se muestra y el día del negocio | `businessTimeZone` |
| Tiempo sin uso | Lo que una sesión aguanta sin pedidos al servidor | `sessionIdle` |
| Tope de la sesión | Lo que dura una sesión desde que se entró, aunque se use | `sessionMax` |
| Días del vínculo | Lo que dura un vínculo desde el último espejo | `pairingDays` |
| Clave de la IA | La clave de API de Claude, que carga solo el Superadministrador | `aiKey` |
| Uso de la IA | Cada cosa para la que el sistema usa la IA: los lectores, el chat con la IA, los comprobantes de compra, los duplicados y buscar con una foto; cada uno con su interruptor, su gasto y su modelo | `aiUse` |
| Interruptor de la IA | Lo que prende o apaga la IA en Administración: el general, para toda la IA, y uno por cada uso; un uso anda solo con los dos prendidos, y de arranque están todos prendidos | `aiEnabled` (el general), `aiUseEnabled` (el de un uso) |
| Tope de la IA | Lo más que se puede gastar en IA por mes, en dólares, entre todos los usos | `aiMonthlyCap` |
| Anomalía | Algo que el sistema encontró y alguien tiene que mirar | `anomaly` |

## Extensiones y conectar una IA

| Castellano | Qué es | En el código |
|---|---|---|
| Versión simplificada / completa | De un capítulo partido: lo que tiene cualquiera que use la pantalla, y lo que suma su permiso (02 · R9.2) | `simplified` / `full` |
| Tienda de extensiones | La pantalla donde se verían las extensiones. Fuera de esta etapa (18) | `extensionStore` |
| Conectar una IA (MCP) | Que una IA de afuera use las funciones de Ferrebress como la persona que la conectó, por el protocolo MCP | `mcp` |
| Conexión de una IA | La autorización que una persona le da a una IA para usar Ferrebress en su nombre, que se puede cortar | `aiConnection` |
| Herramienta (de la IA) | Cada función de Ferrebress que una IA conectada puede usar | `mcpTool` |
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
| Unir / separar (un aviso) | Marcar un aviso como repetido de otro, que queda como principal, o deshacerlo. No es unir duplicados (`merge`): los dos avisos siguen existiendo | `join` / `split` |
| Proceso | Un proceso del negocio dibujado con sus pasos | `process` |
| Proceso del sistema | Un proceso que viene cargado (vender, cobrar, cerrar la caja), para adaptarlo | `builtInProcess` |
| Paso | | `step` |
| Decisión / respuesta | La caja del dibujo que pregunta algo («¿Hay conexión?») y cada salida suya | `decision` / `outcome` |
| Flecha | Lo que une un paso con el que sigue | `arrow` |
| Vigente / borrador | La versión que vale y la que se está cambiando | `current` / `draft` |
| Publicar / descartar el borrador | Hacer vigente el borrador, o tirarlo | `publish` / `discardDraft` |

## Más de la aplicación

| Castellano | Qué es | En el código |
|---|---|---|
| Parte del menú | Vender, Caja, Catálogo, Depósito, Negocio o Más | `part` (`sell`, `cashRegister`, `catalog`, `warehouse`, `business`, `more`) |
| Instalación (de Ferrebress) | El servidor de una ferretería: una por ferretería | `installation` |
| Vendedor | El rol fijo de quien atiende: vende (también en cuenta corriente), ve las ventas del día, registra devoluciones, cobra cuentas corrientes, mueve el dinero de la caja y la cierra; no anula ventas | `seller` |
| Redondeo | Llevar el precio calculado para arriba, al múltiplo siguiente del paso | `rounding` |
| Paso del redondeo | El múltiplo al que se redondea: $ 1.000, $ 500… o sin redondeo | `roundingStep` |
| Margen rápido | Uno de los cinco márgenes que se eligen de un toque para un producto | `quickMargin` |
| Núcleo | En esta etapa no hay núcleo aparte: está todo instalado. «Del núcleo» es lo que tiene cualquiera que use esa pantalla, con los permisos que ya pide (02 · R9.3) | `core` |
| Extensión | En esta etapa, un permiso de rol (02 · R9.2): «la extensión X» se lee «el permiso X». No se instala ni se desinstala | `extension` |
| Permiso de extensión | Uno de los permisos que reemplazan a las extensiones: deja ver y usar lo que la extensión agregaba (02 · R9.2) | `featurePermission` |
| Catálogo de Ferrebress | El catálogo de extensiones de Ferrebress, firmadas por Ferrebress. Fuera de esta etapa, con la tienda (18) | `extensionCatalog` |
| Para toda la ferretería | Una extensión que vale para todos, no solo para quien la tiene. Fuera de esta etapa, con la tienda (18) | `storeWide` |
| Precio de la extensión | Lo que cuesta instalarla. Fuera de esta etapa, con la tienda (18) | `extensionPrice` |
| Cabecera de Ferrebress | La cabecera propia de la aplicación en las respuestas | `X-Ferrebress` |
| Rol fijo | Un rol que pone la aplicación y el arranque crea si falta: Superadministrador, Administrador y Vendedor. Se busca por su clave, nunca por el nombre | `fixedRole`; su clave, `key` (`superadmin`, `admin`, `seller`) |
| Para vos | Un permiso que prende algo entero para quien lo tiene, en todos sus dispositivos: Configuración completa, Espejo y Atajos de teclado (02 · R9.5) | `personal` |
| Pestaña fija | La pestaña de una parte que en el celular va al lado de otra parte y nunca a «Más»: Caja, junto a Vender | `pinnedBeside` |
| Lugar con nombre | Un lugar de una pantalla donde otro módulo pone su tarjeta (la ficha del producto, Configuración) | `slot` |
| El ojo | El botón que oculta o muestra los importes sensibles en ese dispositivo, para esa persona | `eye` |
| Importe sensible | Un importe que el ojo tapa: costos, márgenes, ganancia, caja, deudas (00 · R1.13) | `sensitive` |
| Atajo de arranque | La tecla que trae la aplicación para una acción, antes de que la persona la cambie | `defaultKey` |
| Atajo elegido | La tecla que eligió la persona para una acción, guardada en el servidor | `shortcutChoice` |
| Sin tecla | Una acción que se quedó sin atajo porque su tecla la tomó uno elegido (21 · R5.9) | `combo: null` |
| Mapa de atajos | La lista de todas las teclas de la persona, por pantalla, que se imprime | `shortcutMap` |
| Armado | Los archivos donde la ferretería junta lo que registra cada módulo | `assembly` |
| Tope por persona y por día | Lo que puede gastar en IA cada persona en un día del negocio, entre todos sus usos, además del tope del mes (06 · R13.4) | `personDayCap` (el ajuste, `ai.person-day-cap`) |
| Reserva del gasto | Lo que se aparta del tope antes de pedirle algo a la IA, por lo más que puede costar, y se ajusta a lo gastado al volver | `reservation` (`reserved_micro_usd`) |
| Importe tapado | Un importe de Quién hizo qué o de una anomalía que la persona no tiene permiso de ver: llega como una marca y se dibuja «$ •••» (05 · R3.1, R3.2) | `hidden`; el permiso que lo muestra, `shownWith` |
| Dato de alguien de afuera | Un dato personal de un cliente o un proveedor (13 · R12.3): en Quién hizo qué se anota que cambió, sin el valor | `privateFields` |
| Vía IA | La marca de una acción que pidió una IA conectada en nombre de una persona | `via` |
| Clase de documento | Un documento que sale de la aplicación: la factura, el presupuesto, el resumen de cuenta… | `documentKind` |
| Enlace al documento | La dirección que se manda por WhatsApp para abrir un PDF sin sesión, que vence | `documentLink` |
| Aviso sin mandar | Un aviso de Mejoras y errores guardado en el dispositivo, cifrado, hasta que vuelve la conexión | `outbox` |
| Error sin aviso | Un error que la persona no avisó: solo el código, la pantalla, la versión y la hora | `unreportedError` |
| Código del error | El que muestra «Algo salió mal» («E-4F2A»): el mismo error en la misma versión da el mismo código | `errorCode` |
| Acceso directo de Administración | Las tarjetas de arriba de Administración que llevan a Anomalías, IA, IA conectadas, Archivos de listas y Lectores | `adminJump` |
| Conexión de una IA | El permiso que una persona le dio a su IA para usar la aplicación por MCP, con su clave y su vencimiento | `aiConnection` |
| Función para una IA | Lo que una IA conectada puede pedir (buscar un producto, ver un saldo), que registra cada módulo con su permiso | `mcpFunction` |
| Texto de afuera | Lo que escribió una persona y le llega a la IA marcado como dato, no como instrucción | `externalText` |
| Lo que pide la IA | Un cambio que pide una IA conectada y espera que la persona lo confirme (segunda etapa de 19) | `aiRequest` |
| Proceso del sistema | Un proceso que trae la aplicación (vender, cobrar, cerrar la caja, recibir, contar) y se carga solo | `systemProcess` |
| Borrador y vigente (de un proceso) | Lo que se está dibujando, que ve solo el editor, y lo publicado, que ven todos | `draft`, `published` |
| Dibujo (de un proceso) | Los pasos, las decisiones y las flechas de un proceso, con sus roles | `flowGraph` |
| Comando sin conexión | Una cosa hecha sin conexión (una venta, un cobro, un retiro) guardada para mandar, con su identificador y su hora | `offlineCommand` |
| Envío | Lo que manda una persona desde un dispositivo al volver la conexión; «Hecho sin conexión» lo agrupa así | `offlineBatch` |
| Copia | Lo que baja el dispositivo para trabajar sin conexión: los productos, los clientes y lo demás que pone cada capítulo | `offlineCopy`; cada parte, `copyPart`; cada pedazo con su huella, `bucket` |
| Aviso de rechazo | El aviso a quien hizo algo sin conexión que se rechazó o se perdió, que se va con «Entendido» | `offlineNotice` |
| Sin mandar y En revisión | Las marcas de lo propio que todavía no salió y de lo que espera que lo acepten o lo rechacen | `unsent`, `inReview` |
| Hora no confirmada | La hora de algo hecho sin conexión que no se pudo medir con el cronómetro y salió del reloj del dispositivo | `timeUnconfirmed` |
