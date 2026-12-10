# 10 · Vender: resumen

Vender y cobrar en el mostrador, en el celular y en la computadora, y lo que pasa después con
cada venta: verla, anularla, corregirla, cambiarla, devolverla y facturarla. Reglas completas en
[rules.md](rules.md).

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** cualquiera que use Vender, con sus permisos, vende, con presupuestos, pedidos de clientes, la factura de ARCA, cambios y devoluciones. Con su permiso cada una (02 · R9.2): «Productos propios y combos», «Productos en dólares» y «Trabajar sin conexión»; sin este, vender necesita conexión. Quien no tiene «Atajos de teclado» (Zócalo 13) hace todo con el mouse, también cobrar, y el lector de mostrador sigue andando (R6.8, R20).

## Lo decidido hasta ahora

### Qué entra

- **En este capítulo:** vender, cobrar, «Ventas del día», anular, corregir, cambiar, «No llevó»,
  presupuestos, el comprobante por WhatsApp o PDF, las devoluciones con reintegro o saldo a favor y
  la factura electrónica de ARCA.
- **También:** los pedidos de clientes de lo que no hay, los combos, los productos propios y los
  servicios, y los productos en dólares.
- **Afuera:** la carga de ventas viejas del cuaderno.

### La factura de ARCA

- **La ferretería es responsable inscripta:** emite factura A y B.
- **Cada venta se factura sola al cobrar:** B a consumidor final, o A si el cliente tiene CUIT de
  responsable inscripto o de monotributista. Se emite de fondo y nunca frena el mostrador; si ARCA
  no contesta, queda pendiente y se reintenta.
- **Para una factura A, el CUIT del cliente se pide en la venta,** en el momento de cobrar.
- **Anular una venta facturada** emite sola la nota de crédito.
- **Punto de venta:** uno solo, electrónico, para todo el local.
- **Consumidor final:** el DNI se pide solo cuando el total pasa el monto desde el que ARCA exige
  identificar al comprador; el monto se carga en Administración (06) al instalar. Sobre ese monto,
  sin DNI no se cobra. Mientras el monto no esté cargado, no se pide el DNI y hay una anomalía hasta
  cargarlo.
- **Los datos del cliente de una factura A** (razón social, domicilio, condición frente al IVA) se
  traen solos del padrón de ARCA al tipear el CUIT, y el cliente queda guardado (13). Sin conexión se
  tipean a mano y se verifican al volver.
- **Si ARCA rechaza una factura o no contesta,** la venta sigue cobrada: la factura queda pendiente
  y se reintenta sola; pasado el plazo que fija Administración (06), de arranque 5 días, va a las
  anomalías con el motivo. Quien puede anular la venta corrige los datos de una factura rechazada y
  la reintenta.
- **Una venta hecha sin conexión** se factura sola al volver la conexión, con la fecha de la venta.
  No hay talonario en papel. Si ARCA ya no acepta esa fecha, se emite sola con la fecha del día; la
  venta conserva la suya y Quién hizo qué lo dice. Una factura rechazada por sus datos no frena las
  siguientes.
- **Corregir, cambiar o devolver una venta facturada** emite nota de crédito solo por lo que vuelve o
  baja, y factura nueva solo por lo que se agrega o sube.
- **En la factura,** el descuento de un renglón va como bonificación de ese renglón; lo que se aplica
  sobre el total (descuento, recargo por medio de pago, redondeo) se reparte en proporción entre las
  tasas de IVA.
- **Una venta en cuenta corriente** se factura al vender, como cualquier venta.
- **El certificado de ARCA y el CUIT del negocio** los carga solo quien tiene «Cargar el certificado
  de ARCA», del rol Superadministrador (02), en Administración (06); el certificado se guarda cifrado y no se vuelve a mostrar.

### Presupuestos

- **Los hace quien tiene «Vender»;** no hay un permiso aparte. Necesitan conexión.
- **Vigencia:** los días que fija Administración (06), de arranque 7; se cambia en cada presupuesto.
- **Al convertirlo en venta,** vale el precio del presupuesto mientras está vigente; vencido, el del
  día, mostrando la diferencia en cada renglón antes de cobrar.
- **Se convierte entero o en parte:** pasa a ser una venta, y ahí se quitan renglones o se cambian
  cantidades antes de cobrar.
- **Se edita mientras está vigente, y se borra,** con «Vender»; uno convertido no se toca.
- **El cliente es opcional:** uno guardado, o solo un nombre y un teléfono, que no se guardan como
  cliente.
- **No reserva stock:** avisa si al convertirlo no alcanza.
- **La lista de presupuestos** muestra su estado (vigente, vencido, convertido) y se busca por
  cliente, producto o número; el estado se filtra con un solo selector, con la cantidad en cada
  opción, también las que están en 0 («Vencido 0»), que arranca en «Sin convertir», y el filtro se repite en «Otras cosas».

### El comprobante por WhatsApp o PDF

- **Lo que se manda es la factura de ARCA en PDF;** no hay un comprobante aparte. El presupuesto
  tiene su propio PDF, que dice «no válido como factura».
- **Por WhatsApp:** se abre el WhatsApp del dispositivo con el número y un mensaje con el enlace al
  PDF; la persona toca «Enviar».
- **Mandar por WhatsApp es uno solo en toda la aplicación,** con textos cortos en los dos
  dispositivos y lo que explica en su ayuda «?» (00).
- **El enlace al PDF** es imposible de adivinar y vence a los días que fija Administración (06), de
  arranque 30; después se manda de nuevo desde la venta. Uno alterado muestra lo mismo que uno
  vencido. Cada envío queda en Quién hizo qué, sin el teléfono.
- **Se manda** al teléfono del cliente elegido o a uno tipeado en el momento, que no se guarda.
- **El PDF lleva** los datos del negocio que exige la factura, más el logo y el teléfono, cargados en
  Administración (06).

### «Ventas del día»

- **Arriba:** el total, cuántas ventas y el promedio por venta; lo cobrado con cada medio de pago y,
  aparte, lo devuelto, lo anulado y los cobros de cuenta corriente, en el desplegable «Medios y
  aparte».
- **La ganancia del día,** también en el informe del día de «Ventas del día», se ve solo con «Ver la
  ganancia» (14), que incluye «Ver costos».
- **Quien vende sin «Ver las ventas del día»** ve solo sus propias ventas de hoy, sin totales.
- **Otro día,** con «Ver ventas de otros días»: de una lista de los últimos 7 días, o con «Elegir
  fecha».
- **En la computadora,** lo que no está a la vista va en «Otras cosas» de la venta; con «Atajos de
  teclado» (Zócalo 13), tres atajos de arranque: B (buscar), F (factura) y C (cambiar o devolver).
- **Cada venta muestra** la hora, quién cobró, el cliente, los medios de pago con sus importes, los
  renglones, el estado de la factura (emitida, pendiente, rechazada) y sus cambios, devoluciones y
  correcciones.
- **Una venta se busca** por producto, cliente, importe o número de factura, entre las que siguen
  dentro de la garantía de lo fallado; las que ya pasaron el plazo de cambios lo dicen.
- **Un cambio o devolución sin encontrar la venta** se acepta con un permiso aparte, al precio de
  hoy, solo como cambio o saldo a favor, nunca devolviendo dinero, y va a las anomalías. Se factura
  lo que se lleva y lo que vuelve lleva nota de crédito, asociada al período.

### Celular y computadora (03)

- **Vinculados,** la venta se cobra desde cualquiera de los dos, una sola vez; el otro muestra
  «Cobrada» y queda vacío.
- **El celular como lector en la venta:** la cámara sigue leyendo hasta que se la cierra, y cada
  código va a la venta y suena o vibra. En el resto de la aplicación lee uno y se cierra (Zócalo 03 · R9).
- **El lector de mostrador (por USB):** escribe el código en el buscador y aprieta Enter; agrega el
  producto con o sin «Atajos de teclado», porque el buscador es un formulario (R6.8).
- **«Pasar a la caja»:** una venta armada en un celular se manda a la computadora del mostrador,
  donde queda en espera aunque la use otra persona, sin contar para el tope de ventas en espera. Si
  hay más de una computadora, se elige a cuál.
- **Un código leído que no es de ningún producto** ofrece venderlo como ítem libre o, con «Cambiar
  los datos de un producto», cargarle el código a un producto (07); la venta no se frena.
- **Un producto dado de baja que todavía tiene stock** se vende con su último precio y un aviso.
- **Si dos personas cobran a la vez la misma venta «pasada a la caja»,** cobra la primera; la segunda
  ve quién ya la cobró y no se cobra dos veces.

### Armar la venta

- **Buscar con una foto** (07) está también en Vender, al lado de la caja de búsqueda: en el celular,
  con su cámara; en la computadora, con el celular vinculado, y sin él, con «Vinculá el celular».
  Sin clave, con el tope alcanzado o con la IA apagada, se ve apagada y dice el motivo.
- **Vender en el celular:** a la vista, el cliente, el buscador, «Escanear» y «Cobrar»; todo lo demás,
  en «Otras cosas».
- **Lo que no está en el catálogo** se vende como ítem libre, con descripción y precio tipeados: no
  mueve stock y queda en una lista para revisar; uno ya revisado vuelve a la lista con «Volver a
  revisar». No se da de alta un producto desde la venta (07).
- **El costo y el margen de cada renglón,** con «Ver costos», se muestran u ocultan con el ojo de
  arriba, el de toda la aplicación, para que no los vea el cliente; el precio y el total, siempre a
  la vista (R2.3).
- **El margen se cambia desde la venta** solo con «Cambiar márgenes» (07) y queda guardado en el
  producto; sin ese permiso, solo el precio a mano.
- **El precio a mano** lo pone quien tiene «Poner precio a mano», sin tope; si queda por debajo del
  costo, la venta lo avisa sin frenar y va a las anomalías (06).
- **Descuentos:** un porcentaje sobre el total o sobre un renglón, con un tope que fija un
  Administrador (06), de arranque 10 %; por encima del tope, pide el permiso. Se ve como renglón
  aparte en la venta y en la factura.
- **El redondeo:** cada renglón se cobra exacto (cantidad × precio) y el total se redondea una sola
  vez para arriba al paso de Administración (06 · R3), en un renglón «Redondeo» visible. Vale igual
  con cualquier medio de pago, también débito, crédito y transferencia. Sin recargo por medio de
  pago, también si hay un descuento por medio de pago, lo que se tipea a mano (el precio a mano, el
  ítem libre y el servicio) no se redondea (06 · R3.3): se redondea solo el resto. Con un recargo
  por medio de pago o por cuotas se redondea todo, así el total cobrado con recargo siempre es
  redondo; con varios medios, el redondeo es uno solo, y alcanza con que uno tenga recargo para
  redondear todo.
- **Cantidades:** en kg, hasta dos decimales; en m y L, hasta uno; por unidad, enteras. Cambia lo
  que dice 07 de los kg.
- **Ventas en espera:** una venta a medio armar se deja en espera para atender a otro cliente y se
  retoma con un toque (o una tecla, con «Atajos de teclado»); cuántas a la vez lo fija Administración (06), de arranque 5 por
  dispositivo. No son ventas: el cierre de caja no las cuenta y siguen en espera hasta que se cobran
  o se vacían. Al retomarlas, si cambió algún precio se ve la diferencia antes de cobrar; lo mismo
  si un precio cambia mientras se arma una venta con conexión: se ven el viejo y el nuevo y se
  cobra el nuevo.
- **El ítem libre** lo vende cualquiera con «Vender», sin «Poner precio a mano»; su IVA es 21 % de
  arranque y se cambia en el renglón. Se devuelve como cualquier producto, sin mover stock.
- **La lista de ítems libres vendidos** la ve quien tiene «Cargar listas» (08): de cada uno anota a
  qué producto corresponde o lo marca revisado.
- **Una venta de total $ 0 no se puede:** regalar o sacar mercadería es un ajuste de stock con su
  motivo (09).

### Cobrar

- **Medios de pago:** Efectivo, Débito, Crédito, Transferencia o QR, y Cuenta corriente.
  Uno que no se puede usar dice siempre el motivo en tres o cuatro palabras; el detalle, en su
  ayuda.
- **Una venta se puede pagar con varios medios;** se ve lo que falta a medida que se cargan los
  importes.
- **Vuelto:** una caja opcional «Paga con», solo en efectivo, que muestra el vuelto; nunca es
  obligatoria.
- **Recargo o descuento por medio de pago:** cada medio tiene su porcentaje en Administración (06),
  de arranque 0; se ve como renglón y, con varios medios, se aplica solo a la parte pagada con cada
  uno.
- **Crédito en cuotas:** se anota cuántas cuotas, y cada cantidad tiene su recargo en Administración
  (06), que es todo el recargo de Crédito; de arranque, 1, 3 y 6 cuotas con 0 %.
- **La caja (14):** una sola caja del local, sin abrirla; se cierra al final del día contando el
  efectivo. Cada venta lleva quién la cobró.
- **«Saldo a favor»** es un medio de pago más, que aparece solo si el cliente elegido tiene saldo; se
  combina con otros medios y no entra en la caja.
- **El pago de una cuenta corriente** entra en la caja del día con su medio, y en «Ventas del día»
  aparece aparte, como «Cobros de cuenta corriente».
- **Cerrar la caja no frena nada:** una venta cobrada después va a la caja siguiente. Si un día no se
  cerró, «corregir hasta el cierre» vale hasta el próximo cierre. Una venta hecha sin conexión que
  llega después del cierre de su día cuenta en su día: el cierre queda marcado «con ventas que
  llegaron después» y la diferencia va a las anomalías.

### El stock (09)

- **Vender más de lo que hay no se frena:** la venta lo avisa, el stock queda en 0 y la diferencia va
  a las anomalías («no inventariado»).
- **Lo devuelto fallado** no vuelve al stock: queda en una lista «Fallados», con su proveedor, para
  reclamarle (11); se cierra cuando el proveedor lo cambia o se descarta.
- **Lo apartado para un pedido se puede vender,** con un aviso; si no queda para el pedido, el pedido
  vuelve a «Pendiente» o a «Llegó en parte».

### Combos, productos propios y servicios (07 y 08)

- **Un combo** es un producto con su código que, al venderse, descuenta el stock de sus componentes.
  Lo arma en el Catálogo quien tiene «Cambiar los datos de un producto» y «Productos propios y
  combos»: elige los componentes y sus
  cantidades. El sistema le da un código propio y se le puede cargar un código de barras. No hay
  combos dentro de combos.
- **El precio de un combo** es la suma de los precios de sus componentes menos un porcentaje de
  descuento propio del combo, redondeado al paso; se actualiza solo cuando cambia el precio de un
  componente. En la factura, cada parte del precio lleva el IVA de su componente, prorrateado.
- **Si un componente queda sin precio o se da de baja,** el combo queda «sin precio» hasta que alguien
  lo corrija, y va a las anomalías.
- **Un combo se devuelve** entero, o un componente suelto por lo que se pagó por él dentro del combo.
- **Los productos propios y los servicios** (copiar una llave, cortar un caño) salen de una «lista
  propia» de la ferretería: una planilla que se sube como la de cualquier proveedor (08).
- **Un servicio** se marca como tal en la lista propia: no tiene stock, nunca va a «no inventariado»
  y su precio de venta se carga directo, sin costo ni margen. No se redondea, tampoco en el total de
  la venta: se trata como el precio a mano. Su IVA es 21 % de arranque.

### Pedidos de clientes de lo que no hay

- **La pantalla se llama «Pedidos de clientes»,** en Vender; la de Depósito es «Pedidos a proveedores»
  (11).
- **Lo toma quien tiene «Vender»,** con conexión: uno o más productos (o una descripción libre, si
  no está en el catálogo) con su cantidad, el nombre y el teléfono, todos obligatorios; el día
  prometido es opcional.
- **La seña es opcional:** si se deja, se cobra sin recargo por medio ni redondeo y se factura en
  el momento como adelanto; al retirar
  se descuenta de la venta y se factura solo el resto. Con retiro en partes, se descuenta toda en el
  primer retiro y, si sobra, en el siguiente.
- **El precio al retirar** es el del día del pedido mientras siga vigente (los días de vigencia de
  los presupuestos); después, el del día, mostrando la diferencia.
- **Cuando llega la mercadería,** al cargar la compra que la trae (11), lo que llegó queda apartado
  y el pedido pasa a «Llegó», o a «Llegó en parte» si falta algo; se ofrece avisarle al cliente por
  WhatsApp con un toque, y puede retirar lo que llegó. Lo pedido por descripción libre pasa a
  «Llegó» igual y se vende como ítem libre.
- **Se cierra solo al convertirlo en venta.** Se cancela a mano, con «Vender»: se emite la nota de
  crédito de la seña, que queda como saldo a favor del cliente. Si pasan los días que fija
  Administración (06), de arranque 30, desde el aviso sin que lo retire, queda «Sin retirar» y lo
  apartado se libera.
- **La pantalla** los muestra en una sola lista ordenada por estado, sin un título por grupo, y dentro
  de cada estado del más viejo al más nuevo.

### Dólares (07, 08 y 06)

- **Un costo en dólares** llega desde la lista y se pasa a pesos con una cotización; se vende y se
  cobra siempre en pesos.
- **La cotización** y los días sin cambiarla son ajustes de Listas de precios (08), donde está la
  regla; Vender solo usa el precio en pesos que resulta. Sin cotización cargada, lo que viene en
  dólares dice «sin precio» y su lista no se aplica.
- **Que una lista viene en dólares** se marca en «Cómo cobra» del proveedor (08); si la planilla trae
  la moneda en cada fila, se respeta.
- **Cada cambio de cotización** va a Quién hizo qué (05) con el valor anterior y el nuevo, y «Así se
  calcula» muestra el costo en dólares y la cotización usada. Si no se cambia en los días de su ajuste
  (08), queda la anomalía «Cotización sin actualizar» (08).

### Clientes y cuenta corriente (13)

- **El cliente se elige desde la venta** entre los guardados; si no está, se da de alta rápido con
  el nombre y, si lo da, el teléfono.
- **La cuenta corriente** es solo para clientes con la cuenta habilitada, con un límite de deuda
  opcional; pasarse del límite avisa sin frenar y pide el permiso «Vender sobre el límite».
- **Precio para un cliente:** un porcentaje de descuento fijo en su ficha, que se aplica solo a los
  precios calculados (no a servicios ni ítems libres) al elegirlo en la venta. Un descuento de la
  venta se aplica después, uno sobre otro.

### Después de cobrar

- **Anular** pide «Anular ventas del día» para las de hoy y «Anular ventas de cualquier día» para las
  demás. Una venta con una devolución se anula por lo que queda; el saldo a favor de esa devolución
  sigue.
- **Corregir** se puede hasta el cierre de caja del día de la venta; después, se hace un cambio o una
  devolución.
- **Devolución sin llevarse otra cosa:** el cliente elige reintegro por el mismo medio con que pagó, o
  saldo a favor; lo devuelto vuelve al stock, salvo que esté fallado.
- **El plazo para cambios y devoluciones** es uno solo, en Administración (06), de arranque 15 días.
  Lo fallado se acepta mientras dure la garantía legal (6 meses en cosas nuevas).
- **Un reintegro con débito, crédito o transferencia** se registra y muestra qué hacer afuera (anular
  en el posnet o transferir), con un tilde de «hecho»; en efectivo, resta de la caja.
- **De una venta pagada con varios medios,** quien devuelve elige con qué medio, sin pasarse de lo
  pagado con cada uno; se propone el efectivo.
- **Se devuelve lo que se pagó de verdad** por el producto: recargos, descuentos y redondeo, en
  proporción.
- **En una venta en cuenta corriente,** lo que baja, baja la deuda; si ya no hay deuda, queda saldo a
  favor, o reintegro si el cliente lo pide.
- **Fuera de plazo y sin falla,** un cambio o devolución no se acepta: no hay excepción.
- **El saldo a favor** queda siempre en la ficha de un cliente; a quien no está guardado se le da de
  alta rápido con nombre y teléfono (13).

### Lo que no se vendió

- **«No llevó»:** un toque anota cada renglón de la venta con su precio, la vacía y, si se quiere,
  lleva un motivo de una lista cerrada («No había», «Precio», «No lo trabajamos», «Lo va a pensar»).
  Vaciar la venta no anota nada. Se anota también sin conexión.
- **Lo ve** quien tiene «Ver lo que no se vendió», en Negocio: agrupado por producto o descripción,
  con cuántas veces se pidió, por qué motivo y en qué período; el período y el motivo se ven arriba
  (en el celular, Hoy, Semana y Mes y la pastilla «Motivo»; el rango, en «Otras cosas»). «Juntar con…» une solo descripciones
  libres. Desde ahí un producto se pasa a mano
  a «para comprar» (11), y sale de esa lista cuando entra en un pedido enviado. En la computadora,
  con «Atajos de teclado», Alt + C lo pasa, Alt + 5 a 8 eligen el motivo y Alt + P el período.

### Sin conexión (15b)

- **Buscar sin conexión:** el dispositivo que habilitó trabajar sin conexión guarda una copia del
  catálogo sin costos (descripción, código y precio) y la pone al día solo cuando algo cambia. La
  copia se baja sola solo por Wi-Fi; con datos móviles, solo si la persona lo pide (15).
- **Una venta hecha sin conexión** se acepta con el precio cobrado; suma una anomalía solo si la
  diferencia con el precio del servidor pasa un porcentaje que fija Administración (06), de arranque
  10 %, o si quedó debajo del costo.
- **Sin conexión se puede vender, anular, corregir, cambiar, vender en cuenta corriente y anotar «No
  llevó»** (constitución, IV); el servidor lo revisa al volver, y un límite de cuenta superado suma
  una anomalía. Si dos dispositivos corrigen la misma venta, se aplica la primera y la segunda va a
  «Hecho sin conexión».
- **Se puede vender sin conexión** hasta las horas desde el último contacto con el servidor que fija
  Administración, con el mismo ajuste que para entrar sin conexión (Zócalo 06 · R11.1), de arranque 24;
  pasado eso, solo se ve. La copia del catálogo muestra de cuándo es. La hora de lo hecho es la del
  servidor en el último contacto más el tiempo que midió el dispositivo (15).
- **Una venta sin conexión que el servidor no acepta al volver** va a las anomalías, y quien la hizo
  ve un aviso con lo que pasó la próxima vez que abre la aplicación.

### Quién hizo qué (05)

- **Una acción por venta,** con el total, los medios, el cliente y la factura; al abrirla, cada
  renglón con su cantidad y su precio, y si fue a mano o con descuento. Lo mismo para cobros,
  anulaciones, correcciones, cambios, devoluciones, presupuestos, pedidos, «No llevó» y cada factura
  reenviada, con el teléfono.
- **Llevan su tipo propio,** para filtrarlos: el precio a mano debajo del costo, el descuento sobre el
  tope, pasarse del límite de cuenta corriente y el cambio sin la venta.

### Permisos (02)

- **Vender trae:** «Vender», «Poner precio a mano», «Hacer descuentos sobre el tope», «Vender en
  cuenta corriente», «Vender sobre el límite», «Ver las ventas del día», «Ver ventas de otros días»,
  «Anular ventas del día», «Anular ventas de cualquier día» (anular incluye corregir y cambiar),
  «Registrar devoluciones», «Aceptar cambios sin la venta» y «Ver lo que no se vendió». Al instalar,
  todos van al Administrador (Zócalo 02 · R7.4); «Aceptar cambios sin la venta» no se suma solo a ningún
  otro rol.

Lo que Vender usa de otros capítulos está en sus reglas: la cuenta corriente (13), el
cierre de caja (14), el stock y sus ajustes (09) y «Para comprar» con los fallados (11). Qué letra
lleva cada acción de cada pantalla va con la maqueta.

## Lo que falta decidir

Nada.
