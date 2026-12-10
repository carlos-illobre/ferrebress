# 14 · Números del negocio: reglas

Dos cosas que se miran en Negocio: **la caja** del local, con su cierre (secciones 1 a 8), y **«Cómo
va el negocio»**: ventas, ganancia, inventario, gastos, compras y lo que hay que pasarle al contador
(secciones 9 a 16). La caja tiene que ser más rápida que contar la plata y anotarla en el cuaderno;
los números tienen que entenderse sin saber de contabilidad, y cada uno dice de dónde sale. El
resumen de lo decidido está en [summary.md](summary.md); las pantallas, en [screens.md](screens.md).

**Estado:** reglas aprobadas (etapa 1).

**Lo que no está acá, y por qué:**

- **La caja no se abre:** una caja es todo lo que pasa entre un cierre y el siguiente (R2.1). Un paso
  más al empezar el día es un paso que el cuaderno no tiene.
- **No hay una caja por persona ni por dispositivo:** el local tiene un solo cajón. Cada cobro lleva
  quién lo hizo, y el cierre lo informa por persona (R6.1).
- **Cerrar la caja no frena nada:** no hay «caja cerrada, no se puede vender». Lo que se cobra
  después va a la caja siguiente (R2.3).
- **Un cierre guardado no se cambia ni se reabre:** lo mal contado se corrige con un «Ajuste de caja»
  en la caja siguiente (R7.2), con su permiso propio, así el historial dice siempre lo que pasó.
- **No se ve lo esperado antes de contar:** se cuenta a ciegas (R4.2), para que la cuenta no se
  acomode al número.
- **No hay conexión con el posnet ni con el banco:** la comparación es opcional y se tipea (R6.3).
- **Los números no se actualizan solos:** se calculan al abrir y al tocar «Actualizar» (R9.5), para
  no gastar datos del celular (constitución, III).
- **No hay un balance ni contabilidad:** «Resultado» es la ganancia bruta menos los gastos (R12.3), y
  «Para el contador» es una cuenta aproximada (R16.4). La liquidación la hace el contador.
- **El resumen en palabras no usa IA:** son frases de reglas fijas (R10.5).
- **No hay presupuestos de gastos, objetivos de venta ni proyecciones.**
- **Las ventas del día, venta por venta,** están en «Ventas del día» (10); la deuda de cada cliente,
  en Clientes (13); la de cada proveedor y sus facturas, en Proveedores (11); las cantidades de
  stock, en Stock (09). Acá están los totales.

## La caja

## 1. La pantalla y los permisos de la caja

- **R1.1** **Caja,** en el celular y en la computadora, con las mismas reglas. Tiene dos
  pestañas: la caja abierta, con sus movimientos y «Retiro», «Gasto», «Ingreso» y «Cerrar la caja»;
  y «Cierres», con el historial (R8).
- **R1.2** **Los permisos de la caja,** en el grupo «Caja»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Cerrar la caja | Contar el efectivo y guardar el cierre, y ver y mandar el resumen del cierre que está haciendo |
  | Mover dinero de la caja | Anotar un retiro, un gasto o un ingreso, y anularlo hasta el cierre |
  | Ver los cierres de caja | Ver durante el día todos los movimientos de la caja abierta y cuánto efectivo debería haber; el historial de cierres, con sus diferencias; y mandar el resumen de cualquier cierre |
  | Ajustar la caja | Anotar un «Ajuste de caja» que corrige un cierre ya guardado, y anularlo hasta el cierre (R7.2) |

  «Ajustar la caja» incluye «Ver los cierres de caja»: al tildarlo en un rol, el otro se tilda solo
  (02 · R7.1), porque para corregir un cierre hay que ver su diferencia. Como todo permiso nuevo,
  se le suman solos al rol Administrador (Zócalo 02 · R7.4).
- **R1.3** **Caja aparece solo para quien puede hacer algo en ella,** como cada pestaña de Negocio
  (R9.3, Zócalo 02 · R7.7): quien tiene «Mover dinero de la caja», «Ver los cierres de caja» (que viene con
  «Ajustar la caja») o «Cerrar la caja». Vale igual para la parte Caja del menú en la computadora y
  para la pestaña Caja de Vender en el celular (00 · R1.1). «Cierres» aparece solo con «Ver los
  cierres de caja» (R8.2). Sin «Ver los cierres de caja» se ven solo los retiros, los gastos y los
  ingresos de la caja abierta, que es lo que hace falta para anotarlos y corregirlos: no se ven las
  ventas, los cobros ni ningún total, para que quien después cuenta no pueda sacar la cuenta de lo
  esperado. En el lugar de los totales, el cajón se ve tapado, con un texto que dice quién lo puede
  ver: quien tiene «Ver los cierres de caja».
- **R1.4** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada, diciendo
  qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo qué (Zócalo 05 · R1.2).
  Tampoco entrega lo esperado ni el historial a quien no tiene «Ver los cierres de caja».
- **R1.5** **Con el celular y la computadora vinculados,** la caja se espeja como cualquier pantalla
  (Zócalo 03 · R6), también lo que se va tipeando al contar.

## 2. Qué es una caja

- **R2.1** **Hay una sola caja para todo el local, y no se abre:** una caja es todo lo que pasa entre
  un cierre y el siguiente. La primera empieza al instalar, con el cajón en $ 0.
- **R2.2** **Se puede cerrar más de una vez por día:** cada cierre cubre lo que pasó desde el
  anterior.
- **R2.3** **Cerrar la caja no frena nada:** lo que se cobra después del corte (R4.1) va a la caja
  siguiente (10).
- **R2.4** **Lo esperado** es el efectivo que tendría que haber en el cajón: el fondo que quedó del
  cierre anterior (R5.2), más lo que entró en efectivo, menos lo que salió en efectivo:

  | Suma | Resta |
  |---|---|
  | Lo cobrado en efectivo de las ventas, sin el vuelto (10) | Los reintegros en efectivo de devoluciones y anulaciones (10) |
  | Las señas en efectivo de pedidos de clientes (10) | Los retiros (R3.1) |
  | Los cobros de cuenta corriente en efectivo (13) | Los gastos de la caja (R3.2) |
  | Los ingresos (R3.3) | Los pagos en efectivo a proveedores (11) |
  | Los ajustes de caja que suman (R7.2) | El saldo a favor devuelto a un cliente (13) |
  | | Los ajustes de caja que restan (R7.2) |

- **R2.5** **No entra en la caja** lo vendido en cuenta corriente ni lo pagado con saldo a favor (10):
  el cierre los informa aparte (R6.1). Lo cobrado con débito, crédito, transferencia o QR tampoco es
  efectivo: se informa por medio.
- **R2.6** **Las ventas en espera no son ventas:** el cierre no las cuenta (10).
- **R2.7** **Una venta anulada o corregida antes del cierre de su caja** cuenta por lo que quedó. Lo
  que se devuelve en efectivo por una venta de una caja ya cerrada sale de la caja abierta; aquel
  cierre no cambia (R7.1).
- **R2.8** **Cada movimiento lleva quién lo hizo y la hora del servidor** (constitución, VI); lo hecho
  sin conexión, la hora que le toca según el capítulo 15.

## 3. Dinero que entra y sale sin ser una venta

- **R3.1** **«Retiro»:** un importe mayor que cero y un motivo de la lista «Depósito en el banco»,
  «Retiro del dueño» y «Otro»; con «Otro», la nota es obligatoria. Resta de lo esperado.
- **R3.2** **«Gasto»:** un importe mayor que cero, una categoría de la lista de gastos (R14.1) y una
  nota opcional. Resta de lo esperado y aparece entre los gastos de «Cómo va el negocio» (R14.4).
  La categoría se elige como en R14.8.
- **R3.3** **«Ingreso»:** un importe mayor que cero y un motivo, escrito. Suma a lo esperado. Sirve,
  por ejemplo, para el cambio que se trae del banco.
- **R3.4** **Los anota quien tiene «Mover dinero de la caja».** Se anotan también sin conexión, en el
  dispositivo que tiene «Trabajar sin conexión», y se mandan solos al volver (15); hasta entonces
  llevan la marca «Sin mandar». El que llega después del cierre de su caja cuenta en esa caja
  (R7.7).
- **R3.5** **Un retiro o un gasto mayor que lo que hay** se anota igual: quien anota puede no ver lo
  esperado (R1.3), y la diferencia aparece al cerrar.
- **R3.6** **Llegan solos desde otros capítulos,** y acá solo se ven: el «Pago a proveedor» en
  efectivo, que se registra en Compras (11 · R8.6); el reintegro en efectivo de una devolución (10 ·
  R15.7); el cobro de cuenta corriente y el «Saldo a favor devuelto» (13 · R7.5, R8.4). Cada uno se
  hace con el permiso de su capítulo y no pide «Mover dinero de la caja»: el pago a un proveedor lo
  anota quien tiene «Registrar pagos a proveedores» (11). Se corrigen donde se hicieron.
- **R3.7** **Un movimiento mal anotado se deshace con «Deshacer»,** en los 5 segundos siguientes.
  Después, y hasta el cierre de su caja, se anula con un motivo obligatorio y «Mover dinero de la
  caja»: deja de contar y queda a la vista como anulado, con quién lo anuló y por qué. Anular
  necesita conexión.
- **R3.8** **Después del cierre, un movimiento no se toca:** se corrige con un «Ajuste de caja»
  (R7.2).
- **R3.9** **Repetir no duplica:** el mismo movimiento que llega dos veces al servidor se guarda una
  sola vez (constitución, IV).

## 4. Contar y cerrar

- **R4.1** **Cierra quien tiene «Cerrar la caja»,** con conexión o sin ella (R4.10). El corte es el momento en que se
  toca «Cerrar la caja»: lo que se cobra o se anota mientras se cuenta ya es de la caja siguiente.
  Si se sale sin guardar, no hubo cierre y la caja sigue como estaba. Cada paso del cierre tiene un
  botón «Siguiente» que pasa al otro, y el último, «Guardar»: todo se hace con el mouse o el dedo
  (con «Atajos de teclado», también con Enter).
- **R4.2** **Se cuenta a ciegas:** primero se tipea lo contado; recién después aparecen lo esperado y
  la diferencia. Mientras se cuenta no se ve ningún total de la caja, tampoco para quien tiene «Ver
  los cierres de caja».
- **R4.3** **Lo contado se tipea como un total.** Una ayuda opcional suma por billete y moneda: se
  tipea cuántos hay de cada uno y el total se arma solo. Los billetes y las monedas de la ayuda son
  los de curso legal: vienen con la aplicación y se ponen al día con una versión nueva cuando sale
  uno; no son un ajuste de Administración. En el celular, a la vista van los cinco billetes de curso legal de mayor
  valor, que son los más usados; el resto de los billetes y las monedas, en «Más billetes y
  monedas», que se abre al tocarlo. Lo tipeado ahí suma igual al total, y se ve aunque esté
  cerrado.
- **R4.4** **La diferencia** es lo contado menos lo esperado: «Sobran $ 500», «Faltan $ 1.200» o
  «Da justo».
- **R4.5** **Si hay diferencia, se puede volver a contar** antes de guardar, las veces que haga
  falta. Vale el último recuento, y en el cierre queda cuántas veces se contó y qué dio cada vez.
- **R4.6** **Una diferencia hasta el tope** que fija Administración (06 · R20.1), de arranque $ 1.000, se
  guarda sin más. Si lo pasa, sobrante o faltante, se guarda igual y va a las anomalías (R17.2). El
  cierre nunca se frena por una diferencia.
- **R4.7** **La nota de la diferencia** se puede escribir siempre y nunca es obligatoria.
- **R4.8** **Si dos personas cierran a la vez,** se guarda un solo cierre: la segunda ve que la caja
  ya se cerró, quién la cerró y a qué hora.
- **R4.9** **Cerrar una caja sin ningún movimiento** se puede: sirve para contar el cajón.
- **R4.10** **Sin conexión se cuenta y se cierra igual,** en el dispositivo con «Trabajar sin
  conexión» (15 · R4.1). Se tipea lo contado y lo que queda en el cajón (R5.1); el corte es la hora
  en que se tocó «Cerrar la caja», la de sin conexión (15). Lo esperado, la diferencia y los medios
  electrónicos no se ven, porque dependen de lo que cobraron los demás: el cierre queda «Sin
  mandar» y se manda solo al volver la conexión. Al llegar, el servidor calcula lo esperado y la
  diferencia, aplica el tope (R4.6) y queda el resumen (pantalla 5), que quien cerró ve con un
  aviso. Mientras se cierra sin conexión, el aviso de que no hay conexión se ve en todos los pasos,
  en el celular y en la computadora (Zócalo 00 · R3.5). Mientras está «Sin mandar», el dispositivo
  que cerró no muestra «La caja no se cerró» (R7.5); los demás no saben de ese cierre y lo muestran,
  y otra persona puede cerrar esa caja. Si al llegar otra persona ya había cerrado esa caja, vale el
  primero que llegó al servidor; el otro choca y va a «Hecho sin conexión» (Zócalo 06 · R9.9) con lo
  que se contó, donde solo se puede rechazar o marcar «Visto» (15 · R11.3): con «Visto» queda como
  recuento del cierre que valió, a la vista en él, y la diferencia aparece en el cierre siguiente.
  Quien lo hizo recibe un aviso con quién cerró y a qué hora (R4.8).

## 5. El fondo para el cambio

- **R5.1** **Al cerrar se dice cuánto efectivo queda en el cajón;** lo que se saca es lo contado
  menos eso, y se calcula solo. De arranque se propone dejar el fondo que fija Administración (06 · R20.1),
  que se pide al empezar a usar la aplicación (06); si lo contado no llega al fondo, se propone dejar todo.
- **R5.2** **Lo que queda es el punto de partida de la caja siguiente** (R2.4).
- **R5.3** **No se puede dejar más de lo contado** ni un importe negativo.
- **R5.4** **Lo que se saca al cerrar es parte del cierre:** no pide motivo, no es un «Retiro»
  (R3.1) y no figura entre los retiros del dueño (R12.4).

## 6. Los medios electrónicos

- **R6.1** **El cierre informa,** además del efectivo:
  - el total y la cantidad de operaciones de cada medio: Débito, Crédito por cantidad de cuotas, y
    Transferencia o QR, con las ventas y los cobros de cuenta corriente aparte;
  - lo vendido en cuenta corriente y lo pagado con saldo a favor;
  - lo cobrado por cada persona, con cada medio.
- **R6.2** **Esos totales no entran en la diferencia del efectivo.**
- **R6.3** **La comparación con el posnet y el banco es opcional:** al cerrar, o después desde el
  cierre, se tipea el total del cierre del posnet, que se compara con Débito más Crédito, y lo que
  entró por transferencia o QR, que se compara con ese medio. Si alguna diferencia pasa el tope de
  la caja (R4.6), va a las anomalías (R17.2). Después del cierre la tipea quien tiene «Ver los
  cierres de caja». Cada comparación dice una de tres cosas: **«coincide»**, sin diferencia;
  **«revisá»**, con una diferencia que no pasa el tope de la caja; y **«no coincide»**, con una
  diferencia que pasa el tope, que es la que va a las anomalías.
- **R6.4** **Los reintegros electrónicos sin el tilde de «hecho»** (10) se listan en el cierre, cada
  uno con su venta, su medio y su importe. Los que quedan pendientes pasan a la caja siguiente y se
  vuelven a listar hasta que alguien los tilda. Lo mismo vale para la parte cobrada con débito,
  crédito, transferencia o QR de un pago de cuenta corriente anulado después del cierre de su caja
  (13 · R7.9): se lista con su pago, su medio y su importe hasta que tiene el tilde.

## 7. Después del cierre

- **R7.1** **Un cierre guardado no se cambia:** ni lo contado, ni lo esperado, ni sus movimientos.
- **R7.2** **Lo mal contado se corrige con un «Ajuste de caja»** en la caja abierta: un importe que
  suma o resta a lo esperado, un motivo obligatorio y la referencia al cierre que corrige. Lo anota
  quien tiene «Ajustar la caja», que incluye «Ver los cierres de caja» (R1.2): «Mover dinero de la
  caja» y «Ver los cierres de caja» no alcanzan, ni juntos. Se deshace y se anula como cualquier
  movimiento (R3.7), con «Ajustar la caja». Se anota en una hoja que se abre encima de la pantalla,
  desde la caja abierta o desde un cierre; abierta desde un cierre, ya trae ese cierre elegido.
- **R7.3** **Un pago de cuenta corriente en efectivo anulado después del cierre de su caja** deja
  solo un «Ajuste de caja» en la caja abierta, que resta ese efectivo, con la referencia al pago
  (13 · R7.9). Lo hace la anulación: no pide el permiso de R7.2.
- **R7.4** **Una venta hecha sin conexión que llega después del cierre de su caja** cuenta en esa
  caja, la que estaba abierta a la hora de la venta: el cierre conserva lo contado y lo esperado con
  que se guardó, queda marcado «con ventas que llegaron después», muestra aparte esas ventas con su
  efectivo y cómo queda la diferencia con ellas, y esa diferencia va a las anomalías (R17.2). No
  entra en la caja abierta.
- **R7.5** **Una caja que no se cerró el día anterior** se ve en la pantalla de la caja: «La caja no
  se cerró desde el martes 3». Se cierra todo junto, en un solo cierre. Si pasan sin cerrar los días
  que fija Administración (06 · R20.1), de arranque 2, va a las anomalías (R17.2).
- **R7.6** **Mientras la caja de un día no se cerró,** sus ventas se siguen pudiendo corregir (10).
- **R7.7** **Un cobro de cuenta corriente, un retiro, un gasto o un ingreso hechos sin conexión que
  llegan después del cierre de su caja** siguen la regla de las ventas (R7.4): cuentan en la caja
  que estaba abierta a su hora, el cierre conserva sus números, queda con la misma marca, los
  muestra aparte con cómo queda la diferencia con ellos, y esa diferencia va a las anomalías
  (R17.2). No entran en la caja abierta.
- **R7.9** **Lo hecho sin conexión que se rechaza** (15 · R11.5) queda sin efecto en los números, pero
  el dinero igual entró o salió del cajón, así que queda como diferencia de caja: una venta o un
  cobro de cuenta corriente rechazados (10; 13 · R11.6), y un retiro, un gasto o un ingreso
  rechazados, que no cuentan en lo esperado. Un cierre de caja rechazado no cuenta como cierre, y lo
  que se sacó del cajón al cerrarlo queda igual como diferencia de caja.
- **R7.8** **Un pago en efectivo a un proveedor que se anula** (11) deja de contar en lo esperado
  si su caja sigue abierta. Si esa caja ya se cerró, el cierre no cambia: la anulación deja un
  «Ajuste de caja» en la caja abierta, que suma ese efectivo, con la referencia al pago. Lo hace
  la anulación: no pide el permiso de R7.2.

## 8. El historial y el resumen del cierre

- **R8.1** **Quien cierra ve solo el cierre que está haciendo:** al guardarlo ve su resumen y lo
  puede mandar; no ve los anteriores.
- **R8.2** **El historial de cierres,** para quien tiene «Ver los cierres de caja», es una lista del
  más nuevo al más viejo con la fecha, la hora, quién cerró, lo contado, lo esperado y la
  diferencia, y las marcas «con ventas que llegaron después» y «con ajuste». Se filtra por persona,
  por fechas y por «con diferencia». Se baja de a partes.
- **R8.3** **Al abrir un cierre se ven todos sus movimientos:** las ventas en efectivo, los cobros de
  cuenta corriente, los reintegros, los retiros, los gastos, los ingresos, los pagos a proveedores,
  el saldo a favor devuelto, los ajustes y los anulados; los recuentos; el fondo que quedó y lo que
  se sacó; los medios electrónicos (R6.1); la comparación con el posnet y el banco; la nota; lo que
  llegó después del cierre (R7.4, R7.7); y los ajustes posteriores que lo corrigen. Lo esperado se abre en su cuenta (Zócalo 00 · R8.1).
  Arriba, a la vista, van el título con la fecha y la hora, quién cerró y desde cuándo cubre, y lo
  contado, lo esperado y la diferencia. Lo demás va en desplegables, cerrados
  al abrir, salvo lo que pide algo, que se ve abierto: la comparación con el posnet y el banco
  todavía sin hacer y los reintegros electrónicos sin el tilde de «hecho».
- **R8.4** **Durante el día,** quien tiene «Ver los cierres de caja» ve en la caja abierta todos los
  movimientos y cuánto efectivo debería haber, con su cuenta. Los totales de los medios electrónicos
  hasta ahora van en un desplegable.
- **R8.5** **El resumen del cierre** es un PDF con lo contado, lo esperado, la diferencia y su nota,
  el fondo que quedó, lo que se sacó, los totales por tipo de movimiento y los medios electrónicos.
  Se manda por WhatsApp con un toque, como la factura (10): se abre el WhatsApp del dispositivo con
  un mensaje corto y el enlace al PDF, y la persona elige a quién. El mensaje lleva solo lo contado,
  la diferencia y el enlace, igual en el celular y en la computadora; todo lo demás está en el PDF.
  El enlace vence como el de la factura.

## Cómo va el negocio

## 9. Las pantallas, los permisos y cómo se usa

- **R9.1** **Negocio → Resumen, Ventas, Compras, Inventario, Gastos y «Para el contador»,** en el
  celular y en la computadora, con las mismas reglas.
- **R9.2** **Los permisos,** en el grupo «Negocio»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Ver cómo va el negocio | Ver las ventas (R11), los rankings por unidades y por pesos (R11.4) y lo que no rota, sin importes de costo (R13.4) |
  | Ver la ganancia | Ver además la ganancia, también la del día en «Ventas del día» (10), los gastos y el resultado (R12, R14), el dinero invertido (R13), lo que deben los clientes (R15.2) y «Para el contador» (R16) |
  | Cargar gastos | Cargar, cambiar y anular los gastos que no salen de la caja (R14.3), y ver la lista de esos gastos |

  «Ver la ganancia» incluye «Ver cómo va el negocio», «Ver costos» (08 · R1.2) y «Ver la deuda con
  proveedores» (11 · R1.2): al tildarlo en un rol, los otros tres se tildan solos (02 · R7.1). Como
  todo permiso nuevo, se le suman solos al rol Administrador (Zócalo 02 · R7.4).
- **R9.3** **Cada pestaña aparece solo para quien puede ver algo de ella** (Zócalo 02 · R7.7): Resumen y
  Ventas, con «Ver cómo va el negocio»; Inventario, con ese permiso, mostrando solo lo que no rota,
  o con «Ver la ganancia», entero; Compras, con «Ver la deuda con proveedores» y «Cómo va el negocio
  completo», los dos (R9.10, R18.3); «Para el
  contador», con «Ver la ganancia»; Gastos, con «Ver la ganancia» o «Cargar gastos».
- **R9.4** **El servidor controla cada pedido** (Zócalo 02 · R7.6): sin el permiso no entrega el número, y
  queda el intento rechazado en Quién hizo qué (Zócalo 05 · R1.2). A quien no tiene «Ver la ganancia» no le
  llega ninguna ganancia, tampoco dentro de un ranking ni la del día (R9.11); y a quien no tiene
  «Ver costos», ningún costo.
- **R9.5** **Los números se calculan al abrir una pestaña y al tocar «Actualizar»;** no se actualizan
  solos (constitución, III). Cada pestaña dice de qué hora son sus números. Lo que tarda muestra su
  avance (Zócalo 00 · R7.3).
- **R9.6** **Necesita conexión.** Sin ella se ve en gris lo último que se vio en ese dispositivo, con
  su hora y «Reintentar» (Zócalo 00 · R4.4).
- **R9.7** **Todo va en números y tablas, con un solo gráfico por pantalla:** en «Cómo va el
  negocio», el de Resumen (R10.4). Las barras finas que muestran el reparto dentro de una tabla (por
  ejemplo, la parte de cada medio de pago) no cuentan como gráfico: son parte de la tabla, que
  sigue diciendo sus números. Un dibujo sin escala, como la balanza o los billetes del cajón,
  tampoco cuenta como gráfico. Cada número se abre en su detalle y dice de dónde sale (Zócalo 00 · R8.1).
- **R9.8** **Cada tabla se baja como planilla,** con el mismo permiso con que se ve y con los mismos
  números que se están viendo: el período y los filtros elegidos. Se baja en el dispositivo que la
  pidió. «Bajar planilla» está a la vista en cada tabla, sin letra, además de en su «Otras cosas»
  (Zócalo 00 · R2.14).
- **R9.9** **Con el celular y la computadora vinculados,** se espejan como cualquier pantalla (03 ·
  R6).
- **R9.10** **La deuda con proveedores se ve con un solo permiso en todos lados:** «Ver la deuda con
  proveedores» (11 · R1.2). Con él se ven la deuda y lo que vence en Resumen (R10.5, R10.6) y en
  Negocio → Proveedores (11), que tiene lo mismo por proveedor; con «Cómo va el negocio completo»
  además, la pestaña Compras (R15.1) y la planilla de compras (R16.5). «Ver la ganancia» lo incluye
  (R9.2); quien tiene solo «Ver la deuda con proveedores» la ve en Negocio → Proveedores y nada de
  «Cómo va el negocio».
- **R9.11** **Toda ganancia pide «Ver la ganancia»,** también la ganancia del día de «Ventas del
  día» (10): con «Ver costos» solo, no se ve. Como «Ver la ganancia» incluye «Ver costos» (R9.2),
  quien ve una ganancia ve también los costos de los que sale.

## 10. Los períodos y el resumen

- **R10.1** **Los períodos:** hoy, esta semana (de lunes a domingo), este mes, este año o un rango de
  fechas, de hasta 3 años. Los días son los del negocio, en su zona horaria (00 · R8.4). El período elegido vale para
  todas las pestañas hasta que se cambia; al abrir, es «este mes».
- **R10.2** **Cada número se compara** con el período anterior y con el mismo período del año pasado:
  muestra el importe de cada uno y cuánto subió o bajó, en porcentaje. A la vista va la comparación
  con el período anterior; la del año pasado se ve al tocar el número, en la computadora y en el
  celular. Si no hay con qué comparar,
  dice «sin datos» en vez de un porcentaje. Un período que todavía no terminó se compara contra
  los mismos días del otro, no contra el período entero: un miércoles, «esta semana» se compara
  con el lunes a miércoles de la semana pasada; el día 12, «este mes», con los primeros 12 días
  del mes pasado y con los primeros 12 del mismo mes del año pasado. «Hoy» se compara con ayer y
  con el mismo día del año pasado hasta la misma hora, para que a media mañana no parezca una
  caída. Con «este año», el período anterior y el mismo del año pasado son el mismo, y va una sola
  comparación. La comparación dice contra qué días y hasta qué hora es. La del mismo período del año
  pasado está en la explicación de cómo se calculó (Zócalo 00 · R8.1), que se abre al tocar el número.
- **R10.3** **Una venta cuenta en el día en que se hizo,** también la hecha sin conexión que llega
  después (15). Una devolución o una anulación cuenta en el día en que se hace.
- **R10.4** **El gráfico de Resumen** muestra las ventas por día del período, contra el período
  anterior; con «Ver la ganancia», también la ganancia bruta por día. Con el período «este año»,
  va por mes.
- **R10.5** **El resumen en palabras** se arma con frases de reglas fijas, sin IA, a partir de los
  mismos números: cuánto se vendió y cuánto subió o bajó contra el período anterior; el medio de
  pago más usado; el producto más vendido; y, con «Ver la ganancia», la ganancia bruta, el
  resultado, lo que deben los clientes atrasados y lo que vence con proveedores en 7 días. Una
  frase que no tiene con qué armarse no se muestra.
- **R10.6** **Resumen muestra,** además: el total vendido, la cantidad de ventas y el promedio por
  venta; y, con «Ver la ganancia», la ganancia bruta, los gastos, el resultado, el dinero
  invertido, la deuda con proveedores y lo que deben los clientes (R15.2). Cada número lleva a su
  pestaña.

## 11. Las ventas

- **R11.1** **De las ventas se ve:** el total, la cantidad de ventas y el promedio por venta; y el
  reparto por medio de pago, por persona (quien cobró), por día de la semana y por hora.
- **R11.2** **El total vendido** es lo cobrado por las ventas del período, con sus recargos,
  descuentos y redondeo, y con IVA. No cuentan las ventas anuladas ni las ventas en espera. Los
  cobros de cuenta corriente no son ventas (13): la venta en cuenta corriente contó el día en que
  se hizo.
- **R11.3** **Lo devuelto se muestra aparte:** el importe y la cantidad de devoluciones del período.
  No se resta del total vendido.
- **R11.4** **Lo que más se vende:** un ranking de productos por unidades, por pesos o por ganancia,
  que se filtra por proveedor y por marca y se baja de a partes. El orden por ganancia y la columna
  de ganancia son solo para quien tiene «Ver la ganancia». Los ítems libres y los servicios figuran
  con su descripción.
- **R11.5** **El reparto por medio de pago** separa el Crédito por cantidad de cuotas, e incluye
  «Cuenta corriente» y «Saldo a favor» como medios.

## 12. La ganancia y el resultado

- **R12.1** **La ganancia se calcula con el costo guardado en cada renglón en el momento de
  vender:** un cambio de costo posterior no cambia la ganancia de lo ya vendido.
- **R12.2** **«Ganancia bruta»** es lo vendido sin IVA menos el costo de lo vendido. Lo devuelto y lo
  anulado descuentan su venta y su costo.
- **R12.3** **«Resultado»** es la ganancia bruta menos los gastos del período (R14.4).
- **R12.4** **Los retiros del dueño** (R3.1) se muestran aparte y no restan del resultado. Los
  depósitos en el banco, los pagos a proveedores y las compras tampoco restan: lo que pesa en la
  ganancia es el costo de lo vendido.
- **R12.5** **Lo vendido sin costo** (los ítems libres y los servicios) cuenta en las ventas y, en la
  ganancia, va aparte como «sin costo»: se dice cuánto se vendió así y no se le inventa una
  ganancia.
- **R12.6** **La ganancia se ve** en total, en porcentaje de lo vendido sin IVA, por día en el
  gráfico (R10.4) y por producto en el ranking (R11.4).

## 13. El stock en dinero

- **R13.1** **El stock vale** su cantidad por el costo de la lista vigente, sin IVA: lo que cuesta
  reponerlo hoy (08). Es un número de hoy: no depende del período. Debajo del dinero invertido, el
  mismo texto en la computadora y en el celular: «Lo que cuesta reponerlo hoy: cantidad × costo de
  la lista vigente, sin IVA», con cuántos productos suma (Zócalo 00 · R3.2).
- **R13.2** **Lo «sin contar»** (09) no se suma, y se dice cuántos productos quedan afuera, con
  acceso a verlos. Los fallados no son stock (09).
- **R13.3** **El dinero invertido** se ve en total, por proveedor y por marca, de mayor a menor.
- **R13.4** **Lo que no rota:** los productos con stock y sin ninguna venta en los días que fija
  Administración (06 · R20.1), de arranque 90, ordenados por lo que vale lo parado, con la cantidad y la
  fecha de su última venta. Quien tiene «Ver cómo va el negocio» sin «Ver la ganancia» ve la lista
  en ese orden, sin los importes.

## 14. Los gastos

- **R14.1** **Las categorías de gastos son una sola lista,** para los gastos de la caja (R3.2) y
  para los que se cargan en Negocio → Gastos: no hay otra lista para la caja. La arma quien tiene
  «Cambiar los ajustes», en Administración (06 · R20.2). De arranque: Sueldos, Alquiler, Servicios,
  Impuestos, Flete, Mantenimiento, Limpieza, Librería, Comida y Otros; las tres antes de «Otros» son
  las que más usa la caja.
- **R14.2** **Una categoría con gastos no se borra:** se da de baja, deja de ofrecerse y sus gastos
  la conservan. El nombre no se repite. Siempre queda al menos una.
- **R14.3** **Los gastos que no salen de la caja** se cargan en Negocio → Gastos, con «Cargar
  gastos»: la fecha (de arranque hoy; no puede ser posterior), la categoría, el importe, mayor que
  cero, el medio con que se pagó (transferencia, débito, crédito, cheque u otro) y una nota
  opcional. No mueven la caja.
- **R14.4** **Los gastos del período** son los de la caja (R3.2) más los cargados acá, sin los
  anulados. Se ven en total y por categoría, y cada uno en la lista, con su fecha, su categoría, su
  importe, su medio («Efectivo de la caja» para los de la caja) y quién lo cargó.
- **R14.5** **Un gasto cargado acá** se deshace con «Deshacer»; después se cambia o se anula, con
  «Cargar gastos»; el anulado queda a la vista como anulado. Un gasto de la caja se corrige en la
  caja (R3.7, R3.8).
- **R14.6** **Los gastos que se repiten** se marcan «todos los meses». Cada mes, al abrir Gastos, los
  que todavía no se cargaron ese mes se proponen arriba, con el importe del mes anterior: se
  confirma, cambiando el importe si hace falta, o se toca «Este mes no». Nada se carga solo.
  Sacarle la marca deja de proponerlo. En el celular no van arriba de todo, para no empujar los
  totales: van en una franja que dice cuántos hay («3 gastos para confirmar») y que, al tocarla, se
  abre y los muestra; sin ninguno para confirmar, no hay franja.
- **R14.8** **Cómo se elige la categoría,** en un gasto de acá o de la caja (R3.2): en el celular,
  con hasta 8 categorías activas, cada una es un botón; con más de 8, se elige de una lista con
  búsqueda.
- **R14.7** **Quien tiene «Cargar gastos» sin «Ver la ganancia»** ve la lista de los gastos cargados
  en Negocio → Gastos, para cargarlos y corregirlos, con el total de lo que cargó él en el mes, sin
  los demás totales, los de la caja ni el resultado. No tiene selector de período: su vista es la
  del mes en curso y lo dice, «este mes».

## 15. Las compras y las cuentas

- **R15.1** **De las compras se ve** (11): lo comprado en el período por proveedor (las facturas de
  compra por su fecha, menos sus notas de crédito: lo recibido con remito suma cuando llega su
  factura), los pagos hechos
  en el período, la deuda con proveedores a la fecha, y lo que vence en los próximos 7 y 30 días,
  con lo ya vencido aparte. Lo que vence en 30 días incluye lo que vence en 7, y lo dice corto,
  sin repetir el plazo: «Con las de 7». Los 7 y los 30 días son fijos: no se ajustan en Administración. El
  saldo a favor con proveedores (11) se muestra aparte, en total y por proveedor: no se resta de la
  deuda total. Cada número lleva a Proveedores (11). Se ve con «Ver la deuda con proveedores» y
  «Cómo va el negocio completo» (R9.10).
- **R15.2** **De los clientes se ve** (13), en Resumen: el total que deben, cuánto de eso está
  atrasado y el total en saldo a favor, con un toque para ir a «Para recordar». Un cliente dado de
  baja suma su deuda en el total, pero no en lo atrasado (13 · R10.3), también en el resumen en
  palabras (R10.5).

## 16. Para el contador

- **R16.1** **Por mes,** y se abre en el mes anterior, que es el que se le manda al contador. El mes
  se elige entre los últimos 12; el mes actual se marca «en curso», porque sus números todavía
  cambian. Se ven las ventas y las compras, cada una con su neto y su IVA por tasa (21 %, 10,5 % y
  27 %) y su total. Las compras llevan además «Otros impuestos y percepciones» (11 · R6.3), en una
  columna aparte.
- **R16.2** **Las ventas salen de las facturas y las notas de crédito emitidas en ARCA** con fecha en
  ese mes (10), separadas en A y B. Una factura pendiente o rechazada no cuenta, y se dice cuántas
  hay y por cuánto.
- **R16.3** **Las compras salen de las facturas de proveedores** con fecha en ese mes y de sus notas
  de crédito (11), con su tipo (A, B o C). Los remitos y lo recibido sin comprobante no cuentan. Una
  factura B o C no separa el IVA: su total va como neto, marcado «IVA incluido», y no entra en la
  cuenta aproximada (R16.4).
- **R16.4** **La cuenta aproximada:** el IVA de las ventas menos el IVA de las compras; si da
  positivo, «a pagar»; si da negativo, «a favor». «Otros impuestos y percepciones» no entra en esa
  cuenta, ni las compras con factura B o C (R16.3). A la vista dice «aproximada»; lo que no cuenta y
  que la liquidación la hace el contador, en su «?».
- **R16.6** **En el celular,** las tablas de ventas y compras no entran a lo ancho: cada comprobante
  (facturas A, facturas B, notas de crédito; en compras, cada tipo de factura) es un bloque, con su
  neto, su IVA y su total y, en compras, «Otros impuestos y percepciones»; el bloque de las facturas
  B y C de compras lleva su total como neto, marcado «IVA incluido», sin IVA (R16.3). El detalle
  completo (el IVA por tasa y cada comprobante) va en la planilla (R16.5). La cuenta aproximada es
  la misma.
- **R16.5** **Se bajan dos planillas,** la de ventas y la de compras, con una fila por comprobante:
  fecha, tipo, número, cliente o proveedor con su CUIT, neto, IVA por tasa y total; la de compras,
  además, «Otros impuestos y percepciones» en su columna. El CUIT del proveedor es el de su ficha
  (08 · R2.1). La de compras es la misma planilla que se baja en Compras (11 · R6.7): hay una sola, con los
  mismos comprobantes y los mismos números, y se baja con «Ver la deuda con proveedores» y «Cómo va
  el negocio completo» (R9.10).

## 17. Quién hizo qué y las anomalías

- **R17.1** **A Quién hizo qué** (Zócalo 05 · R1.1) va, con quién, cuándo y sus importes: cada retiro, gasto
  e ingreso de la caja; cada anulación de un movimiento, con su motivo; cada recuento y cada cierre,
  con lo contado, lo esperado, la diferencia, el fondo y lo que se sacó; cada comparación con el
  posnet y el banco; cada ajuste de caja, con su motivo y el cierre o el pago que corrige; cada
  gasto cargado,
  cambiado (con el antes y el después) o anulado; cada cambio en las categorías; y cada planilla
  bajada, con qué tabla y de qué período. Mirar no se anota (Zócalo 05 · R1.3).
- **R17.2** **Las anomalías de este capítulo** (Zócalo 06 · R9):
  - **«Diferencia de caja»:** un cierre cuya diferencia pasa el tope (R4.6), con lo contado, lo
    esperado, los recuentos, la nota y quién cerró.
  - **«Diferencia con el posnet o el banco»:** una comparación que pasa el tope (R6.3).
  - **«Ventas que llegaron después del cierre»:** con el cierre, las ventas, los cobros de cuenta
    corriente y los movimientos que llegaron, y cómo queda la diferencia (R7.4, R7.7).
  - **«La caja no se cerró»:** desde cuándo (R7.5). Se cierra sola al cerrar la caja.

  Las tres primeras quedan abiertas hasta que alguien las marca revisadas.

## 18. Lo que ve cada rol

- **R18.1** **Para cualquiera que los use, con sus permisos:** la caja, entera (R1 a R8), salvo lo que se hace sin conexión, que pide «Trabajar sin conexión» (15; 02 · R9.2); y «Cómo va el negocio» simplificado (R18.2).
- **R18.2** **«Cómo va el negocio», simplificado,** para quien no tiene «Cómo va el negocio completo»: Negocio → Resumen y Gastos, además de Clientes (13) y Proveedores (11). **Resumen:** el período (hoy, esta semana, este mes o este año, sin rango); de las ventas, el total, la cantidad, el promedio por venta y el reparto por medio de pago; con «Ver la ganancia», la ganancia bruta, los gastos y el resultado (R12); cada número comparado con el período anterior (R10), sin el año pasado; y un toque para ir a lo que deben los clientes (13) y, con «Ver la deuda con proveedores», a la deuda con proveedores (11). Se calcula al abrir y con «Actualizar», y cada número abre de dónde sale (R9). **Gastos:** cargar los que no salen de la caja y ver los cargados (R14), sin «todos los meses». Los permisos son los de R9.2.
- **R18.3** **El permiso «Cómo va el negocio completo»** (02 · R9.2) suma: las pestañas Ventas, Compras, Inventario, Para el contador y Lo que no se vendió (R11, R13, R15, R16; 10 · R19.4); el rango de fechas y la comparación con el mismo período del año pasado (R10); el gráfico y el resumen en palabras (R9, R10); los gastos «todos los meses» (R14); y bajar las planillas (R9.8).
- **R18.4** **Fuera de esta etapa, con la tienda (18):** al desinstalarla, los gastos «todos los meses» dejan de proponerse y vuelven a proponerse al instalarla de nuevo (Zócalo 07 · R4.5).
- **R18.5** **Quien no tiene «Atajos de teclado»** (Zócalo 13; 02 · R9.2) hace todo con el mouse, también pasar de un paso
  al otro del cierre de caja. Con ella, las teclas de cada pantalla son sus atajos de arranque
  ([pantallas](screens.md)).

## Escenarios

### La caja: pantalla y permisos

- **E01** **Dado** una persona sin ningún permiso de la caja, **cuando** mira el menú, **entonces**
  Caja no aparece, tampoco como pestaña de Vender en el celular; si entra por la dirección, se le
  dice qué permiso falta.
- **E146** **Dado** quien tiene «Ver los cierres de caja», con ventas con tarjeta y Mercado Pago en la
  caja abierta, **cuando** abre Caja, **entonces** los totales de los medios electrónicos están en un
  desplegable, cerrado al abrir.
- **E02** **Dado** una persona con «Mover dinero de la caja» y sin «Ver los cierres de caja»,
  **cuando** abre la caja, **entonces** ve los retiros, los gastos y los ingresos de la caja
  abierta, y no ve ventas, cobros, lo esperado ni la pestaña «Cierres»: el cajón está tapado y
  dice que lo ve quien tiene «Ver los cierres de caja».
- **E03** **Dado** E02, **cuando** pide por fuera de la pantalla lo esperado o el historial,
  **entonces** el servidor no se los da y queda el intento rechazado en Quién hizo qué.
- **E04** **Dado** una persona con «Ver los cierres de caja», **cuando** abre la caja, **entonces**
  ve todos los movimientos de la caja abierta y cuánto efectivo debería haber, con su cuenta.
- **E05** **Dado** una persona sin «Cerrar la caja», **cuando** manda un cierre por fuera de la
  pantalla, **entonces** el servidor lo rechaza y la caja sigue abierta.
- **E06** **Dado** el celular y la computadora vinculados, **cuando** en el celular se tipea lo
  contado, **entonces** la computadora muestra lo mismo.

### Qué entra en la caja

- **E07** **Dado** un fondo de $ 20.000 del cierre anterior, ventas en efectivo por $ 50.000, un
  cobro de cuenta corriente en efectivo de $ 10.000, un ingreso de $ 5.000, un retiro de $ 30.000,
  un gasto de $ 2.000, un pago a proveedor en efectivo de $ 8.000, un reintegro en efectivo de
  $ 3.000 y un saldo a favor devuelto de $ 1.000, **cuando** se mira lo esperado, **entonces** es
  $ 41.000 y su cuenta muestra cada renglón.
- **E08** **Dado** una venta de $ 9.000 pagada con $ 10.000 en efectivo, **cuando** se mira la caja,
  **entonces** entran $ 9.000.
- **E09** **Dado** una venta de $ 10.000 pagada $ 4.000 en efectivo y $ 6.000 con débito, **cuando**
  se mira la caja, **entonces** a lo esperado entran $ 4.000 y Débito suma $ 6.000 y una operación.
- **E10** **Dado** una venta en cuenta corriente y otra pagada con saldo a favor, **cuando** se mira
  lo esperado, **entonces** ninguna lo cambia, y el cierre las informa aparte.
- **E11** **Dado** una venta en espera con productos por $ 15.000, **cuando** se cierra la caja,
  **entonces** el cierre no la cuenta.
- **E12** **Dado** una venta en efectivo de $ 5.000 anulada antes del cierre, **cuando** se mira lo
  esperado, **entonces** no la cuenta.
- **E13** **Dado** una venta en efectivo de una caja ya cerrada, **cuando** hoy se devuelve en
  efectivo, **entonces** el reintegro resta de la caja abierta y aquel cierre no cambia.
- **E14** **Dado** una caja recién instalada, **cuando** se mira lo esperado antes de cualquier
  movimiento, **entonces** es $ 0.

### Retiros, gastos e ingresos

- **E15** **Dado** quien tiene «Mover dinero de la caja», **cuando** anota un retiro de $ 30.000 con
  el motivo «Depósito en el banco», **entonces** lo esperado baja $ 30.000 y queda en Quién hizo
  qué.
- **E16** **Dado** un retiro con el motivo «Otro», **cuando** se deja la nota vacía, **entonces** no
  se guarda y se pide la nota.
- **E17** **Dado** un gasto de $ 2.000 en «Flete», **cuando** se lo anota en la caja, **entonces** lo
  esperado baja $ 2.000 y el gasto aparece en Negocio → Gastos, en «Flete», con el medio «Efectivo
  de la caja».
- **E18** **Dado** un ingreso de $ 5.000 con el motivo «Cambio del banco», **cuando** se lo anota,
  **entonces** lo esperado sube $ 5.000.
- **E19** **Dado** un retiro, un gasto o un ingreso, **cuando** se tipea un importe de 0, un negativo
  o un texto, **entonces** no se guarda y se dice que va un importe mayor que cero.
- **E20** **Dado** un retiro recién anotado, **cuando** se toca «Deshacer» antes de los 5 segundos,
  **entonces** no queda ningún retiro.
- **E21** **Dado** un gasto anotado hace una hora en la caja abierta, **cuando** se lo anula con el
  motivo «Estaba repetido», **entonces** deja de contar en lo esperado y en los gastos, y se ve como
  anulado, con el motivo y quién lo anuló.
- **E22** **Dado** una anulación, **cuando** se deja el motivo vacío, **entonces** no se anula.
- **E23** **Dado** un retiro de una caja ya cerrada, **cuando** se lo mira, **entonces** no se puede
  anular; por fuera de la pantalla, el servidor lo rechaza.
- **E24** **Dado** un dispositivo con «Trabajar sin conexión» y sin conexión, **cuando** se anota un
  gasto, **entonces** queda guardado con la marca «Sin mandar» y, al volver la conexión, se manda
  solo y resta de la caja abierta.
- **E25** **Dado** un retiro que llega dos veces al servidor por un corte de red, **cuando** llega el
  segundo, **entonces** hay un solo retiro.
- **E26** **Dado** un pago en efectivo a un proveedor registrado en Compras, **cuando** se mira la
  caja, **entonces** figura como «Pago a proveedor», resta de lo esperado y no se puede anular desde
  la caja.
- **E27** **Dado** una persona sin «Mover dinero de la caja», **cuando** manda un retiro por fuera de
  la pantalla, **entonces** el servidor lo rechaza y lo esperado no cambia.
- **E113** **Dado** una persona con «Registrar pagos a proveedores» y sin «Mover dinero de la caja»,
  **cuando** anota en Compras un pago en efectivo de $ 8.000, **entonces** se guarda y la caja
  abierta tiene un «Pago a proveedor» de $ 8.000.

### Contar y cerrar

- **E28** **Dado** quien tiene «Cerrar la caja», **cuando** toca «Cerrar la caja», **entonces** se le
  pide lo contado y no ve lo esperado ni ningún total.
- **E29** **Dado** E28, **cuando** tipea $ 41.000 y lo esperado es $ 41.000, **entonces** aparecen lo
  esperado y «Da justo».
- **E30** **Dado** la ayuda por billete, **cuando** se tipean 3 billetes de $ 10.000 y 5 de $ 2.000,
  **entonces** lo contado es $ 40.000.
- **E131** **Dado** la ayuda por billete en el celular, **cuando** se abre, **entonces** se ven los
  cinco billetes de curso legal de mayor valor y «Más billetes y monedas»; **cuando** se lo toca y se
  tipean 4 billetes de $ 100, **entonces** suman $ 400 al total.
- **E31** **Dado** lo esperado en $ 41.000, **cuando** se tipean $ 40.500, **entonces** dice «Faltan
  $ 500», con «Volver a contar» y «Guardar».
- **E32** **Dado** E31, **cuando** se vuelve a contar y da $ 41.000 y se guarda, **entonces** el
  cierre queda con contado $ 41.000 y diferencia $ 0, y dice que se contó dos veces: $ 40.500 y
  $ 41.000.
- **E33** **Dado** el tope en $ 1.000, **cuando** se guarda un cierre con «Faltan $ 800»,
  **entonces** se guarda y no hay anomalía.
- **E34** **Dado** el tope en $ 1.000, **cuando** se guarda un cierre con «Sobran $ 1.500»,
  **entonces** se guarda igual y hay una anomalía «Diferencia de caja».
- **E35** **Dado** un cierre con diferencia, **cuando** se guarda sin nota, **entonces** se guarda;
  con nota, la nota queda en el cierre.
- **E36** **Dado** el fondo de Administración en $ 20.000 y $ 41.000 contados, **cuando** se llega al
  fondo, **entonces** propone dejar $ 20.000 y dice que se sacan $ 21.000.
- **E37** **Dado** E36, **cuando** se cambia lo que queda a $ 15.000 y se guarda, **entonces** se
  sacan $ 26.000 y la caja siguiente empieza con $ 15.000.
- **E38** **Dado** $ 41.000 contados, **cuando** se quiere dejar $ 50.000, **entonces** no se puede y
  se dice que no hay tanto.
- **E39** **Dado** el fondo en $ 20.000 y $ 12.000 contados, **cuando** se llega al fondo,
  **entonces** propone dejar los $ 12.000.
- **E40** **Dado** una persona contando, **cuando** en otro dispositivo se cobra una venta en
  efectivo, **entonces** esa venta es de la caja siguiente y no cambia lo esperado del cierre.
- **E160** **Dado** una persona cerrando la caja sin «Atajos de teclado», **cuando** tipea lo contado
  y toca «Siguiente», **entonces** pasa a ver la diferencia; y así en cada paso hasta «Guardar».
- **E41** **Dado** una persona contando, **cuando** sale sin guardar, **entonces** no hay cierre y la
  venta de E40 sigue en la misma caja.
- **E42** **Dado** dos personas que cierran a la vez, **cuando** las dos guardan, **entonces** hay un
  solo cierre y la segunda ve quién ya cerró y a qué hora.
- **E43** **Dado** un dispositivo con «Trabajar sin conexión» y sin conexión, **cuando** se cierra la
  caja, **entonces** se tipea lo contado y lo que queda, no se ven lo esperado ni la diferencia, y el
  cierre queda «Sin mandar»; al volver la conexión llega, el servidor calcula la diferencia y quien
  cerró ve el resumen.
- **E158** **Dado** un retiro de $ 5.000 anotado sin conexión que va a «Hecho sin conexión»,
  **cuando** se lo rechaza, **entonces** no cuenta en lo esperado y los $ 5.000 quedan como
  diferencia de caja.
- **E159** **Dado** un cierre de caja hecho sin conexión que va a «Hecho sin conexión», **cuando** se
  lo rechaza, **entonces** no cuenta como cierre, y lo que se sacó del cajón al cerrarlo queda como
  diferencia de caja.
- **E128** **Dado** un cierre hecho sin conexión que todavía no llegó, y otra persona que al día
  siguiente ve «La caja no se cerró» en otro dispositivo y cierra esa caja, **cuando** llega el
  cierre sin conexión, **entonces** choca y va a «Hecho sin conexión», donde solo se puede rechazar
  o marcar «Visto», y quien lo cerró recibe un aviso con quién cerró y a qué hora (R4.10).
- **E129** **Dado** un cierre hecho sin conexión, **cuando** llega después de que otra persona cerró
  esa caja con conexión, **entonces** vale el de la otra persona, el que llegó tarde va a «Hecho sin
  conexión» con lo contado, y quien lo hizo ve quién cerró y a qué hora.
- **E130** **Dado** un dispositivo sin «Trabajar sin conexión» y sin conexión, **cuando** se abre la
  caja, **entonces** «Cerrar la caja» se ve gris y dice que necesita conexión.
- **E44** **Dado** un cierre a las 13 y otro a las 20 del mismo día, **cuando** se mira el segundo,
  **entonces** cubre solo lo que pasó desde las 13 y parte del fondo que dejó el primero.
- **E45** **Dado** quien cerró sin «Ver los cierres de caja», **cuando** guarda, **entonces** ve el
  resumen de ese cierre y lo puede mandar, y no ve ningún otro.
- **E114** **Dado** el cierre de E36, en el que se sacaron $ 21.000, **cuando** se miran los
  movimientos de la caja y los retiros del dueño del período, **entonces** esos $ 21.000 no figuran
  como un retiro: están en el cierre, como lo que se sacó, sin motivo.
- **E148** **Dado** un dispositivo con «Trabajar sin conexión» y sin conexión, en el celular o en la
  computadora, **cuando** se cierra la caja, **entonces** el aviso de que no hay conexión se ve en
  cada paso, del primero al último.

### Los medios electrónicos

- **E46** **Dado** ventas con débito por $ 30.000 en 4 operaciones, con crédito en 1 cuota por
  $ 20.000 en 2, en 3 cuotas por $ 45.000 en 1, y transferencias por $ 12.000 en 3, **cuando** se
  mira el cierre, **entonces** informa cada total con su cantidad, el crédito separado por cuotas.
- **E47** **Dado** un cobro de cuenta corriente por transferencia de $ 20.000, **cuando** se mira el
  cierre, **entonces** Transferencia o QR lo suma, aparte de las ventas.
- **E48** **Dado** dos personas que cobraron, **cuando** se mira el cierre, **entonces** dice cuánto
  cobró cada una con cada medio.
- **E49** **Dado** un cierre con Débito $ 30.000 y Crédito $ 65.000, **cuando** se tipea $ 95.000
  como total del posnet, **entonces** dice «coincide».
- **E50** **Dado** el tope en $ 1.000 y E49, **cuando** se tipea $ 90.000, **entonces** dice «no
  coincide», con $ 5.000 de diferencia, y hay una anomalía «Diferencia con el posnet o el banco».
- **E141** **Dado** el tope en $ 1.000 y E49, **cuando** se tipea $ 94.500, **entonces** dice
  «revisá», con $ 500 de diferencia, y no hay anomalía.
- **E51** **Dado** un cierre, **cuando** no se tipea la comparación, **entonces** se guarda igual y
  el cierre dice «sin comparar».
- **E52** **Dado** un reintegro con débito sin el tilde de «hecho», **cuando** se cierra la caja,
  **entonces** figura en el cierre; si sigue sin tilde, figura también en el cierre siguiente.
- **E120** **Dado** un pago de cuenta corriente de $ 20.000 por transferencia, de una caja ya
  cerrada, que se anuló en Clientes, **cuando** se cierra la caja, **entonces** figura en el cierre
  con su pago, su medio y su importe, sin el tilde de «hecho»; cuando alguien lo tilda, deja de
  listarse.

### Después del cierre

- **E53** **Dado** un cierre guardado, **cuando** se intenta cambiar lo contado por fuera de la
  pantalla, **entonces** el servidor lo rechaza.
- **E54** **Dado** un cierre de ayer que quedó con «Faltan $ 5.000» porque un fajo no se contó,
  **cuando** quien tiene «Ajustar la caja» anota un «Ajuste de caja» de +$ 5.000 con el motivo y ese
  cierre, **entonces** lo esperado de la caja abierta sube $ 5.000, el cierre de ayer no cambia y
  muestra la marca «con ajuste» con acceso al ajuste.
- **E55** **Dado** un ajuste de caja, **cuando** se deja el motivo vacío o no se elige el cierre,
  **entonces** no se guarda.
- **E142** **Dado** quien tiene «Ajustar la caja», **cuando** toca «Ajuste de caja» en la caja
  abierta o en un cierre, **entonces** se abre una hoja encima, sin salir de la pantalla; desde el
  cierre, ese cierre ya está elegido, y al cerrar la hoja (con la ×, o con Esc si está «Atajos de
  teclado») la pantalla queda como estaba.
- **E56** **Dado** una persona con «Mover dinero de la caja» y «Ver los cierres de caja», y sin
  «Ajustar la caja», **cuando** quiere anotar un ajuste de caja, **entonces** no ve la acción; por fuera de la
  pantalla, el servidor lo rechaza.
- **E57** **Dado** un pago de cuenta corriente en efectivo de $ 10.000 de una caja cerrada,
  **cuando** se lo anula en Clientes, **entonces** la caja abierta tiene un «Ajuste de caja» de
  −$ 10.000 con la referencia al pago, y aquel cierre no cambia.
- **E58** **Dado** un cierre del lunes a las 20 con diferencia $ 0, **cuando** el martes llega una
  venta en efectivo de $ 4.000 hecha sin conexión el lunes a las 18, **entonces** el cierre del
  lunes conserva sus números, queda marcado «con ventas que llegaron después», muestra esa venta y
  que con ella faltan $ 4.000, hay una anomalía, y lo esperado de la caja del martes no cambia.
- **E59** **Dado** una venta hecha sin conexión el lunes a las 18 que llega el lunes a las 19, antes
  del cierre, **cuando** se cierra, **entonces** cuenta como cualquier venta.
- **E60** **Dado** una caja cuyo último cierre fue el martes 3, **cuando** se abre la caja el jueves
  5, **entonces** dice «La caja no se cerró desde el martes 3», y al cerrar queda un solo cierre con
  todo lo de esos días.
- **E61** **Dado** los días sin cerrar en 2, **cuando** pasan 2 días sin cierre, **entonces** hay una
  anomalía «La caja no se cerró»; al cerrar la caja, se cierra sola.
- **E115** **Dado** un cierre del lunes a las 20 con diferencia $ 0, **cuando** el martes llega un
  cobro de cuenta corriente en efectivo de $ 10.000 hecho sin conexión el lunes a las 18,
  **entonces** el cierre del lunes conserva sus números, queda marcado, muestra ese cobro y que con
  él faltan $ 10.000, hay una anomalía, y lo esperado de la caja del martes no cambia.
- **E116** **Dado** E115 con un gasto de $ 2.000 anotado sin conexión el lunes a las 18 en vez del
  cobro, **cuando** llega el martes, **entonces** cuenta en la caja del lunes, cuyo cierre queda
  marcado y muestra que con él sobran $ 2.000, y el gasto figura en los gastos del lunes.
- **E117** **Dado** una persona con «Ajustar la caja» y sin «Mover dinero de la caja», **cuando**
  anota un «Ajuste de caja» con su motivo y su cierre, **entonces** se guarda; y lo puede anular
  hasta el cierre de esa caja, con su motivo.
- **E121** **Dado** un rol al que se le tilda «Ajustar la caja», **cuando** se lo mira,
  **entonces** «Ver los cierres de caja» quedó tildado solo, y quien tiene ese rol ve el historial
  con sus diferencias para elegir el cierre que corrige.
- **E118** **Dado** un pago en efectivo de $ 8.000 a un proveedor, de una caja ya cerrada,
  **cuando** se lo anula en Compras, **entonces** la caja abierta tiene un «Ajuste de caja» de
  +$ 8.000 con la referencia al pago, y aquel cierre no cambia.

### El historial y el resumen

- **E62** **Dado** quien tiene «Ver los cierres de caja», **cuando** abre «Cierres», **entonces** ve
  cada cierre con fecha, hora, quién cerró, contado, esperado y diferencia, del más nuevo al más
  viejo.
- **E63** **Dado** E62, **cuando** filtra «con diferencia» y una persona, **entonces** quedan los
  cierres de esa persona con diferencia distinta de $ 0.
- **E64** **Dado** un cierre, **cuando** se lo abre, **entonces** arriba se ven lo contado, lo
  esperado y la diferencia, y en desplegables cerrados sus ventas en efectivo, cobros, reintegros,
  retiros, gastos, ingresos, pagos a proveedores, recuentos, el fondo, lo que se sacó, los medios
  electrónicos y la comparación con el posnet.
- **E144** **Dado** un cierre sin la comparación con el posnet y con un reintegro electrónico sin el
  tilde de «hecho», **cuando** se lo abre, **entonces** esas dos partes se ven abiertas y lo demás
  sigue en desplegables cerrados.
- **E65** **Dado** un cierre, **cuando** se toca enviar el resumen, **entonces** se abre WhatsApp con
  un mensaje y el enlace al PDF, y no se manda nada hasta que la persona elige a quién y toca
  «Enviar».
- **E132** **Dado** un cierre con $ 41.000 contados y «Faltan $ 500», **cuando** se envía el resumen,
  desde el celular o desde la computadora, **entonces** el mensaje dice solo lo contado, la
  diferencia y el enlace; lo esperado, el fondo, los movimientos y los medios electrónicos están en
  el PDF.
- **E66** **Dado** un retiro, un cierre con dos recuentos y una comparación con el posnet, **cuando**
  se mira Quién hizo qué, **entonces** figura cada uno con sus importes y quién lo hizo.
- **E147** **Dado** un cierre de las 20:05 de Lucía que cubre desde las 13:10, **cuando** se lo abre,
  **entonces** el título dice, a la vista, la fecha y la hora, que cerró Lucía y que cubre desde las
  13:10, sin abrir ningún desplegable.

### Cómo va el negocio: permisos y uso

- **E67** **Dado** una persona sin ningún permiso de «Cómo va el negocio» ni «Ver la deuda con
  proveedores», **cuando** mira Negocio, **entonces** no aparecen Resumen, Ventas, Compras,
  Inventario, Gastos ni «Para el contador».
- **E68** **Dado** una persona con «Ver cómo va el negocio» y sin «Ver la ganancia», **cuando** abre
  Resumen y Ventas, **entonces** ve las ventas y los rankings por unidades y por pesos, y no ve
  ganancia, gastos, resultado, dinero invertido, deudas ni «Para el contador».
- **E69** **Dado** E68, **cuando** pide por fuera de la pantalla el ranking por ganancia o el dinero
  invertido, **entonces** el servidor no se los da y queda el intento rechazado.
- **E70** **Dado** un rol al que se le tilda «Ver la ganancia», **cuando** se lo mira, **entonces**
  «Ver cómo va el negocio», «Ver costos» y «Ver la deuda con proveedores» quedaron tildados solos.
- **E122** **Dado** una persona con «Ver costos» y «Ver las ventas del día», y sin «Ver la
  ganancia», **cuando** abre «Ventas del día», **entonces** no ve la ganancia del día; por fuera de
  la pantalla, el servidor no se la da.
- **E123** **Dado** una persona con «Ver la deuda con proveedores» y sin «Ver la ganancia», «Ver
  cómo va el negocio» ni «Cómo va el negocio completo», **cuando** mira Negocio, **entonces** ve
  Proveedores, con la deuda y los vencimientos por proveedor, y no ve Compras (R9.3, R9.10).
- **E124** **Dado** una persona con «Ver cómo va el negocio» y sin «Ver la deuda con proveedores»,
  **cuando** abre Resumen, **entonces** no ve la deuda con proveedores ni lo que vence, y Compras
  no aparece.
- **E71** **Dado** Ventas abierta, **cuando** se cobra una venta en otro dispositivo, **entonces**
  los números no cambian hasta tocar «Actualizar», y la pestaña dice de qué hora son.
- **E72** **Dado** un dispositivo sin conexión que ya había abierto Resumen, **cuando** se lo abre de
  nuevo, **entonces** se ve en gris lo último que se vio, con su hora y «Reintentar».
- **E73** **Dado** un número cualquiera, **cuando** se lo toca, **entonces** se abre su detalle y
  dice de dónde sale.
- **E74** **Dado** la tabla de ventas por medio de pago de «este mes», **cuando** se la baja como
  planilla, **entonces** trae los mismos números que se ven, y en Quién hizo qué queda la planilla
  bajada, con qué tabla y de qué período.
- **E75** **Dado** una persona que abre Resumen y cambia de período, **cuando** se mira Quién hizo
  qué, **entonces** no hay nada de eso.

### Períodos, resumen y ventas

- **E76** **Dado** un miércoles, **cuando** se elige «esta semana», **entonces** el período va del
  lunes a hoy.
- **E77** **Dado** ventas de $ 1.200.000 en el período y $ 1.000.000 en el anterior, **cuando** se
  mira el total, **entonces** dice que subió 20 % contra el anterior, con los dos importes.
- **E133** **Dado** el total vendido en el celular o en la computadora, **cuando** se lo mira,
  **entonces** se ve solo la comparación con el período anterior; **cuando** se lo toca, **entonces** la explicación muestra
  además la del mismo período del año pasado.
- **E78** **Dado** un negocio con menos de un año de datos, **cuando** se mira la comparación con el
  año pasado, **entonces** dice «sin datos».
- **E79** **Dado** un rango elegido a mano, **cuando** la fecha de inicio es posterior a la de fin,
  **entonces** no se aplica y se dice por qué.
- **E161** **Dado** un rango elegido a mano, **cuando** pasa de 3 años, **entonces** no se aplica y
  se dice que el rango llega hasta 3 años (R10.1).
- **E119** **Dado** el día 12 de un mes con ventas por $ 480.000, y un mes pasado que vendió
  $ 400.000 en sus primeros 12 días y $ 1.500.000 entero, **cuando** se mira «este mes»,
  **entonces** dice que subió 20 % contra los primeros 12 días del mes pasado, y no que bajó
  contra el mes entero.
- **E125** **Dado** las 11 de la mañana con $ 60.000 vendidos hoy y $ 200.000 vendidos ayer en todo
  el día, **cuando** se mira «hoy», **entonces** se compara con lo vendido ayer hasta las 11, y
  dice que es contra ayer hasta esa hora.
- **E80** **Dado** el período «este mes», **cuando** se abre Resumen con «Ver la ganancia»,
  **entonces** el gráfico muestra las ventas y la ganancia por día, contra el mes anterior, y es el
  único gráfico.
- **E140** **Dado** una pantalla de «Cómo va el negocio» con su gráfico y un dibujo sin escala (una
  balanza, unos billetes), **cuando** se cuentan sus gráficos, **entonces** hay uno solo: el dibujo
  no cuenta.
- **E81** **Dado** ventas que subieron 20 % y el efectivo como medio más usado, **cuando** se mira el
  resumen en palabras, **entonces** dice frases como «Este mes se vendieron $ 1.200.000, un 20 % más
  que el mes pasado» y «El medio más usado fue el efectivo».
- **E82** **Dado** 10 ventas por $ 100.000, una de ellas anulada por $ 10.000, **cuando** se mira
  Ventas, **entonces** el total es $ 90.000, la cantidad 9 y el promedio $ 10.000.
- **E83** **Dado** una devolución de $ 5.000 en el período, **cuando** se mira Ventas, **entonces**
  lo devuelto figura aparte, $ 5.000 y 1 devolución, y el total vendido no baja.
- **E84** **Dado** un cobro de cuenta corriente de $ 30.000, **cuando** se mira Ventas, **entonces**
  no suma al total vendido.
- **E85** **Dado** una venta hecha sin conexión el lunes que llega el martes, **cuando** se miran las
  ventas del lunes, **entonces** está.
- **E86** **Dado** el ranking, **cuando** se lo ordena por unidades y se filtra por una marca,
  **entonces** quedan los productos de esa marca, del que más unidades vendió al que menos.
- **E87** **Dado** las ventas del período, **cuando** se mira el reparto por hora, **entonces** cada
  hora del día muestra su total y su cantidad.

### Ganancia, inventario y gastos

- **E88** **Dado** un renglón vendido a $ 1.210 con IVA 21 % y costo $ 600 en ese momento, **cuando**
  se mira la ganancia, **entonces** ese renglón aporta $ 400; si después el costo sube a $ 800,
  sigue aportando $ 400.
- **E89** **Dado** una ganancia bruta de $ 400.000 y gastos por $ 250.000, **cuando** se mira el
  resultado, **entonces** es $ 150.000.
- **E90** **Dado** un «Retiro del dueño» de $ 100.000, **cuando** se mira el resultado, **entonces**
  no lo resta y figura aparte.
- **E91** **Dado** un servicio vendido a $ 3.000 y un ítem libre a $ 2.000, **cuando** se mira la
  ganancia, **entonces** los $ 5.000 cuentan en las ventas y figuran aparte como «sin costo».
- **E92** **Dado** un renglón devuelto, **cuando** se mira la ganancia del día de la devolución,
  **entonces** descuenta su venta y su costo.
- **E93** **Dado** 10 un. de un producto con costo vigente $ 500 y otro producto «sin contar»,
  **cuando** se mira Inventario, **entonces** el dinero invertido suma $ 5.000 y dice que 1
  producto queda afuera por estar sin contar.
- **E94** **Dado** el dinero invertido, **cuando** se lo mira por proveedor, **entonces** cada
  proveedor muestra lo suyo, de mayor a menor, y la suma da el total.
- **E95** **Dado** el ajuste en 90 días, un producto con stock cuya última venta fue hace 120 días y
  otro vendido ayer, **cuando** se mira «Lo que no rota», **entonces** está solo el primero, con su
  cantidad, la fecha de su última venta y lo que vale.
- **E96** **Dado** E95 y una persona sin «Ver la ganancia», **cuando** mira «Lo que no rota»,
  **entonces** ve el producto y su cantidad, sin el importe.
- **E97** **Dado** quien tiene «Cargar gastos», **cuando** carga un gasto de $ 180.000 en «Alquiler»
  por transferencia, **entonces** aparece en los gastos del período, la caja no cambia y queda en
  Quién hizo qué.
- **E98** **Dado** un gasto, **cuando** se le pone una fecha posterior a hoy o un importe de 0,
  **entonces** no se guarda y se dice por qué.
- **E99** **Dado** un gasto cargado la semana pasada, **cuando** se le cambia el importe,
  **entonces** queda el nuevo y en Quién hizo qué, el anterior y el nuevo; si se lo anula, deja de
  contar y se ve como anulado.
- **E100** **Dado** el alquiler marcado «todos los meses» y cargado el mes pasado por $ 180.000,
  **cuando** se abre Gastos en un mes nuevo, **entonces** se propone arriba con $ 180.000; al
  confirmarlo con $ 200.000 queda cargado ese importe y no se vuelve a proponer ese mes.
- **E134** **Dado** tres gastos de «todos los meses» sin cargar este mes, **cuando** se abre Gastos en
  el celular, **entonces** arriba están los totales y una franja «3 gastos para confirmar»;
  **cuando** se la toca, **entonces** se abre con los tres, para confirmarlos o «Este mes no».
- **E135** **Dado** 9 categorías de gasto activas, **cuando** se carga un gasto en el celular, acá o
  en la caja, **entonces** la categoría se elige de una lista con búsqueda; con 8, de botones.
- **E143** **Dado** el sistema recién instalado, **cuando** se carga un gasto en la caja y otro en
  Negocio → Gastos, **entonces** las dos ofrecen la misma lista: Sueldos, Alquiler, Servicios,
  Impuestos, Flete, Mantenimiento, Limpieza, Librería, Comida y Otros.
- **E101** **Dado** E100 sin confirmar, **cuando** pasa el mes, **entonces** no se cargó ningún
  gasto.
- **E102** **Dado** quien tiene «Cambiar los ajustes», **cuando** agrega la categoría «Publicidad»,
  **entonces** se ofrece al cargar un gasto acá y en la caja, y queda en Quién hizo qué.
- **E103** **Dado** una categoría con gastos, **cuando** se la da de baja, **entonces** deja de
  ofrecerse y sus gastos la siguen mostrando.
- **E104** **Dado** una persona con «Cargar gastos» y sin «Ver la ganancia», **cuando** abre Gastos,
  **entonces** ve la lista de los gastos cargados acá y puede cargar, y no ve los totales, los
  gastos de la caja ni el resultado.
- **E138** **Dado** E104, **cuando** mira Gastos, **entonces** no hay selector de período y la
  vista dice «este mes».
- **E105** **Dado** una persona sin «Cargar gastos», **cuando** manda un gasto por fuera de la
  pantalla, **entonces** el servidor lo rechaza.
- **E149** **Dado** quien tiene «Ver la ganancia», **cuando** abre Inventario en la computadora y en el
  celular, **entonces** debajo del dinero invertido dice lo mismo en los dos: «Lo que cuesta
  reponerlo hoy: cantidad × costo de la lista vigente, sin IVA», con cuántos productos suma.
- **E150** **Dado** dos clientes atrasados que deben $ 20.000 cada uno, y uno de ellos dado de baja,
  **cuando** se mira Resumen con «Ver la ganancia», **entonces** lo que deben los clientes dice
  $ 40.000 y lo atrasado, $ 20.000.

### Compras, cuentas y «Para el contador»

- **E162** **Dado** en marzo una compra recibida con remito el 28 y su factura de $ 50.000 del 2 de
  abril, y una nota de crédito de $ 5.000 de abril, **cuando** se mira lo comprado en marzo y en
  abril, **entonces** marzo no la cuenta y abril muestra $ 45.000 (R15.1).
- **E106** **Dado** facturas de proveedores que vencen en 3, 20 y 45 días y una vencida ayer,
  **cuando** se mira Compras, **entonces** «vence en 7 días» suma la primera, «Vence en 30 días», con «Con las
  de 7», suma la primera y la segunda, y lo vencido figura aparte.
- **E126** **Dado** una deuda con proveedores de $ 500.000 y $ 50.000 de saldo a favor con un
  proveedor, **cuando** se mira Compras, **entonces** la deuda dice $ 500.000 y el saldo a favor,
  aparte, $ 50.000 con ese proveedor.
- **E107** **Dado** clientes que deben $ 300.000, de los cuales $ 120.000 están atrasados, y $ 15.000
  en saldo a favor, **cuando** se mira Resumen con «Ver la ganancia», **entonces** se ven los tres
  números y un toque lleva a «Para recordar».
- **E108** **Dado** un mes con facturas por $ 1.000.000 de neto al 21 % y una nota de crédito de
  $ 100.000 de neto, y compras con $ 120.000 de IVA, **cuando** se mira «Para el contador»,
  **entonces** el IVA de las ventas es $ 189.000, el de las compras $ 120.000 y la cuenta dice
  «aproximadamente $ 69.000 a pagar».
- **E109** **Dado** un mes donde el IVA de las compras supera al de las ventas, **cuando** se mira
  la cuenta, **entonces** dice «a favor».
- **E145** **Dado** «Para el contador» de un mes, **cuando** se mira la cuenta, **entonces** dice
  «aproximada» a la vista, y que no cuenta los otros impuestos y percepciones ni las compras con
  factura B o C está en su «?».
- **E110** **Dado** dos facturas pendientes de ARCA por $ 50.000, **cuando** se mira el mes,
  **entonces** no cuentan y se dice que hay 2 pendientes por $ 50.000.
- **E111** **Dado** una compra recibida con remito y sin factura, **cuando** se mira el mes,
  **entonces** no figura en las compras.
- **E112** **Dado** «Para el contador» de un mes, **cuando** se baja la planilla de compras,
  **entonces** trae una fila por factura con fecha, tipo, número, proveedor con su CUIT, neto, IVA
  por tasa, «Otros impuestos y percepciones» y total.
- **E136** **Dado** «Para el contador» en el celular, **cuando** se mira un mes con facturas A y B,
  **entonces** cada tipo de comprobante es un bloque con su neto, su IVA y su total, sin tablas a lo
  ancho, y el IVA por tasa está en la planilla.
- **E127** **Dado** un mes con una factura de compra de neto $ 100.000, IVA $ 21.000 y $ 3.000 de
  «Otros impuestos y percepciones», **cuando** se mira «Para el contador», **entonces** las compras
  muestran los $ 3.000 en su columna, el total es $ 124.000 y la cuenta aproximada resta solo los
  $ 21.000 de IVA.
- **E137** **Dado** un mes con una factura C de compra por $ 50.000, **cuando** se mira «Para el
  contador», **entonces** figura con $ 50.000 de neto, marcada «IVA incluido», sin IVA, y la cuenta
  aproximada no cambia por ella.
- **E139** **Dado** «Para el contador» abierto en diciembre, **cuando** se elige el mes, **entonces**
  se ofrecen de enero a diciembre de ese año, se abre en noviembre y diciembre dice «en curso».

### Lo que ve cada rol

- **E151** **Dado** una persona con «Ver la ganancia» y sin «Cómo va el negocio completo», **cuando** abre Negocio → Resumen, **entonces** elige entre hoy, esta semana, este mes y este año, y ve el total, la cantidad, el promedio, el reparto por medio de pago, la ganancia bruta, los gastos y el resultado, cada uno contra el período anterior.
- **E152** **Dado** una persona sin «Cómo va el negocio completo», **cuando** toca un número del resumen, **entonces** ve de dónde sale, sin la comparación con el año pasado.
- **E153** **Dado** una persona con «Ver cómo va el negocio», sin «Ver la ganancia» y sin «Cómo va el negocio completo», **cuando** abre el resumen, **entonces** ve las ventas, sin ganancia, gastos ni resultado.
- **E154** **Dado** una persona sin «Cómo va el negocio completo», **cuando** carga un gasto en Negocio → Gastos, **entonces** no se ofrece «todos los meses».
- **E155** **Dado** una persona sin «Cómo va el negocio completo», **cuando** abre el resumen, **entonces** no hay gráfico, ni resumen en palabras, ni «Bajar planilla».
- **E156** **Dado** un Administrador, que tiene todos los permisos, **cuando** abre Negocio, **entonces** están Resumen · Ventas · Compras · Inventario · Gastos · Para el contador · Clientes · Proveedores · Lo que no se vendió.
- **E157** **Dado** una persona sin «Trabajar sin conexión», **cuando** se corta internet al cerrar la caja, **entonces** no se puede cerrar: se ve gris con «Sin conexión» y lo contado sigue en la pantalla.
