# 10 · Vender: la factura y el comprobante

Parte de las [reglas de Vender](rules.md): la factura electrónica de ARCA (R10) y cómo se le manda al
cliente (R11). La numeración de reglas y de escenarios es la del capítulo.

**Lo que no está acá, y por qué:**

- **Nadie elige si una venta se factura:** toda venta se factura sola. Así ninguna queda afuera por
  olvido y el mostrador no tiene un paso más.
- **No hay talonario en papel ni factura a mano:** lo vendido sin conexión se factura solo al volver.
- **No hay otro punto de venta:** uno solo, electrónico, para todo el local.
- **No hay un comprobante propio** distinto de la factura.
- **El sistema no manda mensajes solo:** abre el WhatsApp del dispositivo y la persona toca «Enviar».
- **La factura C y los productos exentos** no existen: la ferretería es responsable inscripta y todo
  producto tiene IVA (07 · R1.3).

## 10. La factura de ARCA

- **R10.1** **La ferretería es responsable inscripta:** emite factura A y B, con un solo punto de
  venta electrónico para todo el local. Los datos del negocio que lleva la factura (razón social,
  domicilio, condición frente al IVA y número del punto de venta) se cargan en Administración
  (R9.5).
- **R10.2** **Cada venta se factura sola al cobrar,** sin que nadie lo pida: B a consumidor final, o
  A si el cliente tiene CUIT de responsable inscripto o de monotributista. Se emite de fondo y nunca
  frena el mostrador: la venta queda cobrada y la pantalla, libre, aunque ARCA tarde o no conteste.
- **R10.3** **A consumidor final, el DNI se pide solo cuando el total pasa el monto** desde el que
  ARCA exige identificar al comprador, que se carga en Administración al instalar (R9.5). Por
  debajo, no se pide nada. Cuando hace falta, el cobro lo pide (DNI o CUIT) antes de cobrar, y sin
  él esa venta no se cobra. Si la venta tiene un cliente con DNI o CUIT en su ficha, se toma de ahí.
  **Mientras ese monto no esté cargado,** el DNI no se pide en ninguna venta, y Administración lo
  avisa con la anomalía «Falta el monto para pedir el DNI» (R9.4), que se cierra sola al cargarlo.
- **R10.4** **Para una factura A, el CUIT se pide en la venta,** al cobrar. Al tipearlo, la razón
  social, el domicilio y la condición frente al IVA se traen solos del padrón de ARCA, y el cliente
  queda guardado con esos datos (13) y elegido en la venta. Si ya había un cliente con ese CUIT, es
  ese. Un CUIT mal escrito (no cierra su dígito verificador) no se acepta, y se dice. Si el padrón
  dice que no es responsable inscripto ni monotributista, la factura es B, con su CUIT.
- **R10.5** **Sin conexión, o si el padrón no contesta,** los datos de la factura A se tipean a mano
  y se verifican contra el padrón al volver. Si no coinciden (el CUIT no existe, o no es de un
  responsable inscripto ni de un monotributista), la factura no se emite sola: queda pendiente y va
  a las anomalías, como «Datos de factura sin verificar» (R9.4).
- **R10.6** **Los estados de una factura:** **pendiente** (todavía no se emitió), **emitida** (con su
  tipo, su número y su fecha) y **rechazada** (ARCA dijo que no, con el motivo). Se ven en la venta
  (R12.4) y en el resumen de después de cobrar (R5.10).
- **R10.7** **Si ARCA rechaza una factura o no contesta,** la venta sigue cobrada: la factura queda
  pendiente y se reintenta sola. Pasado el plazo que fija Administración (R9.5), o con un rechazo que
  reintentar no arregla, va a las anomalías como «Factura sin emitir», con el motivo. Desde la venta,
  quien puede corregirla (R14.1) cambia los datos de la factura (el CUIT o el DNI) y la reintenta. La
  anomalía se cierra sola cuando la factura se emite. **Si la única traba es que ARCA ya no acepta su
  fecha** (una factura que esperó varios días a ARCA), se emite sola con la fecha del día, como en R10.8:
  no hay un botón para eso.
- **R10.8** **Una venta hecha sin conexión** se factura sola al volver la conexión, cuando el
  servidor la acepta (R8.7), con la fecha de la venta (R8.11). Lo que queda sin aplicar hasta que
  alguien lo acepta (15) se factura en ese momento, también con la fecha de la venta. **Si ARCA ya no
  acepta esa fecha** y es la única traba, la factura se emite sola con la fecha del día, sin anomalía
  y sin que nadie lo pida: la factura dice su fecha y la venta conserva la suya, en la caja y en los
  números del negocio. Quién hizo qué lo dice en la acción de la venta (R10.16).
- **R10.9** **Anular una venta facturada** emite sola la nota de crédito por toda la factura (R13.4).
  Anular una venta cuya factura todavía está pendiente no emite ninguna de las dos.
- **R10.10** **Corregir, cambiar o devolver una venta facturada** emite nota de crédito solo por lo
  que vuelve o baja, y factura nueva solo por lo que se agrega o sube. Lo que no cambia queda en la
  factura original. Las notas de crédito son del mismo tipo que su factura (A o B), se emiten de
  fondo y, si ARCA no contesta, quedan pendientes como una factura (R10.7).
- **R10.11** **Lo que dice la factura:** un renglón por cada renglón de la venta, con su cantidad, su
  precio y su IVA. El descuento de un renglón va como bonificación de ese renglón. Lo que se aplica
  sobre el total (el descuento, el recargo o descuento por medio de pago y el redondeo) se reparte en
  proporción entre las tasas de IVA de la venta. Un combo va como un renglón, y su importe se reparte
  entre las tasas de IVA de sus componentes, en proporción a sus precios. El total de la factura es
  siempre lo cobrado.
- **R10.12** **Una venta en cuenta corriente** se factura al vender, como cualquier venta. El pago
  posterior de la cuenta no se factura: lleva su recibo (13). Lo pagado con saldo a favor tampoco
  cambia la factura: la venta se factura entera.
- **R10.13** **El CUIT del negocio y el certificado de ARCA** los carga solo quien tiene «Cargar el
  certificado de ARCA», un permiso del grupo «Administración» que no se le suma al rol
  Administrador: lo tiene el rol Superadministrador, y lo da solo quien lo tiene (02 · R7.4, Zócalo 02 · R7.14).
  Se cargan en Administración (06 · R16.3). El certificado se guarda cifrado, no llega a la aplicación y no se vuelve
  a mostrar: se ve solo si está cargado y hasta cuándo vale, con «Cambiar» y «Probar». Sin
  certificado, o con uno vencido, se vende igual y las facturas quedan pendientes, con su anomalía
  (R10.7).
- **R10.14** **La seña de un pedido** (R18.4) se factura al cobrarla, como adelanto. Al retirar, se
  emite otra factura solo por el resto: lo que se cobra en ese momento (R18.8). Si el pedido se
  cancela, se emite la nota de crédito de la factura de la seña (R18.9).
- **R10.15** **Las facturas se emiten en el orden en que se cobraron las ventas.** Las de ventas que
  llegan después (R10.8) llevan la fecha de su venta y el número que les toque al llegar. Una que
  ARCA no contesta frena las siguientes hasta que vuelva; **una que ARCA rechaza por sus datos sale
  del orden y no frena las siguientes:** queda rechazada, con su anomalía (R10.7), y se emite cuando
  alguien la corrige.
- **R10.16** **Cada factura, nota de crédito, rechazo y reintento a mano** queda en la acción de su
  venta en Quién hizo qué (R9.1), con su tipo, su número y el motivo. De los datos del cliente se
  anota el CUIT o el DNI y la razón social.

## 11. El comprobante por WhatsApp o PDF

- **R11.1** **Lo que se le manda al cliente es la factura de ARCA en PDF.** No hay un comprobante
  aparte. El presupuesto tiene su propio PDF, que dice «no válido como factura» (R17.11); el recibo de
  un pago de cuenta corriente es de Clientes (13).
- **R11.2** **Desde dónde:** «Mandar la factura» está en el resumen de después de cobrar (R5.10) y en
  cada venta de «Ventas del día» (R12.5). Ofrece mandarla por WhatsApp o bajar el PDF. La manda quien
  puede ver esa venta (R12.1).
- **R11.3** **Por WhatsApp:** se abre el WhatsApp del dispositivo con el número y un mensaje ya
  escrito, con el nombre del negocio y el enlace al PDF; la persona toca «Enviar». El número es el
  teléfono del cliente de la venta, que se puede cambiar, o uno tipeado en el momento, que no se
  guarda en ningún cliente. Un número que no parece un teléfono no se acepta, y se dice.
- **R11.4** **El enlace al PDF** es imposible de adivinar, se abre sin sesión y muestra solo esa
  factura. Vence a los días que fija Administración (R9.5); de arranque, 30. Vencido, dice que ya no
  está disponible y que se le pida de nuevo al negocio; desde la venta se manda otra vez, con un
  enlace nuevo.
- **R11.5** **Si la factura todavía está pendiente o fue rechazada,** no hay PDF: «Mandar la factura»
  dice que todavía no está emitida y, mientras la venta se ve, se habilita sola cuando se emite. No
  se manda nada en su lugar.
- **R11.6** **El PDF lleva** lo que exige la factura (los datos del negocio y del cliente, el tipo,
  el número, la fecha, los renglones, el IVA y los datos de autorización de ARCA), más el logo y el
  teléfono del negocio, cargados en Administración (R9.5). El de una nota de crédito, lo mismo, con
  la factura a la que corresponde.
- **R11.7** **Cuando una venta tiene más de un comprobante** (su factura, y las notas de crédito y
  facturas nuevas de R10.10), se elige cuál mandar; se propone el último.
- **R11.8** **Necesita conexión.** Sin ella, «Mandar la factura» está en gris (R8.6).
- **R11.9** **Cada factura enviada o reenviada** va a Quién hizo qué, con la venta y el comprobante,
  sin el teléfono, que es un dato personal (05 · R2.5; 13 · R12.3). Bajar el PDF no se anota
  (Zócalo 05 · R1.3).
- **R11.10** **Mandar por WhatsApp es uno solo para toda la aplicación:** la factura, el presupuesto
  (R17), el aviso de un pedido (R18), el pedido a un proveedor (11), el recordatorio y el resumen de
  cuenta de un cliente (13) y el resumen del cierre (14) se mandan de la misma forma, y cada uno
  pone su número y su mensaje. Lo que se ve para mandarlo lleva textos cortos en la computadora y
  en el celular, con lo que explica en su ayuda «?» (Zócalo 00 · R3.2). El mensaje que se manda es el
  mismo desde los dos.

## Escenarios

### La factura

- **E130** **Dado** una venta de $ 20.000 sin cliente, por debajo del monto de ARCA, **cuando** se
  cobra, **entonces** no se pide ningún dato, la pantalla queda libre enseguida y de fondo se emite
  una factura B a consumidor final.
- **E131** **Dado** E130, **cuando** ARCA contesta, **entonces** la venta muestra la factura
  «Emitida», con su tipo y su número.
- **E132** **Dado** el monto de ARCA en $ 200.000 y una venta de $ 250.000 sin cliente, **cuando** se
  abre el cobro, **entonces** pide el DNI o el CUIT, y no se puede cobrar hasta cargarlo.
- **E357** **Dado** el monto de ARCA sin cargar y una venta de $ 900.000 sin cliente, **cuando** se
  abre el cobro, **entonces** no se pide el DNI, y en Administración hay una anomalía «Falta el monto
  para pedir el DNI», que se cierra sola al cargarlo (R10.3).
- **E133** **Dado** lo mismo con un cliente elegido que tiene DNI en su ficha, **cuando** se abre el
  cobro, **entonces** no se pide: se toma el de la ficha.
- **E134** **Dado** una venta, **cuando** en el cobro se tipea el CUIT de un responsable
  inscripto, **entonces** se ven su razón social, su domicilio y su condición traídos del padrón, el
  cliente queda guardado y elegido, y al cobrar se emite una factura A.
- **E135** **Dado** un cliente ya guardado con ese CUIT, **cuando** se lo tipea en el cobro,
  **entonces** se elige ese cliente y no se crea otro.
- **E136** **Dado** una venta, **cuando** se tipea un CUIT que no cierra su dígito verificador,
  **entonces** no se acepta y se dice que está mal escrito.
- **E137** **Dado** una venta, **cuando** se tipea el CUIT de alguien que no es responsable
  inscripto ni monotributista, **entonces** la factura es B, con su CUIT.
- **E138** **Dado** un dispositivo sin conexión, **cuando** se quiere una factura A, **entonces**
  el CUIT, la razón social, el domicilio y la condición se tipean a mano, y la venta se cobra.
- **E139** **Dado** E138, **cuando** vuelve la conexión y el padrón coincide, **entonces** se emite
  la factura A con la fecha de la venta.
- **E140** **Dado** E138, **cuando** vuelve la conexión y el CUIT no existe en el padrón,
  **entonces** la factura queda pendiente y hay una anomalía «Datos de factura sin verificar».
- **E141** **Dado** que ARCA no contesta, **cuando** se cobra una venta, **entonces** la venta
  queda cobrada, la pantalla libre y la factura «Pendiente»; se reintenta sola.
- **E142** **Dado** E141, **cuando** ARCA vuelve antes del plazo, **entonces** la factura se
  emite sola, con la fecha de la venta, y no hay anomalía.
- **E143** **Dado** E141 y el plazo de una factura pendiente en 5 días, **cuando** pasan 5 días,
  **entonces** hay una anomalía «Factura sin emitir» con la venta y el motivo.
- **E144** **Dado** E143, **cuando** la factura por fin se emite, **entonces** la anomalía se
  cierra sola.
- **E145** **Dado** una factura que ARCA rechaza por el documento del comprador, **cuando** se
  mira la venta, **entonces** dice «Rechazada» con el motivo, y hay una anomalía «Factura sin
  emitir».
- **E146** **Dado** E145 y quien puede corregir esa venta, **cuando** cambia el documento y
  toca «Reintentar», **entonces** la factura se emite, la anomalía se cierra y queda en Quién hizo
  qué.
- **E147** **Dado** E145 y una persona con «Vender» y nada más, **cuando** mira la venta,
  **entonces** ve el estado y el motivo, y no puede cambiar los datos ni reintentar.
- **E148** **Dado** tres ventas cobradas una tras otra con ARCA andando, **cuando** se miran sus
  facturas, **entonces** sus números siguen el orden en que se cobraron.
- **E149** **Dado** una venta con un renglón de $ 12.000 con 15 % de descuento, **cuando** se mira su
  factura, **entonces** ese renglón lleva una bonificación de $ 1.800.
- **E150** **Dado** una venta con $ 10.000 de productos con IVA 21 % y $ 10.000 con IVA 10,5 %, y un
  recargo de $ 1.000, **cuando** se mira su factura, **entonces** el recargo está repartido $ 500 en
  cada tasa y el total es $ 21.000.
- **E151** **Dado** una venta de $ 1.400 cobrada $ 2.000 por el redondeo, **cuando** se mira su
  factura, **entonces** el total es $ 2.000.
- **E152** **Dado** una venta cobrada parte en efectivo y parte con saldo a favor, **cuando** se mira
  su factura, **entonces** es una sola, por toda la venta.
- **E153** **Dado** una venta facturada, **cuando** se la anula, **entonces** se emite sola una nota
  de crédito por toda la factura, del mismo tipo.
- **E154** **Dado** una venta con la factura pendiente, **cuando** se la anula, **entonces** no se
  emite ni la factura ni la nota de crédito.
- **E155** **Dado** una venta facturada de dos productos, **cuando** se devuelve uno, **entonces** se
  emite una nota de crédito solo por lo devuelto y la factura original no cambia.
- **E156** **Dado** una venta facturada, **cuando** se cambia un producto de $ 8.000 por otro de
  $ 12.000, **entonces** se emite una nota de crédito por el que vuelve y una factura nueva por el
  que se lleva.
- **E157** **Dado** una persona con el rol Administrador y sin el de Superadministrador, **cuando**
  abre Administración, **entonces** ve que el certificado está cargado y hasta cuándo vale, y no
  puede cambiarlo; por fuera de la pantalla, el servidor lo rechaza.
- **E158** **Dado** el Superadministrador, **cuando** carga el certificado, **entonces** queda
  guardado, no se vuelve a mostrar, «Probar» dice si ARCA lo acepta, y queda en Quién hizo qué sin
  el certificado.
- **E159** **Dado** el certificado vencido, **cuando** se cobra una venta, **entonces** se cobra, la
  factura queda pendiente y, pasado el plazo, hay una anomalía con ese motivo.
- **E160** **Dado** lo hecho sin conexión por una persona dada de baja, **cuando** un Administrador lo
  acepta, **entonces** las ventas se facturan en ese momento, con la fecha de cada venta.

### El comprobante

- **E161** **Dado** una venta con la factura emitida y un cliente con teléfono, **cuando** se toca
  «Mandar la factura» y «WhatsApp», **entonces** se abre el WhatsApp del dispositivo con ese número
  y un mensaje con el enlace al PDF, sin mandarlo.
- **E162** **Dado** E161, **cuando** se mira Quién hizo qué, **entonces** está el envío, con la
  venta, y no figura el teléfono.
- **E163** **Dado** una venta sin cliente, **cuando** se manda la factura a un número tipeado,
  **entonces** se abre WhatsApp con ese número, y el número no queda guardado en ningún cliente.
- **E164** **Dado** «Mandar la factura», **cuando** se tipea «abc» o tres dígitos como número,
  **entonces** no se acepta y se dice que no parece un teléfono.
- **E165** **Dado** un enlace a una factura, **cuando** lo abre alguien sin sesión, **entonces** ve el
  PDF de esa factura y nada más.
- **E166** **Dado** un enlace cambiado en una letra, **cuando** se lo abre, **entonces** muestra lo
  mismo que un enlace vencido: que ya no está disponible y que se le pida de nuevo al negocio, sin
  decir si existió (R11.4).
- **E167** **Dado** los días del enlace en 30, **cuando** se lo abre a los 31 días, **entonces** dice
  que ya no está disponible; desde la venta se manda de nuevo, con un enlace nuevo.
- **E168** **Dado** una venta con la factura pendiente, **cuando** se toca «Mandar la factura»,
  **entonces** dice que todavía no está emitida y no manda nada; cuando se emite, se habilita.
- **E169** **Dado** una venta con su factura y una nota de crédito, **cuando** se toca «Mandar la
  factura», **entonces** se elige cuál, con la última propuesta.
- **E170** **Dado** el PDF de una factura, **cuando** se lo abre, **entonces** tiene los datos del
  negocio, el logo, el teléfono, los datos del cliente, los renglones, el IVA y los datos de ARCA.
- **E171** **Dado** una persona con «Vender» y sin «Ver las ventas del día», **cuando** pide por fuera
  de la pantalla mandar la factura de una venta de otra persona, **entonces** el servidor lo
  rechaza.
- **E172** **Dado** un dispositivo sin conexión, **cuando** se mira «Mandar la factura», **entonces**
  está en gris y dice que necesita conexión.
- **E332** **Dado** una venta con la factura emitida, **cuando** se toca «Mandar la factura» en el
  celular o en la computadora, **entonces** la hoja para elegir el número y mandarla está con los
  textos cortos, lo que explica está en su ayuda «?», y el mensaje que se abre en WhatsApp es el
  mismo en los dos.

### Lo que completa las secciones anteriores

- **E299** **Dado** una venta, **cuando** en el cobro se tipea el CUIT de un monotributista,
  **entonces** se traen sus datos del padrón y se emite una factura A.
- **E300** **Dado** una venta hecha sin conexión que llega cuando ARCA ya no acepta su fecha,
  **cuando** el servidor la aplica, **entonces** la venta queda cobrada con su fecha, la factura se
  emite sola con la fecha del día, no hay anomalía y Quién hizo qué lo dice en la acción de la venta
  (R10.8).
- **E301** **Dado** un pedido de $ 30.000 con una seña de $ 10.000 ya facturada, **cuando** se lo
  retira y se cobran los $ 20.000 que faltan, **entonces** se emite una factura por $ 20.000 y la de
  la seña no cambia.
- **E302** **Dado** un pedido con una seña de $ 10.000 ya facturada, **cuando** se lo cancela,
  **entonces** se emite la nota de crédito de esa factura y los $ 10.000 quedan como saldo a favor
  del cliente.
- **E348** **Dado** E300, **cuando** se miran la caja y los números del negocio, **entonces** la venta
  cuenta en el día en que se hizo, no en el de su factura.
- **E360** **Dado** una venta cobrada con conexión el 05/12 cuya factura esperó a ARCA hasta el 09/12, y ARCA ya no acepta el 05/12, **cuando** ARCA vuelve, **entonces** la factura se emite sola con fecha 09/12, sin anomalía, y la venta sigue en la caja y en los números del 05/12 (R10.7).
- **E318** **Dado** tres ventas cobradas una tras otra y ARCA que rechaza la factura de la primera por
  el documento del comprador, **cuando** ARCA contesta las otras dos, **entonces** sus facturas se
  emiten y la primera queda rechazada, con su anomalía (R10.15).
