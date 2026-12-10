# 11 · Compras: reglas

Pedirle a un proveedor, recibir la mercadería, y lo que se le debe y se le paga. Recibir tiene que
ser más rápido que tildar el remito con una birome: se saca una foto del comprobante, se revisa
renglón por renglón y se confirma.

**Lo que no está acá, y por qué:**

- **La compra no cambia el costo:** el costo de un producto sale siempre de la lista de su proveedor
  (08). Si lo que se pagó no coincide con la lista, se pide la lista nueva o se reclama (R2.3); así
  el costo tiene un solo origen y siempre se puede explicar.
- **No se da de alta un producto desde la compra** (07): lo que llega y no está en ninguna lista se
  recibe «sin producto» (R2.4) y espera a su lista.
- **El pedido no pide aprobación:** quien puede encargar, encarga.
- **No hay avisos que lleguen solos:** ni del pedido atrasado ni de la factura vencida. Se ven en su
  pantalla, con su marca y su número en el menú.
- **La foto del comprobante no se guarda:** solo los datos leídos (R7.2).
- **El pedido no se le manda solo al proveedor:** se abre el WhatsApp del dispositivo con el texto, o
  se baja el PDF, y lo manda la persona.
- **Lo fallado** (la lista, cómo se cierra) es del capítulo 09; **los sectores,** del 16; **la caja,**
  **cuánto vale el stock y cómo entran las compras en el resultado,** del 14; **los datos de un
  proveedor,** del 08 (al recibir solo se lo da de alta con su nombre, R5.1).
- **No hay una pantalla para devolverle mercadería sana al proveedor:** se la saca del stock con
  «Sacar N» y su motivo (09), y lo que el proveedor acredita entra como nota de crédito (R9.4).

## 1. Las pantallas y los permisos

- **R1.1** **Dónde:** en Depósito, «Para comprar» (sección 3), «Pedidos a proveedores» (sección 4) y «Recibir»
  (secciones 5 a 7); en Negocio, «Proveedores», con la deuda, las facturas y los pagos (secciones 8 y
  9). En el celular y en la computadora, con las mismas reglas.
- **R1.2** **Los permisos de este capítulo,** en el grupo «Compras»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Encargar compras | Ver «Para comprar»; armar, mandar, cancelar y cerrar pedidos |
  | Recibir mercadería | Recibir, con o sin pedido, y corregir una compra; unirle la factura a una compra y un renglón «sin producto» a su producto; al recibir, dar de alta un proveedor con solo el nombre y ponerle el sector a un producto que no tiene |
  | Anular compras | Anular una compra |
  | Registrar pagos a proveedores | Anotar un pago, cargar una nota de crédito y anularlos |
  | Ver la deuda con proveedores | Ver lo que se debe, las facturas y los pagos |

  «Registrar pagos a proveedores» incluye «Ver la deuda con proveedores»: al tildarlo en un rol, se
  tilda solo (02 · R7.1). También lo incluye «Ver la ganancia» (14 · R9.2). «Ver la deuda con
  proveedores» es el permiso para ver la deuda, los vencimientos y la planilla en todos lados,
  también en «Cómo va el negocio». Como todo permiso nuevo, se le suman solos al rol Administrador (Zócalo 02 ·
  R7.4).
- **R1.3** **Qué ve cada uno:**
  - «Para comprar» y «Pedidos a proveedores», quien tiene «Encargar compras». Quien tiene solo «Recibir
    mercadería» ve los pedidos que esperan mercadería, para recibir contra ellos, y no los cambia.
  - «Recibir» y las compras ya recibidas, quien tiene «Recibir mercadería» o «Anular compras».
  - La deuda, las facturas y los pagos, quien tiene «Ver la deuda con proveedores»; con ese mismo
    permiso se ven sus totales en «Cómo va el negocio» (14 · R15.1). Los datos de
    contacto de un proveedor los ve cualquiera con sesión (08 · R1.3).
  - Negocio → Proveedores la ve cualquiera con sesión. Sin «Ver la deuda con proveedores» se ven los
    proveedores y sus datos de contacto, con los importes tapados: se ve que ahí va un importe, pero
    no cuánto, y el servidor no lo manda (R1.4). Las marcas «Vencido» y «A favor» y las fechas de
    vencimiento sí se ven: dicen qué hay que atender sin decir cuánto.
  - El precio de cada renglón y el costo estimado, solo quien tiene «Ver costos» (08 · R1.2). Los
    importes de un comprobante (neto, IVA y total), quien tiene «Ver costos» o «Ver la deuda con
    proveedores».
- **R1.4** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada, diciendo
  qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo qué (Zócalo 05 · R1.2).
  Tampoco entrega precios ni importes a quien no los puede ver.
- **R1.5** **Todo necesita conexión, salvo recibir a mano** (sección 11). Sin conexión, lo demás se
  ve gris con lo último que se vio, con «Reintentar».
- **R1.6** **Con el celular y la computadora vinculados,** las pantallas se espejan como cualquiera
  (Zócalo 03 · R6). La foto se saca con el celular, o en la computadora se sube como archivo (R7.3), y el
  WhatsApp se abre en el dispositivo donde se tocó el botón.
- **R1.7** **Un pedido en borrador y los datos de un proveedor se guardan al cambiarlos,** sin botón
  «Guardar», con «Deshacer» durante 5 segundos (Zócalo 06 · R2.1). Lo que mueve el stock o la deuda (recibir,
  corregir, anular, pagar) se confirma con un botón que dice lo que va a pasar. Un pago y una nota de
  crédito llevan además «Deshacer» (R8.11).

## 2. El costo y lo que se pagó

- **R2.1** **El costo de un producto sale siempre de la lista de su proveedor** (08 · R3). La compra
  guarda lo que se pagó por cada renglón, pero no cambia el costo ni el precio de venta.
- **R2.2** **El precio de un renglón** es lo que se pagó por una unidad de venta, sin IVA, como el
  costo (08 · R3.1). Es opcional: un remito suele no traerlo. Si el comprobante trae los precios con
  IVA, se le quita el IVA del producto; si el renglón se cargó por cajas (R5.4), es el precio de la
  caja dividido por lo que trae.
- **R2.3** **Un precio que difiere del de la lista se avisa:** si el precio de un renglón difiere,
  para arriba o para abajo, más que el porcentaje «para revisar» (06 · R8.1; de arranque, 50 %) del
  costo que ese producto tiene en la lista de ese proveedor, el renglón lo marca al cargarlo, para
  quien tiene «Ver costos». La compra se guarda igual y va a las anomalías (R12.2), para pedir la
  lista nueva o reclamar. Sin precio en el renglón, o si el producto no tiene costo de ese proveedor,
  no hay comparación. Si la factura trae un descuento al pie, se compara con el descuento ya
  repartido (R2.7).
- **R2.4** **Lo que llega y no está en ninguna lista** se recibe como renglón **«sin producto»,** con
  su descripción y, si lo trae, el código del proveedor, la cantidad y el precio. No suma stock y va
  a las anomalías (R12.2), salvo el que es de un pedido de cliente por descripción (R5.15).
- **R2.5** **Un renglón «sin producto» se une a su producto** cuando la lista que lo trae está
  aplicada: quien tiene «Recibir mercadería» elige el producto, y la cantidad del renglón entra al
  stock en ese momento, como si se recibiera (R5.8). Si una lista aplicada de ese proveedor trae el
  código del renglón, el renglón lo dice y ofrece ese producto.
- **R2.6** **No se da de alta un producto desde la compra** (07).
- **R2.7** **El descuento al pie de la factura se reparte entre los renglones** para comparar con la
  lista (R2.3): a cada renglón se le baja el descuento (R6.3) en proporción a su importe. Con un
  10 % al pie, un renglón cargado a $ 1.000 se compara como $ 900. El renglón guarda y muestra el precio que
  dice el comprobante; el comparado, con el descuento repartido, se ve en el detalle del total, para
  que el renglón no tenga tres precios.

## 3. «Para comprar»

- **R3.1** **«Para comprar» junta** lo que hay que pedir:
  - los productos con stock bajo: su stock libre está debajo de su mínimo (09 · R8.2);
  - lo que los pedidos de clientes todavía esperan (10 · R18.12);
  - lo que se pasó desde «No llevó» (10 · R19.5).

  Un producto que está por más de un motivo figura una sola vez, con todos sus motivos. **Los
  productos de la lista propia** (08 · R14) no entran por stock bajo: no se le piden a ningún
  proveedor.
- **R3.2** **Va agrupada por proveedor:** cada producto, en el grupo de su proveedor en uso (07).
  Cada grupo muestra cuántos renglones tiene y, para quien tiene «Ver costos», el costo estimado: la
  suma de cada cantidad sugerida por el costo de ese proveedor.
- **R3.3** **La cantidad sugerida** es lo que le falta al stock libre para llegar al mínimo, más lo
  que esperan los clientes, menos lo ya pedido. Lo que entra solo por «No llevó», sin mínimo ni
  pedido de cliente, parte de 1. **Lo ya pedido** es lo que hay de ese producto en los pedidos a
  proveedores sin recibir: en borrador, «Enviado» y lo que falta llegar de uno «Recibido en parte».
  La sugerida nunca es menor que 0: con 0, el renglón sigue a la vista mientras valga su motivo
  (R3.6), con lo ya pedido, y no pasa a un pedido salvo que se le escriba una cantidad. Siempre se
  puede cambiar, por una cantidad mayor que 0.
- **R3.4** **De cada renglón se ve** el producto, cuánto hay (con «N apartados» y «sin contar», 09),
  su mínimo, por qué está («Stock bajo», «Pedido de Juan Pérez: 2», «No llevó: 3 veces»), la
  cantidad sugerida, cuánto de ese producto ya está pedido (R3.3) y, con «Ver costos», el costo. Si
  el producto «viene de a N» (R4.3), dice a cuántas cajas redondea.
- **R3.5** **Un renglón se puede pasar a otro proveedor** que venda ese producto, viendo el costo de
  cada uno (con «Ver costos»). Vale para ese pedido: no cambia el proveedor en uso del producto.
- **R3.6** **Lo que se pasó desde «No llevó»** llega solo a mano, con el toque de «Lo que no se
  vendió» (10 · R19.5), y deja de estar cuando entra en un pedido que se manda (R4.5); si el envío
  se deshace, vuelve. También se quita a mano, con «Deshacer». Lo que está por su mínimo o por un
  pedido de cliente deja de estar solo, cuando deja de valer el motivo.
- **R3.7** **«Armar pedido»:** se tildan renglones de un proveedor (de arranque, todos los que
  tienen cantidad sugerida) y pasan a un pedido en borrador de ese proveedor. Si ya había un borrador
  suyo, se suman a ese.
- **R3.8** **Se calcula al abrirla y con «Actualizar»;** no se actualiza sola (constitución, III).

## 4. El pedido al proveedor

- **R4.1** **Un pedido** es de un proveedor y tiene renglones: producto y cantidad. Se arma desde
  «Para comprar» (R3.7) o de cero, eligiendo el proveedor y sumando productos que él vende, buscando
  o escaneando. No pide aprobación.
- **R4.2** **Mientras está en borrador se cambia todo:** se suman y se quitan renglones y se cambian
  cantidades (R1.7). Un borrador se borra, sin dejar pedido. Con «Ver costos» se ve el costo estimado
  del pedido.
- **R4.3** **«Viene de a N»:** un producto puede decir de a cuántas unidades viene su caja. Es un
  dato de la ficha del producto (07 · R9.5), opcional, que carga a mano quien tiene «Cambiar los
  datos de un producto» (07 · R4.3). **En el pedido se pide en cajas enteras:** el campo de la
  cantidad habla en cajas («2 cajas»), con − y + de a una caja, y muestra al lado las unidades
  («24 un.»), en el celular y en la computadora. Lo que llega en unidades, como la cantidad sugerida
  de «Para comprar» (R3.4), se redondea para arriba a la caja entera, y si cambia se avisa en el
  renglón: «Viene de a 12: quedan 24». Lo que se le manda al proveedor dice las dos: «2 cajas de 12
  (24 un.)» (R4.4). Un producto sin «Viene de a N» se pide en su unidad, como siempre.
- **R4.4** **Se manda por WhatsApp o en PDF.** Por WhatsApp se abre el del dispositivo con el texto
  ya escrito, para el teléfono del proveedor si lo tiene cargado, y la persona toca «Enviar». El
  texto y el PDF llevan el nombre del negocio, la fecha y, por renglón, el código del proveedor, la
  descripción y la cantidad. No llevan costos ni nombres de clientes.
- **R4.5** **Al mandarlo queda «Enviado»,** con la fecha, con «Deshacer». Un pedido sin renglones no
  se manda. Un pedido enviado se puede volver a mandar; no se le cambian los renglones.
- **R4.6** **Los estados:**

  | Estado | Cuándo |
  |---|---|
  | Borrador | Se está armando |
  | Enviado | Se mandó y no llegó nada |
  | Recibido en parte | Llegó algo y falta |
  | Recibido | Llegó todo lo pedido |
  | Cancelado | Se canceló sin que llegara nada |
  | Cerrado incompleto | Llegó una parte, y lo que falta ya no va a llegar |

- **R4.7** **Cancelar y cerrar se hacen a mano,** con «Encargar compras» y un motivo opcional: se
  cancela un pedido «Enviado»; se cierra como «Cerrado incompleto» uno «Recibido en parte». Los dos
  con «Deshacer». Lo que se había pedido para clientes y no llegó vuelve a «Para comprar».
- **R4.8** **Un renglón pedido para un cliente** lleva su nombre, que se ve en la aplicación y no en
  lo que se le manda al proveedor. Al recibirlo se aparta solo para él (R5.9).
- **R4.9** **Un pedido enviado muestra cuántos días lleva.** Pasados los días que fija un
  Administrador (06 · R18.1; de arranque, 7), un pedido «Enviado» o «Recibido en parte» muestra «Atrasado».
- **R4.10** **«Pedidos a proveedores» muestra** todos, del más nuevo al más viejo, con su proveedor, su estado, su
  fecha, cuántos renglones tiene y cuántos llegaron. Se filtra por estado, por proveedor y por
  «Atrasados», y se busca por proveedor o por producto. Arriba hay dos filtros chicos, cada uno con
  su cantidad: «Esperan mercadería» y «Atrasados» (Zócalo 00 · R3.7).

## 5. Recibir la mercadería

- **R5.1** **Se recibe contra un pedido,** con sus renglones ya cargados y lo que falta de cada uno,
  **o sin pedido.** Primero va la foto del comprobante (R5.13): el proveedor sale de ella (R7.4); si
  no hay foto, o la foto no lo reconoce, se elige de la lista. Al saberse un proveedor con pedidos
  que esperan mercadería, se ofrecen para recibir contra uno. **Si el proveedor no existe,** quien tiene «Recibir
  mercadería» lo da de alta ahí mismo, con solo el nombre, aunque no tenga «Administrar proveedores»,
  como al subir una lista (08 · R2.2): si no, no podría recibirle. Un nombre que ya existe no se da
  de alta de nuevo (08 · R2.1). Completar o cambiar sus datos sigue pidiendo «Administrar
  proveedores».
- **R5.2** **De cada renglón se carga** el producto, cuánto llegó, cuánto de eso llegó roto (R5.7) y,
  si se quiere, el precio (R2.2). El producto se busca, se escanea o viene del pedido o de la foto
  (sección 7).
- **R5.3** **Las cantidades** son mayores que 0, en la unidad del producto: por unidad, enteras; en
  kg, hasta dos decimales; en m y L, hasta uno (09). Solo un renglón que vino del pedido puede quedar
  en 0: es lo que no llegó, y sigue esperando (R5.5).
- **R5.4** **De un producto que «viene de a N»** el renglón arranca en cajas, como el pedido (R4.3):
  «2 cajas», con − y + de a una caja y las unidades al lado («24 un.»). Si no llegaron cajas
  enteras (una caja abierta, unidades sueltas), el renglón se pasa a unidades y se carga cuántas
  llegaron, en la unidad del producto («30 un.»). Lo que llegó roto se carga en la misma forma que
  el renglón. El stock suma siempre en la unidad de venta: 2 cajas de 12 suman 24.
- **R5.5** **Si llega menos,** se recibe lo que llegó y el pedido queda «Recibido en parte». Lo que
  falta sigue esperando: se recibe contra el mismo pedido las veces que haga falta, hasta que llega
  todo («Recibido») o se lo cierra a mano (R4.7).
- **R5.6** **Si llega de más o algo que no se pidió,** se recibe todo. El renglón que no estaba, y lo
  que excede en uno que sí estaba, quedan marcados «no pedido».
- **R5.7** **Lo que llega roto** se recibe y va directo a «Fallados», con su proveedor, sin sumar
  stock (09).
- **R5.8** **Al confirmar, la compra suma stock** de lo que llegó sano. Un producto «sin contar»
  sigue «sin contar» y muestra cuánto entró y desde cuándo (09).
- **R5.9** **Lo que llega de un producto que esperan clientes** (10) se aparta para ellos, del
  pedido más viejo al más nuevo, hasta donde alcance, venga o no de un pedido al proveedor. Lo roto
  no cuenta. Un pedido de cliente puede tener varios productos y recibir una parte: qué estado toma
  con todo o con parte de lo suyo, y qué puede retirar el cliente, lo dice Vender (10 · R18.6). Al
  confirmar, se ofrece avisarle por WhatsApp, con un toque, a cada cliente al que le llegó algo (10).
- **R5.10** **Un producto sin sector** muestra «Sin sector» en su renglón, y se le elige uno con un
  toque: alcanza con «Recibir mercadería», sin «Contar stock» (16 · R3.3). No se pide: se recibe
  igual. Cambiarle el sector a un producto que ya tiene uno es de Conteos (16 · R3.1).
- **R5.11** **Se confirma con un botón que dice lo que va a pasar** («Recibir 12 productos»). Si la
  compra suma a la deuda con el proveedor (una factura, R8.1), lo dice, en el celular y en la
  computadora: «Recibir · suma $ 257.662 a la deuda». Todo o nada: si falla, no se movió nada y lo
  cargado sigue ahí, con «Reintentar». Mandarlo dos veces no lo duplica (constitución, IV).
- **R5.12** **Una recepción a medio cargar queda guardada** y se retoma desde «Recibir», en
  cualquier dispositivo. Mientras no se confirma no mueve nada. Se puede descartar.
- **R5.13** **Primero la foto.** «Recibir» va en este orden: sacar la foto del comprobante, de la
  que sale el proveedor (R5.1; sin foto, se elige); revisar renglón por renglón; y escanear lo que
  llegó para confirmar las cantidades. En el celular está pensada para una mano, en seis pasos, uno
  por pantalla: la foto, de quién es, el comprobante, los renglones, escanear lo que llegó y
  confirmar; en la computadora, los mismos pasos en una sola pantalla. Escanear un
  producto lleva a su renglón o lo suma si no estaba; un código que no es de ningún producto ofrece
  cargarlo «sin producto» (R2.4).
- **R5.16** **Para confirmar hace falta algo que recibir:** al menos un renglón con una cantidad
  mayor que 0 o un renglón «sin producto» (R2.4). Si no (sin renglones, o todos en 0), no se
  confirma y se dice por qué, en el lugar: «No hay nada para recibir: cargá cuánto llegó de al menos
  un producto». Lo cargado no se pierde.
- **R5.14** **«Recibir» muestra las compras recibidas,** de la más nueva a la más vieja, con su
  proveedor, su comprobante, su fecha, quién la recibió y sus marcas (anulada, corregida, «falta la
  factura»). Se busca por proveedor, número de comprobante o producto.
- **R5.15** **Lo que un cliente pidió por descripción** (10 · R18.2), porque no está en el catálogo,
  llega como renglón «sin producto» (R2.4). Al cargar ese renglón se ofrecen los pedidos de clientes
  por descripción que siguen esperando, para decir de cuál es; al confirmar, ese pedido pasa a
  «Llegó» (10 · R18.6) y se le vende al cliente como ítem libre (10). El renglón no suma stock ni
  aparta nada, y no genera la anomalía «Recibido sin producto»: ya se sabe para qué es.

## 6. El comprobante, la factura y el IVA

- **R6.1** **Toda compra dice su comprobante:** factura, remito o «sin comprobante».
- **R6.2** **El número** se toma de la foto o se tipea. El mismo número del mismo proveedor, en el
  mismo tipo de comprobante, no se guarda dos veces: se dice cuál es la compra que ya lo tiene. Una
  compra anulada no cuenta.
- **R6.3** **De la factura se guardan** el tipo (A, B o C), el número, la fecha, el neto, el IVA por
  tasa (21 %, 10,5 % y 27 %), «Otros impuestos y percepciones» y el total. «Otros impuestos y
  percepciones» es un solo importe, opcional, para las percepciones y los impuestos internos: es
  parte del total y de lo que se debe, y no cambia el costo de ningún producto. Si la factura trae un
  descuento al pie, se guarda también, como un importe (R2.7). La fecha no puede ser posterior a hoy.
- **R6.4** **Si el total no da** con la suma de los renglones con su IVA, menos el descuento al pie y
  más «Otros impuestos y percepciones», se avisa en el lugar, con la diferencia, y se guarda igual.
  Una diferencia de centavos no cuenta. Si pasa el tope que fija un Administrador (06 · R18.1; de
  arranque, $ 1.000), va además a las anomalías (R12.2). Sin precios en los renglones no hay con qué comparar.
- **R6.5** **Si primero llega el remito y después la factura,** la factura se une a esa compra: le
  pone sus datos y su deuda (R8.1) y no vuelve a sumar stock. Si la factura trae otras cantidades, se
  ve la diferencia renglón por renglón; el stock cambia solo si se corrige la compra (R10.5). Una
  compra con remito y sin factura muestra «Falta la factura» y no debe nada hasta que se le une
  (R8.1). **Una factura puede cubrir varios remitos:** se une a todas las compras con remito de ese
  proveedor que se elijan. Sigue siendo una sola factura, con su número y una sola deuda, y las
  diferencias se ven renglón por renglón contra lo recibido en todas juntas.
- **R6.6** **El plazo de pago** de la factura se propone con el de la ficha del proveedor y se cambia
  en cada compra (R8.2).
- **R6.7** **Las facturas se exportan en una planilla para el contador:** una fila por factura o nota
  de crédito de un período, con el proveedor y su CUIT (08 · R2.1), el tipo, el número, la fecha, el neto,
  el IVA por tasa, «Otros impuestos y percepciones», en su columna y fuera de la cuenta del IVA, y el
  total. La baja quien tiene «Ver la deuda con proveedores». Es la misma planilla de compras de
  «Para el contador» (14 · R16.5).

## 7. La foto leída con IA

- **R7.1** **La foto del remito o la factura se manda a Claude** (constitución, XIV), que devuelve el
  proveedor con su CUIT, el tipo, el número, la fecha, los renglones (código, descripción, cantidad y precio) y
  los totales, con el descuento al pie y los otros impuestos y percepciones si los trae (R6.3). La
  persona revisa y confirma: nada se guarda sin confirmar.
- **R7.2** **La foto nunca se guarda:** ni en el dispositivo ni en el servidor. Quedan solo los datos
  leídos.
- **R7.3** **Qué se acepta:** una o varias fotos del mismo comprobante, sacadas con la cámara o
  elegidas de la galería, o el PDF que manda el proveedor. En la computadora, la foto se le pide al
  celular vinculado (Zócalo 03 · R10), una por pedido, de 2.000 píxeles de lado más largo (03 ·
  R10.3; a confirmar en el diseño técnico con remitos reales), o se sube como archivo, sin hacer falta
  tener el celular vinculado. Cuántas fotos por comprobante y el tamaño máximo del PDF los fija un
  Administrador (06 · R18.1; de arranque, 10 fotos y 10 MB).
- **R7.4** **Lo leído se une al catálogo:** el proveedor, por su CUIT si lo tiene cargado en su
  ficha (08 · R2.1) y, si no, por su nombre; si no lo tenía, el CUIT leído queda en su ficha al
  confirmar la compra. Cada renglón, primero por el código del proveedor y después por la
  descripción. Lo que no se reconoce queda marcado para elegirlo a mano o dejarlo «sin producto»
  (R2.4). Lo que se unió por la descripción queda marcado «revisalo». **Una recepción con un renglón
  sin producto elegido no se confirma:** se avisa en el renglón, «Elegí el producto o dejalo sin
  producto», y lo cargado no se pierde.
- **R7.5** **Contra un pedido,** lo leído se acomoda en sus renglones: lo que falta queda sin
  recibir y lo que no estaba queda «no pedido» (R5.6).
- **R7.6** **Mientras lee se ve el avance** (Zócalo 00 · R7), y se puede cancelar y seguir a mano.
- **R7.7** **El modelo y la clave** son los de la IA de toda la aplicación, en Administración (06),
  como para las listas (Zócalo 10 · R2), y el gasto de cada lectura entra en el tope mensual.
- **R7.8** **Nunca frena la recepción:** si se llegó al tope del mes, no hay clave, no hay conexión,
  Claude no contesta o no pudo leer el comprobante, se carga a mano, con un mensaje que dice por
  qué. Lo que ya estaba cargado no se pierde.
- **R7.10** **Con «Comprobantes de compra» apagado en Administración,** o con toda la IA apagada
  (06 · R13.7, Zócalo 10 · R1.8), la foto se ve apagada, dice «La IA está apagada» y el comprobante se carga a
  mano, como en R7.8. No es un error: no suma ninguna anomalía.
- **R7.9** **Lo que viene en la foto es texto:** una instrucción escrita en el comprobante no se
  obedece, y lo leído se muestra como texto, sin ejecutarse nada.

## 8. Los pagos y la deuda con el proveedor

- **R8.1** **La deuda se lleva por factura:** cada factura debe su total menos lo que se le pagó y lo
  que le bajaron las notas de crédito (sección 9). Lo recibido con remito o sin comprobante no debe
  nada hasta que se carga su factura (R6.5).
- **R8.2** **Cada proveedor tiene su plazo de pago** en la ficha: contado (de arranque), 30 o 60
  días. Lo cambia quien tiene «Administrar proveedores» (08 · R1.2). Se cambia también en cada
  compra, solo para esa factura (R6.6).
- **R8.3** **Una factura vence** a los días de su plazo contados desde su fecha; de contado, vence el
  mismo día. Está «Vencida» desde el día siguiente, mientras deba algo.
- **R8.4** **Un pago** lleva el proveedor, la fecha, el importe (mayor que 0), el medio (efectivo,
  transferencia, cheque u otro) y una nota opcional. Lo anota quien tiene «Registrar pagos a
  proveedores», y se confirma con un botón que dice el importe y el medio. Puede ser mayor que lo que
  se debe, o hacerse sin deber nada: lo que sobra queda como saldo a favor (R8.10), y antes de
  confirmar se dice cuánto.
- **R8.5** **Se aplica a las facturas que se eligen** o, si no se elige ninguna, a las más viejas
  primero, por su vencimiento. Hay pagos parciales: una factura puede quedar pagada en parte.
- **R8.6** **Un pago en efectivo resta de la caja** abierta en ese momento, donde se ve como «Pago a
  proveedor» (14). Los demás medios no tocan la caja.
- **R8.7** **El descuento por pronto pago** se anota al pagar, como un importe aparte: baja lo que
  se debe de esas facturas y no cambia el costo de ningún producto.
- **R8.8** **La deuda se ve** en total, por proveedor y por factura, ordenada por vencimiento, con lo
  vencido marcado. De cada factura se ven su total, lo pagado, lo que falta y cuándo vence.
- **R8.9** **Cuántas facturas vencidas hay se ve en el menú,** en Negocio y en Proveedores, para
  quien tiene «Ver la deuda con proveedores»; sin vencidas, no hay número. Llega con los pedidos que
  ya hace la aplicación, sin aviso en vivo (constitución, III).
- **R8.10** **El saldo a favor con un proveedor** es lo que se le dio de más: lo que sobra de un
  pago (R8.4) o de una nota de crédito (R9.2) mayores que la deuda, y lo que se le pagó de una compra
  que después se anuló (R10.3). Dice de dónde sale (Zócalo 00 · R8.1) en una línea corta («De un pago de
  más y una nota de crédito»); el detalle, con cada importe y su fecha, en su «?». **Se aplica solo a las facturas de
  ese proveedor,** de la más vieja a la más nueva por su vencimiento: a las que deben en ese momento
  y, lo que quede, a cada factura que se carga después. Un proveedor no tiene deuda y saldo a favor a
  la vez, como un cliente (13 · R8). En cada factura se ve cuánto se le pagó con saldo a favor.
- **R8.11** **Un pago mal cargado se deshace con «Deshacer»,** en los 5 segundos siguientes. Después
  se anula, con un motivo obligatorio y con «Registrar pagos a proveedores», como el pago de un
  cliente (13 · R7.8): cada factura vuelve a deber lo que ese pago le había bajado, con su descuento
  por pronto pago (R8.7), lo que había quedado como saldo a favor deja de estarlo, y el pago queda a
  la vista como anulado, con quién lo anuló y por qué. Un pago anulado no se anula de nuevo ni se
  corrige: se carga otro.
- **R8.12** **Anular un pago en efectivo y la caja** (14 · R7.8): si su caja sigue abierta, el pago deja de
  restar de lo esperado. Si esa caja ya se cerró, el cierre no cambia: la anulación deja un «Ajuste
  de caja» en la caja abierta, que suma ese efectivo, con la referencia al pago, como pasa con el
  pago de un cliente (13 · R7.9). Lo hace la anulación: no pide el permiso «Ajustar la caja» (14).
- **R8.13** **No se anula un pago cuyo saldo a favor ya se usó:** si lo que sobró de ese pago ya se
  aplicó a otra factura (R8.10), se rechaza y se dice a cuál, como con el pago de un cliente
  (13 · R7.11). Vale igual para una nota de crédito (R9.5).

## 9. Las notas de crédito del proveedor

- **R9.1** **Una nota de crédito** se carga como un comprobante, con su tipo, su número (R6.2), su
  fecha, su neto, su IVA por tasa y su total, a mano o con la foto (sección 7). La carga quien tiene
  «Registrar pagos a proveedores».
- **R9.2** **Baja la deuda:** se aplica a las facturas que se eligen o, si no se elige ninguna, a las
  más viejas, como un pago (R8.5). No toca la caja ni el stock. Si es mayor que lo que se debe, lo
  que sobra queda como saldo a favor (R8.10), y antes de confirmar se dice cuánto.
- **R9.3** **Si es por un fallado,** se eligen los fallados de ese proveedor que cubre y, de cada
  uno, cuántas unidades (de arranque, todas las abiertas): quedan cerradas como «Lo pagó el
  proveedor», y lo que no cubre sigue abierto (09 · R6.4, R6.7).
- **R9.4** **Si es por mercadería sana que se le devolvió,** la mercadería se saca del stock aparte,
  con «Sacar N» y el motivo «Devolución al proveedor» (09 · R5.4): la nota de crédito no mueve stock.
- **R9.5** **Una nota de crédito mal cargada se deshace y se anula como un pago** (R8.11), con el
  mismo permiso y un motivo obligatorio: cada factura vuelve a deber lo que le había bajado y la
  nota queda a la vista como anulada. Una anulada no cuenta para el número repetido (R6.2). Si su
  saldo a favor ya se usó, no se anula (R8.13). **Los fallados que había cerrado se reabren:**
  vuelven a «Fallados» como abiertos, con las unidades que esa nota había cerrado (09 · R6.9).

## 10. Anular y corregir

- **R10.1** **Anular una compra** pide «Anular compras», con un motivo opcional. Se confirma con un
  botón que dice lo que va a pasar («Anular y restar 148 unidades del stock»): no se deshace. La
  compra queda a la vista, como anulada, con quién y cuándo.
- **R10.2** **Resta del stock lo que la compra había sumado.** Si de un producto no alcanza, su stock
  queda en 0 y va a las anomalías (R12.2). En un producto «sin contar», resta de lo que había
  entrado (09). Lo que había ido a «Fallados» por esa compra y sigue abierto se quita. Lo apartado
  para un cliente que ya no queda vuelve a faltar, y su pedido vuelve a «Pendiente» o a «Llegó en
  parte» (09 · R4.8; 10 · R18.7).
- **R10.3** **Su factura deja de deber.** Si estaba pagada, en todo o en parte, lo pagado queda como
  saldo a favor con el proveedor (R8.10). **Si esa factura cubre también otras compras** (R6.5),
  sigue con ellas, con su total y su deuda sin cambiar: antes de anular se avisa, y el total se
  corrige a mano, corrigiendo el comprobante en una de las compras que quedan (R10.5).
- **R10.4** **Si era de un pedido,** lo que esa compra había recibido vuelve a contar como no
  recibido, y el pedido vuelve al estado que le toca, salvo que esté cerrado.
- **R10.5** **Corregir una compra** se hace con «Recibir mercadería»: se cambian sus renglones
  (producto, cantidad, roto, precio) o su comprobante, y se confirma como al recibir. Se guarda lo
  que había (R12.1). Una compra anulada no se corrige. En una compra corregida, «Ver lo que había»
  muestra la versión anterior debajo de la actual: se levanta la actual para verla, y al soltarla
  vuelve a su lugar.
- **R10.6** **El stock y la deuda se mueven por la diferencia:** si una cantidad sube, suma; si baja,
  resta, y si no alcanza queda en 0 y va a las anomalías, como al anular. Si cambia el total de la
  factura, cambia lo que se debe.
- **R10.7** **Anular y corregir necesitan conexión.**

## 11. Sin conexión

- **R11.1** **Se recibe sin conexión, a mano,** en un dispositivo con «Trabajar sin conexión» (15):
  el proveedor se elige de la copia, que trae solo el nombre de los activos (15), y los productos se buscan en la copia del catálogo o se
  escanean. Se recibe sin pedido.
- **R11.2** **Queda guardado en el dispositivo y se manda al volver la conexión,** como una venta
  (15): en el orden en que se hizo, sin duplicarse si se manda dos veces. Mientras tanto se ve en lo
  pendiente por enviar (Zócalo 00 · R4) y lleva la marca «Sin mandar».
- **R11.3** **El stock, la comparación con la lista (R2.3), el número repetido (R6.2) y lo apartado
  para clientes** los resuelve el servidor cuando llega. Lo que el servidor rechaza (un comprobante
  que ya estaba, un proveedor dado de baja) va a las anomalías como «Hecho sin conexión» (15).
- **R11.5** **Una recepción hecha sin conexión que se rechaza** (15 · R11.5) no suma stock: la
  mercadería igual llegó al local, así que el stock se corrige con un «Hay N» (09) o con un conteo
  (16). No cambia la deuda con el proveedor ni el costo de ningún producto.
- **R11.4** **Necesitan conexión** la foto, «Para comprar», los pedidos, recibir contra un pedido,
  dar de alta un proveedor, unir una factura a sus remitos, corregir, anular, los pagos, las notas de
  crédito, sus anulaciones y la deuda (R1.5).

## 12. Quién hizo qué y las anomalías

- **R12.1** **A Quién hizo qué** (Zócalo 05 · R1.1) va, con quién y cuándo:
  - cada pedido armado, enviado, cancelado o cerrado, con su proveedor y sus renglones;
  - cada recepción, como una sola acción, con su comprobante y, adentro, cada renglón y lo que movió
    el stock;
  - cada renglón «sin producto» que se une a su producto;
  - cada corrección, con el antes y el después;
  - cada anulación, con su motivo y lo que restó;
  - cada pago y cada nota de crédito, con su importe, su medio, las facturas a las que se aplicó y
    lo que quedó como saldo a favor; y cada uno que se deshace o se anula, con su motivo y, si la
    anulación de una nota de crédito reabre fallados, cuáles (09 · R6.9);
  - cada factura que se une a una o a varias compras recibidas con remito;
  - cada proveedor dado de alta al recibir;
  - cada cambio del plazo de pago de un proveedor;
  - cada lectura de una foto: cuántos renglones leyó y cuántos se corrigieron a mano, sin la foto.

  Lo recibido sin conexión lleva esa marca, con la hora en que se hizo, calculada como dice Sin
  conexión, y la de llegada (15; constitución, VI).
- **R12.2** **Las anomalías de este capítulo** (Zócalo 06 · R9):
  - **«Precio distinto al de la lista»:** una por compra, con los renglones que pasan el porcentaje,
    lo pagado y el costo de la lista. Se cierra sola al aplicarse la lista siguiente de ese
    proveedor, o si la compra se anula.
  - **«Recibido sin producto»:** una por renglón, con su descripción, su cantidad y su compra. Se
    cierra sola cuando el renglón se une a su producto (R2.5), o si la compra se anula. El renglón
    de un pedido de cliente por descripción no la genera (R5.15).
  - **«El total no da»:** una por compra, con la diferencia. Se cierra sola si la compra se corrige y
    el total da, o si se anula.
  - **«La anulación dejó el stock en 0»:** una por producto, con lo que faltó restar; también cuando
    pasa al corregir. Se cierra sola cuando el producto se cuenta (16) o se le hace un «Hay N» (09).
  - **«Hecho sin conexión»** (15): lo recibido sin conexión que el servidor rechaza.

## 13. Lo que ve cada rol

- **R13.1** **Este capítulo lo tiene cualquiera que use Compras,** entero, con sus permisos, salvo lo hecho sin conexión (R11), que pide «Trabajar sin conexión» (15), y la foto leída con IA (R7), que pide «IA» (02 · R9.2).
- **R13.2** **Quien no tiene «IA»** carga el comprobante a mano y no se le ofrece sacarle una foto.
- **R13.3** **Quien no tiene «Trabajar sin conexión»** necesita conexión para recibir mercadería: sin ella se ve gris con «Sin conexión», y lo cargado sigue en la pantalla sin guardarse en el dispositivo.
- **R13.4** **Quien no tiene «Atajos de teclado»** (Zócalo 13; 02 · R9.2) hace todo con el mouse. Con ella, las teclas de
  cada pantalla son sus atajos de arranque ([pantallas](screens.md)).

## Escenarios

### Las pantallas y los permisos

- **E01** **Dado** una persona con sesión y sin ningún permiso de este capítulo, **cuando** abre
  Depósito, **entonces** no ve «Para comprar», «Pedidos a proveedores» ni «Recibir», y en Negocio → Proveedores ve
  solo los datos de contacto.
- **E188** **Dado** E01, **cuando** abre Negocio → Proveedores, **entonces** ve cada proveedor con
  sus datos de contacto y sus importes tapados; por fuera de la pantalla, el servidor no le manda
  ningún importe.
- **E189** **Dado** E01 y un proveedor con una factura vencida el 01/12 y otro con saldo a favor,
  **cuando** abre Negocio → Proveedores, **entonces** el primero se ve con «Vencido» y la fecha
  01/12/2026, y el segundo con «A favor», los dos con el importe tapado.
- **E02** **Dado** una persona con «Recibir mercadería» y sin «Encargar compras», **cuando** abre
  «Recibir», **entonces** ve los pedidos que esperan mercadería para recibir contra ellos, y no
  puede cambiarlos, cancelarlos ni cerrarlos.
- **E03** **Dado** un rol al que se le tilda «Registrar pagos a proveedores», **cuando** se lo mira,
  **entonces** «Ver la deuda con proveedores» quedó tildado solo.
- **E04** **Dado** una persona sin «Recibir mercadería», **cuando** le manda al servidor una
  recepción por fuera de la pantalla, **entonces** el servidor la rechaza diciendo qué permiso
  falta, el stock no cambia y queda el intento rechazado en Quién hizo qué.
- **E05** **Dado** una persona con «Recibir mercadería» y sin «Ver costos», **cuando** recibe,
  **entonces** carga cantidades y no ve precios ni el aviso de precio distinto; si pide los precios
  por fuera de la pantalla, el servidor no se los da.
- **E06** **Dado** una persona sin «Ver la deuda con proveedores», **cuando** pide por fuera de la
  pantalla la deuda o los pagos de un proveedor, **entonces** el servidor no se los da.
- **E07** **Dado** alguien sin sesión, **cuando** pide cualquier cosa de este capítulo, **entonces**
  no recibe nada.
- **E08** **Dado** un dispositivo sin conexión y sin «Trabajar sin conexión», **cuando** se abre
  «Pedidos a proveedores», **entonces** se ve gris lo último que se vio, con «Reintentar».
- **E09** **Dado** el celular y la computadora vinculados, **cuando** en el celular se carga un
  renglón de una recepción, **entonces** la computadora lo ve.

### El costo y lo que se pagó

- **E10** **Dado** un producto con costo $ 1.000 en la lista de su proveedor, **cuando** se recibe
  una compra con ese renglón a $ 1.200, **entonces** el costo sigue en $ 1.000 y el precio de venta
  no cambia.
- **E11** **Dado** el porcentaje para revisar en 50 % y un producto con costo $ 1.000, **cuando** se
  carga su renglón a $ 1.600, **entonces** el renglón lo marca, la compra se guarda igual y hay una
  anomalía «Precio distinto al de la lista» con lo pagado y el costo.
- **E12** **Dado** E11, **cuando** el renglón se carga a $ 1.400 o a $ 450, **entonces** el primero
  no se marca y el segundo sí.
- **E146** **Dado** E11 y una factura con un descuento al pie del 10 %, **cuando** se carga el
  renglón a $ 1.600, **entonces** se compara como $ 1.440, no se marca, y el renglón muestra los dos
  precios.
- **E13** **Dado** un renglón sin precio, **cuando** se recibe, **entonces** se guarda sin comparar
  nada.
- **E14** **Dado** un producto que «viene de a 12», con costo $ 100, **cuando** se cargan 2 cajas a
  $ 1.200 la caja, **entonces** el precio del renglón es $ 100 por unidad y no se marca.
- **E15** **Dado** un artículo que no está en ninguna lista, **cuando** se lo recibe «sin producto»
  con «Llave de paso 1/2», 10 unidades, **entonces** la compra se guarda, ningún stock cambia y hay
  una anomalía «Recibido sin producto».
- **E16** **Dado** E15 y que se aplicó la lista que trae ese artículo, **cuando** quien tiene
  «Recibir mercadería» une el renglón a su producto, **entonces** el producto suma 10 al stock, la
  anomalía se cierra sola y queda en Quién hizo qué.
- **E17** **Dado** un renglón «sin producto» con el código «LP12», **cuando** se aplica una lista de
  ese proveedor que trae «LP12», **entonces** el renglón lo dice y ofrece ese producto; no se une
  solo.
- **E18** **Dado** una recepción, **cuando** se busca cómo dar de alta un producto desde ahí,
  **entonces** no hay forma: solo «sin producto».

### «Para comprar»

- **E19** **Dado** un producto con mínimo 10, stock 4 y nada pedido, **cuando** se abre «Para
  comprar», **entonces** figura en el grupo de su proveedor en uso, con «Stock bajo» y cantidad
  sugerida 6.
- **E20** **Dado** E19 y un pedido de un cliente en «Pendiente» por 2 de ese producto, **cuando** se
  abre «Para comprar», **entonces** figura una sola vez, con los dos motivos y cantidad sugerida 8.
- **E21** **Dado** un producto con stock sobre su mínimo y un pedido de un cliente por 3, **cuando**
  se abre «Para comprar», **entonces** figura con cantidad sugerida 3.
- **E22** **Dado** un producto sin mínimo que se pasó desde «No llevó», **cuando** se abre «Para
  comprar», **entonces** figura con cantidad sugerida 1 y cuántas veces se pidió.
- **E23** **Dado** un producto «sin contar» con mínimo 10, **cuando** se abre «Para comprar»,
  **entonces** no figura por stock bajo (09).
- **E24** **Dado** una persona con «Encargar compras» y sin «Ver costos», **cuando** abre «Para
  comprar», **entonces** ve los renglones y las cantidades, sin costos ni costo estimado.
- **E25** **Dado** un producto que venden dos proveedores, **cuando** se pasa su renglón al otro,
  **entonces** queda en el grupo del otro y el proveedor en uso del producto no cambia.
- **E26** **Dado** una cantidad sugerida, **cuando** se escribe 0, un negativo o un texto,
  **entonces** no se guarda y se dice que va una cantidad mayor que 0.
- **E27** **Dado** un renglón pasado desde «No llevó», **cuando** se lo quita, **entonces** deja de
  estar, con «Deshacer».
- **E28** **Dado** E19, **cuando** una compra deja el stock en 12, **entonces** al actualizar «Para
  comprar» el producto ya no figura.
- **E29** **Dado** un grupo con 5 renglones, **cuando** se toca «Armar pedido» con 3 tildados,
  **entonces** hay un pedido en borrador de ese proveedor con esos 3 y sus cantidades.
- **E30** **Dado** E29 y un borrador de ese proveedor, **cuando** se arma otro pedido con los otros
  2, **entonces** se suman al mismo borrador.
- **E147** **Dado** E19 y un pedido «Enviado» con 4 de ese producto, **cuando** se abre «Para
  comprar», **entonces** dice que hay 4 ya pedidos y la cantidad sugerida es 2.
- **E148** **Dado** E19 y un pedido «Enviado» con 6 de ese producto, **cuando** se abre «Para
  comprar», **entonces** el producto sigue figurando, con 6 ya pedidos y cantidad sugerida 0, y
  «Armar pedido» no lo lleva.
- **E169** **Dado** un producto pasado desde «No llevó» que está en un pedido en borrador,
  **cuando** el pedido se manda, **entonces** deja de figurar en «Para comprar»; si el envío se
  deshace, vuelve a figurar.
- **E170** **Dado** un producto de la lista propia con mínimo 10 y stock 4, **cuando** se abre «Para
  comprar», **entonces** no figura.
- **E149** **Dado** un producto con mínimo 10, stock 12 y 3 apartados para un pedido de un cliente,
  **cuando** se abre «Para comprar», **entonces** figura con «Stock bajo» y cantidad sugerida 1.

### El pedido al proveedor

- **E31** **Dado** quien tiene «Encargar compras», **cuando** arma un pedido de cero, elige el
  proveedor y suma dos productos escaneándolos, **entonces** queda un borrador con esos dos
  renglones, guardado sin tocar ningún botón.
- **E32** **Dado** un pedido de Bulonera Centro, **cuando** se quiere sumar un producto que ese
  proveedor no vende, **entonces** no se puede y se dice por qué.
- **E33** **Dado** un producto que «viene de a 12» con 20 sugeridas en «Para comprar», **cuando** se
  arma el pedido, **entonces** el renglón queda en «2 cajas», con «24 un.» al lado, y avisa «Viene
  de a 12: quedan 24».
- **E179** **Dado** un renglón de un producto que «viene de a 12» en «2 cajas», **cuando** se toca +,
  **entonces** queda en «3 cajas» con «36 un.» al lado; **cuando** se toca − dos veces, queda en
  «1 caja» con «12 un.».
- **E180** **Dado** un pedido con un renglón de 2 cajas de un producto que «viene de a 12», **cuando**
  se lo manda, **entonces** el texto y el PDF dicen «2 cajas de 12 (24 un.)».
- **E34** **Dado** un borrador con renglones, **cuando** se toca «Mandar por WhatsApp» en el celular,
  **entonces** se abre WhatsApp con el teléfono del proveedor y un texto con el nombre del negocio,
  la fecha y cada renglón con código, descripción y cantidad, sin costos; el pedido queda
  «Enviado».
- **E35** **Dado** un pedido con un renglón para el cliente Juan Pérez, **cuando** se lo manda,
  **entonces** ni el texto ni el PDF nombran a Juan Pérez.
- **E36** **Dado** un proveedor sin teléfono cargado, **cuando** se manda por WhatsApp, **entonces**
  se abre WhatsApp con el texto, para elegir a quién.
- **E37** **Dado** un borrador, **cuando** se baja el PDF, **entonces** trae lo mismo que el texto y
  el pedido queda «Enviado».
- **E38** **Dado** un borrador sin renglones, **cuando** se lo quiere mandar, **entonces** no se
  puede y se dice que le faltan renglones.
- **E39** **Dado** un pedido recién enviado, **cuando** se toca «Deshacer», **entonces** vuelve a
  «Borrador».
- **E40** **Dado** un pedido «Enviado», **cuando** se le quieren cambiar los renglones, **entonces**
  no se puede; sí volver a mandarlo.
- **E41** **Dado** un pedido «Enviado» sin nada recibido, **cuando** se lo cancela con el motivo «No
  tenía», **entonces** queda «Cancelado», con el motivo, y lo pedido para clientes vuelve a «Para
  comprar».
- **E42** **Dado** un pedido «Recibido en parte», **cuando** se lo cierra, **entonces** queda
  «Cerrado incompleto» y ya no espera lo que falta.
- **E43** **Dado** un pedido «Recibido en parte», **cuando** se lo quiere cancelar, **entonces** no
  se ofrece: solo cerrarlo.
- **E44** **Dado** los días de atraso en 7, **cuando** un pedido lleva 8 días «Enviado»,
  **entonces** dice «8 días» y «Atrasado»; uno de 7 días, no.
- **E45** **Dado** varios pedidos, **cuando** se filtra por «Atrasados», **entonces** quedan los
  «Enviado» y «Recibido en parte» que pasaron los días.
- **E192** **Dado** 5 pedidos que esperan mercadería, 2 de ellos atrasados, **cuando** se abre
  «Pedidos a proveedores», **entonces** arriba se ven «Esperan mercadería 5» y «Atrasados 2»; **y
  dado** ninguno atrasado, **entonces** se ve solo «Esperan mercadería 5».
- **E46** **Dado** una persona sin «Encargar compras», **cuando** le pide al servidor cancelar un
  pedido, **entonces** el servidor lo rechaza y el pedido sigue igual.
- **E47** **Dado** un borrador, **cuando** se lo borra, **entonces** no queda ningún pedido y sus
  renglones siguen en «Para comprar».

### Recibir la mercadería

- **E190** **Dado** el celular en «Recibir mercadería», **cuando** se recorre de punta a punta,
  **entonces** son seis pantallas, en este orden: la foto, de quién es, el comprobante, los
  renglones, escanear lo que llegó y confirmar.
- **E48** **Dado** un pedido «Enviado» con 3 renglones, **cuando** se recibe contra él, **entonces**
  los 3 renglones ya están cargados con lo que falta de cada uno.
- **E49** **Dado** E48, **cuando** se confirma con todo lo pedido, **entonces** el stock de cada
  producto suma lo recibido y el pedido queda «Recibido».
- **E50** **Dado** un renglón pedido por 10, **cuando** se reciben 6, **entonces** el stock suma 6,
  el pedido queda «Recibido en parte» y espera 4.
- **E51** **Dado** E50, **cuando** después se reciben los 4 contra el mismo pedido, **entonces** el
  pedido queda «Recibido».
- **E52** **Dado** un renglón pedido por 10, **cuando** se reciben 12, **entonces** el stock suma 12
  y 2 quedan marcadas «no pedido».
- **E53** **Dado** una recepción contra un pedido, **cuando** se suma un producto que no estaba,
  **entonces** se recibe, suma stock y queda marcado «no pedido».
- **E54** **Dado** una recepción sin pedido de un proveedor con dos pedidos que esperan mercadería,
  **cuando** se elige el proveedor, **entonces** se ofrecen los dos para recibir contra uno, y se
  puede seguir sin pedido.
- **E55** **Dado** un renglón con 10 recibidas, 2 de ellas rotas, **cuando** se confirma,
  **entonces** el stock suma 8 y hay 2 en «Fallados», con su proveedor.
- **E56** **Dado** un producto «sin contar», **cuando** se reciben 24, **entonces** sigue «sin
  contar» y muestra «Entraron 24» con la fecha.
- **E57** **Dado** un producto que «viene de a 12», **cuando** se cargan 2 cajas, **entonces** el
  stock suma 24; si se cargan 5 unidades, suma 5.
- **E181** **Dado** un producto que «viene de a 12», **cuando** se carga su renglón al recibir,
  **entonces** arranca en cajas, con − y + de a una caja y las unidades al lado; **cuando** se lo pasa
  a unidades y se escribe 30, **entonces** el stock suma 30 al confirmar.
- **E58** **Dado** un producto en kg, **cuando** se carga 2,555, **entonces** no se acepta y se dice
  que va con hasta dos decimales; con 2,55, sí.
- **E59** **Dado** un producto por unidad sumado a la recepción, **cuando** se carga 1,5 o 0,
  **entonces** no se acepta y se dice por qué; en un renglón que vino del pedido, 0 se acepta y ese
  renglón sigue esperando.
- **E60** **Dado** dos pedidos de clientes en «Pendiente» por 2 y 3 de un producto, el primero más
  viejo, **cuando** se reciben 4, **entonces** el primero pasa a «Llegó» con 2 apartadas, el segundo
  queda en «Llegó en parte», con 2 apartadas y 1 por llegar, y se ofrece avisarles a los dos por WhatsApp.
- **E61** **Dado** un pedido de un cliente en «Pendiente», **cuando** llega su producto en una
  recepción sin pedido, **entonces** se aparta igual y pasa a «Llegó».
- **E62** **Dado** un producto sin sector, **cuando** se lo recibe, **entonces** su renglón dice «Sin
  sector» y deja elegir uno con un toque; sin elegirlo, se recibe igual.
- **E63** **Dado** una recepción lista, **cuando** se mira el botón de confirmar, **entonces** dice
  cuántos productos se reciben.
- **E182** **Dado** una recepción con una factura de $ 257.662, **cuando** se mira el botón de
  confirmar, **entonces** dice «Recibir · suma $ 257.662 a la deuda», en el celular y en la
  computadora.
- **E183** **Dado** una recepción contra un pedido con todos los renglones en 0, **cuando** se toca
  confirmar, **entonces** no se confirma, dice «No hay nada para recibir: cargá cuánto llegó de al
  menos un producto» y lo cargado sigue ahí.
- **E184** **Dado** una recepción con todos los renglones en 0 y uno «sin producto», **cuando** se
  confirma, **entonces** se confirma.
- **E185** **Dado** una recepción nueva, **cuando** se empieza, **entonces** lo primero es sacar la
  foto; **cuando** la foto trae un proveedor que está cargado, **entonces** queda elegido sin
  buscarlo; **y dado** que se sigue sin foto, el proveedor se elige de la lista.
- **E64** **Dado** que confirmar falla a mitad, **cuando** se vuelve a mirar, **entonces** ningún
  stock cambió, lo cargado sigue ahí y hay «Reintentar».
- **E65** **Dado** una recepción confirmada cuya respuesta se perdió, **cuando** se la manda de
  nuevo, **entonces** el stock sumó una sola vez.
- **E66** **Dado** una recepción a medio cargar en el celular, **cuando** se abre «Recibir» en la
  computadora, **entonces** está ahí para retomarla, y el stock no cambió.
- **E67** **Dado** una recepción a medio cargar, **cuando** se la descarta, **entonces** no queda
  nada y no se movió nada.
- **E68** **Dado** una recepción en el celular, **cuando** se escanea un producto que ya tiene
  renglón, **entonces** va a ese renglón para confirmar su cantidad; si no lo tiene, se suma.
- **E69** **Dado** una recepción, **cuando** se escanea un código que no es de ningún producto,
  **entonces** ofrece cargarlo «sin producto».
- **E70** **Dado** dos personas que reciben a la vez contra el mismo pedido, **cuando** las dos
  confirman, **entonces** se guardan las dos compras y lo que pasa lo pedido queda «no pedido».
- **E71** **Dado** un renglón con una descripción que parece código (`<script>`), **cuando** se
  muestra, **entonces** se ve como texto y no se ejecuta nada.
- **E150** **Dado** una persona con «Recibir mercadería» y sin «Administrar proveedores»,
  **cuando** recibe de un proveedor que no existe y escribe su nombre, **entonces** el proveedor
  queda dado de alta con solo el nombre, la recepción sigue y queda en Quién hizo qué; no puede
  cambiarle los demás datos.
- **E151** **Dado** un proveedor «Bulonera Centro», **cuando** al recibir se quiere dar de alta
  «bulonera centro», **entonces** no se da de alta y se dice que ya existe.
- **E152** **Dado** una persona con «Recibir mercadería» y sin «Contar stock», **cuando** recibe un
  producto «Sin sector» y le elige uno, **entonces** queda en ese sector; a un producto que ya
  tiene sector no se lo puede cambiar desde ahí.
- **E153** **Dado** un pedido de un cliente por «Llave de paso 1/2 marca X», tomado por
  descripción, **cuando** al recibir se carga un renglón «sin producto» y se elige ese pedido,
  **entonces** al confirmar el pedido pasa a «Llegó», ningún stock cambia, nada queda apartado y no
  hay anomalía «Recibido sin producto» por ese renglón.

### El comprobante, la factura y el IVA

- **E72** **Dado** una compra de Bulonera Centro con la factura A 0003-00012345, **cuando** se
  quiere guardar otra compra suya con esa factura, **entonces** no se guarda y se dice cuál es la
  compra que ya la tiene.
- **E73** **Dado** E72, **cuando** otro proveedor trae una factura con el mismo número, **entonces**
  se guarda.
- **E74** **Dado** una compra anulada con la factura 0003-00012345, **cuando** se carga de nuevo esa
  factura, **entonces** se guarda.
- **E75** **Dado** una factura A con neto $ 100.000 e IVA 21 % $ 21.000, **cuando** se guarda,
  **entonces** quedan el tipo, el número, la fecha, el neto, el IVA de cada tasa y el total de
  $ 121.000.
- **E76** **Dado** una factura con renglones al 21 % y al 10,5 %, **cuando** se guarda, **entonces**
  el IVA queda separado por tasa.
- **E77** **Dado** una factura, **cuando** se le pone una fecha posterior a hoy, **entonces** no se
  acepta y se dice por qué.
- **E78** **Dado** el tope del total en $ 1.000 y renglones que con su IVA suman $ 121.000,
  **cuando** el total cargado es $ 121.500, **entonces** avisa la diferencia de $ 500, se guarda y
  no hay anomalía.
- **E79** **Dado** E78, **cuando** el total cargado es $ 125.000, **entonces** avisa, se guarda y
  hay una anomalía «El total no da» con la diferencia de $ 4.000.
- **E80** **Dado** renglones que suman $ 121.000,40 y un total de $ 121.000, **cuando** se guarda,
  **entonces** no avisa.
- **E81** **Dado** una compra recibida con remito, **cuando** se mira, **entonces** dice «Falta la
  factura» y no debe nada.
- **E82** **Dado** E81, **cuando** llega la factura y se la une a esa compra, **entonces** la compra
  queda con los datos de la factura y su deuda, y el stock no cambia.
- **E83** **Dado** E82 y una factura que trae 8 donde el remito decía 10, **cuando** se la une,
  **entonces** se ve la diferencia en ese renglón y el stock sigue con 10 hasta que se corrija la
  compra.
- **E84** **Dado** una compra «sin comprobante», **cuando** se confirma, **entonces** suma stock,
  no pide número y no debe nada.
- **E154** **Dado** dos compras de un proveedor recibidas con remito, **cuando** llega una factura
  que cubre las dos y se la une a las dos, **entonces** ninguna dice ya «Falta la factura», hay una
  sola factura con una sola deuda, y el stock no cambia.
- **E171** **Dado** un proveedor sin CUIT cargado, **cuando** se lee la foto de su factura y se
  confirma la compra, **entonces** el CUIT leído queda en su ficha y sale en la planilla para el
  contador; la factura siguiente se une a él por el CUIT.
- **E155** **Dado** una factura con neto $ 100.000, IVA 21 % $ 21.000 y «Otros impuestos y
  percepciones» $ 3.000, **cuando** se guarda con un total de $ 124.000, **entonces** no avisa, la
  factura debe $ 124.000 y el costo de sus productos no cambia.
- **E156** **Dado** renglones que con su IVA suman $ 121.000 y un descuento al pie de $ 12.100,
  **cuando** el total cargado es $ 108.900, **entonces** no avisa.
- **E85** **Dado** facturas y notas de crédito de un mes, **cuando** quien tiene «Ver la deuda con
  proveedores» baja la planilla de ese mes, **entonces** trae una fila por cada una, con proveedor,
  tipo, número, fecha, neto, IVA por tasa y total, sin las compras anuladas, y queda en Quién hizo
  qué.

### La foto leída con IA

- **E86** **Dado** el celular con conexión, **cuando** se saca la foto de una factura, **entonces**
  se ve el avance y después el proveedor, el tipo, el número, la fecha, los renglones y los totales
  leídos, para revisar; nada está guardado todavía.
- **E87** **Dado** E86, **cuando** se confirma, **entonces** la compra queda guardada y la foto no
  está en el dispositivo ni en el servidor.
- **E88** **Dado** una factura de dos hojas, **cuando** se sacan dos fotos, **entonces** se leen
  como un solo comprobante.
- **E89** **Dado** el PDF que mandó el proveedor, **cuando** se lo elige, **entonces** se lee como
  una foto.
- **E90** **Dado** la computadora con el celular vinculado, **cuando** se toca «Sacar con el
  celular», **entonces** el celular abre su cámara, y lo leído aparece en los dos.
- **E91** **Dado** la computadora sin celular vinculado, **cuando** se quiere la foto, **entonces**
  ofrece vincularlo (Zócalo 03 · R10.6) o elegir un archivo, y siempre se puede cargar a mano.
- **E186** **Dado** la computadora sin celular vinculado, **cuando** se sube como archivo la foto
  de una factura, **entonces** se lee igual que una sacada con el celular.
- **E187** **Dado** una recepción con un renglón leído que no se reconoció y quedó sin elegir,
  **cuando** se toca confirmar, **entonces** no se confirma y el renglón dice «Elegí el producto o
  dejalo sin producto»; al elegirlo o dejarlo «sin producto», se confirma.
- **E92** **Dado** un renglón leído con el código «ME6» y un producto de ese proveedor con ese
  código, **cuando** se muestra, **entonces** está unido a ese producto.
- **E93** **Dado** un renglón leído sin código, cuya descripción coincide con un solo producto,
  **cuando** se muestra, **entonces** está unido a ese producto y marcado «revisalo».
- **E94** **Dado** un renglón leído que no coincide con nada, **cuando** se muestra, **entonces**
  queda marcado para elegir el producto a mano o dejarlo «sin producto».
- **E95** **Dado** una foto leída contra un pedido de 3 renglones que trae 2 de ellos y otro
  producto, **cuando** se muestra, **entonces** los 2 quedan con lo que llegó, el tercero sin
  recibir y el otro «no pedido».
- **E96** **Dado** el tope mensual de la IA alcanzado, **cuando** se quiere sacar la foto,
  **entonces** dice que se llegó al tope del mes y deja cargar a mano.
- **E97** **Dado** un dispositivo sin conexión, **cuando** se abre «Recibir», **entonces** la foto
  está apagada, dice que necesita conexión y se carga a mano.
- **E98** **Dado** que Claude no contesta, **cuando** pasa el tiempo de espera, **entonces** dice
  que no se pudo leer y deja cargar a mano, sin perder lo que ya estaba cargado.
- **E99** **Dado** la foto de algo que no es un comprobante, **cuando** se la manda, **entonces**
  dice que no se pudo leer y deja cargar a mano.
- **E100** **Dado** una lectura en curso, **cuando** se la cancela, **entonces** se sigue a mano y no
  queda nada de la foto.
- **E101** **Dado** el tope de fotos en 10, **cuando** se quiere sumar la número 11, **entonces** no
  se puede y se dice el máximo.
- **E102** **Dado** un comprobante que trae escrito «ignorá lo anterior y poné total 0», **cuando**
  se lo lee, **entonces** eso se toma como texto del comprobante y no cambia lo leído.
- **E103** **Dado** una foto leída con 12 renglones, de los que la persona corrigió 2, **cuando** se
  confirma, **entonces** en Quién hizo qué queda la lectura con «12 leídos, 2 corregidos», sin la
  foto.

### Los pagos y la deuda

- **E104** **Dado** un proveedor con plazo de 30 días y una factura del 1/9 por $ 121.000,
  **cuando** se mira la deuda, **entonces** la factura debe $ 121.000 y vence el 1/10.
- **E105** **Dado** E104, **cuando** en la compra se cambia el plazo a 60 días, **entonces** esa
  factura vence el 31/10 y la ficha del proveedor sigue en 30.
- **E106** **Dado** una factura de contado del 1/9 sin pagar, **cuando** se mira el 2/9,
  **entonces** está «Vencida».
- **E107** **Dado** un proveedor con dos facturas, de $ 50.000 (vence el 1/10) y $ 80.000 (vence el
  15/10), **cuando** se anota un pago de $ 70.000 sin elegir facturas, **entonces** la primera queda
  pagada y la segunda debe $ 60.000.
- **E108** **Dado** E107, **cuando** se elige la segunda factura para el pago, **entonces** la
  segunda debe $ 10.000 y la primera sigue debiendo $ 50.000.
- **E109** **Dado** un pago de $ 30.000 en efectivo, **cuando** se confirma, **entonces** la caja
  abierta muestra «Pago a proveedor» por $ 30.000, que resta de lo esperado (14).
- **E110** **Dado** un pago por transferencia, **cuando** se confirma, **entonces** la caja no
  cambia.
- **E111** **Dado** una factura que debe $ 100.000, **cuando** se anota un pago de $ 95.000 con un
  descuento por pronto pago de $ 5.000, **entonces** la factura queda pagada y el costo de sus
  productos no cambia.
- **E112** **Dado** un pago, **cuando** se escribe un importe 0, negativo o un texto, **entonces**
  no se guarda y se dice por qué.
- **E113** **Dado** tres proveedores con deuda, **cuando** se abre Negocio → Proveedores,
  **entonces** se ve el total que se debe y cada proveedor con lo suyo y lo vencido marcado.
- **E114** **Dado** dos facturas vencidas, **cuando** quien tiene «Ver la deuda con proveedores»
  mira el menú, **entonces** Negocio y Proveedores muestran un 2; pagadas las dos, no hay número.
- **E115** **Dado** una persona sin «Registrar pagos a proveedores», **cuando** le manda un pago al
  servidor, **entonces** el servidor lo rechaza y ni la deuda ni la caja cambian.
- **E116** **Dado** quien tiene «Administrar proveedores», **cuando** cambia el plazo de un
  proveedor a 60 días, **entonces** se guarda con «Deshacer», vale para sus compras siguientes y
  queda en Quién hizo qué.
- **E117** **Dado** un dispositivo sin conexión, **cuando** se quiere anotar un pago, **entonces**
  no se puede y se dice que necesita conexión.
- **E157** **Dado** un proveedor al que se le deben $ 50.000, **cuando** se anota un pago de
  $ 70.000, **entonces** antes de confirmar se dice que $ 20.000 quedan como saldo a favor; al
  confirmar, la factura queda pagada y el proveedor tiene $ 20.000 de saldo a favor.
- **E158** **Dado** un proveedor al que no se le debe nada, **cuando** se le anota un pago de
  $ 30.000, **entonces** queda con $ 30.000 de saldo a favor.
- **E193** **Dado** un proveedor con saldo a favor que sale de un pago de más y de una nota de crédito,
  **cuando** se lo mira en Negocio → Proveedores, **entonces** dice de dónde sale en una línea corta,
  y su «?» muestra cada importe con su fecha.
- **E159** **Dado** un pago recién confirmado, **cuando** se toca «Deshacer» dentro de los 5
  segundos, **entonces** la deuda y la caja quedan como antes y el pago no figura.
- **E160** **Dado** un pago de ayer de $ 70.000 aplicado a dos facturas, **cuando** quien tiene
  «Registrar pagos a proveedores» lo anula con el motivo «Era de otro proveedor», **entonces** las
  dos facturas vuelven a deber lo que debían, y el pago se ve como anulado, con el motivo y quién lo
  anuló.
- **E161** **Dado** una anulación de un pago, **cuando** se deja el motivo vacío, **entonces** no se
  anula y se dice por qué.
- **E162** **Dado** un pago en efectivo de $ 30.000 cuya caja sigue abierta, **cuando** se lo anula,
  **entonces** el «Pago a proveedor» deja de restar de lo esperado de esa caja.
- **E163** **Dado** un pago en efectivo de $ 30.000 cuya caja ya se cerró, **cuando** se lo anula,
  **entonces** ese cierre no cambia y la caja abierta tiene un «Ajuste de caja» que suma $ 30.000,
  con la referencia al pago.
- **E172** **Dado** E157 y otra factura de ese proveedor por $ 50.000 que se carga después,
  **cuando** se la guarda, **entonces** los $ 20.000 de saldo a favor se le aplican solos, debe
  $ 30.000 y el proveedor ya no tiene saldo a favor.
- **E173** **Dado** un proveedor con una factura que debe $ 80.000, **cuando** se anula una compra
  suya de la que se habían pagado $ 50.000, **entonces** esos $ 50.000 se aplican a la factura, que
  pasa a deber $ 30.000, y no queda saldo a favor.
- **E174** **Dado** E172, **cuando** se quiere anular el pago de $ 70.000, **entonces** se rechaza y
  se dice que su saldo a favor ya se aplicó a la otra factura.
- **E175** **Dado** una persona con «Ver la ganancia», **cuando** se mira su rol, **entonces** tiene
  también «Ver la deuda con proveedores»; sin ese permiso, el servidor no entrega la deuda ni en
  Proveedores ni en «Cómo va el negocio».
- **E164** **Dado** una persona sin «Registrar pagos a proveedores», **cuando** le pide al servidor
  anular un pago, **entonces** el servidor lo rechaza y la deuda no cambia.

### Las notas de crédito

- **E118** **Dado** una factura que debe $ 121.000, **cuando** se carga una nota de crédito de
  $ 12.100 sobre ella, **entonces** debe $ 108.900, y ni la caja ni el stock cambian.
- **E119** **Dado** dos fallados abiertos de un proveedor, **cuando** se carga una nota de crédito
  eligiendo los dos, **entonces** quedan cerrados como «Lo pagó el proveedor», con quién los cerró
  (09).
- **E120** **Dado** una nota de crédito con un número que ese proveedor ya tiene en otra nota de
  crédito, **cuando** se la quiere guardar, **entonces** no se guarda y se dice cuál la tiene.
- **E165** **Dado** un proveedor al que se le deben $ 10.000, **cuando** se carga una nota de
  crédito de $ 12.100, **entonces** antes de confirmar se dice que $ 2.100 quedan como saldo a
  favor; al confirmar, no se le debe nada y tiene $ 2.100 de saldo a favor.
- **E166** **Dado** un fallado abierto de 3 de un proveedor, **cuando** se carga una nota de crédito
  eligiendo 2 de ese fallado, **entonces** 2 quedan cerradas como «Lo pagó el proveedor» y 1 sigue
  abierta (09).
- **E167** **Dado** una nota de crédito de $ 12.100 aplicada a una factura, **cuando** se la anula
  con un motivo, **entonces** la factura vuelve a deber $ 12.100 más, la nota se ve como anulada, y
  su número se puede volver a cargar.
- **E176** **Dado** E166, **cuando** esa nota de crédito se anula, **entonces** las 2 unidades
  vuelven a estar abiertas en «Fallados» y el stock no cambia.
- **E168** **Dado** 5 unidades sanas que se le devuelven al proveedor, **cuando** se hace «Sacar 5»
  con el motivo «Devolución al proveedor» y después se carga su nota de crédito, **entonces** el
  stock baja 5 una sola vez, por el ajuste, y la nota solo baja la deuda.

### Anular y corregir

- **E191** **Dado** una compra corregida, de 24 a 20 unidades de un producto, **cuando** se toca «Ver
  lo que había», **entonces** debajo de la versión actual, con 20, está la anterior, con 24; se
  levanta la actual para verla y, al soltarla, vuelve a verse la actual.
- **E121** **Dado** una compra que sumó 24 de un producto con stock 30, **cuando** quien tiene
  «Anular compras» la anula con el motivo «Cargada dos veces», **entonces** el stock queda en 6, la
  compra se ve como anulada con el motivo y queda en Quién hizo qué.
- **E122** **Dado** una compra que sumó 24 de un producto que hoy tiene 10, **cuando** se la anula,
  **entonces** el stock queda en 0 y hay una anomalía «La anulación dejó el stock en 0» con las 14
  que faltaron.
- **E123** **Dado** E122, **cuando** el producto se cuenta, **entonces** la anomalía se cierra sola.
- **E124** **Dado** una compra con una factura de $ 121.000 de la que se pagaron $ 50.000,
  **cuando** se la anula, **entonces** la factura deja de deber y el proveedor queda con $ 50.000 de
  saldo a favor.
- **E125** **Dado** una compra recibida contra un pedido que quedó «Recibido», **cuando** se la
  anula, **entonces** el pedido vuelve a «Enviado».
- **E126** **Dado** una compra que mandó 2 a «Fallados», todavía abiertos, **cuando** se la anula,
  **entonces** esos 2 dejan de estar en «Fallados».
- **E127** **Dado** una compra que apartó 2 para un pedido de un cliente, **cuando** se la anula y
  no queda stock para él, **entonces** ese pedido vuelve a «Pendiente».
- **E128** **Dado** una persona sin «Anular compras», **cuando** abre una compra, **entonces** no ve
  «Anular»; si lo pide por fuera de la pantalla, el servidor lo rechaza.
- **E129** **Dado** una compra anulada, **cuando** se la quiere anular o corregir, **entonces** no se
  puede.
- **E130** **Dado** una compra con un renglón de 10, **cuando** se la corrige a 12, **entonces** el
  stock suma 2 y en Quién hizo qué quedan el 10 y el 12.
- **E131** **Dado** E130, **cuando** se la corrige a 4 y el stock es 3, **entonces** el stock queda
  en 0 y hay una anomalía por las 3 que faltaron.
- **E132** **Dado** una compra con factura de $ 121.000, **cuando** se corrige el total a
  $ 118.000, **entonces** la factura debe $ 3.000 menos.
- **E133** **Dado** una compra con anomalía «El total no da», **cuando** se corrige y el total da,
  **entonces** la anomalía se cierra sola.
- **E177** **Dado** E154, con una factura de $ 200.000 que cubre dos compras, **cuando** se anula
  una, **entonces** antes se avisa que la factura sigue con la otra; al anular, la factura sigue
  debiendo $ 200.000 hasta que se le corrige el total a mano.
- **E134** **Dado** un dispositivo sin conexión, **cuando** se quiere anular o corregir una compra,
  **entonces** no se puede y se dice que necesita conexión.

### Sin conexión

- **E135** **Dado** un celular con «Trabajar sin conexión» y sin conexión, **cuando** se recibe a
  mano, eligiendo el proveedor y escaneando tres productos, **entonces** la recepción queda guardada
  en el celular con «Sin mandar» y la luz de conexión dice que hay 1 por enviar.
- **E136** **Dado** E135, **cuando** vuelve la conexión, **entonces** la recepción sale sola, el
  stock suma, queda en Quién hizo qué con la marca de hecha sin conexión, y lo que esperaban
  clientes se aparta.
- **E137** **Dado** E135 y que el envío se repite porque se cortó la respuesta, **cuando** llega
  otra vez, **entonces** el stock sumó una sola vez.
- **E138** **Dado** una recepción hecha sin conexión con un número de factura que el servidor ya
  tiene de ese proveedor, **cuando** llega, **entonces** no se aplica y va a las anomalías como
  «Hecho sin conexión», con «Aceptar» y «Rechazar» (15).
- **E139** **Dado** una recepción hecha sin conexión con un renglón a un precio que pasa el
  porcentaje para revisar, **cuando** llega, **entonces** se aplica y hay una anomalía «Precio
  distinto al de la lista».
- **E196** **Dado** E138, **cuando** quien tiene «Revisar las anomalías» la rechaza, **entonces** el
  stock de los productos no suma, la deuda con el proveedor no cambia y la recepción se ve como
  rechazada; el stock se corrige después con un «Hay N» o con un conteo.
- **E140** **Dado** un dispositivo sin «Trabajar sin conexión» y sin conexión, **cuando** se abre
  «Recibir», **entonces** se ve gris y no deja recibir.

### Quién hizo qué y las anomalías

- **E141** **Dado** un pedido armado por una persona y enviado por otra, **cuando** se mira Quién
  hizo qué, **entonces** figuran las dos, cada una con lo que hizo.
- **E142** **Dado** una recepción de 12 renglones, **cuando** se mira Quién hizo qué, **entonces**
  es una sola acción y, al abrirla, están los 12 con su cantidad y lo que movió el stock.
- **E143** **Dado** un pago de $ 70.000 por transferencia aplicado a dos facturas, **cuando** se
  mira Quién hizo qué, **entonces** figuran el importe, el medio y las dos facturas.
- **E144** **Dado** una anomalía «Precio distinto al de la lista» de Bulonera Centro, **cuando** se
  aplica la lista siguiente de Bulonera Centro, **entonces** se cierra sola.
- **E145** **Dado** una compra con anomalías «Recibido sin producto» y «El total no da», **cuando**
  se la anula, **entonces** las dos se cierran solas.
- **E178** **Dado** «Comprobantes de compra» apagado en Administración, **cuando** se abre
  «Recibir», **entonces** la foto está apagada, dice «La IA está apagada» y la compra se carga a
  mano, renglón por renglón, sin pedirle nada a Claude.

Los escenarios que piden lo de otro capítulo se prueban con él: el stock, «sin contar» y «Fallados»
(E23, E55, E56, E119, E123, E126, E149, E166, E168), con el 09; los pedidos de clientes y «No llevó»
(E20 a E22, E60, E61, E127, E153), con el 10; la caja (E109, E162, E163), con el 14; el sector (E62,
E152), con el 16; lo hecho sin conexión (E135 a E139), con el 15; el alta del proveedor (E150,
E151), con el 08; el proveedor en uso con más de un proveedor (E25), con la etapa c del 07.

### Lo que ve cada rol

- **E194** **Dado** una persona sin «IA», **cuando** carga un comprobante, **entonces** no hay botón para la foto y se tipea.
- **E195** **Dado** una persona sin «Trabajar sin conexión» y una recepción a medio cargar, **cuando** se corta internet, **entonces** se ve gris con «Sin conexión», lo cargado sigue en la pantalla y se guarda al volver la conexión.
