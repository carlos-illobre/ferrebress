# 13 · Clientes: reglas

Los clientes guardados, su cuenta corriente, su saldo a favor y lo que deben. La vara es el
cuaderno de las cuentas: anotar un pago tiene que ser tan rápido como tacharlo en el cuaderno, y
saber cuánto debe alguien, más rápido que buscarlo en él. El resumen de lo decidido está en
[summary.md](summary.md); las pantallas, en [screens.md](screens.md).

**Estado:** reglas aprobadas (etapa 1).

**Lo que no está acá, y por qué:**

- **No hace falta un cliente para vender:** la venta de mostrador no lleva cliente (constitución,
  II). El cliente se elige solo cuando sirve: cuenta corriente, factura A, descuento, saldo a favor.
- **Un cliente no se borra:** se da de baja (R10.3), porque sus ventas y sus pagos tienen que seguir
  cerrando, y se lo puede reactivar (R10.8). Lo único que se borra son sus datos personales, si lo
  pide y no debe nada (R10.6).
- **No hay intereses ni recargos por atraso,** ni recargos o descuentos por medio de pago al cobrar
  una cuenta: el pago baja la deuda exactamente por lo que se paga (R7.3).
- **El saldo a favor no vence** (R8.2) y no se pasa de un cliente a otro, salvo al unirlos (R10.1).
- **Un cliente no debe y tiene saldo a favor a la vez:** el saldo se aplica solo a la deuda y queda
  un único número (R8.6).
- **Unir dos clientes no se deshace** (R10.1).
- **Nada sale solo:** ni recordatorios, ni resúmenes, ni avisos de deuda. Reclamar es siempre un
  toque de una persona, que abre WhatsApp con el mensaje armado (R9.4).
- **No hay listas de precios por cliente:** el precio para un cliente es un solo porcentaje de
  descuento en su ficha (R4).
- **La deuda del cuaderno no se carga venta por venta:** entra como una sola «Deuda anterior» por
  cliente (R6).
- **Vender en cuenta corriente, pasarse del límite, usar el saldo a favor como medio de pago, las
  devoluciones, los presupuestos, los pedidos de clientes y la factura** son de Vender (10), con sus
  permisos «Vender en cuenta corriente» y «Vender sobre el límite» (10 · R1.2). Acá están el
  cliente, su cuenta y sus pagos.
- **La caja** donde entra lo cobrado y de donde sale lo devuelto es de Números del negocio (14).

## 1. Las pantallas y los permisos

- **R1.1** **Negocio → Clientes,** en el celular y en la computadora, con las mismas reglas. Tiene la
  lista de clientes y «Para recordar» (R9.3). Desde Vender se elige un cliente, se lo da de alta
  rápido (R3.1) y se cobra una cuenta (R7.1), sin salir de la venta.
- **R1.2** **Los permisos de este capítulo,** en el grupo «Clientes»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Ver clientes | Ver de cada cliente el domicilio, el correo, el DNI o CUIT, la nota y sus compras: ventas, presupuestos, pedidos y lo que más compra |
  | Administrar clientes | Dar de alta un cliente con todos sus datos, cambiarlos, habilitar o quitar la cuenta corriente, poner el límite y el descuento, cargar y anular la «Deuda anterior», unir dos clientes, dar de baja, reactivar y borrar los datos personales |
  | Cobrar cuentas corrientes | Cobrar un pago de la cuenta de un cliente y anularlo |
  | Devolver saldo a favor | Devolverle a un cliente su saldo a favor en efectivo |

  «Administrar clientes» incluye «Ver clientes»: al tildarlo en un rol, «Ver clientes» se tilda solo
  (02 · R7.1). Como todo permiso nuevo, se le suman solos al rol Administrador (Zócalo 02 · R7.4). «Vender
  en cuenta corriente» y «Vender sobre el límite» son de Vender (10 · R1.2).
- **R1.3** **Sin ninguno de estos permisos, cualquiera con sesión ve** la lista de clientes con el
  nombre, el teléfono y el saldo de cada uno (lo que debe o lo que tiene a favor, y si está
  atrasado): es lo que necesita quien vende para atender. No ve el domicilio, el correo, el DNI o
  CUIT, la nota ni las compras del cliente.
- **R1.4** **El alta rápida** (R3.1) la hace cualquiera con «Vender» (10), sin «Administrar
  clientes».
- **R1.5** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada, diciendo
  qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo qué (Zócalo 05 · R1.2).
  Tampoco entrega los datos que pide «Ver clientes» a quien no lo tiene.
- **R1.6** **Lo que no se puede usar no aparece** (Zócalo 02 · R7.7): cada acción se ve solo para quien
  tiene su permiso.
- **R1.7** **Con el celular y la computadora vinculados,** las pantallas se espejan como cualquiera
  (Zócalo 03 · R6). WhatsApp se abre en el dispositivo donde se tocó el botón.
- **R1.8** **Cada dato de la ficha se guarda al cambiarlo,** sin botón «Guardar», con «Deshacer»
  durante 5 segundos, como los ajustes de Administración (Zócalo 06 · R2.1). Un valor que no vale no se
  guarda y se dice en el lugar por qué. Lo que no se deshace se confirma antes (R10.1, R10.6).
- **R1.9** **La lista se busca mientras se escribe,** por nombre, teléfono o CUIT, sin distinguir
  acentos ni mayúsculas (Zócalo 00 · R7.4), y se baja de a partes. Los clientes dados de baja no aparecen,
  salvo con su filtro (R10.4).
- **R1.10** **Los filtros de la lista:** «Con deuda», «Atrasados» (R5.5), «Con saldo a favor» y
  «Dados de baja», que además deja elegir «con deuda o saldo» (R10.4). Son excluyentes: hay uno por
  vez, y elegir uno saca el que estaba. Arriba de la lista, el total
  que deben todos los clientes y el total en saldo a favor; cada uno filtra la lista al tocarlo.

## 2. La ficha del cliente

- **R2.1** **De un cliente se guarda:** el nombre, que es lo único obligatorio; y, opcionales, el
  teléfono, el DNI o CUIT, la condición frente al IVA, la razón social, el domicilio, el correo y una
  nota.
- **R2.2** **Dos clientes pueden llamarse igual.** Al dar de alta o cambiar un cliente, si ya hay
  otro con el mismo nombre o el mismo teléfono (sin distinguir acentos, mayúsculas ni espacios), se
  avisa en el lugar, mostrando cuál es, y se deja seguir.
- **R2.3** **El CUIT no se repite,** tampoco entre los dados de baja: un CUIT que ya tiene otro
  cliente no se guarda, y se dice de quién es, con un acceso a su ficha.
- **R2.4** **El CUIT se comprueba al tipearlo:** once dígitos con su dígito verificador; uno que no
  vale no se guarda y se dice por qué. Un DNI son solo números.
- **R2.5** **Dar de alta un cliente desde Negocio → Clientes y cambiar cualquier dato de la ficha**
  pide «Administrar clientes».
- **R2.6** **La ficha muestra:** los datos; el saldo con su cuenta (R5.7); las ventas, los pagos, los
  presupuestos y los pedidos del cliente (10); lo que más compra; y «Cobrar» (R7), a la vista, y «Resumen» (R9.1)
  y «Recordar» (R9.4), en el «…» («Otras cosas») de la ficha (Zócalo 00 · R2.14). Cada parte se ve según el permiso de quien mira (R1.2, R1.3): sin «Ver
  clientes» se ven el nombre, el teléfono, el saldo con su cuenta y los pagos.
- **R2.7** **«Lo que más compra»** son los productos que más veces llevó el cliente, con las unidades
  y la última vez, de más a menos.

## 3. El alta rápida y el padrón de ARCA

- **R3.1** **El alta rápida,** desde la venta, pide el nombre y el teléfono, y nada más. El nombre es
  obligatorio. El cliente queda guardado y elegido en la venta; lo demás se completa después en la
  ficha, con «Administrar clientes».
- **R3.2** **El alta rápida avisa de un posible repetido** como cualquier alta (R2.2): muestra el
  cliente que ya existe con ese nombre o ese teléfono, con «Usar este» y «Es otro».
- **R3.3** **Para una factura A,** al tipear el CUIT en la venta, la razón social, el domicilio y la
  condición frente al IVA se traen del padrón de ARCA y el cliente queda guardado con esos datos
  (10). Si ya había un cliente con ese CUIT, se usa ese y no se crea otro.
- **R3.4** **Un cliente guardado de cualquiera de las dos formas** nace sin cuenta corriente, sin
  límite y sin descuento (R5.1).

## 4. El descuento del cliente

- **R4.1** **El descuento del cliente** es un porcentaje fijo en su ficha, mayor que 0 y menor que
  100, con hasta dos decimales; vacío, no tiene. Lo pone y lo cambia quien tiene «Administrar
  clientes».
- **R4.2** **Se aplica solo al elegir al cliente en la venta,** y solo a los precios calculados: no
  toca un precio puesto a mano, un ítem libre ni un servicio (10 · R3.6).
- **R4.3** **Un descuento de la venta va sobre lo que queda después del descuento del cliente:** uno
  sobre otro, no sumados. Con 8 % del cliente y 10 % de la venta, primero se baja el 8 % y después
  el 10 % de lo que queda. Para el tope de descuentos (10 · R3.4) cuenta solo ese extra: el
  descuento del cliente no pide el permiso de pasar el tope.

## 5. La cuenta corriente

- **R5.1** **Un cliente nuevo no tiene cuenta corriente:** se habilita a mano en su ficha, con
  «Administrar clientes». Solo a un cliente con la cuenta habilitada se le vende en cuenta corriente
  (10 · R5.7). Se quita igual, también con deuda (R5.9).
- **R5.2** **El límite de deuda es opcional:** un importe mayor que cero, o vacío, que es «sin
  límite». Se pone al habilitar la cuenta o después.
- **R5.3** **Pasarse del límite avisa sin frenar:** la venta en cuenta corriente que deja la deuda
  por encima del límite muestra cuánto debe, cuál es el límite y por cuánto se pasa, y solo la hace
  quien tiene «Vender sobre el límite», un permiso de Vender (10 · R1.2, R5.7): «Vender en cuenta
  corriente» solo no alcanza. Queda como anomalía (R12.2).
- **R5.4** **La deuda de un cliente** es la suma de lo que falta pagar de sus ventas en cuenta
  corriente y de su «Deuda anterior» (R6). La suben las ventas en cuenta corriente; la bajan los
  pagos (R7), el saldo a favor, que se le aplica solo (R8.6), y lo que una corrección, un cambio,
  una devolución o una anulación le quitan a una venta en cuenta corriente (10 · R15.8).
- **R5.5** **Una cuenta está «atrasada»** cuando su venta impaga más vieja tiene más días que los que
  fija Administración (06 · R19.1); de arranque, 30. Los días se cuentan desde la fecha de la venta (o la de
  la «Deuda anterior») en la zona del negocio. Deja de estarlo cuando esa venta se termina de pagar
  y ninguna otra impaga pasa los días.
- **R5.6** **Venderle a un cliente atrasado avisa sin frenar:** al elegirlo en la venta se ve
  «Atrasado: debe $ 84.000, lo más viejo es de hace 47 días».
- **R5.7** **La cuenta del cliente** muestra el saldo; el límite y cuánto le queda; las ventas
  impagas, de la más vieja a la más nueva, cada una con su fecha, su factura, su importe, lo que
  falta pagar y cuántos días tiene; y la antigüedad de la deuda, repartida en «hasta 30», «31 a 60»
  y «más de 60» días. Los días de la «Deuda anterior» (R6) se cuentan desde que se cargó, no desde
  la fecha que se le puso. Esos tramos son fijos: no cambian con el ajuste del atraso (R5.5) ni se
  ajustan en Administración.
- **R5.8** **Todo número de la cuenta dice de dónde sale** (Zócalo 00 · R8.1): el saldo se abre en las
  ventas, los pagos y los demás movimientos que lo forman.
- **R5.9** **Quitarle la cuenta corriente a un cliente que debe** se puede: avisa cuánto debe y deja
  hacerlo. Desde ese momento no se le vende en cuenta corriente, y sigue debiendo: la deuda se ve,
  cuenta para el atraso (R5.5) y «Para recordar» (R9.3), y se cobra como siempre (R7). Si se le
  vuelve a habilitar la cuenta, sigue con la deuda que tenía.

## 6. La deuda anterior

- **R6.1** **La deuda que ya estaba en el cuaderno** se carga como una «Deuda anterior» por cliente,
  con su fecha y su importe, mayor que cero. La carga quien tiene «Administrar clientes», en un
  cliente con la cuenta habilitada.
- **R6.2** **No es una venta:** no lleva factura, no mueve stock y no entra en la caja ni en las
  ventas de «Cómo va el negocio» (14).
- **R6.3** **Se comporta como la venta impaga más vieja:** cuenta para el límite y para el atraso con
  su fecha (R5.5), y se paga como cualquier venta (R7.4). Para la antigüedad (R5.7), sus días se
  cuentan desde que se cargó. La fecha no puede ser posterior a hoy.
- **R6.4** **Una «Deuda anterior» mal cargada se anula,** con un motivo obligatorio y «Administrar
  clientes»: deja de contar en la deuda y queda a la vista como anulada, con quién la anuló y por
  qué. No se le cambia la fecha ni el importe: se anula y se carga otra. Si ya tenía pagos
  aplicados, los pagos no se tocan: lo que se le había pagado pasa a las demás ventas impagas del
  cliente, lo más viejo primero (R7.4), y lo que sobra queda como saldo a favor (R8.6). Antes de
  anular se dice cuánto pasa a otras ventas y cuánto queda a favor.

## 7. Los pagos

- **R7.1** **Un pago se cobra** en la ficha del cliente, con «Cobrar», y desde Vender, con «Cobrar
  cuenta», eligiendo al cliente. Cobra quien tiene «Cobrar cuentas corrientes».
- **R7.2** **El importe de arranque es toda la deuda,** y se cambia: se puede pagar una parte o más
  de lo que se debe (R7.6). Tiene que ser mayor que cero.
- **R7.3** **Con varios medios, como una venta** (10): Efectivo, Débito, Crédito y Transferencia o
  QR, viendo lo que falta a medida que se cargan los importes, y con la caja opcional «Paga con»
  para el vuelto en efectivo. Sin recargos ni descuentos por medio de pago, sin redondeo y sin
  factura: el pago baja la deuda exactamente por lo que se paga.
- **R7.4** **Se aplica a la deuda total, cancelando primero lo más viejo.** Antes de cobrar se pueden
  elegir ventas puntuales: el pago cancela esas primero y, si sobra, sigue por las más viejas. Una
  venta puede quedar pagada en parte.
- **R7.5** **El pago entra en la caja del día con su medio** (14): lo cobrado en efectivo suma a lo
  esperado de la caja abierta, y lo demás se informa en el cierre con su medio. En «Ventas del día»
  aparece aparte, como «Cobros de cuenta corriente» (10). No es una venta: no suma a las ventas ni a
  la ganancia de «Cómo va el negocio» (14).
- **R7.6** **Lo que supera la deuda queda como saldo a favor** del cliente (R8), y antes de cobrar se
  dice cuánto.
- **R7.7** **El recibo** es un PDF que no es factura y lo dice: lleva los datos del negocio (06), el
  cliente, la fecha, lo pagado con cada medio, a qué ventas se aplicó y el saldo que queda. Se manda
  por WhatsApp con un toque, como la factura (10): se abre el WhatsApp del dispositivo con el
  teléfono del cliente, o uno tipeado en el momento, y un mensaje con el enlace al PDF, que vence
  igual que el de la factura. Se puede volver a mandar desde el pago.
- **R7.8** **Un pago mal cargado se deshace con «Deshacer»,** en los 5 segundos siguientes. Después se
  anula, con un motivo obligatorio y con «Cobrar cuentas corrientes»: la deuda vuelve como estaba
  antes de ese pago y el pago queda a la vista como anulado, con quién lo anuló y por qué. Si el
  pago había dejado saldo a favor, ese saldo se va con él (R7.11).
- **R7.9** **Anular un pago y la caja** (14): la parte en efectivo de un pago anulado antes del
  cierre de su caja deja de contar en lo esperado. Si esa caja ya se cerró, el cierre no cambia: la
  anulación deja un «Ajuste de caja» en la caja abierta, que resta ese efectivo, con la referencia
  al pago. La parte cobrada con otros medios deja de contar en los totales de su medio de la caja
  abierta o, si ya se cerró, se informa aparte en el cierre siguiente, como un reintegro
  electrónico (10 · R15.7). **En los dos casos,** antes o después del cierre, dice qué hacer afuera
  («Anular en el posnet», «Hacer la transferencia») y lleva un tilde de «hecho» que marca quien
  lo hace, así no se olvida devolverlo afuera; mientras no lo tiene, se lista en cada cierre
  (14 · R6.4).
- **R7.10** **Cobrar dos veces lo mismo no duplica:** si el mismo pago llega dos veces al servidor,
  se guarda una sola vez (constitución, IV).
- **R7.11** **Un pago cuyo excedente ya se usó no se anula:** si el pago dejó saldo a favor (R7.6) y
  el cliente ya no tiene a favor todo lo que ese pago le dejó, porque lo usó en una venta, se le
  devolvió o se aplicó a una deuda, la anulación se rechaza y se dice por qué, con cuánto dejó el
  pago y cuánto queda.

## 8. El saldo a favor

- **R8.1** **El saldo a favor queda siempre en la ficha de un cliente.** Nace de un pago que supera
  la deuda (R7.6), de una devolución o un cambio (10 · R15.8, R15.9) o de la seña de un pedido
  cancelado (10 · R18.9). A quien no está guardado se le da de alta rápido (R3.1).
- **R8.2** **No vence.**
- **R8.3** **Se usa como el medio de pago «Saldo a favor»** en una venta de ese cliente (10 · R5.8):
  no entra en la caja (14).
- **R8.4** **Se devuelve en efectivo** con «Devolver saldo a favor», en la ficha, con el permiso del
  mismo nombre: todo o una parte, nunca más de lo que tiene. Sale de la caja abierta, donde se ve
  como «Saldo a favor devuelto», y resta de lo esperado (14). Necesita conexión. Se deshace con
  «Deshacer». **Si el cliente tiene saldo a favor que salió de un cambio sin la venta** (10 · R16.2),
  devolverlo en efectivo abre la anomalía «Saldo de un cambio sin la venta devuelto» (R12.2): por ahí
  podría salir dinero del cajón por un producto que nunca entró.
- **R8.5** **El saldo a favor dice de dónde sale** (Zócalo 00 · R8.1): cada suma y cada resta, con su fecha
  y lo que la causó.
- **R8.6** **Un cliente no debe y tiene saldo a favor a la vez:** el saldo se aplica solo a la deuda
  y queda un único número, lo que debe o lo que tiene a favor. Si a un cliente que debe le aparece
  un saldo a favor, ese saldo baja primero la deuda, cancelando lo más viejo (R7.4), y solo lo que
  sobra queda a favor. Si un cliente con saldo a favor compra en cuenta corriente o recibe una
  «Deuda anterior», el saldo se aplica en el momento a esa deuda. Cada aplicación se ve entre los
  movimientos de la cuenta y del saldo (R5.8, R8.5), no mueve la caja y no es un pago: no lleva
  recibo.

## 9. Reclamar

- **R9.1** **El resumen de cuenta** es un PDF con los datos del negocio, el cliente, el saldo, las
  ventas impagas (fecha, factura, importe y lo que falta pagar) y los pagos del período. Dice que no
  es una factura.
- **R9.2** **El período se elige.** De arranque, va desde la última vez que la cuenta quedó en cero
  hasta hoy; si nunca quedó en cero, desde el primer movimiento.
- **R9.3** **«Para recordar»** lista los clientes atrasados (R5.5), del que más días lleva al que
  menos, cada uno con su nombre, su teléfono, lo que debe, cuánto de eso está atrasado y los días de
  lo más viejo. La ve cualquiera con sesión, como la lista (R1.3). Un cliente dado de baja no está,
  aunque esté atrasado (R10.3).
- **R9.4** **«Recordar»,** en cada renglón de «Para recordar» y en la ficha, abre el WhatsApp del
  dispositivo con el teléfono del cliente y un mensaje armado con su nombre, lo que debe y el enlace
  a su resumen (R9.1); la persona lo puede cambiar ahí y toca «Enviar». Sin teléfono cargado, el
  botón dice que falta el teléfono. El resumen solo, sin recordatorio, se manda igual con «Resumen».
- **R9.5** **Mandar un resumen o un recordatorio** lo hace quien tiene «Cobrar cuentas corrientes» o
  «Administrar clientes». Necesita conexión.
- **R9.6** **Nada sale solo:** la aplicación no manda mensajes ni avisa de una deuda por su cuenta.

## 10. Duplicados, baja y datos personales

- **R10.1** **Unir dos clientes** pide «Administrar clientes». Se elige cuál queda: sus datos son los
  que valen, y las ventas, los pagos, la deuda, el saldo a favor, los pedidos y los presupuestos del
  otro pasan a ese. Antes de unir se ve qué pasa de uno al otro y cómo quedan la deuda y el saldo
  (R8.6), se avisa que no se deshace, y se confirma. El otro deja de existir como cliente. Una
  unión no se deshace: no tiene «Deshacer» ni forma de separar después.
- **R10.2** **Al unir, los datos vacíos del que queda se completan con los del otro** (el teléfono,
  el CUIT, el domicilio, el correo); donde los dos tienen un dato, vale el del que queda.
- **R10.3** **Un cliente no se borra: se da de baja,** con «Administrar clientes». Deja de aparecer
  en todas las listas: la de clientes, «Para recordar» (R9.3) y al elegir un cliente en la venta
  (10 · R4.6); solo se lo ve con el filtro «Dados de baja» (R10.4). Aunque esté atrasado, no cuenta
  en «Atrasados» (R1.10) ni en el número del acceso a «Para recordar»; su deuda sí suma en el total
  que deben los clientes (R1.10; 14 · R15.2). Conserva todo lo suyo y no se
  le vende en cuenta corriente. Se lo puede reactivar (R10.8).
- **R10.4** **Dar de baja un cliente con deuda o con saldo a favor** avisa cuánto debe o cuánto tiene
  y deja hacerlo. Queda en el filtro «Dados de baja con deuda o saldo», desde donde se le sigue
  cobrando la deuda (R7) y devolviendo el saldo (R8.4).
- **R10.5** **Quien vende no tiene «Ver clientes»:** ve solo el nombre, el teléfono y el saldo de
  un cliente (R1.3); el domicilio, el correo, el DNI o CUIT, la nota y las compras se ven con «Ver
  clientes» (R1.2).
- **R10.6** **Si un cliente pide que se borren sus datos** y no tiene deuda ni saldo a favor, quien
  tiene «Administrar clientes» borra sus datos personales: el nombre, el teléfono, el DNI o CUIT, la
  razón social, el domicilio, el correo y la nota. Se borran también de sus presupuestos, sus
  pedidos y sus ventas cuya factura nunca se emitió, aunque estén tipeados en ellos (10). Sus ventas y
  sus pagos quedan a nombre de «Cliente borrado». Las facturas ya emitidas no cambian, por ley. Se confirma antes, con «Borrar los datos
  de Juan Pérez», porque no se recupera.
- **R10.7** **Con deuda o con saldo a favor no se borra:** se dice cuánto debe o cuánto tiene, y que
  primero hay que cobrarlo o devolverlo.
- **R10.8** **Un cliente dado de baja se reactiva,** con «Administrar clientes», desde su ficha en
  el filtro «Dados de baja»: vuelve a la lista y a la venta con todo lo suyo, como estaba. Un
  «Cliente borrado» (R10.6) no se reactiva.
- **R10.9** **Los datos personales de un cliente** son los de la lista de R12.3: se borran a pedido
  (R10.6), no se copian en Quién hizo qué y la captura de un aviso los tapa, con el saldo (00 · R9.4).

## 11. Sin conexión

- **R11.1** **Sin conexión se ve el último saldo conocido de cada cliente, con su hora,** en el
  dispositivo que tiene «Trabajar sin conexión» (15): el nombre, el teléfono, el CUIT y la condición
  frente al IVA, el saldo, el límite, el descuento y la marca «atrasado» de los clientes activos. El
  domicilio, el correo, las notas y las compras no se guardan en el dispositivo.
- **R11.2** **Los pagos se cobran sin conexión** y se mandan solos al volver, en el orden en que se
  hicieron (15). Llevan la marca «Sin mandar» hasta que el servidor los confirma. El recibo se manda
  cuando el pago ya llegó al servidor. La hora del pago es la que le toca según el capítulo 15, y
  el que llega después del cierre de su caja cuenta en esa caja (14 · R7.7).
- **R11.3** **Un pago cobrado sin conexión que al llegar supera la deuda** (porque mientras tanto
  entró otro pago) deja la diferencia como saldo a favor (R7.6).
- **R11.6** **Un pago cobrado sin conexión que se rechaza** (15 · R11.5) no baja la deuda del
  cliente: el dinero igual entró al cajón, así que queda como diferencia de caja (14 · R7.9). No se
  manda el recibo.
- **R11.4** **El alta rápida funciona sin conexión.** Si al volver ya existía un cliente con ese
  teléfono, el cliente nuevo se guarda igual y va a las anomalías como posible duplicado (R12.2).
- **R11.5** **Necesitan conexión:** cambiar datos, habilitar o quitar la cuenta, el límite, el
  descuento, cargar o anular la «Deuda anterior», anular un pago, devolver saldo a favor, mandar un
  resumen o un recordatorio, unir, dar de baja, reactivar y borrar datos. Sin conexión esas
  acciones se ven grises (Zócalo 00 · R4.4).

## 12. Quién hizo qué y las anomalías

- **R12.1** **A Quién hizo qué** (Zócalo 05 · R1.1) va, con quién y cuándo: cada alta (y si fue rápida o por
  el padrón); cada cambio de datos, diciendo qué dato cambió; habilitar o quitar la cuenta
  corriente; el límite y el descuento, con el valor anterior y el nuevo; la «Deuda anterior», con su
  fecha y su importe, y su anulación, con su motivo; cada pago, con su importe, sus medios y a qué
  ventas se aplicó; cada anulación de un pago, con su motivo; el saldo a favor devuelto, con su
  importe; cada unión, con cuál quedó y qué pasó del otro; cada baja y cada reactivación; y cada
  borrado de datos, sin los datos borrados. Mirar una ficha o mandar un resumen no se anota (Zócalo 05 ·
  R1.3).
- **R12.3** **Los datos personales: la única lista de Ferrebress** (punto «Lo privado»):
  - **de un cliente:** el nombre, el teléfono, el DNI o CUIT, la razón social, el domicilio, el
    correo y la nota;
  - **de un proveedor:** su CUIT, su razón social, su nota y el contacto de su vendedor (nombre,
    teléfono y correo).

  Cada uso cita esta lista y dice qué deja pasar:

  | Uso | Qué deja pasar |
  |---|---|
  | Quién hizo qué (05 · R2.5; 08 · R9.1) | Nada: de un cambio se guarda qué dato cambió, quién y cuándo, sin el valor anterior ni el nuevo; un alta tampoco guarda esos valores. Así el borrado a pedido (R10.6) no deja copias en otro lado |
  | La captura de «Algo salió mal» y de un aviso (00 · R9.4) | Nada: todos se tapan |
  | La copia sin conexión (15 · R6.3) | El nombre y el teléfono del cliente, y su CUIT, como excepción, para la factura A sin conexión |
  | Una IA conectada (19 · R4.2) | El nombre del cliente |

  El borrado a pedido (R10.6) borra los de un cliente.
- **R12.2** **Las anomalías de este capítulo** (Zócalo 06 · R9):
  - **«Se pasó del límite de cuenta corriente»:** una venta con conexión que dejó la deuda sobre el
    límite, hecha con «Vender sobre el límite» (R5.3), con el cliente, el límite, la deuda y quién
    la hizo.
  - **«Venta sin conexión sobre el límite»:** una venta en cuenta corriente hecha sin conexión que,
    al llegar, deja la deuda sobre el límite (10, 15).
  - **«Posible cliente duplicado»:** un alta rápida hecha sin conexión cuyo teléfono ya tenía otro
    cliente, con los dos a la vista y un acceso a unirlos (R10.1).
  - **«Saldo de un cambio sin la venta devuelto»:** un saldo a favor devuelto en efectivo a un cliente
    que tenía saldo a favor de un cambio sin la venta (R8.4), con el cliente, lo devuelto, el cambio del
    que salió y quién lo devolvió. También se ve en la tarjeta del cliente.

  Las dos primeras se cierran solas cuando la deuda del cliente vuelve a quedar dentro del límite;
  la tercera, cuando los dos clientes se unen; la cuarta se marca revisada.

## 13. Lo que ve cada rol

- **R13.1** **Este capítulo lo tiene cualquiera que use Clientes,** entero, con sus permisos, salvo lo hecho sin conexión (R11), que pide «Trabajar sin conexión» (15; 02 · R9.2).
- **R13.2** **Quien no tiene «Trabajar sin conexión»** necesita conexión para cobrar una cuenta corriente, como para vender (10 · R20.3).
- **R13.3** **Quien no tiene «Atajos de teclado»** (Zócalo 13; 02 · R9.2) hace todo con el mouse. Con ella, las teclas de
  cada pantalla son sus atajos de arranque ([pantallas](screens.md)).

## Escenarios

### Las pantallas y los permisos

- **E01** **Dado** una persona con sesión y sin ningún permiso de este capítulo, **cuando** abre
  Negocio → Clientes, **entonces** ve la lista con el nombre, el teléfono y el saldo de cada cliente,
  y no ve domicilio, correo, CUIT, nota ni compras, ni ninguna acción.
- **E02** **Dado** una persona con «Ver clientes» y sin los demás, **cuando** abre una ficha,
  **entonces** ve todos los datos, las ventas, los presupuestos, los pedidos y lo que más compra, y
  no puede cambiar nada ni cobrar.
- **E03** **Dado** un rol al que se le tilda «Administrar clientes», **cuando** se lo mira,
  **entonces** «Ver clientes» quedó tildado solo y no se puede destildar.
- **E04** **Dado** una persona sin «Ver clientes», **cuando** pide por fuera de la pantalla el
  domicilio o las ventas de un cliente, **entonces** el servidor no se los da y queda el intento
  rechazado en Quién hizo qué.
- **E05** **Dado** una persona sin «Cobrar cuentas corrientes», **cuando** manda un pago por fuera de
  la pantalla, **entonces** el servidor lo rechaza diciendo qué permiso falta, la deuda no cambia y
  nada entra en la caja.
- **E06** **Dado** alguien sin sesión, **cuando** pide cualquier cosa de este capítulo, **entonces**
  no recibe nada.
- **E07** **Dado** varios clientes, **cuando** se escribe «perez» en el buscador, **entonces** queda
  «Juan Pérez», sin distinguir acentos ni mayúsculas; lo mismo al escribir parte de su teléfono o de
  su CUIT.
- **E08** **Dado** tres clientes que deben $ 10.000, $ 25.000 y $ 0, y uno con $ 4.000 a favor,
  **cuando** se abre la lista, **entonces** arriba dice que deben $ 35.000 y que hay $ 4.000 en saldo
  a favor; al tocar el primero quedan los dos que deben.
- **E09** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se abre una
  ficha, **entonces** el celular muestra la misma ficha.
- **E115** **Dado** la ficha de un cliente en la computadora, con «Atajos de teclado», **cuando** se toca Alt + D, Alt + U,
  Alt + F, Alt + P o Alt + M, **entonces** se va a Datos, Cuenta, Saldo a favor, Pagos o Compras; y
  Alt + C abre «Cobrar».
- **E116** **Dado** la ficha de un cliente, en el celular o en la computadora, **cuando** se la mira,
  **entonces** «Cobrar» está a la vista y «Resumen» y «Recordar» no: están en su «…» («Otras
  cosas»).

### La ficha

- **E10** **Dado** quien tiene «Administrar clientes», **cuando** da de alta un cliente con solo su
  nombre, **entonces** queda guardado, sin cuenta corriente, sin límite y sin descuento.
- **E11** **Dado** un alta, **cuando** se deja el nombre vacío, **entonces** no se guarda y se dice
  que el nombre hace falta.
- **E12** **Dado** un cliente «Juan Pérez», **cuando** se da de alta otro «juan perez», **entonces**
  se avisa que ya hay uno con ese nombre, mostrando cuál, y se puede seguir: quedan los dos.
- **E13** **Dado** un cliente con el teléfono 11 5555-1234, **cuando** a otro se le carga
  1155551234, **entonces** se avisa que ese teléfono ya lo tiene otro cliente, y se puede guardar.
- **E14** **Dado** un cliente con CUIT 20-12345678-6, **cuando** a otro se le carga ese CUIT,
  **entonces** no se guarda y se dice de quién es, con un acceso a su ficha.
- **E15** **Dado** una ficha, **cuando** se tipea un CUIT con el dígito verificador mal,
  **entonces** no se guarda y se dice que el CUIT no es válido.
- **E16** **Dado** una ficha, **cuando** se cambia el domicilio, **entonces** se guarda sin tocar
  ningún botón, aparece el aviso con «Deshacer» y en Quién hizo qué queda que cambió el domicilio,
  sin el anterior ni el nuevo.
- **E17** **Dado** E16, **cuando** se toca «Deshacer» antes de los 5 segundos, **entonces** el
  domicilio vuelve a ser el anterior.
- **E18** **Dado** una persona con «Vender» y sin «Administrar clientes», **cuando** abre la ficha de
  un cliente, **entonces** no puede cambiar ningún dato; si lo intenta por fuera de la pantalla, el
  servidor lo rechaza.
- **E19** **Dado** un cliente que llevó tornillos en 8 ventas y cemento en 3, **cuando** se mira «Lo
  que más compra» con «Ver clientes», **entonces** los tornillos van primero, con sus unidades y la
  última vez.
- **E90** **Dado** una ficha, **cuando** se cambia el teléfono, **entonces** en Quién hizo qué queda
  que cambió el teléfono, quién y cuándo, y no figura el número anterior ni el nuevo.

### El alta rápida y el padrón

- **E20** **Dado** una persona con «Vender» y sin «Administrar clientes», **cuando** en la venta da de
  alta rápido «Marta» con su teléfono, **entonces** el cliente queda guardado y elegido en la venta.
- **E21** **Dado** un alta rápida, **cuando** se tipea solo el nombre, **entonces** se guarda sin
  teléfono.
- **E22** **Dado** un cliente con el teléfono 11 5555-1234, **cuando** en un alta rápida se tipea ese
  teléfono, **entonces** se muestra el cliente que ya existe, con «Usar este» y «Es otro».
- **E23** **Dado** una venta con factura A, **cuando** se tipea un CUIT que no es de ningún cliente,
  **entonces** la razón social, el domicilio y la condición frente al IVA llegan del padrón y el
  cliente queda guardado con ellos.
- **E24** **Dado** un cliente guardado con el CUIT 30-11111111-8, **cuando** en una venta se tipea
  ese CUIT, **entonces** se elige ese cliente y no se crea otro.

### El descuento

- **E25** **Dado** un cliente con 10 % de descuento y un producto de precio calculado $ 2.000,
  **cuando** se lo elige en la venta, **entonces** el renglón queda en $ 1.800 y se ve el descuento
  del cliente.
- **E26** **Dado** E25 y un renglón con precio a mano de $ 1.500, **cuando** se elige al cliente,
  **entonces** ese renglón sigue en $ 1.500.
- **E27** **Dado** un cliente con 10 % de descuento y el tope de descuentos en 15 %, **cuando** en la
  venta se le suma un descuento de 12 %, **entonces** no pide el permiso de pasar el tope: cuenta
  solo el 12 %.
- **E28** **Dado** el descuento de una ficha, **cuando** se escribe 0, 100, un negativo o un texto,
  **entonces** no se guarda y se dice que va un porcentaje mayor que 0 y menor que 100.
- **E91** **Dado** un cliente con 8 % de descuento y un producto de precio calculado $ 10.000,
  **cuando** se lo elige en la venta y se suma un descuento de la venta de 10 %, **entonces** el
  producto baja a $ 9.200 por el descuento del cliente y el de la venta le quita $ 920: quedan
  $ 8.280 antes del redondeo, y no $ 8.200.
- **E92** **Dado** un cliente con 10 % de descuento y una venta con un servicio de $ 3.000 y un ítem
  libre de $ 2.000, **cuando** se lo elige, **entonces** los dos renglones siguen igual.

### La cuenta corriente

- **E29** **Dado** un cliente sin la cuenta habilitada, **cuando** se lo elige en una venta,
  **entonces** «Cuenta corriente» no se puede elegir como medio de pago y dice el motivo en pocas
  palabras, con el detalle en su ayuda (10 · R5.7).
- **E30** **Dado** quien tiene «Administrar clientes», **cuando** habilita la cuenta de un cliente
  con límite $ 100.000, **entonces** queda habilitada, y en Quién hizo qué quedan la habilitación y
  el límite.
- **E31** **Dado** un límite, **cuando** se lo deja vacío, **entonces** la cuenta queda «sin
  límite»; con 0 o un negativo no se guarda y se dice por qué.
- **E32** **Dado** un cliente con límite $ 100.000 que debe $ 90.000, **cuando** quien tiene
  «Vender sobre el límite» le vende $ 20.000 en cuenta corriente, **entonces** la venta avisa que se pasa por
  $ 10.000, se cobra igual y hay una anomalía «Se pasó del límite de cuenta corriente».
- **E33** **Dado** E32, **cuando** el cliente paga $ 30.000, **entonces** la anomalía se cierra sola.
- **E34** **Dado** el ajuste de atraso en 30 días y un cliente cuya venta impaga más vieja es de hace
  31 días, **cuando** se mira la lista, **entonces** está marcado «Atrasado» y aparece en ese
  filtro; con 30 días, no.
- **E35** **Dado** un cliente atrasado, **cuando** se lo elige en una venta, **entonces** se avisa
  cuánto debe y de hace cuántos días es lo más viejo, y la venta sigue.
- **E36** **Dado** un cliente atrasado por una sola venta, **cuando** termina de pagarla,
  **entonces** deja de estar atrasado.
- **E37** **Dado** un cliente con ventas impagas de hace 10, 45 y 70 días por $ 5.000, $ 8.000 y
  $ 12.000, **cuando** se mira su cuenta, **entonces** la antigüedad dice «hasta 30: $ 5.000», «31 a
  60: $ 8.000» y «más de 60: $ 12.000», y cada venta muestra sus días.
- **E38** **Dado** un Administrador que cambia el ajuste de atraso de 30 a 45 días, **cuando** se
  vuelve a abrir la lista, **entonces** un cliente con lo más viejo de hace 40 días ya no está
  atrasado.
- **E39** **Dado** el saldo de una cuenta, **cuando** se lo toca, **entonces** se ven las ventas, los
  pagos y los demás movimientos que lo forman.
- **E93** **Dado** el cliente de E32 y una persona con «Vender en cuenta corriente» y sin «Vender
  sobre el límite», **cuando** quiere cobrarle esos $ 20.000 en cuenta corriente, **entonces** no puede y se le
  dice qué permiso falta; por fuera de la pantalla, el servidor la rechaza y la deuda no cambia.
- **E94** **Dado** un cliente con la cuenta habilitada que debe $ 25.000, **cuando** quien tiene
  «Administrar clientes» le quita la cuenta corriente, **entonces** se avisa que debe $ 25.000 y se
  deja hacerlo; el cliente sigue debiendo $ 25.000, se le puede cobrar, y al elegirlo en una venta
  «Cuenta corriente» no se ofrece.
- **E95** **Dado** E94 y lo más viejo de hace 40 días, **cuando** se abre «Para recordar»,
  **entonces** el cliente figura.
- **E96** **Dado** un cliente con ventas impagas de hace 40 días y el ajuste de atraso en 45,
  **cuando** se mira su cuenta, **entonces** no está atrasado y esa venta figura en «31 a 60».

### La deuda anterior

- **E40** **Dado** quien tiene «Administrar clientes» y un cliente con la cuenta habilitada,
  **cuando** carga una «Deuda anterior» de $ 40.000 con fecha de hace 50 días, **entonces** el
  cliente debe $ 40.000, está atrasado, y no hay factura, ni movimiento de stock, ni nada en la caja.
- **E41** **Dado** una «Deuda anterior», **cuando** se le pone una fecha posterior a hoy o un importe
  de 0, **entonces** no se guarda y se dice por qué.
- **E42** **Dado** un cliente con «Deuda anterior» de $ 40.000 y una venta impaga de $ 10.000 más
  nueva, **cuando** paga $ 45.000, **entonces** la deuda anterior queda cancelada y de la venta
  faltan $ 5.000.
- **E43** **Dado** una persona sin «Administrar clientes», **cuando** manda una «Deuda anterior» por
  fuera de la pantalla, **entonces** el servidor la rechaza.
- **E97** **Dado** una «Deuda anterior» de $ 40.000 cargada al cliente equivocado, **cuando** quien
  tiene «Administrar clientes» la anula con el motivo «Era de otro cliente», **entonces** el
  cliente deja de deber esos $ 40.000 y la «Deuda anterior» se ve como anulada, con el motivo y
  quién la anuló.
- **E98** **Dado** una «Deuda anterior», **cuando** se la quiere anular con el motivo vacío,
  **entonces** no se anula y se pide el motivo.
- **E110** **Dado** un cliente con una «Deuda anterior» de $ 40.000, de la que pagó $ 25.000, y una
  venta impaga de $ 10.000, **cuando** se anula la «Deuda anterior», **entonces** antes se dice que
  $ 10.000 pasan a esa venta y $ 15.000 quedan a favor; después, el pago sigue como estaba, el
  cliente no debe nada y tiene $ 15.000 de saldo a favor.
- **E111** **Dado** E110 con una venta impaga de $ 30.000 en vez de $ 10.000, **cuando** se anula
  la «Deuda anterior», **entonces** los $ 25.000 pasan a esa venta, de la que faltan $ 5.000, y no
  queda saldo a favor.
- **E114** **Dado** una «Deuda anterior» de $ 40.000 con fecha de hace 50 días, cargada hoy,
  **cuando** se mira la cuenta del cliente, **entonces** en la antigüedad figura en «hasta 30», con 0
  días, y el cliente igual está atrasado por su fecha (R5.5).

### Los pagos

- **E44** **Dado** un cliente que debe $ 30.000, **cuando** quien tiene «Cobrar cuentas corrientes»
  toca «Cobrar», **entonces** el importe propuesto es $ 30.000.
- **E45** **Dado** E44, **cuando** cobra $ 30.000 en efectivo, **entonces** la deuda queda en $ 0, lo
  esperado de la caja abierta sube $ 30.000 y el pago aparece en «Cobros de cuenta corriente».
- **E46** **Dado** un cliente con ventas impagas de $ 10.000 (más vieja) y $ 20.000, **cuando** paga
  $ 15.000, **entonces** la primera queda paga y de la segunda faltan $ 15.000.
- **E47** **Dado** E46 sin pagar, **cuando** se elige la venta de $ 20.000 y se cobran $ 20.000,
  **entonces** queda paga esa y la de $ 10.000 sigue impaga.
- **E48** **Dado** un pago de $ 30.000, **cuando** se cargan $ 10.000 en efectivo y $ 20.000 por
  transferencia, **entonces** la deuda baja $ 30.000, a la caja entran $ 10.000 y el cierre informa
  $ 20.000 en transferencias.
- **E49** **Dado** un recargo de 10 % para Crédito en una cuota en Administración, **cuando** se
  cobra un pago de $ 10.000 con Crédito, **entonces** se cobran $ 10.000 y la deuda baja $ 10.000.
- **E50** **Dado** un cliente que debe $ 30.000, **cuando** se cobra un pago de $ 35.000,
  **entonces** antes de cobrar se dice que $ 5.000 quedan a favor; después, la deuda es $ 0 y el
  saldo a favor, $ 5.000.
- **E51** **Dado** un pago, **cuando** se tipea un importe de 0, **entonces** no se puede cobrar.
- **E52** **Dado** un pago recién cobrado, **cuando** se toca enviar el recibo, **entonces** se abre
  WhatsApp con el teléfono del cliente y el enlace a un PDF que dice que no es factura, con lo
  pagado y el saldo que queda.
- **E53** **Dado** un pago recién cobrado, **cuando** se toca «Deshacer» antes de los 5 segundos,
  **entonces** la deuda vuelve, la caja no tiene el pago y no queda como anulado.
- **E54** **Dado** un pago de ayer en efectivo cuya caja sigue abierta, **cuando** se lo anula con el
  motivo «Era de otro cliente», **entonces** la deuda vuelve, lo esperado de la caja baja ese
  importe y el pago se ve como anulado, con el motivo y quién lo anuló.
- **E55** **Dado** un pago en efectivo de $ 10.000 cuya caja ya se cerró, **cuando** se lo anula,
  **entonces** la deuda vuelve, aquel cierre no cambia y la caja abierta tiene un «Ajuste de caja»
  de −$ 10.000 con la referencia al pago.
- **E112** **Dado** un pago de $ 20.000 por transferencia cuya caja ya se cerró, **cuando** se lo
  anula, **entonces** la deuda vuelve, se dice «Hacer la transferencia» y el pago anulado figura en
  el cierre siguiente sin el tilde de «hecho»; cuando quien devuelve la transferencia lo tilda,
  deja de listarse.
- **E56** **Dado** una anulación, **cuando** se deja el motivo vacío, **entonces** no se anula y se
  pide el motivo.
- **E57** **Dado** un pago que llega dos veces al servidor por un corte de red, **cuando** llega la
  segunda, **entonces** hay un solo pago y la deuda bajó una sola vez.
- **E58** **Dado** dos personas cobrando al mismo cliente a la vez, $ 20.000 cada una, sobre una
  deuda de $ 30.000, **cuando** se guardan los dos, **entonces** la deuda es $ 0 y el saldo a favor,
  $ 10.000.
- **E99** **Dado** el pago de E50, que dejó $ 5.000 a favor, y el cliente con esos $ 5.000 sin
  usar, **cuando** se lo anula con su motivo, **entonces** la deuda vuelve a $ 30.000 y el saldo a
  favor queda en $ 0.
- **E120** **Dado** un pago de $ 20.000 con débito, **cuando** se lo anula antes del cierre de su
  caja, **entonces** deja de contar en el total del débito, dice «Anular en el posnet» y queda con
  el tilde de «hecho» sin marcar, listado en el cierre hasta que alguien lo marca (R7.9).
- **E100** **Dado** el pago de E50 y el cliente que ya usó $ 2.000 de ese saldo en una venta,
  **cuando** se lo quiere anular, **entonces** no se anula y se dice que el pago dejó $ 5.000 a
  favor y que quedan $ 3.000.

### El saldo a favor

- **E59** **Dado** un cliente con $ 5.000 a favor, **cuando** se lo elige en una venta, **entonces**
  «Saldo a favor» aparece entre los medios de pago; sin saldo, no aparece.
- **E60** **Dado** un cliente con $ 5.000 a favor, **cuando** quien tiene «Devolver saldo a favor» le
  devuelve $ 5.000, **entonces** su saldo queda en $ 0, la caja abierta tiene un «Saldo a favor
  devuelto» de $ 5.000 y lo esperado baja $ 5.000.
- **E61** **Dado** E60, **cuando** se quiere devolver $ 6.000, **entonces** no se puede y se dice
  cuánto tiene.
- **E62** **Dado** una persona sin «Devolver saldo a favor», **cuando** abre la ficha, **entonces**
  no ve la acción; por fuera de la pantalla, el servidor la rechaza.
- **E63** **Dado** un saldo a favor de hace dos años, **cuando** se mira la ficha, **entonces** sigue
  ahí, entero.
- **E64** **Dado** un saldo a favor, **cuando** se lo toca, **entonces** se ve cada suma y cada resta
  con su fecha y lo que la causó.
- **E101** **Dado** un cliente con $ 5.000 a favor, **cuando** compra $ 8.000 en cuenta corriente,
  **entonces** queda debiendo $ 3.000 y sin saldo a favor, y en su cuenta se ve que $ 5.000 de
  saldo se aplicaron a esa venta; la caja no cambia.
- **E102** **Dado** un cliente que debe $ 10.000, **cuando** una devolución le deja $ 4.000 a favor,
  **entonces** queda debiendo $ 6.000 y sin saldo a favor.
- **E103** **Dado** un cliente que debe $ 3.000, **cuando** la seña de $ 5.000 de un pedido
  cancelado pasa a su saldo, **entonces** la deuda queda en $ 0 y tiene $ 2.000 a favor.
- **E104** **Dado** la lista, **cuando** se filtra «Con deuda» y después «Con saldo a favor»,
  **entonces** ningún cliente aparece en las dos.
- **E113** **Dado** la lista filtrada por «Atrasados», **cuando** se elige «Con saldo a favor»,
  **entonces** «Atrasados» deja de estar elegido y se ven solo los clientes con saldo a favor.

### Reclamar

- **E65** **Dado** un cliente cuya cuenta quedó en cero el 1/3 y después tuvo dos ventas y un pago,
  **cuando** se toca «Resumen», **entonces** el período propuesto va del 1/3 a hoy y el PDF trae el
  saldo, las ventas impagas con su fecha, su factura y su importe, y ese pago.
- **E66** **Dado** E65, **cuando** se cambia el período, **entonces** el PDF trae los pagos del
  período elegido.
- **E67** **Dado** tres clientes atrasados, con lo más viejo de hace 90, 45 y 35 días, **cuando** se
  abre «Para recordar», **entonces** están los tres en ese orden, y los que no están atrasados no
  figuran.
- **E68** **Dado** E67, **cuando** se toca «Recordar» en uno, **entonces** se abre WhatsApp con su
  teléfono y un mensaje con su nombre, lo que debe y el enlace a su resumen; no se manda nada hasta
  que la persona toca «Enviar».
- **E69** **Dado** un cliente atrasado sin teléfono, **cuando** se mira su renglón, **entonces**
  «Recordar» dice que falta el teléfono.
- **E70** **Dado** nadie atrasado, **cuando** se abre «Para recordar», **entonces** dice que no hay
  nadie atrasado.
- **E117** **Dado** un cliente atrasado hace 60 días que se da de baja con su deuda, **cuando** se
  abre «Para recordar», **entonces** no está; **y cuando** se elige el filtro «Dados de baja», está,
  con su deuda, y se le puede cobrar; «Atrasados» y el acceso a «Para recordar» no lo cuentan, y el
  total que deben los clientes sí suma su deuda.

### Duplicados, baja y datos personales

- **E71** **Dado** dos fichas del mismo cliente, una que debe $ 10.000 y otra con $ 3.000 a favor y
  un pedido, **cuando** se las quiere unir eligiendo cuál queda, **entonces** antes se ve que pasan
  las ventas, los pagos, el saldo y el pedido, que el cliente va a quedar debiendo $ 7.000 y sin
  saldo a favor, y que la unión no se deshace.
- **E72** **Dado** E71, **cuando** se confirma, **entonces** queda un solo cliente con todo lo de los
  dos, y en Quién hizo qué queda cuál quedó y qué pasó del otro.
- **E73** **Dado** dos clientes a unir, el que queda sin teléfono y el otro con teléfono, **cuando**
  se unen, **entonces** el que queda tiene ese teléfono.
- **E74** **Dado** un cliente sin deuda ni saldo, **cuando** se lo da de baja, **entonces** deja de
  aparecer en la lista y al elegir cliente en la venta, y aparece en «Dados de baja».
- **E75** **Dado** un cliente que debe $ 12.000, **cuando** se lo da de baja, **entonces** se avisa
  que debe $ 12.000, se deja hacerlo y queda en «Dados de baja con deuda o saldo».
- **E76** **Dado** E75, **cuando** se abre su ficha desde ese filtro, **entonces** se le puede cobrar
  la deuda.
- **E77** **Dado** un cliente sin deuda ni saldo que pide que se borren sus datos, **cuando** quien
  tiene «Administrar clientes» confirma «Borrar los datos de Juan Pérez», **entonces** sus ventas y
  sus pagos quedan a nombre de «Cliente borrado», no queda su teléfono ni su domicilio en ningún
  lado de la ficha, y sus facturas emitidas siguen igual.
- **E78** **Dado** un cliente que debe $ 1.000 o tiene $ 1.000 a favor, **cuando** se quieren borrar
  sus datos, **entonces** no se puede y se dice que primero hay que cobrarlo o devolverlo.
- **E79** **Dado** una persona sin «Administrar clientes», **cuando** intenta unir, dar de baja o
  borrar datos por fuera de la pantalla, **entonces** el servidor lo rechaza sin cambiar nada.
- **E105** **Dado** dos clientes recién unidos, **cuando** se mira la pantalla, **entonces** no hay
  «Deshacer» ni ninguna acción para separarlos.
- **E106** **Dado** un cliente dado de baja, **cuando** quien tiene «Administrar clientes» lo
  reactiva desde el filtro «Dados de baja», **entonces** vuelve a la lista y al elegir cliente en
  la venta, con su cuenta, su límite, su descuento y sus compras como estaban, y la reactivación
  queda en Quién hizo qué.
- **E107** **Dado** un «Cliente borrado», **cuando** se abre su ficha, **entonces** «Reactivar» no
  se ofrece.
- **E108** **Dado** una persona sin «Administrar clientes», **cuando** intenta reactivar un cliente
  por fuera de la pantalla, **entonces** el servidor lo rechaza.
- **E121** **Dado** un cliente con un presupuesto, un pedido y una venta sin factura emitida con su
  nombre y su teléfono, y una venta facturada, **cuando** se borran sus datos, **entonces**
  desaparecen del presupuesto, del pedido y de la venta sin factura, y la factura emitida sigue
  igual (R10.6).

### Sin conexión

- **E80** **Dado** un celular con «Trabajar sin conexión» y sin conexión, **cuando** se elige un
  cliente en la venta, **entonces** se ve su saldo con la hora en que se supo, y no se ve su
  domicilio ni sus compras.
- **E81** **Dado** E80, **cuando** se cobra un pago de $ 10.000 en efectivo, **entonces** queda
  guardado en el dispositivo con la marca «Sin mandar»; al volver la conexión se manda solo, la deuda
  baja y entra en la caja.
- **E82** **Dado** un pago de $ 10.000 cobrado sin conexión a un cliente que debía $ 10.000 y que
  mientras tanto pagó $ 4.000 en otro dispositivo, **cuando** llega al servidor, **entonces** la
  deuda queda en $ 0 y $ 4.000 quedan a favor.
- **E83** **Dado** un alta rápida hecha sin conexión con un teléfono que ya tenía otro cliente,
  **cuando** llega al servidor, **entonces** el cliente nuevo queda guardado y hay una anomalía
  «Posible cliente duplicado» con los dos.
- **E84** **Dado** E83, **cuando** se unen los dos clientes, **entonces** la anomalía se cierra sola.
- **E119** **Dado** un pago de $ 10.000 en efectivo cobrado sin conexión que va a «Hecho sin
  conexión», **cuando** se lo rechaza, **entonces** la deuda del cliente no baja, no se manda el
  recibo y los $ 10.000 quedan como diferencia de caja.
- **E85** **Dado** un dispositivo sin conexión, **cuando** se abre una ficha, **entonces** cambiar
  datos, habilitar la cuenta, anular un pago, devolver saldo, «Resumen» y «Recordar» se ven grises.
- **E86** **Dado** una venta en cuenta corriente hecha sin conexión que al llegar deja la deuda sobre
  el límite, **cuando** el servidor la recibe, **entonces** la venta se guarda y hay una anomalía
  «Venta sin conexión sobre el límite».
- **E109** **Dado** un pago de $ 10.000 en efectivo cobrado sin conexión el lunes a las 18,
  **cuando** llega al servidor el martes, con la caja del lunes ya cerrada, **entonces** la deuda
  baja y el pago cuenta en la caja del lunes, cuyo cierre queda marcado (14 · R7.7).

### Quién hizo qué

- **E87** **Dado** un pago cobrado por una persona y anulado por otra, **cuando** se mira Quién hizo
  qué, **entonces** figuran las dos acciones, con el importe, los medios y el motivo.
- **E88** **Dado** un cliente al que se le borraron los datos, **cuando** se mira la acción del
  borrado, **entonces** dice quién lo hizo y cuándo, sin los datos borrados.
- **E89** **Dado** una persona que abre una ficha y manda un resumen, **cuando** se mira Quién hizo
  qué, **entonces** no hay nada de eso.

### Lo que ve cada rol

- **E118** **Dado** una persona sin «Trabajar sin conexión», **cuando** se corta internet mientras cobra una cuenta corriente, **entonces** «Cobrar» se ve gris con «Sin conexión» y no se guarda nada en el dispositivo.
- **E122** **Dado** un cliente con $ 8.000 a favor que salieron de un cambio sin la venta, **cuando**
  quien tiene «Devolver saldo a favor» le devuelve $ 8.000 en efectivo, **entonces** sale de la caja
  como siempre y hay una anomalía «Saldo de un cambio sin la venta devuelto» con el cliente, los
  $ 8.000, el cambio y quién lo devolvió (R8.4, R12.2).

