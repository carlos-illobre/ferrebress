# 10 · Vender: resumen

Vender y cobrar en el mostrador, en el celular y en la computadora, y lo que pasa después con
cada venta: verla, anularla, corregirla, cambiarla, devolverla y facturarla.

**Estado:** en análisis (etapa 1).

## Lo decidido hasta ahora

### Qué entra

- **En este capítulo:** vender, cobrar, «Ventas del día», anular, corregir, cambiar, «No llevó»,
  presupuestos, el comprobante por WhatsApp o PDF, las devoluciones con reintegro o saldo a favor y
  la factura electrónica de ARCA.
- **En una tanda propia de preguntas:** los pedidos de clientes de lo que no hay, los combos y los
  productos propios, y los productos en dólares. Lo ya decidido de ellos está abajo.
- **Afuera:** la carga de ventas viejas del cuaderno.

### La factura de ARCA

- **La ferretería es responsable inscripta:** emite factura A y B.
- **Cada venta se factura sola al cobrar:** B a consumidor final, o A si el cliente tiene CUIT de
  responsable inscripto. Se emite de fondo y nunca frena el mostrador; si ARCA no contesta, queda
  pendiente y se reintenta.
- **Para una factura A, el CUIT del cliente se pide en la venta,** en el momento de cobrar.
- **Anular una venta facturada** emite sola la nota de crédito.
- **Punto de venta:** uno solo, electrónico, para todo el local.
- **Consumidor final:** el DNI se pide solo cuando el total pasa el monto desde el que ARCA exige
  identificar al comprador; el monto se carga en Administración (06).
- **Los datos del cliente de una factura A** (razón social, domicilio, condición frente al IVA) se
  traen solos del padrón de ARCA al tipear el CUIT, y el cliente queda guardado (13). Sin conexión se
  tipean a mano y se verifican al volver.
- **Si ARCA rechaza una factura o no contesta,** la venta sigue cobrada: la factura queda pendiente y
  se reintenta sola; pasado un plazo que fija Administración (06), va a las anomalías con el motivo.
- **Una venta hecha sin conexión** se factura sola al volver la conexión, con la fecha de la venta.
  No hay talonario en papel.
- **Corregir, cambiar o devolver una venta facturada** emite nota de crédito solo por lo que vuelve o
  baja, y factura nueva solo por lo que se agrega o sube.
- **En la factura,** el descuento de un renglón va como bonificación de ese renglón; lo que se aplica
  sobre el total (descuento, recargo por medio de pago, redondeo) se reparte en proporción entre las
  tasas de IVA.
- **Una venta en cuenta corriente** se factura al vender, como cualquier venta.
- **El certificado de ARCA y el CUIT del negocio** los carga solo el Superadministrador, en
  Administración (06); el certificado se guarda cifrado y no se vuelve a mostrar.

### Presupuestos

- **Los hace quien tiene «Vender»;** no hay un permiso aparte. Necesitan conexión.
- **Vigencia:** los días que fija Administración (06), de arranque 7; se cambia en cada presupuesto.
- **Al convertirlo en venta,** vale el precio del presupuesto mientras está vigente; vencido, el del
  día, mostrando la diferencia en cada renglón antes de cobrar.
- **Se convierte entero o en parte:** pasa a ser una venta, y ahí se quitan renglones o se cambian
  cantidades antes de cobrar.
- **El cliente es opcional:** uno guardado, o solo un nombre y un teléfono, que no se guardan como
  cliente.
- **No reserva stock:** avisa si al convertirlo no alcanza.
- **La lista de presupuestos** muestra su estado (vigente, vencido, convertido) y se busca por
  cliente, producto o número.

### El comprobante por WhatsApp o PDF

- **Lo que se manda es la factura de ARCA en PDF;** no hay un comprobante aparte. El presupuesto
  tiene su propio PDF, que dice «no válido como factura».
- **Por WhatsApp:** se abre el WhatsApp del dispositivo con el número y un mensaje con el enlace al
  PDF; la persona toca «Enviar».
- **El enlace al PDF** es imposible de adivinar y vence a los días que fija Administración (06), de
  arranque 30; después se manda de nuevo desde la venta.
- **Se manda** al teléfono del cliente elegido o a uno tipeado en el momento, que no se guarda.
- **El PDF lleva** los datos del negocio que exige la factura, más el logo y el teléfono, cargados en
  Administración (06).

### «Ventas del día»

- **Arriba:** el total, cuántas ventas, lo cobrado con cada medio de pago y el promedio por venta, y
  aparte lo devuelto y lo anulado.
- **La ganancia del día** se ve solo con «Ver costos» (08 · R1.2).
- **Quien vende sin «Ver las ventas del día»** ve solo sus propias ventas de hoy, sin totales.
- **Cada venta muestra** la hora, quién cobró, el cliente, los medios de pago con sus importes, los
  renglones, el estado de la factura (emitida, pendiente, rechazada) y sus cambios, devoluciones y
  correcciones.
- **Una venta se busca** por producto, cliente, importe o número de factura, entre las que siguen
  dentro del plazo de cambios.
- **Un cambio o devolución sin encontrar la venta** se acepta con un permiso aparte, al precio de
  hoy, solo como cambio o saldo a favor, nunca devolviendo dinero, y va a las anomalías.

### Celular y computadora (03)

- **Vinculados,** la venta se cobra desde cualquiera de los dos, una sola vez; el otro muestra
  «Cobrada» y queda vacío.
- **El celular como lector en la venta:** la cámara sigue leyendo hasta que se la cierra, y cada
  código va a la venta y suena o vibra. En el resto de la aplicación lee uno y se cierra (03 · R9).
- **«Pasar a la caja»:** una venta armada en un celular se manda a la computadora del mostrador,
  donde queda en espera aunque la use otra persona.
- **Un código leído que no es de ningún producto** ofrece venderlo como ítem libre o, con «Cambiar
  los datos de un producto», cargarle el código a un producto (07); la venta no se frena.
- **Un producto dado de baja que todavía tiene stock** se vende con su último precio y un aviso.

### Armar la venta

- **Lo que no está en el catálogo** se vende como ítem libre, con descripción y precio tipeados: no
  mueve stock y queda en una lista para revisar. No se da de alta un producto desde la venta (07).
- **El margen se cambia desde la venta** solo con «Cambiar márgenes» (07) y queda guardado en el
  producto; sin ese permiso, solo el precio a mano.
- **El precio a mano** lo pone quien tiene «Poner precio a mano», sin tope; si queda por debajo del
  costo, la venta lo avisa sin frenar y va a las anomalías (06).
- **Descuentos:** un porcentaje sobre el total o sobre un renglón, con un tope que fija un
  Administrador (06); por encima del tope, pide el permiso. Se ve como renglón aparte en la venta y en
  la factura.
- **El redondeo:** cada renglón se cobra exacto (cantidad × precio) y el total se redondea una sola vez
  para arriba al paso de Administración (06 · R3), en un renglón «Redondeo» visible. Vale igual con
  cualquier medio de pago, también débito, crédito y transferencia. El precio a mano no se redondea
  (06 · R3.3).
- **Cantidades:** en kg, hasta dos decimales; en m y L, hasta uno; por unidad, enteras. Cambia lo
  que dice 07 de los kg.
- **Ventas en espera:** una venta a medio armar se deja en espera para atender a otro cliente y se
  retoma con un toque o una tecla; cuántas a la vez lo fija Administración (06).

### Cobrar

- **Medios de pago:** Efectivo, Débito, Crédito, Transferencia o QR, y Cuenta corriente.
- **Una venta se puede pagar con varios medios;** se ve lo que falta a medida que se cargan los
  importes.
- **Vuelto:** una caja opcional «Paga con», solo en efectivo, que muestra el vuelto; nunca es
  obligatoria.
- **Recargo o descuento por medio de pago:** cada medio tiene su porcentaje en Administración (06), de
  arranque 0; se aplica sobre el total y se ve como renglón.
- **Crédito en cuotas:** se anota cuántas cuotas, y cada cantidad tiene su recargo en Administración
  (06).
- **La caja (14):** una sola caja del local, sin abrirla; se cierra al final del día contando el
  efectivo. Cada venta lleva quién la cobró.

### El stock (09)

- **Vender más de lo que hay no se frena:** la venta lo avisa, el stock queda en 0 y la diferencia va
  a las anomalías («no inventariado»).
- **Un combo** es un producto con su código y su precio que, al venderse, descuenta el stock de sus
  componentes.
- **Los productos propios y los servicios** (copiar una llave, cortar un caño) salen de una «lista
  propia» de la ferretería, que se carga como la de cualquier proveedor (08).

### Dólares (07, 08 y 06)

- **Un costo en dólares** llega desde la lista y se pasa a pesos con una cotización; se vende y se
  cobra siempre en pesos.
- **La cotización** la carga un Administrador cuando cambia; antes de aplicarla se ve cuántos precios
  cambian y se confirma, como con el redondeo (06 · R3.4).

### Clientes y cuenta corriente (13)

- **El cliente se elige desde la venta** entre los guardados; si no está, se da de alta rápido con
  nombre y teléfono.
- **La cuenta corriente** es solo para clientes con la cuenta habilitada, con un límite de deuda
  opcional; pasarse del límite avisa sin frenar y solo lo hace quien tiene el permiso.
- **Precio para un cliente:** un porcentaje de descuento fijo en su ficha, que se aplica solo a los
  precios calculados al elegirlo en la venta.

### Después de cobrar

- **Anular** pide «Anular ventas del día» para las de hoy y «Anular ventas de cualquier día» para las
  demás.
- **Corregir** se puede hasta el cierre de caja del día de la venta; después, se hace un cambio o una
  devolución.
- **Devolución sin llevarse otra cosa:** el cliente elige reintegro por el mismo medio con que pagó, o
  saldo a favor; lo devuelto vuelve al stock, salvo que esté fallado.
- **El plazo para cambios y devoluciones** es uno solo, en Administración (06), de arranque 15 días.
  Lo fallado se acepta mientras dure la garantía legal (6 meses en cosas nuevas).
- **El saldo a favor** queda siempre en la ficha de un cliente; a quien no está guardado se le da de
  alta rápido con nombre y teléfono (13).

### Lo que no se vendió

- **«No llevó»:** un toque anota cada renglón con su precio y, si se quiere, un motivo de una lista
  cerrada («No había», «Precio», «No lo trabajamos», «Lo va a pensar»). Vaciar la venta no anota
  nada.

### Sin conexión (15b)

- **Buscar sin conexión:** el dispositivo que habilitó trabajar sin conexión guarda una copia del
  catálogo sin costos (descripción, código y precio) y la pone al día solo cuando algo cambia. La
  copia se baja solo por Wi-Fi, nunca con datos móviles.
- **Una venta hecha sin conexión** se acepta con el precio cobrado; va a las anomalías solo si la
  diferencia con el precio del servidor pasa un porcentaje que fija Administración (06), o si quedó
  debajo del costo.
- **Sin conexión se puede vender, anular, corregir, cambiar y vender en cuenta corriente**
  (constitución, IV); el servidor lo revisa al volver, y un límite de cuenta superado va a las
  anomalías.

### Permisos (02)

- **Vender trae:** «Vender», «Poner precio a mano», «Hacer descuentos sobre el tope», «Vender en
  cuenta corriente», «Ver las ventas del día», «Ver ventas de otros días», «Anular ventas del día»,
  «Anular ventas de cualquier día» (anular incluye corregir y cambiar) y «Registrar devoluciones». Al
  instalar, todos van al Administrador (02 · R7.4).

## Lo que falta decidir

- Pedidos de clientes de lo que no hay, combos, productos propios y dólares en detalle (09, 07, 08).
- La cuenta corriente completa (13), el cierre de caja (14) y los movimientos de stock (09).
- Sin conexión en detalle (15b), las consultas no satisfechas (quién las ve y cómo) y qué detalle de
  cada venta va a Quién hizo qué (05).
