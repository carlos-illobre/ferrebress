# 10 · Vender: después de cobrar

Parte de las [reglas de Vender](rules.md): «Ventas del día» (R12), anular (R13), corregir (R14),
cambios y devoluciones (R15) y el cambio sin la venta (R16). La numeración de reglas y de escenarios
es la del capítulo.

**Lo que no está acá, y por qué:**

- **Una venta no se borra ni se pisa:** se anula, se corrige o se cambia, y lo anterior queda a la
  vista en la venta y en Quién hizo qué.
- **Fuera de plazo y sin falla no hay cambio ni devolución,** y nadie tiene un permiso para saltearlo:
  una excepción que depende de quién atiende termina siendo la regla.
- **Sin la venta nunca se devuelve dinero:** solo cambio o saldo a favor (R16).
- **El sistema no devuelve plata por débito, crédito ni transferencia:** registra el reintegro y dice
  qué hacer afuera (R15.7).
- **El saldo a favor no queda suelto:** está siempre en la ficha de un cliente (13).
- **Un cierre de caja no cambia por lo que se devuelve después:** el dinero sale de la caja de hoy
  (14).

## 12. «Ventas del día»

- **R12.1** **Quién ve qué:** con «Ver las ventas del día», todas las ventas de hoy, de todos, con
  sus totales. Con «Ver ventas de otros días», además, las de cualquier día: se elige de una lista
  de los últimos 7 días, o con «Elegir fecha» cualquier otro. Quien tiene «Vender» y ninguno de los
  dos ve solo sus propias ventas de hoy (las que cobró), sin totales. «Hoy» es el día del negocio,
  en su zona horaria (00 · R8.4).
- **R12.2** **Arriba, los totales del día:** el total vendido, cuántas ventas, lo cobrado con cada
  medio de pago (Crédito, además, por cantidad de cuotas) y el promedio por venta. Aparte: lo
  devuelto, lo anulado y los «Cobros de cuenta corriente» (R5.13), que no suman al total vendido. Lo
  anulado no cuenta en el total ni en la cantidad. A la vista van el total, cuántas ventas y el
  promedio; lo cobrado con cada medio y lo de aparte (lo devuelto, lo anulado y los cobros de cuenta
  corriente) van en el desplegable «Medios y aparte». En este informe del día, la ganancia se ve solo
  con «Ver la ganancia» (R12.3).
- **R12.3** **La ganancia del día** se ve solo con «Ver la ganancia» (14 · R9.2), como toda ganancia;
  ese permiso incluye «Ver costos». Lo vendido sin costo va aparte (R7.8). Sin el permiso, el
  servidor no la manda.
- **R12.4** **Cada venta muestra** la hora, quién la cobró, el cliente si tiene, los medios de pago
  con sus importes, el total, los renglones (con su cantidad, su precio y si fue a mano o con
  descuento), el estado de su factura (emitida, pendiente o rechazada, R10.6) y lo que le pasó
  después: sus correcciones, cambios, devoluciones y su anulación, con quién y cuándo. Van de la más
  nueva a la más vieja.
- **R12.5** **Desde una venta se puede,** cada cosa con su permiso: mandar la factura (R11), anular
  (R13), corregir (R14), cambiar o devolver (R15), y marcar «hecho» un reintegro (R15.7).
- **R12.6** **Una venta se busca** por producto, cliente, importe o número de factura, entre las que
  siguen dentro de la garantía de lo fallado (R15.3), que es el plazo más largo en que se puede
  devolver algo, sean del día que sean. Las que ya pasaron el plazo de cambios y devoluciones
  (R15.2) lo dicen, y de ellas solo se acepta lo fallado. La búsqueda la usa quien puede anular,
  corregir, cambiar o devolver, y quien tiene «Ver ventas de otros días». Una venta más vieja se
  encuentra eligiendo su día, con «Ver ventas de otros días».
- **R12.7** **Los números no se actualizan solos:** se calculan al abrir y al tocar «Actualizar»
  (constitución, III). Una venta cobrada en ese dispositivo aparece enseguida.
- **R12.8** **Las ventas en espera** no figuran (R2.12).
- **R12.9** **Sin conexión,** en un dispositivo con «Trabajar sin conexión»: las ventas propias sin
  mandar llevan la marca «Sin mandar»; lo de los demás se ve como estaba en el último contacto, con
  su hora (15). En otro dispositivo, gris con lo último que se vio y «Reintentar».
- **R12.10** **Mirar no se anota** en Quién hizo qué (Zócalo 05 · R1.3).

## 13. Anular

- **R13.1** **Anular deja sin efecto la venta entera.** Pide «Anular ventas del día» para una de hoy
  y «Anular ventas de cualquier día» para las demás, sin plazo. La venta no se borra: queda a la
  vista como «Anulada», con quién y cuándo.
- **R13.2** **Se confirma antes,** con un botón que dice lo que va a pasar («Anular y devolver
  $ 20.000 en efectivo»), porque no se recupera con «Deshacer». El motivo es opcional.
- **R13.3** **El stock:** vuelve lo que la venta había descontado, y nada más. Si la venta había
  sumado a «no inventariado», la anomalía resta esas unidades y, si queda en cero, se cierra sola
  (09).
- **R13.4** **La factura:** si estaba emitida, se emite sola la nota de crédito por toda la factura;
  si estaba pendiente, no se emite ninguna (R10.9).
- **R13.5** **El dinero vuelve por donde entró,** cada medio por lo que se pagó con él: el efectivo
  sale de la caja de hoy (14), aunque la venta sea de un día ya cerrado; débito, crédito y
  transferencia quedan como reintegros para hacer afuera (R15.7); lo vendido en cuenta corriente
  baja la deuda (R15.8); lo pagado con saldo a favor vuelve al saldo del cliente.
- **R13.6** **Una venta ya anulada no se anula, no se corrige ni se cambia.** Si dos personas anulan
  la misma a la vez, se anula una sola vez y la segunda ve que ya está anulada.
- **R13.7** **Una venta con cambios o devoluciones** se anula por lo que queda de ella: lo ya
  devuelto no vuelve a devolverse. El saldo a favor que dejó una devolución anterior sigue en la
  ficha del cliente, aunque no se haya usado.
- **R13.8** **Sin conexión** se anula una venta que el dispositivo tiene (R8.1); el servidor lo
  revisa al volver. Si la venta ya había sido anulada o cambiada desde otro dispositivo, lo que ya no
  tiene sentido no se aplica y va a las anomalías, con los dos lados a la vista (15).

## 14. Corregir

- **R14.1** **Corregir es cambiar una venta ya cobrada, guardando lo anterior.** Lo hace quien puede
  anularla: «Anular ventas del día» para una de hoy, «Anular ventas de cualquier día» para las
  demás.
- **R14.2** **Hasta cuándo:** hasta el cierre de la caja en la que entró la venta (14). Si un día no
  se cerró, se puede corregir hasta el próximo cierre. Después del cierre no se corrige: se hace un
  cambio o una devolución (R15), o se anula (R13).
- **R14.3** **Qué se corrige:** los renglones (agregar, quitar, cambiar una cantidad o un precio), los
  descuentos, el cliente, los medios de pago con sus importes y los datos de la factura (R10.7). Cada
  cosa pide el mismo permiso que al vender: cambiar un precio, «Poner precio a mano»; pasar a cuenta
  corriente, «Vender en cuenta corriente».
- **R14.4** **Lo que cambia de dinero:** si el total sube, se cobra la diferencia con un medio de
  pago; si baja, se devuelve como un reintegro (R15.5 a R15.7). Antes de guardar se ve el total
  anterior, el nuevo y la diferencia. Si solo cambia el medio de pago, sale por uno y entra por el
  otro, y la caja se mueve por la diferencia en efectivo.
- **R14.5** **El stock y la factura** se mueven solo por la diferencia: vuelve al stock lo que se
  quita y baja lo que se agrega (09); se emite nota de crédito solo por lo que baja y factura nueva
  solo por lo que sube (R10.10). Cambiar solo el medio de pago no toca la factura.
- **R14.6** **La venta muestra que fue corregida,** con quién, cuándo y qué había antes. Los totales
  del día cuentan la venta como quedó.
- **R14.7** **Una venta corregida no puede quedar sin renglones o en $ 0** (R2.14): para eso se
  anula.
- **R14.8** **Si dos personas corrigen la misma venta a la vez,** la segunda no pisa a la primera:
  ve cómo quedó y decide de nuevo. **Sin conexión** se corrige una venta que el dispositivo tiene
  (R8.1); si dos dispositivos corrigen la misma sin conexión, se aplica la primera, por su hora
  (R8.11), y la segunda va a «Hecho sin conexión» mostrando los dos lados (Zócalo 08 · R8.3). Las dos
  quedan en Quién hizo qué.

## 15. Cambios y devoluciones

- **R15.1** **Un cambio** es devolver algo de una venta y llevarse otra cosa; lo hace quien puede
  anular esa venta (R13.1). **Una devolución** es devolver sin llevarse otra cosa; pide «Registrar
  devoluciones», sea del día que sea la venta. Los dos se hacen desde la venta (R12.5), eligiendo
  qué renglones vuelven y cuánto de cada uno, sin pasarse de lo vendido menos lo ya devuelto.
- **R15.2** **El plazo** es uno solo para cambios y devoluciones, en Administración (R9.5); de
  arranque, 15 días desde la venta. Fuera de plazo y sin falla no se acepta: no hay excepción ni
  permiso que lo saltee, y la venta lo dice («Pasaron 18 días: el plazo es 15»).
- **R15.3** **Lo fallado** se acepta mientras dure la garantía legal, que está en Administración
  (R9.5); de arranque, 6 meses desde la venta, en cosas nuevas. Al devolver se marca «Fallado» en el
  renglón.
- **R15.4** **El stock:** lo devuelto vuelve al stock (09), salvo lo marcado «Fallado», que no
  vuelve: queda en la lista «Fallados», con su proveedor, para reclamarle (09, 11). Lo que el cliente
  se lleva en un cambio baja del stock como en una venta (R2.5).
- **R15.5** **Cuánto vale lo devuelto:** lo que se pagó de verdad por eso: su importe en la venta,
  con los descuentos, los recargos y el redondeo de esa venta en proporción. Con una venta de
  $ 20.000 que con 10 % de descuento se cobró $ 18.000, devolver un producto de $ 8.000 vale $ 7.200.
  Lo que se lleva en un cambio va al precio de hoy, con las reglas de una venta (R3).
- **R15.6** **Cómo se arregla la diferencia:**
  - **En una devolución,** el cliente elige: **reintegro** por el mismo medio con que pagó, o
    **saldo a favor** (R15.9).
  - **En un cambio,** si lo que se lleva vale más, paga la diferencia con cualquier medio (R5); si
    vale menos, la diferencia es reintegro o saldo a favor, como en una devolución; si vale lo
    mismo, no se mueve dinero.

  Antes de guardar se ve qué vuelve, qué se lleva y la diferencia, y se confirma con un botón que lo
  dice («Devolver $ 7.200 en efectivo»).
- **R15.7** **El reintegro, según el medio:** en efectivo, resta de la caja de hoy (14). Con débito,
  crédito o transferencia, se registra y muestra qué hacer afuera («Anular en el posnet», «Hacer la
  transferencia»), con un tilde de «hecho» que marca quien lo hace; los que no tienen el tilde se
  listan en el cierre de caja (14). De una venta pagada con varios medios, quien devuelve elige con
  cuál, sin pasarse de lo pagado con cada uno menos lo ya reintegrado; se propone el efectivo. El
  mismo tilde lleva el pago de una cuenta corriente con un medio electrónico que se anula después
  del cierre (13 · R7.9).
- **R15.8** **En una venta en cuenta corriente,** lo que baja, baja la deuda del cliente. Si ya no
  hay deuda que bajar, queda saldo a favor, o reintegro en efectivo si el cliente lo pide.
- **R15.9** **El saldo a favor** queda siempre en la ficha de un cliente (13). Si la venta no tiene
  un cliente guardado, se lo da de alta rápido con nombre y teléfono (R4.2) antes de guardar. Se usa
  después como medio de pago (R5.8). Si el cliente tiene deuda, lo que iba a quedar como saldo le
  baja la deuda, y queda como saldo solo lo que sobra (13).
- **R15.10** **Un ítem libre y un servicio** se devuelven como cualquier producto, sin mover stock.
- **R15.11** **Un combo se devuelve** entero, y vuelve al stock cada componente; o un componente
  suelto, por lo que se pagó por él dentro del combo: su parte del precio del combo, en proporción a
  los precios de los componentes, con R15.5.
- **R15.12** **La factura:** nota de crédito solo por lo que vuelve y factura nueva solo por lo que
  se lleva (R10.10).
- **R15.13** **La venta muestra cada cambio y cada devolución,** con quién, cuándo, qué volvió, qué
  se llevó y cómo se arregló la diferencia. En «Ventas del día», lo devuelto se ve aparte el día en
  que se devolvió (R12.2).
- **R15.14** **Conexión:** un cambio se puede hacer sin conexión, con una venta que el dispositivo
  tiene (R8.1); una devolución sin llevarse otra cosa necesita conexión (R8.6).

## 16. El cambio sin la venta

- **R16.1** **Cuando no se encuentra la venta** (no hay factura, no aparece al buscar), el cambio o
  la devolución se acepta solo con «Aceptar cambios sin la venta».
- **R16.2** **Vale al precio de hoy** de cada producto que vuelve, y solo como **cambio** o como
  **saldo a favor** (R15.9). Nunca se devuelve dinero. Si lo que se lleva vale menos, la diferencia
  queda como saldo a favor; si vale más, el cliente paga la diferencia.
- **R16.3** **Lo que vuelve** se elige del catálogo, con su cantidad; vuelve al stock, salvo lo
  marcado «Fallado» (R15.4). No hay plazo que controlar: no hay venta de la que contarlo.
- **R16.4** **Cada uno va a las anomalías,** como «Cambio sin la venta», con qué volvió, qué se llevó
  y quién lo aceptó (R9.4), y lleva su tipo propio en Quién hizo qué (R9.2). El saldo a favor que deja
  recuerda que salió de un cambio sin la venta: devolverlo en efectivo abre otra anomalía (13 · R8.4).
- **R16.5** **Necesita conexión** (R8.6).
- **R16.6** **Cómo se factura:** una factura por lo que se lleva y una nota de crédito por lo que
  vuelve, asociada al período en lugar de a una factura, porque no se encontró la venta (a confirmar
  en la homologación con ARCA).

## Escenarios

### «Ventas del día»

- **E341** **Dado** un día con ventas, una devolución, una venta anulada y un cobro de cuenta
  corriente, **cuando** se abre «Ventas del día», **entonces** arriba se ven el total, cuántas ventas
  y el promedio, y lo cobrado con cada medio, lo devuelto, lo anulado y los cobros de cuenta
  corriente están en el desplegable «Medios y aparte».
- **E173** **Dado** una persona con «Vender» y sin «Ver las ventas del día», **cuando** abre «Ventas
  del día», **entonces** ve solo las ventas que cobró hoy, sin totales arriba.
- **E174** **Dado** lo mismo, **cuando** pide por fuera de la pantalla las ventas de otra persona o
  los totales, **entonces** el servidor no se los da.
- **E175** **Dado** una persona con «Ver las ventas del día», **cuando** la abre, **entonces** ve
  todas las de hoy, de la más nueva a la más vieja, y arriba el total, cuántas son, lo cobrado con
  cada medio y el promedio.
- **E176** **Dado** un día con tres ventas de $ 10.000, una de ellas anulada, **cuando** se miran los
  totales, **entonces** el total es $ 20.000 en 2 ventas, el promedio $ 10.000, y lo anulado,
  $ 10.000, está aparte.
- **E177** **Dado** un día con un cobro de cuenta corriente de $ 15.000 en efectivo, **cuando** se
  miran los totales, **entonces** figura aparte en «Cobros de cuenta corriente» y no suma al total
  vendido.
- **E178** **Dado** una persona con «Ver las ventas del día» y «Ver costos», y sin «Ver la
  ganancia», **cuando** la abre, **entonces** no ve la ganancia; por fuera de la pantalla, el
  servidor no se la da.
- **E179** **Dado** una persona con «Ver las ventas del día» y «Ver la ganancia», **cuando** la
  abre, **entonces** ve la ganancia del día, con lo vendido sin costo aparte.
- **E180** **Dado** una persona sin «Ver ventas de otros días», **cuando** mira la pantalla,
  **entonces** no puede elegir otro día; por fuera de la pantalla, el servidor lo rechaza.
- **E335** **Dado** una persona con «Ver ventas de otros días», **cuando** va a cambiar de día,
  **entonces** ve la lista de los últimos 7 días y «Elegir fecha»; con «Elegir fecha» elige un día
  de hace dos meses y ve sus ventas.
- **E181** **Dado** una venta de hace 10 días y el plazo en 15, **cuando** quien puede devolver busca
  por el nombre del producto, por el cliente, por el importe o por el número de factura,
  **entonces** la encuentra.
- **E182** **Dado** una venta de hace 20 días, el plazo en 15 días y la garantía en 6 meses,
  **cuando** se la busca, **entonces** aparece, dice que pasó el plazo de cambios y solo deja
  devolver lo fallado.
- **E183** **Dado** una venta, **cuando** se la abre, **entonces** se ven la hora, quién cobró, el
  cliente, los medios con sus importes, los renglones y el estado de la factura.
- **E184** **Dado** «Ventas del día» abierta, **cuando** otra persona cobra una venta en otro
  dispositivo, **entonces** no aparece sola: aparece al tocar «Actualizar».
- **E185** **Dado** un celular sin conexión con dos ventas propias sin mandar, **cuando** se abre
  «Ventas del día», **entonces** las dos llevan «Sin mandar», y las de los demás se ven como estaban
  en el último contacto, con su hora.

### Anular

- **E186** **Dado** una venta de hoy de $ 20.000 en efectivo y una persona con «Anular ventas del
  día», **cuando** toca «Anular», **entonces** ve «Anular y devolver $ 20.000 en efectivo» y
  «Cancelar».
- **E187** **Dado** E186, **cuando** confirma, **entonces** la venta queda «Anulada» con quién y
  cuándo, el stock vuelve, salen $ 20.000 de la caja, se emite la nota de crédito y queda en Quién
  hizo qué.
- **E188** **Dado** E186, **cuando** cancela, **entonces** no cambia nada.
- **E189** **Dado** una persona con «Anular ventas del día» y sin «Anular ventas de cualquier día»,
  **cuando** abre una venta de ayer, **entonces** no ve «Anular»; por fuera de la pantalla, el
  servidor lo rechaza.
- **E190** **Dado** una persona con «Vender» y nada más, **cuando** mira una venta suya de hoy,
  **entonces** no ve «Anular», «Corregir» ni «Cambiar».
- **E191** **Dado** una venta de 5 un. de un producto que tenía 3 (quedó en 0, con 2 en «no
  inventariado»), **cuando** se la anula, **entonces** el stock vuelve a 3, la anomalía resta 2 y,
  si queda en cero, se cierra sola.
- **E192** **Dado** una venta de $ 20.000 pagada $ 5.000 en efectivo y $ 15.000 con Débito,
  **cuando** se la anula, **entonces** salen $ 5.000 de la caja y queda un reintegro de $ 15.000 por
  Débito, sin el tilde de «hecho», con «Anular en el posnet».
- **E193** **Dado** una venta en cuenta corriente de $ 20.000, **cuando** se la anula, **entonces**
  la deuda del cliente baja $ 20.000 y la caja no cambia.
- **E194** **Dado** una venta pagada $ 7.000 con saldo a favor y el resto en efectivo, **cuando** se
  la anula, **entonces** el cliente vuelve a tener $ 7.000 de saldo y el resto sale de la caja.
- **E195** **Dado** una venta de ayer, con la caja de ayer cerrada, **cuando** se la anula hoy,
  **entonces** el efectivo sale de la caja de hoy y el cierre de ayer no cambia.
- **E196** **Dado** una venta anulada, **cuando** se la quiere anular, corregir o cambiar,
  **entonces** no se puede y se dice que está anulada.
- **E197** **Dado** dos personas con la misma venta abierta, **cuando** las dos la anulan a la vez,
  **entonces** se anula una sola vez, el dinero sale una vez y la segunda ve que ya está anulada.
- **E198** **Dado** una venta de dos productos de la que ya se devolvió uno, **cuando** se la anula,
  **entonces** vuelve al stock y se devuelve solo lo del otro.
- **E358** **Dado** una venta de dos productos de $ 10.000 de la que ya se devolvió uno como saldo a
  favor, sin usarlo, **cuando** se la anula, **entonces** se devuelven solo los $ 10.000 del otro y el
  cliente sigue con $ 10.000 de saldo a favor (R13.7).
- **E199** **Dado** un celular sin conexión con una venta propia sin mandar, **cuando** se la anula,
  **entonces** queda anulada en el celular y, al volver, llegan la venta y su anulación, en ese
  orden.

### Corregir

- **E200** **Dado** una venta de hoy de 2 martillos a $ 12.000, en efectivo, con la caja sin
  cerrar, **cuando** quien tiene «Anular ventas del día» la corrige a 1 martillo, **entonces** antes
  de guardar ve $ 24.000, $ 12.000 y «Devolver $ 12.000».
- **E201** **Dado** E200, **cuando** guarda, **entonces** vuelve 1 martillo al stock, salen $ 12.000
  de la caja, se emite una nota de crédito por un martillo, y la venta muestra que fue corregida,
  con lo que había antes.
- **E202** **Dado** una venta de hoy, **cuando** se la corrige agregando un producto de $ 8.000,
  **entonces** se cobra la diferencia con un medio de pago, baja el stock de ese producto y se emite
  una factura nueva solo por él.
- **E203** **Dado** una venta de hoy cobrada en efectivo, **cuando** se le corrige el medio a Débito
  sin recargo, **entonces** el efectivo sale de la caja, queda cobrada con Débito y la factura no
  cambia.
- **E204** **Dado** una venta de esta mañana y la caja cerrada al mediodía, **cuando** se la quiere
  corregir a la tarde, **entonces** no se puede y se dice que la caja ya se cerró, con «Cambiar o
  devolver» y «Anular».
- **E205** **Dado** una venta de ayer y la caja sin cerrar desde anteayer, **cuando** quien tiene
  «Anular ventas de cualquier día» la corrige, **entonces** se puede.
- **E206** **Dado** una persona con «Anular ventas del día» y sin «Poner precio a mano», **cuando**
  corrige una venta, **entonces** no puede cambiar un precio.
- **E207** **Dado** una venta de un solo renglón, **cuando** al corregirla se quita ese renglón,
  **entonces** no se guarda y se dice que para eso se anula.
- **E208** **Dado** dos personas corrigiendo la misma venta, **cuando** la segunda guarda,
  **entonces** no pisa a la primera: ve cómo quedó y decide de nuevo.
- **E209** **Dado** dos dispositivos sin conexión que corrigen la misma venta, **cuando** llegan los
  dos, **entonces** se aplica la que se hizo primero y la otra queda en una anomalía «Hecho sin
  conexión» que muestra los dos lados.

### Cambios y devoluciones

- **E210** **Dado** una venta de hace 3 días, de un martillo ($ 12.000) y una pinza ($ 8.000), que
  con 10 % de descuento se cobró $ 18.000 en efectivo, y una persona con «Registrar devoluciones»,
  **cuando** devuelve la pinza, **entonces** ve que vale $ 7.200 y elige entre reintegro en efectivo
  y saldo a favor.
- **E211** **Dado** E210, **cuando** elige reintegro y confirma «Devolver $ 7.200 en efectivo»,
  **entonces** la pinza vuelve al stock, salen $ 7.200 de la caja de hoy, se emite una nota de
  crédito por la pinza y la venta muestra la devolución.
- **E212** **Dado** E210 y una venta sin cliente, **cuando** elige saldo a favor, **entonces** pide
  dar de alta al cliente con nombre y teléfono, y el cliente queda con $ 7.200 de saldo a favor; la
  caja no cambia.
- **E213** **Dado** una persona sin «Registrar devoluciones», **cuando** abre una venta,
  **entonces** no ve «Devolver»; por fuera de la pantalla, el servidor lo rechaza.
- **E214** **Dado** el plazo en 15 días y una venta de hace 18, **cuando** se quiere cambiar o
  devolver algo sin falla, **entonces** no se puede, se dice «Pasaron 18 días: el plazo es 15», y
  nadie, con ningún permiso, puede saltearlo.
- **E215** **Dado** la garantía en 6 meses y una venta de hace 2 meses, **cuando** se devuelve
  un producto marcándolo «Fallado», **entonces** se acepta, no vuelve al stock y queda en «Fallados»
  con su proveedor.
- **E216** **Dado** una venta de hace 7 meses, **cuando** se quiere devolver algo fallado,
  **entonces** no se puede y se dice que pasó la garantía.
- **E217** **Dado** una venta de 3 un. de la que ya se devolvió 1, **cuando** se quieren devolver 3,
  **entonces** no se puede: quedan 2 para devolver.
- **E218** **Dado** una venta pagada con Débito, **cuando** se devuelve con reintegro, **entonces**
  queda un reintegro por Débito con «Anular en el posnet» y sin el tilde; la caja no cambia.
- **E219** **Dado** ese reintegro, **cuando** alguien marca «hecho», **entonces** queda con quién y
  cuándo, y deja de listarse en el cierre de caja.
- **E220** **Dado** una venta de $ 20.000 pagada $ 5.000 en efectivo y $ 15.000 con Débito,
  **cuando** se devuelven $ 8.000, **entonces** se propone efectivo hasta $ 5.000 y el resto por
  Débito, y no deja poner más de $ 5.000 en efectivo.
- **E221** **Dado** una venta en cuenta corriente de $ 20.000, todavía sin pagar, **cuando** se
  devuelve un producto de $ 8.000, **entonces** la deuda baja $ 8.000 y no se mueve dinero.
- **E222** **Dado** una venta en cuenta corriente ya pagada, **cuando** se devuelve un producto de
  $ 8.000, **entonces** quedan $ 8.000 de saldo a favor, o se reintegran en efectivo si el cliente
  lo pide.
- **E223** **Dado** una venta de hoy con una pinza por la que se pagaron $ 8.000 y una persona
  con «Anular ventas del día», **cuando** la cambia por otra de $ 12.000, **entonces** ve «Cobrar
  $ 4.000», los cobra con cualquier medio, vuelve una pinza al stock y baja la otra.
- **E224** **Dado** una venta con una pinza por la que se pagaron $ 12.000, **cuando** se la cambia
  por otra de $ 8.000, **entonces** los $ 4.000 de diferencia son reintegro o saldo a favor, a
  elección del cliente.
- **E225** **Dado** un cambio por un producto del mismo valor, **cuando** se guarda, **entonces** no
  se mueve dinero, y el stock y la factura sí.
- **E226** **Dado** una persona con «Registrar devoluciones» y sin permisos de anular, **cuando** abre
  una venta, **entonces** puede devolver y no puede cambiar.
- **E227** **Dado** una venta con un ítem libre o un servicio, **cuando** se lo devuelve,
  **entonces** se devuelve lo pagado y no se mueve ningún stock.
- **E228** **Dado** un combo de 1 canilla ($ 20.000) y 2 flexibles ($ 5.000 cada uno) vendido a
  $ 27.000, **cuando** se devuelve entero, **entonces** vuelven al stock la canilla y los dos
  flexibles, y vale $ 27.000.
- **E229** **Dado** ese combo, **cuando** se devuelve solo un flexible, **entonces** vale $ 4.500 (su
  parte de los $ 27.000) y vuelve al stock un flexible.
- **E230** **Dado** una venta de una persona, **cuando** otra con el permiso la cambia o registra su
  devolución, **entonces** la venta muestra quién lo hizo, cuándo, qué volvió, qué se llevó y cómo
  se arregló la diferencia, y queda una acción en Quién hizo qué.
- **E231** **Dado** una devolución de $ 7.200 hecha hoy sobre una venta de hace 3 días, **cuando** se
  miran los totales de hoy, **entonces** los $ 7.200 están en «Devuelto», aparte, y el total de
  aquel día no cambió.
- **E232** **Dado** un dispositivo sin conexión, **cuando** se quiere registrar una devolución sin
  llevarse otra cosa, **entonces** está en gris y dice que necesita conexión.

### El cambio sin la venta

- **E233** **Dado** un cliente que trae una pinza sin factura, una venta que no aparece al
  buscar y una persona con «Aceptar cambios sin la venta», **cuando** registra el cambio por un
  martillo, **entonces** la pinza vale su precio de hoy, no se ofrece devolver dinero, y la
  diferencia se cobra o queda como saldo a favor.
- **E234** **Dado** E233, **cuando** se guarda, **entonces** la pinza vuelve al stock, baja el
  martillo, hay una anomalía «Cambio sin la venta» con todo eso y quién lo aceptó, y la acción lleva
  su tipo propio en Quién hizo qué.
- **E235** **Dado** lo mismo sin llevarse nada, **cuando** se guarda, **entonces** el valor de la
  pinza queda como saldo a favor en la ficha del cliente, que se da de alta si no estaba.
- **E236** **Dado** una persona con todos los permisos de Vender menos «Aceptar cambios sin la venta»,
  **cuando** mira «Ventas del día», **entonces** no ve «Cambio sin la venta»; por fuera de la
  pantalla, el servidor lo rechaza y queda el intento en Quién hizo qué.
- **E237** **Dado** un cambio sin la venta, **cuando** se manda por fuera de la pantalla con un
  reintegro en dinero, **entonces** el servidor lo rechaza.
- **E359** **Dado** E233, **cuando** se guarda, **entonces** se emite una factura por el martillo y
  una nota de crédito por la pinza, asociada al período (R16.6).

### Lo que completa las secciones anteriores

- **E303** **Dado** una venta de hace 7 meses y la garantía en 6 meses, **cuando** se la busca,
  **entonces** no aparece; con «Ver ventas de otros días» se la encuentra eligiendo su día, y no
  deja cambiar ni devolver nada.
- **E304** **Dado** un cliente con $ 5.000 de deuda, **cuando** una devolución le deja $ 7.200 a
  favor, **entonces** su deuda queda en $ 0 y su saldo a favor en $ 2.200.
