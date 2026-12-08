# 10 · Vender: presupuestos, pedidos y «No llevó»

Parte de las [reglas de Vender](rules.md): los presupuestos (R17), los pedidos de clientes de lo que
no hay (R18) y lo que no se vendió (R19). La numeración de reglas y de escenarios es la del capítulo.

**Lo que no está acá, y por qué:**

- **Un presupuesto no reserva stock:** apartar mercadería por un papel que quizás no vuelve deja el
  estante vacío para el que sí compra. Avisa al convertirlo si no alcanza.
- **No hay permisos aparte:** presupuestos y pedidos los hace quien tiene «Vender».
- **Nada le llega solo al cliente:** avisarle que llegó su pedido es un toque de quien atiende, que
  abre WhatsApp.
- **La seña no vuelve en dinero al cancelar:** queda como saldo a favor del cliente (13).
- **Vaciar una venta no anota «No llevó»:** se anota solo cuando alguien lo toca, para que la lista
  no se llene de ventas borradas por error.
- **Pedirle al proveedor** lo que piden los clientes es de Compras (11): acá el pedido solo aparece
  en «Para comprar».

## 17. Presupuestos

- **R17.1** **Los hace quien tiene «Vender».** Necesitan conexión: sin ella, la pantalla y «Guardar
  como presupuesto» están en gris (R8.6).
- **R17.2** **Un presupuesto se arma como una venta** (R2 y R3), con los mismos permisos para el
  precio a mano y los descuentos, y se guarda con «Guardar como presupuesto» en lugar de cobrarlo. Al
  guardarlo recibe un número propio, correlativo, y la venta queda vacía. No lleva medios de pago:
  su total es el de los renglones con sus descuentos y el redondeo (R3.7), sin recargo por medio.
- **R17.3** **La vigencia:** los días que fija Administración (R9.5); de arranque, 7. Se cambia en
  cada presupuesto, antes de guardarlo, por un entero de 1 día en adelante. El presupuesto muestra
  hasta qué día vale.
- **R17.4** **El cliente es opcional:** uno guardado (R4.1), o solo un nombre y un teléfono
  tipeados, que quedan en el presupuesto y no se guardan como cliente. Con un cliente guardado vale
  su descuento (R3.6).
- **R17.5** **No es una venta:** no mueve ni reserva stock, no se factura, no entra en la caja ni en
  «Ventas del día».
- **R17.6** **Los estados:** **vigente**, hasta el último día de su vigencia; **vencido**, después; y
  **convertido**, cuando pasó a ser una venta cobrada, con el acceso a esa venta.
- **R17.7** **La lista de presupuestos** muestra, del más nuevo al más viejo, su número, su fecha, su
  cliente, su total, hasta cuándo vale, su estado y quién lo hizo. Se busca por cliente, producto o
  número, mientras se escribe, y se filtra por estado. La ve quien tiene «Vender».
- **R17.8** **Convertirlo en venta** lo pasa a Vender, con sus renglones, su cliente y sus
  descuentos: ahí se quitan renglones o se cambian cantidades, y se cobra como cualquier venta (R5).
  Así se convierte entero o en parte. Queda «Convertido» recién cuando esa venta se cobra; si se la
  vacía, sigue como estaba. Un presupuesto convertido no se vuelve a convertir.
- **R17.9** **El precio al convertirlo:** mientras está vigente, vale el precio del presupuesto,
  aunque el producto haya cambiado de precio. Vencido, vale el precio del día, y cada renglón que
  cambió muestra el precio del presupuesto, el de hoy y la diferencia antes de cobrar. Lo que se
  agrega al convertirlo va al precio del día.
- **R17.10** **Si al convertirlo no alcanza el stock,** cada renglón lo avisa como en cualquier venta
  (R2.5), sin frenar. Un producto del presupuesto que ya está dado de baja y sin stock se muestra
  con ese aviso y se puede quitar o vender igual, con su último precio.
- **R17.11** **El PDF del presupuesto** lleva el número, la fecha, hasta cuándo vale, los datos del
  negocio con su logo y su teléfono (R9.5), el cliente si tiene, los renglones con su cantidad y su
  precio, los descuentos y el total, y dice bien a la vista «No válido como factura». Se manda por
  WhatsApp o se baja, como la factura (R11.3 y R11.4), al teléfono del presupuesto o a otro tipeado.
- **R17.12** **A Quién hizo qué** va cada presupuesto guardado, con su total y su cliente; cada
  envío, con el teléfono; y su conversión, dentro de la acción de la venta (R9.1).

## 18. Pedidos de clientes

- **R18.1** **Un pedido de cliente** es lo que alguien encarga porque no hay. Lo toma quien tiene
  «Vender», con conexión (R8.6), desde Vender (con el producto buscado a la vista) o desde la
  pantalla Pedidos.
- **R18.2** **Qué lleva,** todo obligatorio: el producto, o una descripción libre si no está en el
  catálogo; la cantidad, con las reglas de R2.4; el nombre y el teléfono de quien lo pide. El día
  prometido es opcional. El nombre y el teléfono pueden ser los de un cliente guardado (R4.1); si
  no, quedan en el pedido.
- **R18.3** **Los estados:** **Pendiente** (todavía no llegó), **Llegó** (está apartado,
  esperando), **Sin retirar** (se avisó y no vino, R18.10), **Retirado** (se convirtió en venta) y
  **Cancelado**.
- **R18.4** **La seña es opcional.** Si se deja, se cobra en el momento con los medios de pago de
  una venta, menos «Cuenta corriente», entra en la caja como lo cobrado de una venta (14) y se
  factura como adelanto (R10.14). Al retirar, se descuenta de lo que hay que cobrar.
- **R18.5** **El precio al retirar** es el del día del pedido mientras siga vigente: los mismos días
  de la vigencia de los presupuestos (R17.3), contados desde el pedido. Después, vale el precio del
  día, mostrando el del pedido, el de hoy y la diferencia. Lo pedido por descripción libre no tiene
  precio hasta que se vende, como producto o como ítem libre.
- **R18.6** **Cuando llega la mercadería:** al cargar la compra que la trae (11), el pedido pasa
  solo a «Llegó», su cantidad queda **apartada** (09) y se ofrece avisarle al cliente por WhatsApp
  con un toque, que abre el WhatsApp del dispositivo con su número y un mensaje ya escrito. Si hay
  varios pedidos del mismo producto, se atienden del más viejo al más nuevo, hasta donde alcance lo
  recibido. Si llega menos que lo pedido, se aparta lo que llegó y el pedido sigue «Pendiente», con
  cuánto falta. Un pedido por descripción libre se pasa a «Llegó» a mano.
- **R18.7** **Lo apartado se puede vender igual,** con un aviso (R2.5). Si no queda para el pedido,
  el pedido vuelve a «Pendiente» y vuelve a «Para comprar» (11).
- **R18.8** **Retirar es convertirlo en venta:** pasa a Vender con su producto, su cantidad, su
  cliente y su precio (R18.5), y ahí se le puede agregar lo que el cliente lleve además. La seña
  aparece como ya pagada y baja lo que falta cobrar. Al cobrar, el pedido queda «Retirado», con el
  acceso a la venta, y lo apartado deja de estarlo. Es la única forma de cerrarlo.
- **R18.9** **Se cancela a mano,** con «Vender», desde «Pendiente», «Llegó» o «Sin retirar»: lo
  apartado se libera y la seña queda como saldo a favor del cliente (13), al que se da de alta con
  el nombre y el teléfono del pedido si no estaba guardado (R15.9). El motivo es opcional.
- **R18.10** **«Sin retirar»:** si pasan los días que fija Administración (R9.5) desde el aviso (o
  desde que llegó, si no se avisó) sin que lo retire, el pedido queda «Sin retirar» y lo apartado se
  libera. Todavía se puede retirar, si hay, o cancelar; la seña queda en el pedido hasta entonces.
- **R18.11** **La pantalla Pedidos** muestra, del más viejo al más nuevo, cada pedido con su
  producto, su cantidad, el nombre y el teléfono, el día prometido, la seña, su estado y quién lo
  tomó. Se busca por nombre, teléfono o producto y se filtra por estado; de arranque, los que no
  están retirados ni cancelados. Los que pasaron su día prometido sin llegar se marcan. La ve quien
  tiene «Vender».
- **R18.12** **Los pedidos pendientes aparecen en «Para comprar»** (11), con su cantidad y el nombre
  del cliente.
- **R18.13** **A Quién hizo qué** va cada pedido tomado (con su seña), llegado, avisado (con el
  teléfono), cancelado, sin retirar y retirado (R9.1).

## 19. «No llevó»

- **R19.1** **«No llevó»,** en una venta a medio armar: un toque anota cada renglón de la venta, con
  su cantidad y su precio, como algo que se pidió y no se vendió, y deja la venta vacía. Lo anota
  cualquiera con «Vender». Vaciar la venta (R2.13) no anota nada.
- **R19.2** **El motivo es opcional,** de una lista cerrada: «No había», «Precio», «No lo
  trabajamos» y «Lo va a pensar». Se elige uno para todo lo que se anota, después del toque, y no
  elegirlo no frena nada.
- **R19.3** **Lo que no está en el catálogo** se anota con su descripción, como un ítem libre
  (R2.8); para anotarlo en «No llevó», su precio es opcional.
- **R19.4** **Negocio → Lo que no se vendió,** para quien tiene «Ver lo que no se vendió»: agrupado
  por producto (o por descripción, sin distinguir acentos ni mayúsculas, lo que no está en el
  catálogo), con cuántas veces se pidió, cuántas unidades, por qué motivos y el último precio
  mostrado. Se elige el período (hoy, esta semana, este mes o un rango; de arranque, este mes) y se
  filtra por motivo. Va primero lo que más veces se pidió. Al abrir un grupo se ve cada vez: cuándo,
  quién atendía, cantidad, precio y motivo.
- **R19.5** **Desde ahí un producto se pasa a «para comprar»** (11), con un toque, quien además
  tiene «Encargar compras». Lo que no está en el catálogo no se puede pasar: primero tiene que venir
  en una lista (08).
- **R19.6** **Necesita conexión,** anotar y mirar (R8.6). Los números se calculan al abrir y al tocar
  «Actualizar».
- **R19.7** **Cada «No llevó»** va a Quién hizo qué, con sus renglones y su motivo (R9.1). Mirar la
  pantalla no se anota.

## Escenarios

### Presupuestos

- **E238** **Dado** una venta armada con dos renglones y una persona con «Vender», **cuando**
  toca «Guardar como presupuesto», **entonces** queda guardado con su número, vigente por 7 días,
  la venta queda vacía, y no se movió el stock, la caja ni se emitió factura.
- **E239** **Dado** una venta armada, **cuando** antes de guardarla como presupuesto se cambia la
  vigencia a 15 días, **entonces** vale 15 días; con 0 o un texto no se guarda y se dice qué va.
- **E240** **Dado** un presupuesto, **cuando** se le pone solo un nombre y un teléfono, **entonces**
  quedan en el presupuesto y no hay un cliente nuevo en Clientes.
- **E241** **Dado** E238, **cuando** pasan 8 días, **entonces** la lista lo muestra «Vencido».
- **E242** **Dado** varios presupuestos, **cuando** se escribe un nombre de cliente, parte de un
  producto o un número, **entonces** quedan los que coinciden; el filtro por estado deja solo los
  vigentes, los vencidos o los convertidos.
- **E243** **Dado** un presupuesto vigente con un martillo a $ 12.000, que hoy vale $ 13.000,
  **cuando** se lo convierte, **entonces** pasa a Vender con el martillo a $ 12.000.
- **E244** **Dado** E243, **cuando** se quita un renglón, se cobra y se mira la lista,
  **entonces** el presupuesto está «Convertido», con el acceso a la venta, y la venta tiene solo lo
  que quedó.
- **E245** **Dado** E243, **cuando** se vacía la venta sin cobrar, **entonces** el presupuesto
  sigue «Vigente».
- **E246** **Dado** el mismo presupuesto ya vencido, **cuando** se lo convierte, **entonces** el
  renglón muestra $ 12.000, $ 13.000 y la diferencia, y se cobra $ 13.000.
- **E247** **Dado** un presupuesto de 10 un. de un producto del que hay 4, **cuando** se lo
  convierte, **entonces** el renglón avisa «Hay 4 un.» y se puede cobrar.
- **E248** **Dado** un presupuesto convertido, **cuando** se lo quiere convertir de nuevo,
  **entonces** no se puede y se ve la venta en la que quedó.
- **E249** **Dado** un presupuesto, **cuando** se baja su PDF, **entonces** dice «No válido como
  factura», con el número, hasta cuándo vale, los renglones y el total.
- **E250** **Dado** un presupuesto con teléfono, **cuando** se toca «WhatsApp», **entonces** se abre
  el WhatsApp del dispositivo con ese número y el enlace al PDF, y el envío queda en Quién hizo qué.
- **E251** **Dado** una persona sin «Poner precio a mano», **cuando** arma un presupuesto,
  **entonces** no puede cambiar un precio, igual que en una venta.
- **E252** **Dado** una persona sin «Vender», **cuando** pide por fuera de la pantalla la lista de
  presupuestos o guardar uno, **entonces** el servidor lo rechaza.
- **E253** **Dado** un dispositivo sin conexión, **cuando** se mira «Guardar como presupuesto» o la
  pantalla Presupuestos, **entonces** están en gris y dicen que necesitan conexión.

### Pedidos de clientes

- **E254** **Dado** un producto sin stock y una persona con «Vender», **cuando** toma un pedido
  de 2 un. a nombre de «Rosa», con su teléfono y sin seña, **entonces** queda «Pendiente», aparece
  en «Para comprar» con su nombre y queda en Quién hizo qué.
- **E255** **Dado** un pedido, **cuando** falta el producto o la descripción, la cantidad, el nombre
  o el teléfono, **entonces** no se guarda y se dice qué falta; sin día prometido se guarda.
- **E256** **Dado** algo que no está en el catálogo, **cuando** se toma el pedido con la descripción
  «Bisagra vaivén 4"», **entonces** queda «Pendiente» con esa descripción.
- **E257** **Dado** un pedido de un producto de $ 30.000, **cuando** se deja una seña de
  $ 10.000 en efectivo, **entonces** se cobra, entran $ 10.000 a la caja y se emite una factura por
  el adelanto.
- **E258** **Dado** E254, **cuando** se carga una compra que trae 2 un. de ese producto,
  **entonces** el pedido pasa solo a «Llegó», las 2 quedan apartadas y se ofrece avisarle a Rosa.
- **E259** **Dado** lo mismo, **cuando** se toca «Avisar por WhatsApp», **entonces** se abre el
  WhatsApp del dispositivo con el número de Rosa y un mensaje escrito, sin mandarlo, y queda en
  Quién hizo qué.
- **E260** **Dado** dos pedidos pendientes de 2 un. del mismo producto, **cuando** llegan 2,
  **entonces** pasa a «Llegó» el más viejo y el otro sigue «Pendiente».
- **E261** **Dado** E254, **cuando** llega 1 un., **entonces** queda apartada y el pedido sigue
  «Pendiente», con «Falta 1».
- **E262** **Dado** un pedido en «Llegó» con 2 apartadas y nada más en stock, **cuando** se vende 1 a
  otro cliente, **entonces** la venta avisa que estaba apartada, se cobra, y el pedido vuelve a
  «Pendiente» y a «Para comprar».
- **E263** **Dado** E257 en «Llegó», **cuando** se lo convierte en venta, **entonces** pasa
  a Vender con el producto a $ 30.000, la seña de $ 10.000 como ya pagada y $ 20.000 por cobrar.
- **E264** **Dado** E263, **cuando** se cobra, **entonces** el pedido queda «Retirado» con el
  acceso a la venta, baja el stock y ya no hay nada apartado.
- **E265** **Dado** un pedido tomado hace 3 días con el producto a $ 30.000, que hoy vale $ 33.000, y
  la vigencia en 7 días, **cuando** se lo retira, **entonces** vale $ 30.000.
- **E266** **Dado** lo mismo con el pedido tomado hace 10 días, **cuando** se lo retira,
  **entonces** el renglón muestra $ 30.000, $ 33.000 y la diferencia, y vale $ 33.000.
- **E267** **Dado** E257, **cuando** se lo cancela, **entonces** queda «Cancelado», lo apartado
  se libera, y el cliente (dado de alta con el nombre y el teléfono del pedido, si no estaba) tiene
  $ 10.000 de saldo a favor; no se devuelve dinero.
- **E268** **Dado** los días para retirar en 10 y un pedido avisado hace 11 días, **cuando** se mira
  Pedidos, **entonces** está «Sin retirar» y lo apartado quedó libre; todavía se puede retirar o
  cancelar.
- **E269** **Dado** un pedido retirado o cancelado, **cuando** se lo quiere cancelar o retirar,
  **entonces** no se puede.
- **E270** **Dado** la pantalla Pedidos, **cuando** se escribe un nombre, un teléfono o un producto,
  **entonces** quedan los que coinciden; de arranque no se ven los retirados ni los cancelados.
- **E271** **Dado** una persona sin «Vender», **cuando** manda un pedido por fuera de la pantalla,
  **entonces** el servidor lo rechaza.
- **E272** **Dado** un dispositivo sin conexión, **cuando** se quiere tomar un pedido, **entonces**
  está en gris y dice que necesita conexión.

### «No llevó»

- **E273** **Dado** una venta con un martillo ($ 12.000) y una pinza ($ 8.000), **cuando** se
  toca «No llevó», **entonces** quedan anotados los dos renglones con su cantidad y su precio, la
  venta queda vacía y se ofrece elegir un motivo.
- **E274** **Dado** E273, **cuando** se elige «Precio», **entonces** los dos quedan con ese motivo;
  si no se elige nada, quedan sin motivo y se sigue atendiendo.
- **E275** **Dado** una venta con renglones, **cuando** se la vacía, **entonces** no hay nada nuevo
  en «Lo que no se vendió».
- **E276** **Dado** algo que no está en el catálogo, **cuando** se lo anota en «No llevó» con la
  descripción «Bisagra vaivén» y sin precio, con el motivo «No lo trabajamos», **entonces** queda
  anotado.
- **E277** **Dado** tres «No llevó» del mismo martillo este mes, dos por «Precio» y uno por «No
  había», **cuando** quien tiene «Ver lo que no se vendió» abre la pantalla, **entonces** ve un
  grupo del martillo con 3 veces, sus motivos y, al abrirlo, cada vez con su fecha, quién atendía,
  cantidad y precio.
- **E278** **Dado** «bisagra vaivén» y «Bisagra Vaivén» anotadas, **cuando** se mira la pantalla,
  **entonces** están en un solo grupo.
- **E279** **Dado** la pantalla, **cuando** se cambia el período a «esta semana» o se filtra por «No
  había», **entonces** quedan solo esos.
- **E280** **Dado** una persona con «Ver lo que no se vendió» y «Encargar compras», **cuando** pasa
  un producto a «para comprar», **entonces** aparece en «Para comprar» (11) y queda en Quién hizo
  qué.
- **E281** **Dado** una persona con «Ver lo que no se vendió» y sin «Encargar compras», **cuando**
  mira un grupo, **entonces** no ve «Pasar a para comprar».
- **E282** **Dado** una persona sin «Ver lo que no se vendió», **cuando** abre Negocio, **entonces**
  la pantalla no está; por fuera de la pantalla, el servidor no le da nada.
- **E283** **Dado** un dispositivo sin conexión, **cuando** se mira «No llevó» en la venta,
  **entonces** está en gris y dice que necesita conexión.
