# 11 · Compras: resumen

Pedirle a un proveedor, recibir la mercadería, y lo que se le debe y se le paga. Reglas completas en
[rules.md](rules.md).

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** el capítulo entero, cualquiera que use Compras, con sus permisos, salvo sin
conexión («Trabajar sin conexión») y la foto leída con IA («IA»); quien no tiene «Atajos de teclado»
(Zócalo 13) hace todo con el mouse (R13; 02 · R9.2).

## Lo decidido hasta ahora

### El costo

- **El costo de un producto sale siempre de la lista de su proveedor** (08). La compra guarda lo que
  se pagó, pero no cambia el costo. Si el precio de un renglón difiere del de la lista más del
  porcentaje «para revisar» (08), va a las anomalías, para pedir la lista nueva o reclamar. El
  descuento al pie de la factura se reparte entre los renglones antes de comparar.
- **Lo que llega y no está en ninguna lista** se recibe como renglón «sin producto», con su
  descripción: no suma stock y va a las anomalías. Cuando llega la lista, el renglón se une al
  producto y su cantidad entra al stock. No se da de alta un producto desde la compra (07).

### «Para comprar» y el pedido al proveedor

- **«Para comprar»** junta lo que tiene stock bajo (su stock libre está debajo de su mínimo, 09), lo
  que esperan los pedidos de clientes (10) y lo pasado a mano desde «No llevó» (10), que sale al
  entrar en un pedido enviado. Los productos de la lista propia no entran. Va agrupada por
  proveedor, con la cantidad sugerida y, para quien tiene «Ver costos» (08), el costo estimado.
- **La cantidad sugerida** es lo que le falta al stock libre para llegar al mínimo, más lo que
  esperan los clientes, menos lo ya pedido a proveedores y sin recibir; siempre se puede cambiar.
- **Cada producto va al proveedor en uso** (07); un renglón se puede pasar a otro proveedor que lo
  venda, viendo su costo.
- **«Viene de a N»:** lo carga a mano, en la ficha del producto, quien tiene «Cambiar los datos de un
  producto» (07). El pedido se pide en cajas («2 cajas», con − y + de a una caja y las unidades al
  lado); lo sugerido se redondea para arriba a la caja. Al recibir, el renglón arranca en cajas y se
  pasa a unidades si no llegaron cajas enteras; el stock suma en la unidad de venta.
- **El pedido** se arma desde «para comprar» o de cero y se manda por WhatsApp (se abre el del
  dispositivo con el texto) o en PDF. Lleva el nombre del negocio, la fecha y, por renglón, código,
  descripción y cantidad, sin costos. No pide aprobación. Un pedido enviado no se edita: se vuelve a
  mandar.
- **Estados:** Borrador, Enviado, Recibido en parte, Recibido, Cancelado y Cerrado incompleto (lo que
  falta ya no va a llegar).
- **Un renglón pedido para un cliente** lleva su nombre y, al recibirlo, se aparta solo para él (10).
  Si de su pedido llega una parte, se le avisa igual. Lo que pidió por descripción llega como
  renglón «sin producto», se dice de qué pedido es, y el pedido pasa a «Llegó», sin anomalía.
- **Un pedido enviado** muestra cuántos días lleva; pasados los días que fija Administración (06),
  aparece «Atrasado». No hay avisos que lleguen solos.

### Recibir la mercadería

- **Se recibe contra un pedido,** con los renglones ya cargados, **o sin pedido.** Un proveedor que
  no existe se da de alta ahí mismo, con solo el nombre y con «Recibir mercadería». La recepción a
  medio cargar queda guardada.
- **Quien recibe sin «Ver costos»** carga cantidades y no ve precios.
- **Un producto sin sector** muestra «Sin sector» y se le elige uno con un toque, con «Recibir
  mercadería» (16).
- **Si llega menos,** el pedido queda «Recibido en parte» y lo que falta sigue esperando hasta que se
  cierra a mano como «Cerrado incompleto».
- **Si llega de más o algo que no se pidió,** se recibe todo, marcado «no pedido».
- **Lo que llega roto** se recibe y va directo a «Fallados», sin sumar stock (09).
- **Una compra suma stock;** un producto «sin contar» sigue así y muestra cuánto entró (09).
- **El comprobante** es factura, remito o «sin comprobante». Si primero llega el remito y después la
  factura, la factura se une a esa compra y no vuelve a sumar stock; una factura puede cubrir varios
  remitos. Lo recibido con remito o sin comprobante no debe nada hasta que se carga su factura.
- **El número del comprobante** se toma de la foto o se tipea; el mismo número del mismo proveedor,
  en el mismo tipo de comprobante, no se guarda dos veces.
- **De la factura se guardan** el tipo (A, B o C), el número, la fecha, el neto, el IVA por tasa,
  «Otros impuestos y percepciones» (un solo importe), el descuento al pie y el total, y se exportan
  en una planilla para el contador. Si el total no da con la suma de los
  renglones, avisa y se guarda igual; si la diferencia pasa un tope de Administración (06), va a las
  anomalías.
- **Primero la foto:** sacar la foto, de la que sale el proveedor (sin foto, se elige), revisar
  renglón por renglón y escanear lo que llegó para confirmar cantidades. En el celular, seis pasos,
  uno por pantalla (la foto, de quién, el comprobante, los renglones, escanear y confirmar), con una
  mano.
- **Confirmar** pide al menos una cantidad mayor que 0 o un renglón «sin producto», y ningún
  renglón sin producto elegido («Elegí el producto o dejalo sin producto», en el renglón); el botón
  dice lo que va a pasar y, si suma a la deuda, cuánto: «Recibir · suma $ X a la deuda».

### La foto leída con IA

- **La foto del remito o la factura se manda a Claude** (constitución, XIV), que devuelve el
  proveedor, el tipo, el número, la fecha, los renglones (código, descripción, cantidad y precio) y
  los totales. La persona revisa y confirma. La foto nunca se guarda: solo los datos leídos. Acepta
  varias fotos por comprobante y el PDF que manda el proveedor.
- **En la computadora,** la foto se le pide al celular vinculado (Zócalo 03 · R10) o se sube como archivo,
  sin el celular vinculado.
- **Lo leído se une al catálogo** primero por el código del proveedor y después por la descripción; lo
  que no se reconoce queda marcado para elegirlo a mano. Nada se guarda sin confirmar.
- **El modelo y la clave** se eligen en Administración, como para las listas (08), y el gasto entra en
  el tope mensual de la IA.
- **Si se llegó al tope o no hay conexión,** se carga a mano, con un mensaje que dice por qué. Nunca
  frena la recepción. Con «Comprobantes de compra» apagado en Administración (Zócalo 10 · R1), también se
  carga a mano, y no es un error.

### Pagos y deuda con el proveedor

- **Cada proveedor tiene su plazo de pago** en la ficha (contado, 30 o 60 días), que se cambia en cada
  compra; se cuenta desde la fecha de la factura.
- **Un pago** lleva fecha, importe y medio: efectivo, que resta de la caja como «Pago a proveedor»
  (14), transferencia, cheque u otro. Se aplica a las facturas que se eligen o, si no se elige
  ninguna, a las más viejas. Hay pagos parciales.
- **Un pago o una nota de crédito mayor que la deuda** deja saldo a favor con el proveedor, que se
  aplica solo a sus facturas, de la más vieja a la más nueva, como en Clientes (13); de dónde sale,
  en una línea corta, y el detalle en «?».
- **No se anula** un pago o una nota de crédito cuyo saldo a favor ya se usó. Anular una nota de
  crédito reabre los fallados que había cerrado (09).
- **Un pago o una nota de crédito mal cargados** se deshacen con «Deshacer» y después se anulan, con
  un motivo, como en Clientes (13); el efectivo de una caja ya cerrada vuelve con un «Ajuste de
  caja» (14).
- **El descuento por pronto pago** se anota al pagar y baja lo que se debe, no el costo.
- **La deuda** se ve en total, por proveedor y por factura, ordenada por vencimiento, con lo vencido
  marcado y un número en el menú.
- **Una nota de crédito del proveedor** se carga como un comprobante que baja la deuda; si es por un
  fallado, lo cierra, entero o en parte, como «Lo pagó el proveedor» (09).
- **Devolverle mercadería sana al proveedor** se hace con «Sacar N» y el motivo «Devolución al
  proveedor» (09); lo que acredita se carga como nota de crédito.

### Anular y corregir

- **Anular una compra** pide «Anular compras», con motivo opcional. Resta del stock lo que había
  sumado; si no alcanza, el stock queda en 0 y va a las anomalías. Si estaba pagada, lo pagado queda
  como saldo a favor con el proveedor.
- **Corregir una compra** se hace con «Recibir mercadería», guardando lo que había; el stock y la
  deuda se mueven por la diferencia. «Ver lo que había» muestra la versión anterior debajo de la
  actual, y se levanta la actual para verla.

- **Anular una compra cuya factura cubre varios remitos** deja la factura con las otras compras; su
  total se corrige a mano.

### Permisos (02)

- **«Ver la deuda con proveedores»** es el permiso para ver la deuda en todos lados, también en «Cómo
  va el negocio» (14); lo incluyen «Registrar pagos a proveedores» y «Ver la ganancia».

- **Compras trae:** «Encargar compras» (armar, mandar, cancelar y cerrar pedidos), «Recibir
  mercadería» (recibir y corregir), «Anular compras», «Registrar pagos a proveedores» (pagos y notas
  de crédito, y anularlos; incluye ver la deuda) y «Ver la deuda con proveedores». Al instalar, todos
  van al Administrador (Zócalo 02 · R7.4). Los costos se ven solo con «Ver costos» (08).

### Sin conexión (15)

- **Se recibe sin conexión a mano,** buscando en la copia del catálogo o escaneando; queda guardado en
  el dispositivo y se manda al volver, como una venta. La foto, los pedidos y los pagos necesitan
  conexión.

### Quién hizo qué (05) y anomalías (06)

- **Se anota** cada pedido (armado, enviado, cancelado o cerrado), cada recepción con sus renglones y
  lo que movió el stock, cada corrección con el antes y el después, cada anulación, cada pago y nota
  de crédito con su importe y medio, y cada lectura de foto (cuántos renglones leyó y cuántos se
  corrigieron a mano, sin la foto).
- **Van a las anomalías:** un precio que difiere de la lista más del porcentaje de revisar, un renglón
  «sin producto», un total que no da con los renglones, una anulación que deja el stock en 0 y lo
  recibido sin conexión que el servidor rechaza.

### Las pantallas

- **En Depósito:** «Para comprar», «Pedidos a proveedores» (arriba, dos filtros chicos con su
  cantidad: «Esperan mercadería» y «Atrasados»), «Recibir» (con la foto y la carga a mano) y «Fallados»
  (09).
- **En Negocio:** «Proveedores», con la deuda, las facturas y los pagos. La ve cualquiera: sin «Ver
  la deuda con proveedores», los proveedores y sus contactos, con los importes tapados y a la vista
  «Vencido», «A favor» y las fechas de vencimiento.

## Lo que falta decidir

Nada.
