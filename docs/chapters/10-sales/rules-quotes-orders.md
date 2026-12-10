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
- **R17.7** **La lista de presupuestos** muestra, del más nuevo al más viejo, su número, su fecha,
  su cliente, su total, hasta cuándo vale, su estado y quién lo hizo. Se busca por cliente, producto
  o número, mientras se escribe, y se filtra por estado con un solo selector, a la vista en el
  celular y en la computadora: «Sin convertir» (los vigentes y los vencidos), «Vigente», «Vencido»,
  «Convertido» y «Todos», cada opción con cuántos tiene («Sin convertir 5»), también las que están en 0 («Vencido 0»):
  es un selector, no una pastilla (Zócalo 00 · R3.7). Arranca en «Sin
  convertir», y el filtro se repite en «Otras cosas» de la pantalla. No hay pastillas por estado: el
  selector es el único filtro de estado a la vista. La ve quien tiene «Vender».
- **R17.8** **Convertirlo en venta** se cobra ahí mismo, sin salir de la lista: se abre Cobrar
  (R5) encima, con sus renglones, su cliente y sus descuentos. Para quitar renglones, cambiar
  cantidades o agregar algo, «Llevar a Vender» lo pasa a la venta en curso y se cobra ahí. Así se
  convierte entero o en parte. Queda «Convertido» recién cuando esa venta se cobra; si se la
  vacía, sigue como estaba. Un presupuesto convertido no se vuelve a convertir, no se edita y no se
  borra.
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
- **R17.13** **Un presupuesto vigente se puede editar,** con «Vender»: se abre en Vender, se le
  agregan o quitan renglones, se cambian cantidades, precios (con sus permisos), descuentos, el
  cliente o la vigencia, y se guarda de nuevo con el mismo número. Lo que no se toca conserva su
  precio; lo que se agrega va al precio del día. Uno vencido no se edita: se convierte (R17.9) o se
  hace otro.
- **R17.14** **Un presupuesto se puede borrar,** con «Vender», esté vigente o vencido: sale de la
  lista, con «Deshacer», y su enlace al PDF deja de andar. Editar y borrar van a Quién hizo qué, con
  lo que había (R9.1).

## 18. Pedidos de clientes

- **R18.1** **Un pedido de cliente** es lo que alguien encarga porque no hay. Lo toma quien tiene
  «Vender», con conexión (R8.6), desde Vender (con el producto buscado a la vista) o desde la
  pantalla «Pedidos de clientes». Se llama así para no confundirla con los pedidos a proveedores,
  de Depósito (11).
- **R18.2** **Qué lleva:** uno o más renglones, cada uno con el producto (o una descripción libre,
  si no está en el catálogo) y la cantidad, con las reglas de R2.4; y el nombre y el teléfono de
  quien lo pide. Todo eso es obligatorio. El día prometido se propone a una semana de hoy, y se cambia o se borra;
  sin día, el pedido no vence nunca. El nombre y el teléfono
  pueden ser los de un cliente guardado (R4.1); si no, quedan en el pedido.
- **R18.3** **Los estados:** **Pendiente** (todavía no llegó nada), **Llegó en parte** (algo está
  apartado y algo falta), **Llegó** (está todo apartado, esperando), **Sin retirar** (se avisó y no
  vino, R18.10), **Retirado** (se retiró todo) y **Cancelado**. Cada renglón muestra además lo suyo:
  cuánto falta, cuánto llegó y cuánto ya se retiró.
- **R18.4** **La seña es opcional.** Si se deja, se cobra en el momento con los medios de pago de
  una venta, menos «Cuenta corriente», sin el recargo o el descuento del medio de pago (R5.5) y sin
  redondeo (R3.8), como un pago de cuenta: lo que entra es la seña. Entra en la caja como lo cobrado de una
  venta (14) y se factura como adelanto (R10.14). Al retirar, se descuenta de lo que hay que cobrar: toda en el
  primer retiro y, si sobra, en el siguiente.
- **R18.5** **El precio al retirar,** de cada renglón, es el del día del pedido mientras siga
  vigente: los mismos días de la vigencia de los presupuestos (R17.3), contados desde el pedido.
  Después, vale el precio del día, mostrando el del pedido, el de hoy y la diferencia. Lo pedido por
  descripción libre no tiene precio hasta que se vende, como ítem libre.
- **R18.6** **Cuando llega la mercadería:** al cargar una compra que trae algo de lo pedido (11 ·
  R5), lo que llegó queda **apartado** para el pedido (09 · R4.8) y el pedido pasa solo a «Llegó», o
  a «Llegó en parte» si todavía falta algo. En los dos casos se ofrece avisarle al cliente por
  WhatsApp con un toque, que abre el WhatsApp del dispositivo con su número y un mensaje ya escrito
  que dice qué llegó. Si hay varios pedidos del mismo producto, se atienden del más viejo al más
  nuevo, hasta donde alcance lo recibido. Lo pedido por descripción libre llega cuando se recibe su
  renglón «sin producto» (11 · R5.15): pasa a «Llegó» igual, se vende como ítem libre, y ese
  renglón no genera la anomalía «Recibido sin producto» (11 · R5.15).
- **R18.7** **Lo apartado se puede vender igual,** con un aviso (R2.5). Si no queda para el pedido,
  ese renglón vuelve a faltar, el pedido vuelve a «Pendiente» o a «Llegó en parte», y lo que falta
  vuelve a «Para comprar» (11). Si hay apartados del mismo producto para varios pedidos, lo pierde
  primero el pedido más nuevo. Pasa lo mismo si se anula la compra que lo había traído o un ajuste
  deja menos que lo apartado (09 · R5.9, 11 · R10).
- **R18.8** **Retirar es convertirlo en venta:** se cobra ahí mismo, con Cobrar encima de la lista,
  lo que llegó (sus renglones, sus cantidades, su cliente y sus precios, R18.5). Para agregar lo que
  el cliente lleve además, «Llevar a Vender» lo pasa a la venta en curso. Se puede retirar lo que llegó aunque falte el resto: el pedido sigue abierto con lo que
  falta. La seña aparece como ya pagada y baja lo que falta cobrar (R18.4): si es mayor que lo que
  se retira, ese retiro no cobra nada y lo que sobra queda para el siguiente; lo que se agrega a la
  venta sin ser del pedido se cobra aparte. Se factura solo lo que se cobra (R10.14). Al cobrar, lo
  retirado deja de estar apartado; cuando se retiró todo, el pedido queda «Retirado», con el acceso
  a sus ventas. Es la única forma de cerrarlo.
- **R18.9** **Se cancela a mano,** con «Vender», desde cualquier estado menos «Retirado»: lo
  apartado se libera, lo que faltaba sale de «Para comprar» (11), se emite la nota de crédito de la
  seña (R10.14) y la seña queda como saldo a favor del cliente (13), al que se da de alta con el
  nombre y el teléfono del pedido si no estaba guardado (R15.9). No se devuelve dinero. El motivo es
  opcional.
- **R18.10** **«Sin retirar»:** si pasan los días que fija Administración (R9.5; de arranque, 30)
  desde el último aviso (o desde que llegó, si no se avisó) sin que retire lo que llegó, el pedido
  queda «Sin retirar» y lo apartado se libera. Todavía se puede retirar, si hay, o cancelar; la seña
  queda en el pedido hasta entonces.
- **R18.11** **La pantalla «Pedidos de clientes»** muestra los pedidos ordenados por estado, en el
  orden de R18.3 (Pendiente, Llegó en parte, Llegó, Sin retirar, Retirado y Cancelado), y dentro de
  cada estado del más viejo al más nuevo, en una sola lista, sin un título por grupo: el estado lo
  dice cada pedido; cada pedido con sus
  renglones (producto, cantidad y cuánto llegó), el nombre y el teléfono, el día prometido, la seña,
  su estado y quién lo tomó. Se busca por nombre, teléfono o producto y se filtra por estado; de
  arranque, los que no están retirados ni cancelados. Los que pasaron su día prometido sin llegar se
  marcan. La ve quien tiene «Vender».
- **R18.12** **Lo que falta de los pedidos aparece en «Para comprar»** (11 · R3), con su cantidad y
  el nombre del cliente. Si se cancela el pedido al proveedor que lo traía, vuelve a aparecer ahí
  (11).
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
  filtra por motivo (en el celular, con una pastilla «Motivo» a la vista, que abre los motivos). Va primero lo que más veces se pidió. Al abrir un grupo se ve cada vez: cuándo,
  quién atendía, cantidad, precio y motivo. Dos grupos de descripción que son lo mismo («tarugo
  nylon 12» y «tarugo de nylon 12 mm») se juntan a mano, con «Juntar con…»: queda el nombre que se
  elige y se suman sus veces; se puede separar después. «Juntar con…» es solo para las descripciones
  libres: un grupo de un producto del catálogo no lo ofrece, ni se lo puede elegir para juntar. El
  período y el filtro por motivo se ven arriba, en el celular y en la computadora, y se repiten en
  «Otras cosas» de la pantalla. En el celular, hoy, esta semana y este mes quedan a la vista arriba, con la
  pastilla «Motivo»; el rango de fechas, en «Otras cosas». En la computadora, con «Atajos de teclado»
  (Zócalo 13), los atajos de arranque son tres: Alt + C pasa el grupo elegido a «Para comprar»
  (R19.5), Alt + 5 a Alt + 8 eligen el motivo del filtro, en el orden de R19.2, y Alt + P y después
  la letra del período lo cambia, como en Negocio (14). Sin ella, todo se toca.
- **R19.5** **Desde ahí un producto se pasa a «para comprar»** (11), con un toque, quien además
  tiene «Encargar compras»: nada de «No llevó» aparece ahí solo. Lo pasado queda marcado «En para
  comprar» en su grupo, no se puede pasar dos veces, y sale de «Para comprar» cuando entra en un
  pedido enviado al proveedor (11 · R3.6); después se puede volver a pasar. Lo que no está en el
  catálogo no se puede pasar: primero tiene que venir en una lista (08).
- **R19.6** **Anotar «No llevó» anda sin conexión,** en un dispositivo con «Trabajar sin conexión»:
  queda guardado y sale solo al volver (R8.1). Mirar «Lo que no se vendió» necesita conexión; sus
  números se calculan al abrir y al tocar «Actualizar».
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
- **E337** **Dado** Presupuestos, **cuando** se abre, **entonces** el selector de estado está en «Sin
  convertir» y se ven los vigentes y los vencidos; **cuando** se elige «Vencido» en el selector,
  **entonces** quedan solo los vencidos, y el mismo filtro está en «Otras cosas» de la pantalla.
- **E342** **Dado** 3 presupuestos vigentes, 2 vencidos y 4 convertidos, **cuando** se abre el
  selector de estado, **entonces** dice «Sin convertir 5», «Vigente 3», «Vencido 2», «Convertido 4» y
  «Todos 9»; **y dado** ningún vencido, la opción dice «Vencido 0» y se puede elegir.
- **E243** **Dado** un presupuesto vigente con un martillo a $ 12.000, que hoy vale $ 13.000,
  **cuando** se lo convierte, **entonces** se abre Cobrar en la lista, con el martillo a $ 12.000.
- **E244** **Dado** E243, **cuando** se lo lleva a Vender, se quita un renglón, se cobra y se mira la lista,
  **entonces** el presupuesto está «Convertido», con el acceso a la venta, y la venta tiene solo lo
  que quedó.
- **E245** **Dado** E244, **cuando** se vacía la venta sin cobrar, **entonces** el presupuesto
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
- **E356** **Dado** el débito con 5 % de recargo y el paso de redondeo en $ 1.000, **cuando** se deja
  una seña de $ 10.250 con débito, **entonces** se cobran $ 10.250, sin recargo ni redondeo, y esa es
  la seña (R18.4).
- **E258** **Dado** E254, **cuando** se carga una compra que trae 2 un. de ese producto,
  **entonces** el pedido pasa solo a «Llegó», las 2 quedan apartadas y se ofrece avisarle a Rosa.
- **E259** **Dado** lo mismo, **cuando** se toca «Avisar por WhatsApp», **entonces** se abre el
  WhatsApp del dispositivo con el número de Rosa y un mensaje escrito, sin mandarlo, y queda en
  Quién hizo qué.
- **E260** **Dado** dos pedidos pendientes de 2 un. del mismo producto, **cuando** llegan 2,
  **entonces** pasa a «Llegó» el más viejo y el otro sigue «Pendiente».
- **E261** **Dado** E254, **cuando** llega 1 un., **entonces** queda apartada, el pedido pasa a
  «Llegó en parte» con «Falta 1», y se ofrece avisarle a Rosa.
- **E262** **Dado** un pedido en «Llegó» con 2 apartadas y nada más en stock, **cuando** se vende 1 a
  otro cliente, **entonces** la venta avisa que estaba apartada, se cobra, y el pedido vuelve a
  «Pendiente» y a «Para comprar».
- **E263** **Dado** E257 en «Llegó», **cuando** se lo convierte en venta, **entonces** se
  abre Cobrar en la lista con el producto a $ 30.000, la seña de $ 10.000 como ya pagada y $ 20.000 por cobrar.
- **E264** **Dado** E263, **cuando** se cobra, **entonces** el pedido queda «Retirado» con el
  acceso a la venta, baja el stock y ya no hay nada apartado.
- **E265** **Dado** un pedido tomado hace 3 días con el producto a $ 30.000, que hoy vale $ 33.000, y
  la vigencia en 7 días, **cuando** se lo retira, **entonces** vale $ 30.000.
- **E266** **Dado** lo mismo con el pedido tomado hace 10 días, **cuando** se lo retira,
  **entonces** el renglón muestra $ 30.000, $ 33.000 y la diferencia, y vale $ 33.000.
- **E267** **Dado** E257, **cuando** se lo cancela, **entonces** queda «Cancelado», lo apartado se
  libera, se emite la nota de crédito de la seña, y el cliente (dado de alta con el nombre y el
  teléfono del pedido, si no estaba) tiene $ 10.000 de saldo a favor; no se devuelve dinero.
- **E268** **Dado** los días para retirar en 30 y un pedido avisado hace 31 días, **cuando** se mira
  «Pedidos de clientes», **entonces** está «Sin retirar» y lo apartado quedó libre; todavía se puede retirar o
  cancelar.
- **E269** **Dado** un pedido retirado o cancelado, **cuando** se lo quiere cancelar o retirar,
  **entonces** no se puede.
- **E270** **Dado** la pantalla «Pedidos de clientes», **cuando** se escribe un nombre, un teléfono o un producto,
  **entonces** quedan los que coinciden; de arranque no se ven los retirados ni los cancelados.
- **E343** **Dado** un pedido «Llegó» del lunes, uno «Pendiente» del martes y otro «Pendiente» del
  lunes, **cuando** se abre «Pedidos de clientes», **entonces** se ven en una sola lista, sin títulos
  por estado: primero el «Pendiente» del lunes, después el del martes y al final el que llegó, cada
  uno con su estado.
- **E271** **Dado** una persona sin «Vender», **cuando** manda un pedido por fuera de la pantalla,
  **entonces** el servidor lo rechaza.
- **E272** **Dado** un dispositivo sin conexión, **cuando** se quiere tomar un pedido, **entonces**
  está en gris y dice que necesita conexión.
- **E338** **Dado** un pedido «Llegó» del 01/12, uno «Pendiente» del 05/12 y otro «Pendiente» del
  02/12, **cuando** se abre «Pedidos de clientes», **entonces** se ven primero los «Pendiente», el
  del 02/12 antes que el del 05/12, y después, en su grupo, el «Llegó».
- **E361** **Dado** un pedido de cliente pendiente por 6 un. de un producto, **cuando** se le cambia la
  unidad a kg, **entonces** el pedido sigue con 6, marcado «en la unidad anterior» para que alguien lo
  corrija, y nada se convierte solo (09 · R9.1).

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
- **E333** **Dado** «Lo que no se vendió» en el celular, **cuando** se abre, **entonces** se ven
  arriba Hoy, Semana y Mes, con Mes elegido, y la pastilla «Motivo»; el rango de fechas está en
  «Otras cosas» de la pantalla, y elegir un rango desde ahí muestra lo de ese rango.
- **E336** **Dado** un grupo de la descripción libre «tarugo nylon 12» y otro del producto «Tarugo
  Fischer 8», **cuando** se abre «Otras cosas» de cada uno, **entonces** el primero ofrece «Juntar con…» y
  el segundo no; al juntar el primero, el del producto no se ofrece para elegir.
- **E339** **Dado** «Lo que no se vendió» en la computadora, con «Atajos de teclado», con quien tiene «Encargar compras» y un
  grupo de producto elegido, **cuando** toca Alt + C, **entonces** el producto pasa a «Para comprar»;
  **cuando** toca Alt + 5, **entonces** se filtra por «No había», y con Alt + 8, por «Lo va a
  pensar»; **cuando** toca Alt + P y la letra de «esta semana», **entonces** se ve lo de esta semana.
- **E280** **Dado** una persona con «Ver lo que no se vendió» y «Encargar compras», **cuando** pasa
  un producto a «para comprar», **entonces** aparece en «Para comprar» (11) y queda en Quién hizo
  qué.
- **E281** **Dado** una persona con «Ver lo que no se vendió» y sin «Encargar compras», **cuando**
  mira un grupo, **entonces** no ve «Pasar a para comprar».
- **E282** **Dado** una persona sin «Ver lo que no se vendió», **cuando** abre Negocio, **entonces**
  la pantalla no está; por fuera de la pantalla, el servidor no le da nada.
- **E283** **Dado** un dispositivo sin conexión y sin «Trabajar sin conexión», **cuando** se mira
  «No llevó» en la venta, **entonces** está en gris, como toda la venta.

### Lo que completa las secciones anteriores

- **E305** **Dado** un presupuesto vigente con un martillo a $ 12.000, que hoy vale $ 13.000,
  **cuando** se lo edita agregando una pinza y se guarda, **entonces** conserva su número, el
  martillo sigue a $ 12.000, la pinza va al precio de hoy, y queda en Quién hizo qué con lo que
  había.
- **E306** **Dado** un presupuesto vencido o convertido, **cuando** se lo abre, **entonces** no se
  puede editar.
- **E307** **Dado** un presupuesto vigente o vencido, **cuando** se lo borra, **entonces** sale de
  la lista, con «Deshacer», y su enlace al PDF dice que ya no está disponible.
- **E308** **Dado** un presupuesto convertido, **cuando** se lo abre, **entonces** no se puede
  borrar.
- **E309** **Dado** una persona con «Vender», **cuando** toma un pedido con 2 un. de un producto y 1
  un. de otro a nombre de «Rosa», **entonces** queda un solo pedido «Pendiente» con dos renglones, y
  los dos aparecen en «Para comprar» con su nombre.
- **E310** **Dado** ese pedido, **cuando** llega solo el primer producto, **entonces** el pedido
  pasa a «Llegó en parte», las 2 un. quedan apartadas y se ofrece avisarle a Rosa qué llegó.
- **E311** **Dado** ese pedido en «Llegó en parte», **cuando** Rosa retira lo que llegó,
  **entonces** pasa a Vender solo el primer producto, se cobra, y el pedido sigue abierto con el
  segundo producto pendiente.
- **E312** **Dado** lo mismo, **cuando** más tarde llega y se retira el segundo producto,
  **entonces** el pedido queda «Retirado», con el acceso a sus dos ventas.
- **E313** **Dado** un pedido por la descripción «Bisagra vaivén 4"», **cuando** en una compra se
  recibe su renglón «sin producto» (11), **entonces** el pedido pasa a «Llegó» y, al retirarlo, se
  vende como ítem libre, con el precio que se tipea.
- **E314** **Dado** dos pedidos con 2 un. apartadas cada uno del mismo producto y nada más en stock,
  **cuando** se venden 2 a otro cliente, **entonces** vuelve a faltar lo del pedido más nuevo y el
  más viejo sigue en «Llegó».
- **E315** **Dado** un pedido en «Llegó», **cuando** se anula la compra que había traído su
  mercadería, **entonces** vuelve a «Pendiente» y a «Para comprar».
- **E319** **Dado** un pedido de dos productos de $ 30.000 cada uno, con una seña de $ 40.000,
  **cuando** se retira el primero, **entonces** la seña cubre los $ 30.000, no se cobra nada, y
  quedan $ 10.000 de seña para el siguiente retiro.
- **E320** **Dado** lo mismo, **cuando** se retira el segundo, **entonces** se descuentan los $
  10.000 que quedaban, se cobran $ 20.000 y se factura solo eso.
- **E321** **Dado** un pedido de dos productos de $ 30.000 cada uno, con una seña de $ 10.000,
  **cuando** se retira el primero, **entonces** se descuenta toda la seña y se cobran $ 20.000; al
  retirar el segundo se cobran $ 30.000.
- **E322** **Dado** un producto anotado tres veces en «No llevó», **cuando** nadie lo pasa,
  **entonces** no aparece en «Para comprar».
- **E323** **Dado** un producto pasado a «para comprar» desde «Lo que no se vendió», **cuando** se
  mira su grupo, **entonces** dice «En para comprar» y no se puede pasar de nuevo; cuando entra en
  un pedido enviado al proveedor, sale de «Para comprar» y se puede volver a pasar.
- **E324** **Dado** un pedido de cliente por descripción libre, **cuando** se recibe su renglón «sin
  producto» en una compra, **entonces** no hay anomalía de recibido sin producto.
