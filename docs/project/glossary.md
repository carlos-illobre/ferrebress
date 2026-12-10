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
| Ventas del día | Las ventas del día del negocio | `todaySales` |
| Día del negocio | El día calendario en la hora del negocio | `businessDay` |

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

## Lo que viene de Zócalo

Las palabras de la aplicación en general (el marco, usuarios y acceso, sin conexión, el celular y la
computadora, administración, el núcleo y las extensiones, la auditoría, los avisos y los procesos)
están en el [glosario de Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/project/glossary.md), como está en su `main` mientras Zócalo esté en pausa (ADR-025), y valen igual acá. Lo que la ferretería pone en ellas:

| Castellano | Qué es | En el código |
|---|---|---|
| Parte del menú | Vender, Caja, Catálogo, Depósito, Negocio o Más | `part` (`sell`, `cashRegister`, `catalog`, `warehouse`, `business`, `more`) |
| Instalación (de Ferrebress) | El servidor de una ferretería: una por ferretería | `installation` |
| Superadministrador | Tiene además los permisos que suma Ferrebress: cargar el certificado de ARCA | `superAdministrator` |
| Vendedor | El rol fijo de quien atiende: vende (también en cuenta corriente), ve las ventas del día, registra devoluciones, cobra cuentas corrientes, mueve el dinero de la caja y la cierra; no anula ventas | `seller` |
| Redondeo | Llevar el precio calculado para arriba, al múltiplo siguiente del paso | `rounding` |
| Paso del redondeo | El múltiplo al que se redondea: $ 1.000, $ 500… o sin redondeo | `roundingStep` |
| Margen rápido | Uno de los cinco márgenes que se eligen de un toque para un producto | `quickMargin` |
| Usos de la IA de Ferrebress | Los lectores, el chat con la IA, los comprobantes de compra, los duplicados y buscar con una foto | `aiUse` |
| Núcleo | En esta etapa no hay núcleo aparte: está todo instalado. Donde Zócalo dice «del núcleo», es lo que tiene cualquiera que use esa pantalla, con los permisos que ya pide (02 · R9.3) | `core` |
| Extensión | En esta etapa, un permiso de rol (02 · R9.2): «la extensión X» se lee «el permiso X». No se instala ni se desinstala | `extension` |
| Permiso de extensión | Uno de los permisos que reemplazan a las extensiones: deja ver y usar lo que la extensión agregaba (02 · R9.2) | `featurePermission` |
| Catálogo de Ferrebress | El catálogo de extensiones de Ferrebress, firmadas por Ferrebress. Fuera de esta etapa, con la tienda (18) | `extensionCatalog` |
| Para toda la ferretería | Lo que Zócalo llama «Para todo el negocio». Fuera de esta etapa, con la tienda (18) | `storeWide` |
| Precio de la extensión | Lo que cuesta instalarla. Fuera de esta etapa, con la tienda (18) | `extensionPrice` |
| Cabecera de Ferrebress | La cabecera propia de la aplicación en las respuestas | `X-Ferrebress` |
