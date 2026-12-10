# 10 · Vender: reglas

Vender y cobrar en el mostrador, en el celular y en la computadora, y lo que pasa después con cada
venta. **Es el corazón del mostrador:** todo lo de acá se mide contra el cuaderno y la calculadora
(constitución, II). Una venta al contado se arma y se cobra sin tocar nada que el cuaderno no tenga:
producto, cantidad y precio.

**Estado:** reglas y pantallas aprobadas (etapa 1).

El capítulo está partido por tema. Las reglas llevan una sola numeración (R1 a R19) y los escenarios
también (E001 en adelante), en este orden:

| Documento | Qué tiene |
|---|---|
| Este | Vender y cobrar: la pantalla y los permisos (R1), armar la venta (R2), precios, descuentos y redondeo (R3), el cliente (R4), cobrar (R5), el celular y la computadora (R6), combos, productos propios, servicios y dólares (R7), sin conexión (R8), y Quién hizo qué, las anomalías y los ajustes de todo el capítulo (R9) |
| [rules-invoicing.md](rules-invoicing.md) | La factura de ARCA (R10) y el comprobante por WhatsApp o PDF (R11) |
| [rules-after-sale.md](rules-after-sale.md) | «Ventas del día» (R12), anular (R13), corregir (R14), cambios y devoluciones (R15) y el cambio sin la venta (R16) |
| [rules-quotes-orders.md](rules-quotes-orders.md) | Presupuestos (R17), pedidos de clientes (R18) y «No llevó» (R19) |

Las pantallas, por su funcionalidad, están en [screens.md](screens.md).

**Lo que no está acá, y por qué:**

- **No se cargan las ventas viejas del cuaderno:** el sistema arranca con las ventas que se hacen en
  él. La deuda que ya estaba en el cuaderno se carga como «Deuda anterior» del cliente (13).
- **No se da de alta un producto desde la venta:** todo producto sale de una lista (08). Lo que no
  está en el catálogo se vende como ítem libre (R2.8) y queda en una lista para revisar (R2.9).
- **La venta nunca se frena por el stock, por ARCA ni por la conexión:** el sistema avisa, deja
  seguir y revisa después (constitución, IV). Lo que no cierra va a las anomalías (R9.4).
- **No hay comprobante propio:** lo que se le manda al cliente es la factura de ARCA (R11.1). No hay
  talonario en papel ni ticket de otra clase.
- **No se cobra en dólares:** un costo puede venir en dólares, pero se vende y se cobra siempre en
  pesos (R7.9).
- **No hay una caja por persona ni se abre la caja:** hay una sola para todo el local (14).
- **No se regala con una venta de $ 0:** regalar o sacar mercadería es un ajuste de stock con su
  motivo (09).
- **No hay excepción al plazo de cambios:** fuera de plazo y sin falla, no se acepta (R15.2).
- **No hay un permiso aparte para presupuestos ni para pedidos de clientes:** los hace quien tiene
  «Vender».
- **La cuenta corriente, sus pagos y el saldo a favor** son de Clientes (13); **el cierre de caja,**
  de Números del negocio (14); **cuánto hay y los fallados,** de Stock (09); **«Para comprar» y
  recibir la mercadería,** de Compras (11); **lo que se guarda en el dispositivo y cómo se manda,** de
  Sin conexión (15). Acá se dice solo lo que hace la venta con cada uno.
- **Qué va en cada menú «Otras cosas»** (Zócalo 00 · R2.14) y **qué acciones llevan atajo de
  arranque** lo dicen las pantallas ([screens.md](screens.md)); los atajos son del permiso
  «Atajos de teclado» (Zócalo 13; 02 · R9.2), y qué letra lleva cada uno se define con la maqueta. Sin
  él, todo se hace con el mouse (R20.5).

## 1. La pantalla y los permisos

- **R1.1** **Vender es la primera parte del menú** y lo primero que se abre (Zócalo 00 · R1.4), en el
  celular y en la computadora, con las mismas reglas. Sus pantallas: **Vender** (armar y cobrar),
  **Ventas del día** (R12), **Presupuestos** (R17) y **Pedidos de clientes** (R18). Fuera de Vender: **Negocio →
  Lo que no se vendió** (R19) y **Catálogo → Ítems libres** (R2.9).
- **R1.2** **Los permisos de este capítulo,** en el grupo «Vender»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Vender | Armar una venta, cobrarla con cualquier medio que no sea cuenta corriente, dejarla en espera, pasarla a la caja, vender ítems libres, dar de alta rápido un cliente (13), anotar «No llevó», hacer presupuestos y tomar pedidos de clientes, y mandar la factura de una venta propia de hoy. Ver sus propias ventas de hoy, sin totales |
  | Poner precio a mano | Cambiar el precio de un renglón para esa venta, sin tope (R3.2) |
  | Hacer descuentos sobre el tope | Hacer un descuento mayor que el tope de Administración (R3.4) |
  | Vender en cuenta corriente | Cobrar una venta, o parte de ella, con «Cuenta corriente», mientras la deuda del cliente no pase su límite (R5.7) |
  | Vender sobre el límite | Cobrar en cuenta corriente una venta que deja la deuda del cliente por encima de su límite (R5.7) |
  | Ver las ventas del día | Ver todas las ventas de hoy, de todos, con sus totales (R12) |
  | Ver ventas de otros días | Lo mismo, de cualquier día |
  | Anular ventas del día | Anular, corregir y cambiar una venta de hoy (R13 a R15) |
  | Anular ventas de cualquier día | Lo mismo, con una venta de cualquier día |
  | Registrar devoluciones | Recibir una devolución sin que el cliente se lleve otra cosa, con reintegro o saldo a favor (R15) |
  | Aceptar cambios sin la venta | Aceptar un cambio o una devolución sin encontrar la venta (R16) |
  | Ver lo que no se vendió | Ver Negocio → Lo que no se vendió (R19) |

  Como todo permiso nuevo, se le suman solos al rol Administrador (Zócalo 02 · R7.4). «Aceptar cambios sin
  la venta» no se suma solo a ningún otro rol.
- **R1.3** **Unos incluyen a otros** (02 · R7.1): todos incluyen «Vender», menos «Ver lo que no se
  vendió»; «Vender sobre el límite» incluye «Vender en cuenta corriente»; «Ver ventas de otros días»
  incluye «Ver las ventas del día»; «Anular ventas de cualquier día» incluye «Anular ventas del día»
  y «Ver ventas de otros días»; «Anular ventas del día» y «Registrar devoluciones» incluyen «Ver las
  ventas del día». Al tildar uno en un rol, los que incluye se tildan solos.
- **R1.4** **Permisos de otros capítulos que se usan acá:** «Cambiar márgenes» (07) para cambiar el
  margen desde la venta (R3.3); «Cambiar los datos de un producto» (07) para cargarle un código a un
  producto (R2.10) y armar combos (R7.2); «Ver costos» (08) para ver costos y márgenes; «Ver la ganancia» (14), que incluye «Ver costos», para la ganancia del día (R12.3);
  «Cargar listas» (08) para la lista de ítems libres (R2.9); «Cobrar cuentas corrientes» (13) para
  «Cobrar cuenta» (R4.5); «Encargar compras» (11) para pasar a «para comprar» (R19.5); «Cambiar los
  ajustes» (06) para los números de R9.5.
- **R1.5** **Sin «Vender»,** la parte Vender no está en el menú (Zócalo 02 · R7.7). Los precios y el stock
  se siguen viendo en el Catálogo, con solo la sesión (07 · R4.1).
- **R1.6** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada,
  diciendo qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo qué (Zócalo 05
  · R1.2). Lo que llega hecho sin conexión se controla al llegar: lo de quien nunca tuvo el permiso
  se rechaza, y lo de quien lo perdió después de hacerlo queda sin aplicar, para revisar (Zócalo 08 ·
  R8.4).
- **R1.7** **Lo que anda sin conexión,** en un dispositivo con «Trabajar sin conexión» (15): vender,
  cobrar, dejar en espera, anotar «No llevó», anular, corregir, cambiar y vender en cuenta corriente
  (R8). Todo lo demás necesita conexión: sin ella se ve gris lo último que se vio, con «Reintentar»
  (Zócalo 00 · R4.4).
- **R1.8** **Con el celular y la computadora vinculados,** todo se espeja (Zócalo 03 · R6): la venta en
  curso, lo buscado, el cobro a medio cargar y lo abierto encima (R6).
- **R1.9** **La vara es el cuaderno** (constitución, II): el orden de la pantalla es buscar, precio,
  cantidad y cobro; agregar un renglón, cambiar una cantidad y ver el total responden en menos de 100
  ms; el cliente, el descuento y el motivo de cualquier cosa son siempre opcionales; cobrar no pide
  confirmación. Piden confirmación solo anular (R13.2) y los reintegros (R15.6), porque no se
  recuperan con «Deshacer».
- **R1.10** **Los importes** van con «$» y los decimales del paso del redondeo (00 · R8.2); las
  cantidades, siempre con su unidad (00 · R8.3). Todo número calculado (el total, el redondeo, un
  recargo, lo que se devuelve) deja ver su cuenta con los números de origen (Zócalo 00 · R8.1).

## 2. Armar la venta

- **R2.1** **Se busca como en el catálogo** (07 · R3): por palabras, por código o leyendo el código
  con la cámara (R6.3). Cada resultado muestra la descripción, la marca, el precio de venta, la
  cantidad en stock con su unidad y sus marcas («sin contar», «N apartados», «stock bajo») y el
  sector, si tiene (09).
- **R2.2** **Elegir un resultado lo agrega como renglón,** con cantidad 1, y deja el buscador listo
  para el siguiente. Agregar un producto que ya está en la venta suma 1 a su renglón; no crea otro.
- **R2.3** **Un renglón muestra** la descripción, la cantidad con su unidad, el precio de una unidad
  y el importe (R3.1), más lo que avise (R2.5 a R2.7). Con «Ver costos», el costo y el margen de
  cada renglón se ven u ocultan con el ojo de arriba, el mismo de toda la aplicación (Zócalo 00 ·
  R1.13; 00 · R1.13), para que no los vea el cliente del otro lado del mostrador: Vender no tiene un
  control propio. El precio, los renglones y el total de la venta en curso se ven siempre. La cantidad y el precio se cambian en el renglón; un renglón se quita con un toque (con
  «Atajos de teclado», también con una tecla), con «Deshacer».
- **R2.4** **Las cantidades:** mayores que cero. Por unidad («un.»), enteras; en kg, hasta dos
  decimales; en m y en L, hasta uno. Una cantidad que no vale no se guarda y se dice en el lugar por
  qué.
- **R2.5** **Vender más de lo que hay no se frena:** el renglón lo avisa («Hay 3 un.») y se cobra
  igual. Al cobrar, el stock queda en 0 y la diferencia va a la anomalía «no inventariado» (09). Un
  producto «sin contar» no avisa ni genera la anomalía (09). El aviso cuenta solo lo que no está
  apartado; lo apartado para un pedido (R18.6) se puede vender, con su aviso («2 están apartadas
  para un pedido»), y si no queda para el pedido, el pedido vuelve a «Pendiente» o a «Llegó en
  parte» (R18.7).
- **R2.6** **Un producto dado de baja que todavía tiene stock** aparece al buscar y se vende con su
  último precio, con el aviso «Dado de baja: último precio». Cuando su stock llega a 0 deja de
  aparecer (07 · R1.6, 09).
- **R2.7** **Un producto sin precio** (sin margen o sin costo, 07 · R2.4) se agrega igual y el
  renglón pide el precio: con «Poner precio a mano» se lo tipea (R3.2); con «Cambiar márgenes» se le
  elige el margen (R3.3), si tiene costo. Sin ninguno de los dos, el renglón dice que hace falta
  alguien que le ponga precio, y la venta no se puede cobrar con ese renglón adentro.
- **R2.8** **El ítem libre:** lo que no está en el catálogo se vende con una descripción y un precio
  tipeados, los dos obligatorios, y su cantidad (entera, de arranque 1). Lo vende cualquiera con
  «Vender», sin «Poner precio a mano». Su IVA es 21 % de arranque y se cambia en el renglón (10,5 % o
  27 %). No mueve stock, no tiene costo y su precio no se redondea por unidad (R3.8).
- **R2.9** **Catálogo → Ítems libres** junta cada ítem libre vendido: la descripción, la cantidad, el
  precio, quién lo vendió y cuándo. La ve quien tiene «Cargar listas» (08), que de cada uno anota a
  qué producto del catálogo corresponde o lo marca «Revisado»; los dos lo sacan de la lista de
  pendientes. Uno ya revisado vuelve a la lista de pendientes con «Volver a revisar». Anotar el
  producto no cambia la venta ni mueve stock: sirve para saber qué falta en las listas. Necesita
  conexión.
- **R2.10** **Un código leído que no es de ningún producto** no frena la venta: avisa «Ese código no
  es de ningún producto» y ofrece «Vender como ítem libre» (R2.8) y, con «Cambiar los datos de un
  producto», «Cargárselo a un producto» (07 · R7.5), que lo busca, le guarda el código y lo agrega a
  la venta. Sin hacer nada, el aviso se cierra y se sigue leyendo.
- **R2.11** **Ventas en espera:** una venta a medio armar se deja en espera, para atender a otro
  cliente, y se retoma con un toque (con «Atajos de teclado», también con una tecla). Cuántas a la vez por dispositivo lo fija
  Administración (R9.5); de arranque, 5. Llegado el tope, no se puede dejar otra en espera y se dice
  por qué. Cada una muestra cuándo se dejó, quién la dejó, su cliente si tiene, cuántos renglones y
  su total. Son del dispositivo: las ve y las retoma quien lo usa con «Vender».
- **R2.12** **Una venta en espera no es una venta:** no mueve stock, no se factura, no figura en
  «Ventas del día» y el cierre de caja no la cuenta (14). Sigue en espera hasta que se cobra o se
  vacía, también de un día para el otro. Al retomarla, los precios calculados son los de ese momento:
  si alguno cambió, el renglón muestra el precio que tenía y el nuevo antes de cobrar. El precio a
  mano y el del ítem libre quedan como se tipearon.
- **R2.13** **Vaciar la venta** quita todos sus renglones, el cliente y los descuentos, con
  «Deshacer». No anota nada: ni en Quién hizo qué ni en «No llevó» (R19.1).
- **R2.14** **Una venta sin renglones o con total $ 0 no se puede cobrar,** y se dice por qué. Ningún
  renglón queda con importe negativo: un descuento no puede superar lo que descuenta.
- **R2.15** **Un servicio y un combo** se buscan y se agregan como cualquier producto (R7).
- **R2.16** **Buscar con una foto** (07 · R15): en el celular, también desde Vender, con un botón al
  lado de la caja de búsqueda, como en Productos (07 · pantalla 7), se le saca una foto a la pieza y
  las palabras con que se la describe van al buscador de la venta. No pide un permiso propio,
  necesita conexión y nunca frena: siempre se puede tipear. En la computadora, la foto la saca el
  celular vinculado; sin celular vinculado, la cámara se ve con «Vinculá el celular» (07 · R15.1).
  Sin clave de la IA, con el tope alcanzado, con «Buscar con una foto» apagado en Administración o
  con toda la IA apagada, el botón se ve apagado, dice el motivo («La IA está apagada», si es eso)
  y se busca tipeando (06 · R13.7; 07 · R15.3).
- **R2.17** **Un precio que cambia mientras se arma una venta con conexión** (una lista aplicada, un
  margen o la cotización): antes de cobrar, el renglón muestra el precio que tenía y el nuevo, como al
  retomar una venta en espera (R2.12), y se cobra el nuevo: nunca se cobra un precio que nadie vio.
  El precio a mano y el del ítem libre quedan como se tipearon. Sin conexión vale R8.4.

## 3. Precios, descuentos y redondeo

- **R3.1** **El precio de un renglón** es el precio de venta del producto (07 · R2.2), que ya viene
  redondeado por unidad (06 · R3.1). **El importe del renglón es exacto:** cantidad × precio, sin
  redondear. Con clavos a $ 4.000 el kg, 0,35 kg son $ 1.400.
- **R3.2** **El precio a mano:** quien tiene «Poner precio a mano» cambia el precio de un renglón
  para esa venta, sin tope, hacia arriba o hacia abajo. No cambia el precio del producto y no se
  redondea por unidad (06 · R3.3). El renglón muestra que el precio es a mano, con el precio
  calculado al lado, y se puede volver a él. Si queda por debajo del costo, el renglón lo avisa
  («Por debajo del costo») sin frenar y sin mostrar el costo a quien no tiene «Ver costos», y al
  cobrar va a las anomalías (R9.4).
- **R3.3** **El margen desde la venta:** quien tiene «Cambiar márgenes» (07 · R2.7) le cambia el
  margen a un producto desde su renglón, con los márgenes rápidos o un porcentaje (07 · R2.1). Queda
  guardado en el producto, como si se cambiara en su ficha, y el renglón toma el precio nuevo. Sin
  ese permiso, solo queda el precio a mano. Necesita conexión.
- **R3.4** **Los descuentos de la venta:** un porcentaje sobre un renglón o sobre el total, mayor que
  0 y menor que 100, con hasta dos decimales. Lo hace cualquiera con «Vender» hasta el tope que fija
  Administración (R9.5); por encima del tope hace falta «Hacer descuentos sobre el tope». Sin ese
  permiso, un porcentaje mayor que el tope no se guarda, y se dice cuál es el tope. Un descuento
  sobre el tope lleva su tipo propio en Quién hizo qué (R9.2).
- **R3.5** **Cómo se ve un descuento:** el de un renglón, debajo de ese renglón, con su porcentaje y
  su importe; el del total, como un renglón aparte («Descuento 10 %  − $ 2.000»). En la factura va
  como dice R10.11.
- **R3.6** **El descuento del cliente** (13): al elegir un cliente que tiene un porcentaje en su
  ficha, baja solo los precios calculados; no toca el precio a mano, el ítem libre ni el servicio.
  Cada renglón muestra el precio de siempre y el del cliente. Un descuento de la venta (R3.4) se
  aplica después, uno sobre otro: con 8 % del cliente y 10 % de la venta, un precio de $ 10.000
  queda en $ 9.200 y después en $ 8.280. Para el tope cuenta solo el de la venta. Al sacar el
  cliente, los precios vuelven.
- **R3.7** **La cuenta del total,** en este orden: la suma de los importes de los renglones, con sus
  descuentos; menos el descuento sobre el total; más o menos el recargo o descuento por medio de pago
  (R5.5); y al final, el redondeo (R3.8). Cada paso se ve como un renglón aparte, con su nombre y su
  importe.
- **R3.8** **El redondeo:** el total se redondea una sola vez, para arriba, al múltiplo del paso de
  Administración (06 · R3), y la diferencia se ve en un renglón «Redondeo». Un total que ya es
  múltiplo no lleva ese renglón. Vale igual con cualquier medio de pago, también débito, crédito,
  transferencia y cuenta corriente. Hay dos casos. **Sin recargo por medio de pago** (sin nada, o
  con un descuento por medio de pago), lo que no sale de un precio calculado no se redondea (06 ·
  R3.3): los renglones con precio a mano, los ítems libres y los servicios (R7.7), con su parte de
  los descuentos, se cobran exactos, y se redondea solo el resto. **Con un recargo por medio de pago
  o por cuotas** (R5.5, R5.6), se redondea todo lo que se cobra, también esos renglones: el total
  cobrado con recargo siempre es múltiplo del paso. Si se paga con varios medios y alguno tiene
  recargo, vale este segundo caso, aunque otro tenga descuento. Con el paso de $ 1.000: clavos por $
  1.400 se cobran $ 2.000, con «Redondeo $ 600»; un renglón con precio a mano de $ 1.250 se cobra $
  1.250; los dos juntos, $ 3.250. Un servicio de $ 101.000 con Débito al 5 % son $ 106.050, y se
  cobran $ 107.000, con «Redondeo $ 950». Un servicio de $ 3.500 con Efectivo al − 10 % se cobra $
  3.150.
- **R3.9** **Lo que se guarda de cada renglón al cobrar:** la descripción, la cantidad, la unidad, el
  precio cobrado, si fue a mano o con descuento, el IVA y el costo de ese momento, del que sale la
  ganancia (14). Un cambio posterior del producto no cambia la venta.

## 4. El cliente en la venta

- **R4.1** **El cliente es opcional.** Se elige desde la venta entre los guardados, buscando por
  nombre, teléfono o CUIT mientras se escribe. Quien vende ve de cada uno el nombre, el teléfono y el
  saldo (lo que debe o lo que tiene a favor), y nada más (13).
- **R4.2** **El alta rápida:** si no está, se lo da de alta desde la venta con nombre y teléfono; el
  nombre es obligatorio y el teléfono puede quedar vacío (13 · R3.1). La hace cualquiera con «Vender». Si ya hay un cliente con ese nombre o ese
  teléfono, avisa y deja elegirlo o seguir (13).
- **R4.3** **Al elegirlo** se aplica su descuento (R3.6) y se ven sus avisos: «Cuenta atrasada», si
  lo está (13); cuánto le queda antes de su límite, si tiene cuenta corriente; y su saldo a favor, si
  tiene. Ningún aviso frena la venta.
- **R4.4** **Hace falta un cliente** solo para cobrar con «Cuenta corriente» (R5.7) o con «Saldo a
  favor» (R5.8), y para dejar un saldo a favor (R15.9). Una factura A pide el CUIT, y con él el
  cliente queda guardado (R10.4).
- **R4.5** **«Cobrar cuenta»:** desde Vender, con un cliente elegido que tiene deuda, quien tiene
  «Cobrar cuentas corrientes» le cobra un pago de su cuenta, con las reglas de Clientes (13). No es
  una venta: no lleva renglones ni recargos.
- **R4.6** **Un cliente dado de baja** no aparece al buscar; a uno dado de baja no se le vende en
  cuenta corriente (13).

## 5. Cobrar

- **R5.1** **Los medios de pago:** Efectivo, Débito, Crédito, Transferencia o QR, y Cuenta
  corriente. Con un cliente que tiene saldo, además, «Saldo a favor» (R5.8).
- **R5.2** **Al abrir el cobro** se propone Efectivo por todo el total: una venta al contado se
  cobra sin elegir nada. Elegir otro medio lo cambia por ese.
- **R5.3** **Una venta se puede pagar con varios medios.** Se carga el importe de cada uno y se ve lo
  que falta mientras tanto; el último medio que se agrega propone lo que falta. No se puede cobrar
  hasta que lo cargado cubra el total exacto: ni de menos, ni de más (salvo «Paga con», R5.4).
- **R5.4** **El vuelto:** con Efectivo hay una caja opcional «Paga con», que muestra el vuelto. Nunca
  es obligatoria. Un «Paga con» menor que lo que se cobra en efectivo no vale, y se dice. A la caja
  entra lo cobrado en efectivo, no lo que se anotó en «Paga con».
- **R5.5** **Recargo o descuento por medio de pago:** cada medio tiene su porcentaje en
  Administración (R9.5), positivo (recargo) o negativo (descuento); de arranque, 0. Se aplica sobre
  el total y se ve como un renglón («Recargo Débito 5 % $ 1.000»). Con varios medios, el de cada uno
  se aplica sobre la parte que se paga con él. «Saldo a favor» no tiene. Con un recargo, el total se
  redondea entero al paso, así lo cobrado siempre es redondo; con un descuento se redondea como sin
  recargo, y lo escrito a mano queda exacto (R3.8). Con varios medios el redondeo sigue siendo uno
  solo, sobre el total con todos los recargos y descuentos: no lleva recargo, y lo cubre el medio
  que paga lo que falta (R5.3). Si alguno de los medios tiene recargo, se redondea todo el total.
- **R5.6** **Crédito en cuotas:** con Crédito se anota cuántas cuotas, de la lista de Administración
  (R9.5), donde cada cantidad tiene su recargo; el recargo de Crédito es el de la cantidad elegida,
  y con ese recargo el total se redondea entero (R5.5). De arranque se propone una cuota.
- **R5.7** **Cuenta corriente:** pide «Vender en cuenta corriente» y un cliente con la cuenta
  habilitada (13). Lo cobrado así suma a su deuda y no entra en la caja (14). Si con esta venta la
  deuda pasa su límite, hace falta «Vender sobre el límite»: con él avisa cuánto se pasa sin frenar,
  va a las anomalías (13 · R12.2) y lleva su tipo propio en Quién hizo qué (R9.2); sin él, no se
  puede cobrar en cuenta corriente más que lo que le queda hasta el límite, y se dice cuánto es.
  Venderle a un cliente atrasado avisa sin frenar (13). Sin el permiso, sin cliente o con un cliente
  sin la cuenta habilitada, el medio no se puede elegir y dice siempre el motivo, corto, en tres o
  cuatro palabras («Falta el permiso», «Elegí un cliente», «Cuenta no habilitada»); el detalle (qué
  permiso falta, cómo se habilita la cuenta) está en la ayuda del medio.
- **R5.8** **Saldo a favor:** aparece como un medio más solo si el cliente elegido tiene saldo (13).
  Se usa hasta lo que tiene y hasta el total, se combina con los otros medios y no entra en la caja
  (14). Un cliente tiene deuda o saldo a favor, nunca los dos: el saldo se aplica solo a la deuda
  (13).
- **R5.9** **Los datos para la factura** se piden en el cobro, solo cuando hacen falta: el CUIT para
  una factura A y el DNI cuando el total pasa el monto de ARCA (R10.3 y R10.4).
- **R5.10** **Al cobrar,** la venta queda registrada con su hora y quién la cobró (la persona de la
  sesión); baja el stock de cada producto (09); lo cobrado en efectivo entra en la caja (14); la
  factura se emite de fondo (R10.2); y la pantalla queda vacía, lista para la venta siguiente, con un
  resumen de la que se acaba de cobrar: el total, el vuelto si hubo, el estado de su factura y
  «Mandar la factura» (R11).
- **R5.11** **Una venta se cobra una sola vez:** tocar dos veces, repetir el envío o cobrarla desde
  los dos dispositivos no la duplica (constitución, IV).
- **R5.12** **La caja** (14) es una sola para todo el local y no se abre. Cerrarla no frena nada:
  una venta cobrada después del cierre va a la caja siguiente.
- **R5.13** **El cobro de una cuenta corriente** (R4.5) entra en la caja del día con su medio (13,
  14) y en «Ventas del día» aparece aparte (R12.2).

## 6. El celular y la computadora

- **R6.1** **Vinculados, los dos muestran la misma venta** (Zócalo 03 · R6): lo que se agrega, se cambia o
  se carga en el cobro en uno se ve en el otro.
- **R6.2** **Se cobra desde cualquiera de los dos, una sola vez:** el otro muestra «Cobrada» con el
  resumen (R5.10) y queda vacío.
- **R6.3** **El celular como lector en la venta:** la cámara sigue leyendo hasta que se la cierra.
  Cada código leído va a la venta (agrega el producto o suma 1 a su renglón, R2.2) y el celular suena
  o vibra. En el resto de la aplicación lee uno y se cierra (Zócalo 03 · R9.2). La caja para tipear el
  código sigue estando (Zócalo 03 · R9.3), y la cámara se apaga sola como siempre (Zócalo 03 · R9.2).
- **R6.4** **La computadora lee con el celular vinculado** (Zócalo 03 · R9.5), también de corrido: cada
  código que lee el celular cae en la venta de los dos.
- **R6.5** **«Pasar a la caja»:** una venta armada en un celular se manda a la computadora del
  mostrador, donde queda en espera aunque la esté usando otra persona. Si hay más de una computadora
  con Vender abierto, se elige a cuál, por su nombre (Zócalo 04 · R9); si hay una sola, va a esa sin preguntar.
  En el celular la venta queda vacía. En la computadora aparece entre las ventas en espera, con
  quién la pasó y cuándo, y no cuenta para el tope de R2.11. La cobra quien esté en la computadora,
  con sus propios permisos. Necesita conexión.
- **R6.6** **Si dos personas cobran a la vez la misma venta pasada a la caja,** cobra la primera; la
  segunda ve quién ya la cobró y a qué hora, y no se cobra dos veces. Lo mismo si una la vacía
  mientras la otra la cobra: vale lo primero que llega.
- **R6.7** **Una venta pasada a la caja que nadie cobra** sigue en espera hasta que se cobra o se
  vacía (R2.12). Quien la pasó la ve como «Pasada a la caja» hasta entonces.
- **R6.8** **El lector de mostrador (por USB):** escribe el código en la búsqueda de la venta y aprieta
  Enter; la búsqueda es un formulario que se manda con Enter, como cualquiera del navegador, así que
  agrega el producto (o suma 1 a su renglón, R2.2) con o sin «Atajos de teclado», y el cursor vuelve
  a la búsqueda para la lectura siguiente (Zócalo 03 · R9.9; 07 · R7.6).

## 7. Combos, productos propios, servicios y dólares

- **R7.1** **Un combo** es un producto con su código que, al venderse, descuenta el stock de sus
  componentes. No tiene stock propio: el aviso de que no alcanza (R2.5) mira cada componente.
- **R7.2** **Lo arma en el Catálogo** quien tiene «Cambiar los datos de un producto» (07) y
  «Productos propios y combos» (R20.2), los dos: le pone
  una descripción, elige los componentes (productos del catálogo que no sean combos) con la cantidad
  de cada uno, y su porcentaje de descuento. El sistema le da un código propio y se le puede cargar
  un código de barras (07 · R7.2). Necesita conexión.
- **R7.3** **El precio de un combo** es la suma de los precios de venta de sus componentes, cada uno
  por su cantidad, menos el porcentaje de descuento del combo (de 0 a menos de 100, con hasta dos
  decimales), redondeado para arriba al paso como todo precio calculado (06 · R3.1). Se actualiza
  solo cuando cambia el precio de un componente. «Así se calcula» muestra la cuenta (Zócalo 00 · R8.1).
  **Su IVA:** cada parte del precio lleva el IVA de su componente, prorrateado según lo que pesa cada
  componente en la suma; una canilla al 21 % y un flexible al 10,5 % salen así en la factura.
- **R7.4** **Si un componente queda sin precio o se da de baja,** el combo queda «sin precio» hasta
  que alguien lo corrija (cambiando el componente o poniéndole precio), y va a las anomalías (R9.4).
  Un combo «sin precio» se vende como cualquier producto sin precio (R2.7).
- **R7.5** **En la venta,** el combo es un solo renglón, con su precio, y se puede abrir para ver sus
  componentes. Al cobrar baja el stock de cada componente por su cantidad. Cómo se devuelve, en
  R15.11.
- **R7.6** **Los productos propios y los servicios** (copiar una llave, cortar un caño) salen de la
  «lista propia» de la ferretería: una planilla que se sube como la de cualquier proveedor (08). Un
  producto propio se vende como cualquier otro.
- **R7.7** **Un servicio** se marca como tal en la lista propia (08 · R14). No tiene stock: no
  muestra cantidad, nunca avisa que no alcanza y nunca va a «no inventariado». Su precio de venta se
  carga directo en la lista, sin costo ni margen, y no se redondea, ni por unidad ni en el total de
  la venta: se trata como el precio a mano (R3.8). Su IVA es 21 % de arranque. Se devuelve como un
  ítem libre, sin mover stock (R15.10).
- **R7.8** **En la ganancia,** lo vendido sin costo (ítems libres y servicios) va aparte, como «sin
  costo» (14).
- **R7.9** **Dólares:** un costo puede llegar en dólares desde la lista de su proveedor. Se pasa a
  pesos con la cotización y desde ahí sigue la cuenta de siempre (07 · R2.2). Se vende y se cobra
  siempre en pesos: en la venta no se ve nada en dólares.
- **R7.10** **La cotización** es de Listas de precios (08 · R15), que es donde se define: una sola
  para todo el negocio, la carga quien tiene «Cambiar los ajustes» viendo antes cuántos precios
  cambian, y sin ninguna cargada lo que viene en dólares dice «sin precio» y su lista no se aplica
  (08 · R15.4). Acá solo cuenta que la venta usa el precio en pesos que resulta. Los escenarios E102
  a E108 se prueban con ese capítulo.
- **R7.11** **Que una lista viene en dólares** se marca en «Cómo cobra» del proveedor (08 · R3.2); si
  la planilla trae la moneda en cada fila, se respeta la de la fila.
- **R7.12** **Cada cambio de cotización** va a Quién hizo qué, y «Así se calcula» de un producto con
  costo en dólares muestra el costo en dólares y la cotización usada (08 · R15). Si no se cambia en
  los días de su ajuste, queda la anomalía «Cotización sin actualizar» (08 · R15.9, R16.2).
- **R7.13** **Si un componente de un combo se une con otro producto** (07 · R12.8), el combo pasa a
  llevar el producto unido, sin que nadie haga nada.

## 8. Sin conexión

Vale en un dispositivo con «Trabajar sin conexión» prendido (15). Lo que se guarda en el
dispositivo, cómo va cifrado y cómo se manda es de ese capítulo; acá, lo que cambia al vender.

- **R8.1** **Sin conexión se puede** vender, cobrar con cualquier medio (también en cuenta
  corriente), dejar en espera, anotar «No llevó» (R19.6), y anular, corregir y cambiar una venta que
  el dispositivo tiene: las propias sin mandar y las que ya había visto. También el alta rápida de
  un cliente y «Cobrar cuenta» (13).
- **R8.2** **Se busca en la copia del catálogo** que guarda el dispositivo: descripción, código,
  precio y el stock de ese momento, sin costos (15). La pantalla dice de cuándo es la copia. Sin
  costos no hay aviso de «por debajo del costo» ni se ven márgenes: eso lo revisa el servidor al
  volver (R8.4).
- **R8.3** **Los clientes** se eligen de la copia (15), con su último saldo conocido y la hora de
  ese saldo. El límite de cuenta corriente se controla con ese saldo (R5.7); si al llegar la deuda
  quedó sobre el límite, va a las anomalías (13 · R12.2).
- **R8.4** **Una venta hecha sin conexión se acepta con el precio cobrado.** Va a las anomalías solo
  si la diferencia con el precio del servidor pasa el porcentaje que fija Administración (R9.5), o
  si quedó por debajo del costo.
- **R8.5** **El tope de horas:** se puede vender sin conexión hasta las horas desde el último
  contacto con el servidor que fija Administración; es el mismo ajuste que para entrar sin conexión
  (Zócalo 06 · R11.1), de arranque 24. Pasado eso, solo se ve: no se puede cobrar ni cambiar nada, y se
  dice que hay que buscar conexión.
- **R8.6** **Necesitan conexión:** cambiar un margen (R3.3), buscar con una foto (R2.16), «Pasar a
  la caja» (R6.5), una devolución sin llevarse otra cosa (R15), el cambio sin la venta (R16), los
  presupuestos (R17), los pedidos de clientes (R18), mirar «Lo que no se vendió» (R19.4), mandar la
  factura (R11), traer los datos del padrón (R10.4) y «Ventas del día» de los demás (R12.9).
- **R8.7** **Al volver la conexión,** lo hecho sale solo, en el orden en que se hizo, y el servidor
  lo revisa (Zócalo 08 · R8): lo que pasa se aplica tal cual y se factura con la fecha de la venta (R10.8);
  lo que no pasa va a las anomalías, como «Hecho sin conexión», donde lo acepta o lo rechaza quien
  tiene «Revisar las anomalías», nunca quien lo hizo (Zócalo 08 · R11.4). Un precio distinto, por debajo
  del costo o una deuda sobre el límite no frenan: la venta se aplica y suma su anomalía (R8.4).
  Quien hizo algo que se rechazó ve, la próxima vez que abre la aplicación, un aviso que no se va
  solo, con qué fue, por qué no pasó y qué hizo el sistema.
- **R8.8** **Lo propio sin mandar** se ve en «Ventas del día» con la marca «Sin mandar» (R12.9), y la
  luz de conexión dice cuánto hay por enviar (Zócalo 00 · R4.1).
- **R8.9** **Una venta hecha sin conexión que llega después del cierre de caja de su día** cuenta en
  su día: ese cierre queda marcado «con ventas que llegaron después» y la diferencia va a las
  anomalías (14 · R7.4). Lo mismo un cobro de cuenta corriente hecho sin conexión (14 · R7.7).
- **R8.10** **En un dispositivo sin «Trabajar sin conexión»,** sin conexión Vender se ve gris y no
  deja cobrar (Zócalo 00 · R4.4). La venta que se estaba armando no se pierde: sigue ahí cuando vuelve.
- **R8.11** **La hora de lo hecho sin conexión** es la del servidor (constitución, VI): la de la
  última conexión más el tiempo que midió el dispositivo desde entonces, que no depende del reloj
  que la persona puede cambiar (15). Con esa hora se decide en qué día y en qué caja cuenta la
  venta, y qué fecha lleva su factura.

## 9. Quién hizo qué, las anomalías y los ajustes

- **R9.1** **A Quién hizo qué** (Zócalo 05 · R1.1) va **una acción por venta,** con el total, los medios con
  sus importes, el cliente y la factura. Al abrirla se ve cada renglón con su cantidad y su precio, y
  si fue a mano o con descuento, y lo que movió del stock (09). Lo mismo, una acción cada uno, para:
  el cobro de una cuenta corriente, una anulación, una corrección (con lo anterior y lo nuevo), un
  cambio, una devolución, un reintegro marcado «hecho», un presupuesto (armado y convertido), un
  pedido de cliente (tomado, llegado, avisado, cancelado, sin retirar y retirado), cada «No llevó»,
  cada factura enviada o reenviada (con el teléfono), un ítem libre revisado, una venta pasada a la
  caja, un combo armado o cambiado, y un cambio de cotización (R7.12).
- **R9.2** **Llevan su tipo propio,** para filtrarlos: el precio a mano por debajo del costo, el
  descuento sobre el tope, pasarse del límite de cuenta corriente y el cambio sin la venta.
- **R9.3** **No se anota** lo que no quedó guardado (Zócalo 05 · R1.4): buscar, armar, dejar en espera,
  retomar o vaciar una venta. Lo hecho sin conexión lleva esa marca, con su hora (R8.11) y la de
  llegada (15).
- **R9.4** **Las anomalías de este capítulo** (Zócalo 06 · R9):

  | Anomalía | Cuándo | Cómo se cierra |
  |---|---|---|
  | Precio a mano por debajo del costo | Al cobrar una venta con un renglón así (R3.2) | Se marca revisada |
  | Factura sin emitir | Una factura o nota de crédito lleva pendiente más que el plazo, o ARCA la rechazó; con el motivo (R10.7) | Sola, cuando se emite |
  | Datos de factura sin verificar | Los datos de una factura A tipeados sin conexión no coinciden con el padrón (R10.5) | Sola, cuando la factura se emite |
  | Cambio sin la venta | Cada cambio o devolución aceptado sin encontrar la venta (R16.4) | Se marca revisada |
  | Combo sin precio | Un componente quedó sin precio o dado de baja (R7.4) | Sola, cuando el combo vuelve a tener precio |
  | Precio distinto sin conexión | Una venta hecha sin conexión con un precio que difiere del servidor más del porcentaje, o por debajo del costo (R8.4) | Se marca revisada |
  | Falta el monto para pedir el DNI | El monto desde el que ARCA exige identificar al comprador no está cargado en Administración (R10.3) | Sola, cuando se carga |

  Además, la venta genera anomalías que son de otros capítulos: «Cotización sin actualizar» (08 · R16.2), «no inventariado» (09), pasarse del
  límite de cuenta corriente y el posible cliente duplicado (13), el cierre «con ventas que llegaron
  después» (14) y «Hecho sin conexión» (15).
- **R9.5** **Los números que este capítulo suma a Administración** (constitución, XIII), en un grupo
  «Vender» y otro «Factura». Los cambia quien tiene «Cambiar los ajustes» (Zócalo 06 · R1.4), con las reglas
  de cualquier ajuste (Zócalo 06 · R2). El rango de cada uno está en Administración (06 · R15.1, R16.1):

  | Ajuste | Qué fija | De arranque |
  |---|---|---|
  | Tope de descuento | Hasta qué porcentaje descuenta cualquiera con «Vender» (R3.4) | 10 % |
  | Ventas en espera | Cuántas a la vez por dispositivo (R2.11) | 5 |
  | Recargo o descuento por medio | Un porcentaje para Efectivo, Débito, Transferencia o QR y Cuenta corriente (R5.5) | 0 % cada uno |
  | Cuotas de Crédito | La lista de cantidades de cuotas, cada una con su recargo (R5.6) | 1, 3 y 6 cuotas, con 0 % cada una |
  | Vigencia de los presupuestos | Los días que vale un presupuesto, y el precio de un pedido (R17.3, R18.5) | 7 días |
  | Días para retirar un pedido de cliente | Desde el aviso hasta «Sin retirar» (R18.10) | 30 días |
  | Plazo de cambios y devoluciones | Los días desde la venta (R15.2) | 15 días |
  | Garantía de lo fallado | Los meses en que se acepta algo fallado (R15.3) | 6 meses |
  | Diferencia de precio sin conexión | El porcentaje desde el que va a las anomalías (R8.4) | 10 % |
  | Monto para identificar al comprador | El total desde el que se pide el DNI (R10.3) | Se carga al instalar |
  | Plazo de una factura pendiente | Cuánto se reintenta antes de avisar (R10.7) | 5 días |
  | Días del enlace a la factura | A los cuántos días vence el enlace al PDF (R11.4) | 30 días |
  | Datos del negocio | Razón social, domicilio, condición frente al IVA, punto de venta, logo y teléfono (R10.1, R11.6) | Se cargan |
  | CUIT y certificado de ARCA | Solo con «Cargar el certificado de ARCA», del Superadministrador (R10.13) | Se cargan |

  No son ajustes de este capítulo, que solo los usa: las horas para vender sin conexión (Zócalo 06 · R11.1;
  R8.5), y la cotización del dólar y los días sin cambiarla (08 · R15; R7.10).
  Cambiar un ajuste vale desde la venta siguiente: una venta ya cobrada no cambia.

## 20. Lo que ve cada rol

- **R20.1** **Para cualquiera que use Vender,** con sus permisos: vender, cobrar, «Ventas del día», anular, corregir, los cambios y las devoluciones, el cambio sin la venta, «No llevó», los presupuestos, los pedidos de clientes, el comprobante por WhatsApp o PDF y la factura de ARCA.
- **R20.2** **Los permisos de este capítulo que reemplazan a extensiones** (02 · R9.2): «Productos propios y combos» (los combos, los productos propios y los servicios de R7) y «Productos en dólares» (lo que se vende en dólares, R7); «Trabajar sin conexión» (R8, con el capítulo 15). La pantalla «Lo que no se vendió» (R19.4) es de «Cómo va el negocio completo» (14); anotar «No llevó» lo hace cualquiera que vende.
- **R20.3** **Quien no tiene «Trabajar sin conexión»** necesita conexión para vender: sin ella, Vender se ve gris con «Sin conexión», no se cobra y la venta en curso sigue en la pantalla, sin guardarse en el dispositivo, hasta que vuelve la conexión (Zócalo 00 · R12.5).
- **R20.4** **A quien no tiene «Productos propios y combos»,** la búsqueda de la venta no le trae combos, productos propios ni servicios, y no los ve en ningún otro lado (08 · R14.6, R17.6); un ítem libre se vende igual.
- **R20.5** **Quien no tiene «Atajos de teclado»** (Zócalo 13; 02 · R9.2) hace todo con el mouse, también cobrar («Cobrar»
  se toca), y el lector de mostrador sigue andando (R6.8). Con ella, las teclas de cada pantalla, Enter
  para «Cobrar» incluido, son sus atajos de arranque ([pantallas](screens.md)).

## Escenarios

### La pantalla y los permisos

- **E001** **Dado** una persona con «Vender» y nada más, **cuando** abre la aplicación, **entonces**
  se abre Vender, con el buscador listo, y no ve «Ventas del día» de otros ni las acciones que piden
  otro permiso.
- **E002** **Dado** una persona sin «Vender», **cuando** abre la aplicación, **entonces** Vender no
  está en el menú y, por la dirección, dice qué permiso falta.
- **E003** **Dado** una persona sin «Vender», **cuando** le manda al servidor una venta por fuera de
  la pantalla, **entonces** el servidor la rechaza diciendo qué permiso falta, no cambia el stock ni
  la caja y queda el intento rechazado en Quién hizo qué.
- **E004** **Dado** alguien sin sesión, **cuando** pide cualquier cosa de este capítulo, **entonces**
  no recibe nada.
- **E005** **Dado** un rol al que se le tilda «Anular ventas de cualquier día», **cuando** se lo mira,
  **entonces** «Vender», «Ver las ventas del día», «Ver ventas de otros días» y «Anular ventas del
  día» quedaron tildados solos.
- **E006** **Dado** un rol nuevo «Vendedor» creado después de instalar, **cuando** se le miran los
  permisos, **entonces** «Aceptar cambios sin la venta» no está tildado.
- **E007** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se agrega un
  renglón, **entonces** el celular muestra la misma venta con ese renglón.

### Armar la venta

- **E008** **Dado** una venta vacía, **cuando** se busca «martillo» y se elige el primero,
  **entonces** queda un renglón con 1 un., su precio y su importe, y el buscador queda listo y
  vacío.
- **E009** **Dado** una venta con «Martillo» 1 un., **cuando** se lo vuelve a agregar, **entonces** el
  renglón pasa a 2 un. y no hay un renglón nuevo.
- **E010** **Dado** un catálogo de 100.000 productos, **cuando** se agrega un renglón o se cambia una
  cantidad, **entonces** el renglón y el total se ven en menos de 100 ms.
- **E011** **Dado** un producto por kg, **cuando** se escribe 0,35, **entonces** se guarda; con 0,355
  no se guarda y se dice que va con hasta dos decimales.
- **E012** **Dado** un producto por m, **cuando** se escribe 2,5, **entonces** se guarda; con 2,55 no
  se guarda y se dice que va con hasta un decimal.
- **E013** **Dado** un producto por unidad, **cuando** se escribe 1,5, 0 o un negativo, **entonces**
  no se guarda y se dice que va un entero mayor que cero.
- **E014** **Dado** un producto con stock 3 un., **cuando** se ponen 5 en el renglón,
  **entonces** el renglón avisa «Hay 3 un.» y la venta se puede cobrar.
- **E015** **Dado** E014, **cuando** se cobra, **entonces** el stock queda en 0 y la anomalía
  «no inventariado» de ese producto suma 2 un. y esta venta.
- **E016** **Dado** un producto «sin contar», **cuando** se venden 5, **entonces** no avisa que no
  alcanza, sigue «sin contar» y no hay anomalía.
- **E017** **Dado** un producto con 5 un., 2 apartadas para un pedido, **cuando** se ponen 4 en el
  renglón, **entonces** avisa que 2 están apartadas para un pedido y la venta se puede cobrar; al
  cobrarla, el pedido vuelve a «Pendiente».
- **E018** **Dado** un producto dado de baja con stock 2, **cuando** se lo busca al vender,
  **entonces** aparece, y al agregarlo el renglón lleva su último precio y el aviso «Dado de baja:
  último precio».
- **E019** **Dado** un producto dado de baja con stock 0, **cuando** se lo busca al vender,
  **entonces** no aparece.
- **E020** **Dado** un producto sin margen y una persona con «Poner precio a mano», **cuando** lo
  agrega, **entonces** el renglón pide el precio y, al tipearlo, la venta se puede cobrar.
- **E021** **Dado** un producto sin margen y una persona con «Vender» y nada más, **cuando** lo
  agrega, **entonces** el renglón dice que hace falta alguien que le ponga precio y la venta no se
  puede cobrar hasta quitarlo.
- **E022** **Dado** una persona con «Vender» y sin «Poner precio a mano», **cuando** agrega un ítem
  libre «Arandela suelta» a $ 500, **entonces** queda como renglón con IVA 21 %, y al cobrar no mueve
  ningún stock.
- **E023** **Dado** un ítem libre, **cuando** se deja vacía la descripción o el precio, **entonces**
  no se agrega y se dice qué falta.
- **E024** **Dado** un ítem libre en la venta, **cuando** se le cambia el IVA a 10,5 %, **entonces**
  la factura lo lleva con 10,5 %.
- **E025** **Dado** una venta cobrada con un ítem libre, **cuando** quien tiene «Cargar
  listas» abre Catálogo → Ítems libres, **entonces** lo ve con su descripción, cantidad, precio,
  quién lo vendió y cuándo.
- **E026** **Dado** E025, **cuando** le anota a qué producto corresponde o lo marca «Revisado»,
  **entonces** sale de los pendientes, queda en Quién hizo qué, y ni la venta ni el stock cambian.
- **E334** **Dado** E026, **cuando** se lo busca con el filtro de los ya revisados y se toca
  «Volver a revisar», **entonces** vuelve a los pendientes.
- **E027** **Dado** una persona sin «Cargar listas», **cuando** pide la lista de ítems libres por
  fuera de la pantalla, **entonces** el servidor no se la da.
- **E028** **Dado** una venta con dos renglones, **cuando** se lee un código que no es de
  ningún producto, **entonces** avisa que no es de ningún producto, ofrece «Vender como ítem libre»
  y los dos renglones siguen ahí.
- **E029** **Dado** E028 y una persona con «Cambiar los datos de un producto», **cuando**
  elige «Cargárselo a un producto» y busca uno, **entonces** el código queda guardado en ese producto
  y el producto, agregado a la venta.
- **E030** **Dado** E028 y una persona sin «Cambiar los datos de un producto», **cuando** ve
  el aviso, **entonces** no ve «Cargárselo a un producto».
- **E031** **Dado** una venta con tres renglones, **cuando** se la deja en espera, **entonces** la
  pantalla queda vacía para otra venta y la primera figura en espera con su hora, quién la dejó, sus
  tres renglones y su total.
- **E032** **Dado** E031, **cuando** se la retoma, **entonces** vuelve con sus renglones, su cliente
  y sus descuentos.
- **E033** **Dado** el tope de ventas en espera en 5 y cinco en espera en ese dispositivo, **cuando**
  se quiere dejar otra, **entonces** no se puede y se dice que hay que cobrar o vaciar alguna.
- **E034** **Dado** una venta en espera con un producto a $ 12.000, **cuando** su precio pasa a
  $ 13.000 y se la retoma, **entonces** el renglón muestra $ 12.000 y $ 13.000, y se cobra $ 13.000.
- **E035** **Dado** una venta en espera con un renglón con precio a mano, **cuando** cambia el precio
  del producto y se la retoma, **entonces** el renglón sigue con el precio a mano.
- **E036** **Dado** una venta en espera desde ayer, **cuando** se cierra la caja, **entonces** el
  cierre no la cuenta, el stock no se movió y hoy sigue en espera.
- **E037** **Dado** una venta con renglones, **cuando** se la vacía, **entonces** queda vacía, aparece
  «Deshacer», y no queda nada en Quién hizo qué ni en «Lo que no se vendió».
- **E038** **Dado** una venta sin renglones, **cuando** se la quiere cobrar, **entonces** no se puede
  y se dice que hay que agregar algo.
- **E039** **Dado** una venta cuyo único renglón tiene precio a mano $ 0, **cuando** se la quiere
  cobrar, **entonces** no se puede y se dice que para regalar o sacar mercadería se ajusta el stock.
- **E354** **Dado** una venta con conexión con un renglón de $ 5.000, **cuando** se aplica una lista
  que lo pasa a $ 5.500 antes de cobrar, **entonces** al ir a cobrar el renglón muestra $ 5.000 y
  $ 5.500, y se cobra $ 5.500 (R2.17).

### Precios, descuentos y redondeo

- **E040** **Dado** clavos a $ 4.000 el kg y el paso en $ 1.000, **cuando** se venden 0,35 kg,
  **entonces** el renglón dice $ 1.400, hay un renglón «Redondeo $ 600» y el total es $ 2.000.
- **E041** **Dado** una venta de $ 20.000 justos, **cuando** se mira el total, **entonces** no hay
  renglón «Redondeo».
- **E042** **Dado** una venta de $ 1.400 y el paso en $ 1.000, **cuando** se paga con Débito o con
  Transferencia o QR, **entonces** se cobra $ 2.000, igual que en efectivo.
- **E043** **Dado** una persona con «Poner precio a mano», **cuando** le pone $ 9.500 a un renglón de
  $ 12.000, **entonces** el renglón dice que el precio es a mano, muestra los dos, y el precio del
  producto en el catálogo sigue en $ 12.000.
- **E044** **Dado** una persona sin «Poner precio a mano», **cuando** mira un renglón, **entonces** no
  puede cambiarle el precio; si lo manda por fuera de la pantalla, el servidor lo rechaza.
- **E045** **Dado** un producto con costo $ 6.000 y una persona con «Poner precio a mano» y
  sin «Ver costos», **cuando** le pone $ 5.000, **entonces** el renglón avisa «Por debajo del costo»
  sin mostrar el costo, y la venta se puede cobrar.
- **E046** **Dado** E045, **cuando** se cobra, **entonces** hay una anomalía «Precio a mano por
  debajo del costo» con la venta, y la acción lleva ese tipo en Quién hizo qué.
- **E047** **Dado** una persona con «Cambiar márgenes», **cuando** le cambia el margen a un producto
  desde su renglón, **entonces** el renglón toma el precio nuevo y la ficha del producto queda con
  ese margen.
- **E048** **Dado** una persona sin «Cambiar márgenes», **cuando** mira un renglón, **entonces** no ve
  el margen ni cómo cambiarlo.
- **E340** **Dado** una persona con «Ver costos» y el ojo de arriba en «ocultar», **cuando** entra a
  Vender con renglones en la venta, **entonces** el costo y el margen de cada renglón se ven como
  «$ ••••», y el precio de cada renglón y el total, a la vista; **cuando** toca el ojo, el costo y el
  margen se ven, y **cuando** lo vuelve a tocar, se ocultan. Sin «Ver costos», el costo y el margen
  no están, con o sin el ojo.
- **E351** **Dado** E340 con los importes a la vista, **cuando** sale de Vender, cierra la aplicación
  y vuelve a entrar en ese dispositivo, **entonces** siguen a la vista: no se ocultan solos.
- **E049** **Dado** el tope de descuento en 10 % y una persona con «Vender» y nada más, **cuando**
  hace un descuento de 10 % sobre un total de $ 20.000, **entonces** se ve un renglón «Descuento
  10 %  − $ 2.000» y el total es $ 18.000.
- **E050** **Dado** lo mismo, **cuando** escribe 15 %, **entonces** no se guarda y se dice que el tope
  es 10 %; si lo manda por fuera de la pantalla, el servidor lo rechaza.
- **E051** **Dado** el tope en 10 % y una persona con «Hacer descuentos sobre el tope», **cuando**
  hace un descuento de 15 % sobre un renglón de $ 12.000, **entonces** debajo del renglón se ve
  «− 15 %  − $ 1.800», el total es $ 11.000 con «Redondeo $ 800», y al cobrar la acción lleva el tipo
  «descuento sobre el tope».
- **E052** **Dado** un descuento, **cuando** se escribe 0, 100, un negativo o un texto, **entonces**
  no se guarda y se dice que va un porcentaje mayor que 0 y menor que 100.
- **E053** **Dado** un cliente con 5 % en su ficha y una venta con un producto calculado, un ítem
  libre y un renglón con precio a mano, **cuando** se lo elige, **entonces** baja 5 % solo el precio
  del producto calculado, que muestra el precio de siempre y el del cliente.
- **E054** **Dado** el tope en 10 %, un cliente con 8 % en su ficha y una persona con «Vender» y
  nada más, **cuando** hace un descuento de 10 % sobre el total de una venta de un producto de $
  10.000, **entonces** se guarda (para el tope cuenta solo ese 10 %), el producto queda en $ 9.200 y
  la suma, con el descuento, en $ 8.280.
- **E055** **Dado** una venta con un cliente con descuento, **cuando** se saca el cliente,
  **entonces** los precios vuelven a los de siempre.
- **E056** **Dado** una venta con un descuento sobre el total, un recargo por Débito y redondeo,
  **cuando** se abre la cuenta del total, **entonces** se ven, en orden, la suma de los renglones,
  el descuento, el recargo y el redondeo, cada uno con su importe.

### El cliente

- **E057** **Dado** una venta, **cuando** se escribe parte de un nombre, un teléfono o un CUIT en el
  cliente, **entonces** aparecen los guardados que coinciden, cada uno con su nombre, su teléfono y
  su saldo, y nada más.
- **E058** **Dado** un cliente que no está, **cuando** se lo da de alta desde la venta con nombre y
  teléfono, **entonces** queda guardado, elegido en la venta y en Quién hizo qué.
- **E355** **Dado** un cliente que no está, **cuando** se lo da de alta desde la venta con el nombre y
  sin teléfono, **entonces** queda guardado y elegido en la venta (R4.2).
- **E059** **Dado** un cliente guardado con el teléfono 11 5555-0000, **cuando** se da de alta otro
  con ese teléfono, **entonces** avisa que ya hay uno y deja elegirlo o seguir.
- **E060** **Dado** un cliente con la cuenta atrasada, **cuando** se lo elige, **entonces** se ve
  «Cuenta atrasada» y la venta sigue.
- **E061** **Dado** un cliente con deuda y una persona con «Cobrar cuentas corrientes», **cuando**
  toca «Cobrar cuenta» desde Vender, **entonces** le cobra un pago con las reglas de Clientes, sin
  renglones ni recargos, y el pago aparece en «Cobros de cuenta corriente».
- **E062** **Dado** una persona sin «Cobrar cuentas corrientes», **cuando** elige un cliente con
  deuda, **entonces** no ve «Cobrar cuenta».

### Cobrar

- **E063** **Dado** una venta de $ 20.000, **cuando** se abre el cobro, **entonces** está elegido
  Efectivo por $ 20.000 y se puede cobrar sin tocar nada más.
- **E064** **Dado** E063, **cuando** se escribe $ 50.000 en «Paga con», **entonces** muestra «Vuelto
  $ 30.000», y al cobrar entran $ 20.000 a la caja.
- **E065** **Dado** E063, **cuando** se escribe $ 10.000 en «Paga con», **entonces** se dice que es
  menos que lo que se cobra y no se puede cobrar hasta corregirlo o borrarlo.
- **E066** **Dado** una venta de $ 20.000, **cuando** se cargan $ 5.000 en Efectivo, **entonces** se
  ve «Faltan $ 15.000», y al agregar Débito propone $ 15.000.
- **E067** **Dado** una venta de $ 20.000 con $ 5.000 en Efectivo y $ 10.000 en Débito, **cuando** se
  quiere cobrar, **entonces** no se puede y se ve «Faltan $ 5.000».
- **E068** **Dado** una venta de $ 20.000, **cuando** se cargan $ 25.000 en Débito, **entonces** no se
  puede cobrar y se dice que es más que el total.
- **E069** **Dado** el recargo de Débito en 5 % y una venta de $ 20.000, **cuando** se elige Débito
  por todo, **entonces** se ve «Recargo Débito 5 %  $ 1.000» y el total es $ 21.000.
- **E070** **Dado** el porcentaje de Efectivo en − 10 % y una venta de $ 20.000, **cuando** se paga
  toda en efectivo, **entonces** se ve «Descuento Efectivo 10 %  − $ 2.000» y el total es $ 18.000.
- **E071** **Dado** el recargo de Débito en 5 % y una venta de $ 20.000, **cuando** se pagan $ 10.000
  en Efectivo y el resto con Débito, **entonces** el recargo es $ 500 (5 % de los $ 10.000 de
  Débito) y el total, $ 21.000 con «Redondeo $ 500».
- **E072** **Dado** las cuotas 1 (0 %), 3 (10 %) y 6 (20 %) y una venta de $ 20.000, **cuando** se
  elige Crédito en 3 cuotas, **entonces** se ve el recargo de $ 2.000, el total es $ 22.000 y la
  venta guarda «Crédito, 3 cuotas».
- **E073** **Dado** un cliente con la cuenta habilitada y una persona con «Vender en cuenta
  corriente», **cuando** cobra una venta de $ 20.000 con Cuenta corriente, **entonces** la deuda del
  cliente sube $ 20.000, la caja no cambia y la venta se factura como cualquiera.
- **E074** **Dado** una persona sin «Vender en cuenta corriente», **cuando** abre el cobro,
  **entonces** Cuenta corriente no se puede elegir y dice «Falta el permiso»; su ayuda dice cuál
  es («Vender en cuenta corriente»); por fuera de la
  pantalla, el servidor lo rechaza.
- **E075** **Dado** una venta sin cliente, o con un cliente sin la cuenta habilitada, **cuando** se
  abre el cobro, **entonces** Cuenta corriente no se puede elegir y dice el motivo en pocas palabras
  («Elegí un cliente» o «Cuenta no habilitada»), sin tocar nada; el detalle está en su ayuda.
- **E076** **Dado** un cliente con límite $ 100.000 y deuda $ 90.000, y una persona con «Vender
  sobre el límite», **cuando** le cobra una venta de $ 20.000 en cuenta corriente, **entonces**
  avisa que se pasa $ 10.000, se cobra igual, hay una anomalía y la acción lleva el tipo «pasarse
  del límite».
- **E077** **Dado** un cliente con $ 7.000 de saldo a favor y una venta de $ 20.000, **cuando** se
  abre el cobro, **entonces** aparece «Saldo a favor» con hasta $ 7.000; usándolo, faltan $ 13.000
  para otro medio, y al cobrar su saldo queda en $ 0 y a la caja entra solo lo cobrado en efectivo.
- **E078** **Dado** un cliente sin saldo a favor, o una venta sin cliente, **cuando** se abre el
  cobro, **entonces** «Saldo a favor» no aparece.
- **E079** **Dado** una venta cobrada, **cuando** se mira la pantalla, **entonces** está vacía, lista
  para la siguiente, con el resumen de la cobrada: su total, su vuelto, el estado de su factura y
  «Mandar la factura».
- **E080** **Dado** una venta, **cuando** se toca «Cobrar» dos veces seguidas o el envío se repite
  porque se cortó la conexión, **entonces** hay una sola venta, el stock bajó una vez y hay una sola
  factura.
- **E081** **Dado** la caja cerrada a las 18, **cuando** se cobra una venta a las 18:30, **entonces**
  se cobra normalmente y cuenta en la caja siguiente.
- **E082** **Dado** una venta cobrada, **cuando** se la mira en «Ventas del día», **entonces** dice
  quién la cobró: la persona de la sesión que tocó «Cobrar».

### El celular y la computadora

- **E083** **Dado** los dos vinculados con una venta armada, **cuando** se la cobra en la computadora,
  **entonces** el celular muestra «Cobrada» con el resumen y queda vacío, y hay una sola venta.
- **E084** **Dado** los dos vinculados, **cuando** se toca «Cobrar» en los dos al mismo tiempo,
  **entonces** hay una sola venta.
- **E085** **Dado** el celular en Vender con la cámara abierta, **cuando** se leen tres códigos de
  productos distintos, **entonces** la cámara sigue abierta, los tres quedan como renglones y el
  celular sonó o vibró tres veces.
- **E086** **Dado** lo mismo, **cuando** se lee dos veces el código del mismo producto, **entonces**
  su renglón queda en 2.
- **E087** **Dado** el celular en el Catálogo, **cuando** se lee un código, **entonces** la cámara se
  cierra sola (Zócalo 03 · R9.2).
- **E088** **Dado** la computadora en Vender con el celular vinculado, **cuando** se toca «Escanear»
  y el celular lee dos códigos, **entonces** los dos productos quedan en la venta, en los dos
  dispositivos, sin volver a tocar «Escanear».
- **E349** **Dado** la computadora en Vender sin «Atajos de teclado» y un lector de mostrador por USB,
  **cuando** lee dos veces el código de un producto, **entonces** el producto queda en la venta con
  2 y el cursor sigue en la búsqueda.
- **E089** **Dado** una venta armada en un celular, **cuando** se toca «Pasar a la caja»,
  **entonces** el celular queda vacío y en la computadora del mostrador, que usa otra persona, la
  venta aparece en espera con quién la pasó.
- **E090** **Dado** E089 y cinco ventas en espera en la computadora con el tope en 5, **cuando**
  llega la venta pasada, **entonces** entra igual.
- **E091** **Dado** E089, **cuando** dos personas la cobran a la vez, **entonces** cobra la primera
  y la segunda ve quién la cobró y a qué hora; hay una sola venta.
- **E092** **Dado** un celular sin conexión, **cuando** se quiere «Pasar a la caja», **entonces** no
  se puede y dice que necesita conexión; la venta se puede cobrar en el celular.

### Combos, productos propios, servicios y dólares

- **E093** **Dado** una persona con «Cambiar los datos de un producto» y «Productos propios y combos», **cuando** arma un combo
  con 1 «Canilla» ($ 20.000) y 2 «Flexible» ($ 5.000 cada uno) y 10 % de descuento, **entonces** el
  combo tiene un código propio y su precio es $ 27.000.
- **E094** **Dado** E093, **cuando** el precio del flexible pasa a $ 6.000, **entonces** el precio
  del combo pasa solo a $ 29.000 (32.000 − 10 % = 28.800, redondeado al paso de $ 1.000).
- **E095** **Dado** E093 con stock 4 de canillas y 10 de flexibles, **cuando** se vende un combo,
  **entonces** la venta tiene un solo renglón y el stock queda en 3 canillas y 8 flexibles.
- **E096** **Dado** E093 con 1 flexible en stock, **cuando** se agrega el combo a la venta,
  **entonces** el renglón avisa que de flexibles hay 1, y se puede cobrar.
- **E097** **Dado** E093, **cuando** el flexible se da de baja, **entonces** el combo
  dice «sin precio» y hay una anomalía «Combo sin precio».
- **E098** **Dado** E097, **cuando** se cambia ese componente por otro con precio,
  **entonces** el combo vuelve a tener precio y la anomalía se cierra sola.
- **E099** **Dado** una persona sin «Cambiar los datos de un producto», **cuando** manda un combo por
  fuera de la pantalla, **entonces** el servidor lo rechaza.
- **E100** **Dado** un combo, **cuando** se le quiere agregar otro combo como componente,
  **entonces** no se puede y se dice por qué.
- **E352** **Dado** E093, con la canilla al 21 % y el flexible al 10,5 %, **cuando** se factura el
  combo, **entonces** $ 18.000 van con 21 % y $ 9.000 con 10,5 %: cada componente con su IVA, en
  proporción a lo que pesa en la suma (R7.3).
- **E353** **Dado** una persona con «Cambiar los datos de un producto» y sin «Productos propios y
  combos», **cuando** quiere armar un combo, **entonces** no puede, y el servidor rechaza uno que
  mande por fuera de la pantalla (R7.2).
- **E101** **Dado** el servicio «Copia de llave» a $ 3.500 en la lista propia y el paso en $ 1.000,
  **cuando** se venden 2, **entonces** el renglón dice $ 7.000, el total es $ 7.000 sin renglón
  «Redondeo», no muestra stock ni avisa que no alcanza, y al cobrar no hay movimiento de stock ni
  anomalía «no inventariado».
- **E102** **Dado** un producto con costo US$ 10 y la cotización en $ 1.000, **cuando** se abre
  «Así se calcula», **entonces** muestra US$ 10, la cotización $ 1.000 y el costo $ 10.000, y sigue
  la cuenta de siempre.
- **E103** **Dado** E102 y quien tiene «Cambiar los ajustes», **cuando** carga la cotización
  $ 1.100, **entonces** antes de guardar ve cuántos precios cambian, con «Cambiar 214 precios» y
  «Cancelar».
- **E104** **Dado** E103, **cuando** confirma, **entonces** los precios de esos productos
  cambian, y queda en Quién hizo qué con $ 1.000, $ 1.100 y cuántos precios cambió.
- **E105** **Dado** E103, **cuando** cancela, **entonces** no cambia ni la cotización ni ningún
  precio.
- **E106** **Dado** una persona sin «Cambiar los ajustes», **cuando** manda una cotización por fuera
  de la pantalla, **entonces** el servidor la rechaza.
- **E107** **Dado** que no hay ninguna cotización cargada, **cuando** se quiere aplicar una lista en
  dólares, **entonces** no se aplica y dice que falta cargar la cotización (08 · R15.4).
- **E108** **Dado** los días sin cambiar la cotización en 7, **cuando** pasan 7 días del último
  cambio, **entonces** hay una anomalía «Cotización sin actualizar» (08 · R16.2), que se cierra sola al cargar una.
- **E109** **Dado** un producto con costo en dólares, **cuando** se lo vende, **entonces** el renglón,
  el total y la factura están en pesos.

### Sin conexión

- **E110** **Dado** un celular con «Trabajar sin conexión» y sin conexión, **cuando** se arma y
  se cobra una venta en efectivo, **entonces** se cobra, queda en «Ventas del día» con «Sin mandar»
  y la luz de conexión dice que hay una cosa por enviar.
- **E111** **Dado** E110, **cuando** vuelve la conexión, **entonces** la venta sale sola, el
  servidor la aplica con el precio cobrado, baja el stock y la factura se emite con la fecha de la
  venta.
- **E112** **Dado** E110, **cuando** el envío se repite porque se cortó a mitad, **entonces** hay
  una sola venta.
- **E113** **Dado** un dispositivo sin conexión, **cuando** se busca un producto, **entonces** se
  busca en la copia del catálogo, que dice de cuándo es, y no se ve ningún costo ni margen.
- **E114** **Dado** la diferencia de precio sin conexión en 10 % y una venta hecha sin conexión a
  $ 10.000 de un producto que en el servidor ya valía $ 12.000, **cuando** llega, **entonces** se
  aplica a $ 10.000 y hay una anomalía «Precio distinto sin conexión».
- **E115** **Dado** lo mismo con el producto a $ 10.500 en el servidor, **cuando** llega,
  **entonces** se aplica a $ 10.000 y no hay anomalía.
- **E116** **Dado** una venta hecha sin conexión con un precio a mano por debajo del costo,
  **cuando** llega, **entonces** se aplica y hay una anomalía.
- **E117** **Dado** las horas para entrar sin conexión (Zócalo 06 · R11.1) en 24 y un celular cuyo último
  contacto fue hace 25 horas, **cuando** se quiere cobrar, **entonces** no se puede, se ve lo que
  había y se dice que hay que buscar conexión.
- **E118** **Dado** un cliente con límite $ 100.000 y deuda conocida $ 90.000, y una persona con
  «Vender sobre el límite», **cuando** sin conexión le vende $ 20.000 en cuenta corriente,
  **entonces** avisa con el último saldo conocido, se cobra, y al llegar hay una anomalía de venta
  sin conexión sobre el límite.
- **E119** **Dado** una venta hecha sin conexión que el servidor no acepta al volver, **cuando** quien
  la hizo abre la aplicación, **entonces** ve un aviso que no se va solo, con qué fue, por qué no
  pasó y qué hizo el sistema, y hay una anomalía «Hecho sin conexión».
- **E120** **Dado** una venta hecha sin conexión el lunes y la caja del lunes ya cerrada, **cuando**
  llega el martes, **entonces** cuenta en el lunes, ese cierre queda marcado «con ventas que
  llegaron después» y la diferencia va a las anomalías.
- **E121** **Dado** un dispositivo sin conexión, **cuando** se quiere hacer un presupuesto, tomar un
  pedido, cambiar un margen, buscar con una foto o mandar una factura, **entonces** están en gris y
  dicen que necesitan conexión.
- **E122** **Dado** un dispositivo sin «Trabajar sin conexión» y una venta a medio armar, **cuando**
  se corta la conexión, **entonces** Vender se ve gris y no deja cobrar; al volver, la venta sigue
  ahí.

### Quién hizo qué, las anomalías y los ajustes

- **E123** **Dado** una venta cobrada, **cuando** se mira Quién hizo qué, **entonces** hay una sola
  acción, con el total, los medios, el cliente y la factura; al abrirla, cada renglón con su
  cantidad, su precio y si fue a mano o con descuento.
- **E124** **Dado** una venta que se armó, se dejó en espera, se retomó y se vació, **cuando** se mira
  Quién hizo qué, **entonces** no hay nada de ella.
- **E125** **Dado** Quién hizo qué, **cuando** se filtra por el tipo «precio a mano por debajo del
  costo», **entonces** quedan solo esas ventas.
- **E126** **Dado** una anomalía «Precio a mano por debajo del costo», **cuando** quien tiene «Revisar
  las anomalías» la abre, **entonces** ve la venta, el renglón, el precio y el costo, y la puede
  marcar revisada con una nota.
- **E127** **Dado** quien tiene «Cambiar los ajustes», **cuando** cambia el tope de descuento de 10 %
  a 5 %, **entonces** vale desde la venta siguiente, con «Deshacer», y queda en Quién hizo qué con
  el valor anterior y el nuevo.
- **E128** **Dado** una persona sin «Cambiar los ajustes», **cuando** manda un ajuste de este capítulo
  por fuera de la pantalla, **entonces** el servidor lo rechaza.
- **E129** **Dado** un ajuste de este capítulo, **cuando** se escribe un valor que no vale (un tope de
  descuento de 150 %, un plazo de − 3 días), **entonces** no se guarda y se dice en el lugar qué
  valores van.

### Lo que completa las secciones anteriores

- **E284** **Dado** el paso en $ 1.000 y una venta con un solo renglón con precio a mano de $ 1.250,
  **cuando** se mira el total, **entonces** es $ 1.250, sin renglón «Redondeo».
- **E285** **Dado** el paso en $ 1.000 y una venta con clavos por $ 1.400 y un renglón con precio a
  mano de $ 1.250, **cuando** se mira el total, **entonces** hay «Redondeo $ 600» y el total es $
  3.250.
- **E286** **Dado** el paso en $ 1.000 y una venta con clavos por $ 1.400 y un ítem libre de $ 500,
  **cuando** se mira el total, **entonces** es $ 2.500: el ítem libre no se redondea.
- **E287** **Dado** un cliente con límite $ 100.000 y deuda $ 90.000, y una persona con «Vender en
  cuenta corriente» y sin «Vender sobre el límite», **cuando** quiere cobrarle $ 20.000 en cuenta
  corriente, **entonces** no se puede, se dice que le quedan $ 10.000 hasta el límite, y puede
  cobrar $ 10.000 en cuenta corriente y el resto con otro medio.
- **E288** **Dado** lo mismo, **cuando** manda la venta por fuera de la pantalla, **entonces** el
  servidor la rechaza diciendo qué permiso falta.
- **E289** **Dado** un rol al que se le tilda «Vender sobre el límite», **cuando** se lo mira,
  **entonces** «Vender en cuenta corriente» y «Vender» quedaron tildados solos.
- **E290** **Dado** dos computadoras con Vender abierto, «Mostrador» y «Depósito», **cuando** en un
  celular se toca «Pasar a la caja», **entonces** pide elegir a cuál, por su nombre, y la venta
  queda en espera solo en la elegida.
- **E291** **Dado** una sola computadora con Vender abierto, **cuando** se toca «Pasar a la caja»,
  **entonces** va a esa sin preguntar.
- **E292** **Dado** el celular en Vender, con conexión, **cuando** se toca «Buscar con una foto» y
  se le saca una foto a una pieza, **entonces** las palabras que la describen quedan en el buscador
  de la venta y se ven los resultados; mientras tanto se puede tipear.
- **E293** **Dado** la computadora en Vender con el celular vinculado, **cuando** se toca «Buscar con
  una foto» al lado del buscador, **entonces** la foto la saca el celular y las palabras quedan en el
  buscador de la venta; sin celular vinculado, la cámara se ve con «Vinculá el celular» (R2.16).
- **E294** **Dado** un combo con un componente «Flexible» que se une con otro producto, **cuando**
  se mira el combo, **entonces** lleva el producto unido y su precio sale del precio del unido.
- **E295** **Dado** un celular sin conexión con «Trabajar sin conexión», **cuando** se toca «No
  llevó» en una venta armada, **entonces** queda anotado, la venta queda vacía y la luz de conexión
  dice que hay una cosa por enviar; al volver sale sola.
- **E296** **Dado** una persona que vendió sin conexión y a la que después le quitaron «Vender»,
  **cuando** llega su venta, **entonces** queda sin aplicar, para que la revise quien tiene «Revisar
  las anomalías».
- **E297** **Dado** una venta hecha sin conexión en un celular con el reloj adelantado dos horas,
  **cuando** llega, **entonces** su hora es la del servidor en el último contacto más el tiempo que
  midió el celular, no la del reloj.
- **E298** **Dado** algo hecho sin conexión que quedó para revisar, **cuando** quien lo hizo tiene
  «Revisar las anomalías» y abre la anomalía, **entonces** no puede aceptarlo ni rechazarlo: lo
  decide otra persona.
- **E316** **Dado** el paso en $ 1.000 y una venta con clavos por $ 1.400 y el servicio «Copia de
  llave» a $ 3.500, **cuando** se mira el total, **entonces** hay «Redondeo $ 600» y el total es $
  5.500: el servicio no se redondea.
- **E317** **Dado** «Buscar con una foto» apagado en Administración, **cuando** se mira el buscador
  de Vender en el celular, **entonces** el botón se ve apagado, dice «La IA está apagada», y se
  vende buscando con lo tipeado o leyendo el código.
- **E325** **Dado** el paso en $ 1.000, el recargo de Débito en 5 % y una venta con un servicio de $
  101.000, **cuando** se elige Débito por todo, **entonces** se ve «Recargo Débito 5 % $ 5.050»,
  «Redondeo $ 950» y el total es $ 107.000.
- **E326** **Dado** el paso en $ 1.000, las cuotas 1 (0 %) y 3 (10 %), y una venta con un renglón
  con precio a mano de $ 1.250, **cuando** se elige Crédito en 3 cuotas, **entonces** el recargo es
  $ 125, hay «Redondeo $ 625» y el total es $ 2.000; en 1 cuota, el total es $ 1.250, sin renglón
  «Redondeo».
- **E327** **Dado** el paso en $ 1.000, el recargo de Débito en 5 % y una venta con un servicio de $
  40.500, **cuando** se pagan $ 20.000 en Efectivo y el resto con Débito, **entonces** el recargo es
  $ 1.025 (5 % de los $ 20.500 de Débito), hay un solo «Redondeo $ 475», el total es $ 42.000 y con
  Débito se cobran $ 22.000.
- **E328** **Dado** el paso en $ 1.000, el recargo de Débito en 5 %, Crédito en 3 cuotas con 10 % y
  una venta de $ 30.000, **cuando** se pagan $ 10.000 con Débito y $ 20.000 con Crédito en 3 cuotas,
  **entonces** los recargos son $ 500 y $ 2.000, hay un solo «Redondeo $ 500» y el total es $
  33.000.
- **E329** **Dado** el paso en $ 1.000, el porcentaje de Efectivo en − 10 % y una venta con un
  servicio de $ 3.500, **cuando** se paga toda en efectivo, **entonces** se ve «Descuento Efectivo
  10 % − $ 350» y el total es $ 3.150, sin renglón «Redondeo».
- **E330** **Dado** lo mismo y además clavos por $ 1.400, **cuando** se paga toda en efectivo,
  **entonces** el servicio queda en $ 3.150, los clavos en $ 1.260 con «Redondeo $ 740», y el total
  es $ 5.150.
- **E331** **Dado** el paso en $ 1.000, Efectivo en − 10 %, Débito en 5 % y una venta con un
  servicio de $ 40.500, **cuando** se pagan $ 20.000 en Efectivo y el resto con Débito, **entonces**
  el descuento es $ 2.000, el recargo $ 1.025, hay un solo «Redondeo $ 475» y el total es $ 40.000:
  con un recargo se redondea todo.

### Lo que ve cada rol

- **E344** **Dado** una persona sin «Trabajar sin conexión» y una venta de 3 renglones armada, **cuando** se corta internet, **entonces** «Cobrar» se ve gris con «Sin conexión», los 3 renglones siguen y al volver la conexión se cobra.
- **E345** **Dado** una persona sin «Productos propios y combos», **cuando** busca «copia de llave» en la venta, **entonces** no aparece ningún servicio, y se puede vender como ítem libre.
- **E346** **Dado** una persona sin «Cómo va el negocio completo», **cuando** anota «No llevó» en una venta, **entonces** queda anotado, y lo ve en «Lo que no se vendió» quien tiene ese permiso.
- **E350** **Dado** una persona sin «Atajos de teclado» y una venta armada en la computadora, **cuando**
  se aprieta Alt + B, **entonces** no pasa nada; **y cuando** se toca «Cobrar», se abre el cobro.
- **E347** **Dado** un cliente que pide factura A, **cuando** se cobra, **entonces** se emite como dice R10, aunque quien cobra no tenga ninguno de los permisos de 02 · R9.2.
