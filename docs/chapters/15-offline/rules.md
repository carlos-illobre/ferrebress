# 15 · Sin conexión: reglas

Lo que Ferrebress pone en «Sin conexión» de Zócalo: qué se hace sin conexión, qué va en la copia, qué
revisa el servidor de cada cosa de la ferretería y qué hace el rechazo. Entrar y trabajar sin
conexión, mandar lo hecho y la anomalía «Hecho sin conexión» son de Zócalo ([capítulo 08 de
Zócalo](https://github.com/carlos-illobre/zocalo/blob/main/docs/chapters/08-offline/rules.md)). Los números de las reglas son los mismos que en Zócalo.

**Estado:** reglas y pantallas aprobadas (etapa 1).

**La idea, en la ferretería:** el servidor no frena lo que ya pasó en el mostrador: una venta hecha sin
conexión ya se cobró y la mercadería ya salió.

**Lo que no está acá, y por qué:**

- **No se guardan costos, domicilios, correos, notas ni compras de los clientes en el dispositivo:**
  un celular perdido lleva lo mínimo para atender (R6.2, R6.3).
- **No se guardan las fotos de los productos:** ocupan mucho y no hacen falta para vender (R6.4).
- **No hay talonario en papel:** la factura de una venta hecha sin conexión se emite al volver (10).

## 4. Qué se puede hacer sin conexión (punto «Lo que se hace sin conexión»)

- **R4.1** **Sin conexión, en un dispositivo con la opción prendida, se puede:**

  | Qué | Capítulo |
  |---|---|
  | Vender, anular, corregir, cambiar, vender en cuenta corriente y anotar «No llevó» | 10 |
  | Cobrar pagos de clientes y dar de alta un cliente con el alta rápida | 13 |
  | Anotar retiros, gastos e ingresos de la caja, y cerrar la caja | 14 |
  | Recibir mercadería a mano | 11 |
  | Contar | 16 |
  | Mandar un aviso de error o de mejora | Zócalo 09 |

  Cada cosa pide el mismo permiso que con conexión, con los últimos permisos que el dispositivo
  conoció (Zócalo 02 · R7).
- **R4.2** **Todo lo demás necesita conexión:** ajustar el stock (09); los
  pedidos a proveedores, los pagos a proveedores y la foto de un comprobante (11); cambiar los
  datos de un cliente y habilitarle la cuenta (13); los presupuestos y los pedidos de clientes
  (10); crear sectores y empezar o cerrar un conteo (16); lo demás que cada capítulo dice que
  necesita conexión (10 · R8.6; 11 · R11.4; 13 · R11.5; 14 · R3.7; 16 · R8.2); y todo lo de los
  capítulos que no están en R4.1. Sin conexión se ve gris, con lo último que se vio (Zócalo 00 · R4.4).
- **R4.3** **El tope de horas también lo controla el servidor** (Zócalo 08 · R4.3 se lee así en
  Ferrebress): lo que llega hecho después de cumplidas las horas que fija Administración desde el
  último contacto de esa sesión con el servidor no se aplica solo: va a «Hecho sin conexión» con el
  motivo «Pasado el tope de horas» (R8.2), aunque el dispositivo lo haya dejado hacer.
- **R4.4** **Pasado el tope,** una venta sin cobrar queda en la pantalla, sin perderse.
- **R4.6** **Sin conexión se ve lo último que el dispositivo conoció,** con su hora: el stock (09),
  el saldo de un cliente (13), las ventas del día y la caja de los demás (R10.2).

## 6. Lo que se guarda en el dispositivo (punto «La copia»)

- **R6.1** **Solo con la opción prendida,** el dispositivo guarda: la copia del catálogo, la copia
  de los clientes, lo que hace falta para seguir lo que se puede hacer sin conexión (los medios de
  pago, los ajustes de Administración que usan esas pantallas, los conteos abiertos, los
  proveedores activos, solo con su nombre, para recibir (11 · R11.1), y lo que cada capítulo diga)
  y lo hecho sin mandar.
- **R6.2** **La copia del catálogo** trae de cada producto que se puede vender: la descripción, la
  marca, los códigos, la unidad, el precio de venta, el de oferta con su fecha de fin si tiene una
  (08 · R13.12), el IVA, el sector y el stock de ese momento. **No trae costos, márgenes ni de qué
  proveedor es cada producto,** tenga o no «Ver costos» la persona. Dice siempre de
  cuándo es, en cada pantalla que la usa sin conexión (10, 09).
- **R6.3** **La copia de los clientes** trae, de los clientes activos: el nombre, el teléfono, el
  CUIT y la condición frente al IVA, el saldo, el límite, el descuento y la marca «atrasado». De los
  datos personales (la lista de 13 · R12.3; Zócalo 08 · R6.3) **deja pasar solo** el nombre y el
  teléfono, para buscar y elegir al cliente al vender y al cobrar, y el CUIT. **El CUIT es una
  excepción** (punto «Las excepciones de la copia»): sin él no se puede hacer una factura A sin
  conexión, que se tipea y se verifica al volver (10 · R10.5). **No trae** el DNI, la razón social,
  el domicilio, el correo, las notas ni las compras; de los proveedores, solo el nombre (R6.1).
- **R6.4** **Las fotos de los productos no se guardan:** sin conexión se ven solo las que ese
  dispositivo ya había mostrado; las demás, sin foto.
- **R6.7** **Cuándo se abre lo guardado** (Zócalo 08 · R6.7 se lee así en Ferrebress):
  - **En el celular, la huella se pide una vez por apertura de la aplicación, y solo cuando hace
    falta:** la primera vez que una pantalla necesita lo guardado, o en la misma huella de la entrada
    sin conexión. Mandar lo hecho no la pide.
  - **Un celular que no puede cifrar con la huella no prende la opción,** y dice por qué. Como en el
    celular la opción es entrar y trabajar sin conexión juntas (Zócalo 08 · R5.1), ese celular
    tampoco entra sin conexión.
  - **En la computadora, la clave que da el servidor dura lo que dura la pestaña:** recargarla sin
    conexión sigue andando; cerrarla deja lo guardado sin poder leerse hasta volver a entrar con
    conexión.

## 7. Mandar lo hecho

- **R7.6** **La hora en que se hizo** es la que queda en la venta, en su factura y en la caja.
- **R7.7** **La factura de una venta hecha sin conexión se emite al volver,** sola, con la fecha de
  la venta (10 · R10.8). Si ARCA ya no acepta esa fecha, se emite sola con la fecha del día y la
  venta conserva la suya (10 · R10.8).

- **R7.5** **Lo que llega más de 30 días después de cerrada la sesión con que se hizo** no se puede
  atar a esa sesión (Zócalo 08 · R7.5): no se aplica, queda en Quién hizo qué como intento rechazado
  y quien lo mandó recibe el aviso de R10.4.

## 8. Lo que revisa el servidor

- **R8.1** **Lo que pasa con una anomalía,** en la ferretería: un precio que difiere del del servidor
  más del porcentaje de Administración (de arranque, 10) o que quedó debajo del costo, y una venta
  sobre el límite de la cuenta (10 · R8, 13); un cliente del alta rápida cuyo teléfono ya existía
  (13); una venta, un cobro de cuenta corriente o un retiro, gasto o ingreso de la caja que llega
  después del cierre de su caja: cuenta en esa caja y el cierre queda marcado «con ventas que
  llegaron después», que es el nombre de la marca también para cobros y movimientos (14). Lo que pasa
  se aplica con los precios que puso quien vendió.
- **R8.2** **Lo que el servidor rechaza,** por ejemplo, 11 · R11.3. **Además de lo que dice Zócalo
  08 · R8.2, no pasa** (se lee así en Ferrebress) y va a «Hecho sin conexión», con su motivo a la vista:
  - lo hecho con una sesión que se cortó con «Cortar sesiones y huellas» (Zócalo 02 · R5.3, R5.4 y
    R5.7), con el motivo «Sesión cortada»: el servidor no puede saber si lo hizo la persona o quien
    se quedó con el dispositivo. Una sesión cerrada con «Salir» o que venció no cuenta;
  - lo hecho después del tope de horas (R4.3), con el motivo «Pasado el tope de horas».
- **R8.3** **Dos ventas del mismo producto** pasan las dos; si el stock no alcanza, vale la regla de
  siempre (09: queda en 0 y va a «no inventariado»). **Dos correcciones de lo mismo** (Zócalo 08 ·
  R8.3 se lee así en Ferrebress): se aplica la que llega primero al servidor, aunque se haya hecho
  después, y la otra va a «Hecho sin conexión», con los dos lados a la vista, para que quien revisa
  elija.
- **R8.6** **Lo que nombra un producto que mientras tanto se unió a otro** se aplica al producto
  unido (07 · R12.14), y pasa.
- **R8.7** **Lo contado en un conteo que al llegar ya estaba cerrado o descartado se pierde** (16):
  no se aplica ni queda para revisar, y quien contó recibe el aviso de R10.4, con qué productos
  eran.

## 9. Lo hecho por alguien dado de baja

- **R9.2** **Una venta aceptada se factura ahí,** con la fecha de la venta.

## 10. Lo que ve la persona

- **R10.2** **La marca «Sin mandar»** va en «Ventas del día», en la caja y en cada lista.
- **R10.4** **El aviso de algo rechazado** dice la venta, con su hora y su total; el mismo aviso
  recibe quien contó en un conteo que ya estaba cerrado (R8.7). **También avisa lo que va a
  revisión** (Zócalo 08 · R10.4 se lee así en Ferrebress): quien lo hizo ve qué fue, que quedó en
  «Hecho sin conexión» para que lo revise quien tiene «Revisar las anomalías» y, mientras tanto, lo
  ve «En revisión» (Zócalo 08 · R10.5). Lo aceptado y lo que pasó no avisan.

## 11. La anomalía «Hecho sin conexión»


- **R11.2** **Cada cosa del envío** se muestra como una venta con sus renglones y su total, un pago o
  un ingreso de mercadería.
- **R11.3** **Un cierre de caja que chocó con otro** (14 · R4.10) no tiene «Aceptar», que dejaría dos
  cierres de la misma caja: tiene «Rechazar» (R11.5) y «Visto», con el porqué a la vista. «Visto» lo
  deja como recuento del cierre que valió, a la vista en él, y la diferencia aparece en el cierre
  siguiente (14 · R4.10). En los dos casos se avisa a quien lo cerró (R10.4).
- **R11.4** **La revisa quien tiene «Revisar las anomalías»** (Zócalo 08 · R11.4): no pide otro
  permiso.
- **R11.5** **Rechazar** deja la cosa sin efecto en los números, pero no esconde lo que pasó en el
  mostrador: de una venta rechazada, la mercadería igual salió y el dinero igual entró, así que el
  stock se ajusta por lo que salió y el dinero queda como diferencia de caja (14 · R7.9). Lo demás,
  igual que la venta, cada cosa en su capítulo:

  | Qué se rechaza | Qué pasa |
  |---|---|
  | Un cobro de cuenta corriente | No baja la deuda, y el dinero queda como diferencia de caja (13 · R11.6) |
  | Una recepción de mercadería | No suma stock, que se corrige con un «Hay N» o con un conteo (11 · R11.5) |
  | Un retiro, un gasto o un ingreso | Queda como diferencia de caja (14 · R7.9) |
  | Un cierre de caja | No cuenta como cierre, y lo que se sacó del cajón queda como diferencia de caja (14 · R7.9) |

  Quien la hizo recibe el aviso de R10.4.
- **R11.8** **Lo aceptado** se corrige después como cualquier venta (10).

## Escenarios

- **E22** **Dado** un celular con la opción prendida, la copia bajada y el último contacto hace 2
  horas, **cuando** se queda sin conexión, **entonces** Vender sigue andando con la copia, que dice
  de cuándo es, y la luz dice «Sin conexión».
- **E23** **Dado** E22, **cuando** se cobra una venta, **entonces** queda en «Ventas del día» con
  «Sin mandar» y la luz dice «Sin conexión · 1 por enviar».
- **E24** **Dado** E22, **cuando** se abre ajustar el stock, un pedido a un
  proveedor, los datos de un cliente o un presupuesto, **entonces** se ve gris, con «Sin conexión».
- **E25** **Dado** E22 y una persona sin «Mover dinero de la caja», **cuando** quiere anotar un
  retiro sin conexión, **entonces** no puede, igual que con conexión.
- **E26** **Dado** la opción prendida y el último contacto hace 25 horas, con una venta a medio
  hacer, **cuando** se mira Vender, **entonces** está gris, dice que hace falta internet, y la
  venta a medio hacer y lo que estaba sin mandar siguen ahí.
- **E35** **Dado** una persona con «Ver costos» y la opción prendida, **cuando** se mira lo que
  guardó el dispositivo, **entonces** no hay costos ni márgenes, ni de qué proveedor es cada
  producto; de los proveedores está solo el nombre.
- **E36** **Dado** la copia de los clientes, **cuando** se mira lo guardado, **entonces** están el
  nombre, el teléfono, el CUIT, la condición frente al IVA, el saldo, el límite, el descuento y
  «atrasado», y no el domicilio, el correo, las notas ni las compras; no hay clientes dados de
  baja.
- **E43** **Dado** un producto cuya foto el dispositivo nunca mostró, **cuando** se lo busca sin
  conexión, **entonces** aparece sin foto.
- **E48** **Dado** un dispositivo cuyo último contacto fue a las 9:00 del servidor y una venta
  hecha sin conexión 1 hora y 15 minutos después según su cronómetro, con el reloj del dispositivo
  marcando las 16:30, **cuando** llega a las 13:40 y se aplica, **entonces** la venta y su factura
  llevan las 10:15 de ese día, y en Quién hizo qué figuran las 10:15 y las 13:40.
- **E50** **Dado** una venta hecha sin conexión, **cuando** llega y pasa, **entonces** su factura
  se emite sola con la fecha de la venta.
- **E55** **Dado** una venta hecha sin conexión con el precio de la copia, que en el servidor
  cambió menos que el porcentaje de Administración, **cuando** llega, **entonces** se aplica con el
  precio cobrado y no hay anomalía.
- **E56** **Dado** una venta en cuenta corriente hecha sin conexión que pasa el límite del cliente,
  **cuando** llega, **entonces** se aplica y hay una anomalía (13).
- **E59** **Dado** dos dispositivos que vendieron sin conexión la última unidad de un producto,
  **cuando** llegan las dos ventas, **entonces** pasan las dos, el stock queda en 0 y la diferencia
  va a «no inventariado» (09).
- **E61** **Dado** un envío con una venta con cantidad negativa o un producto que no existe,
  **cuando** llega, **entonces** el servidor la rechaza como la de cualquier pedido.
- **E64** **Dado** Zócalo 08 · E63, **cuando** quien revisa toca «Aceptar las 5», **entonces** las 5 se
  aplican con la hora en que se hicieron, se facturan en ese momento con la fecha de cada venta y
  la anomalía se cierra.
- **E65** **Dado** Zócalo 08 · E63, **cuando** quien revisa rechaza una venta y confirma, **entonces** la venta
  no cuenta, el stock se ajusta por lo que salió, el dinero queda como diferencia de caja, y la
  anomalía sigue abierta con las otras 4.
- **E70** **Dado** «Ventas del día» sin conexión, **cuando** se la mira, **entonces** las ventas
  propias sin mandar llevan «Sin mandar» y las de los demás son las del último contacto, con su
  hora.
- **E81** **Dado** una persona con «Mover dinero de la caja» que anotó un retiro sin conexión y a
  la que le quitaron el permiso mientras tanto, **cuando** el retiro llega, **entonces** no se
  aplica y queda en «Hecho sin conexión», para aceptar o rechazar.
- **E82** **Dado** una venta hecha sin conexión de un producto que mientras tanto se unió a otro,
  **cuando** llega, **entonces** pasa, y la venta y el stock quedan en el producto unido.
- **E83** **Dado** tres productos contados sin conexión en un conteo que otra persona cerró
  mientras tanto, **cuando** llegan, **entonces** no se aplican ni van a «Hecho sin conexión», y
  quien contó ve un aviso con los tres productos, que se va con «Entendido».
- **E84** **Dado** un cobro de cuenta corriente en efectivo hecho sin conexión el lunes y la caja
  del lunes ya cerrada, **cuando** llega el martes, **entonces** cuenta en la caja del lunes, ese
  cierre queda marcado «con ventas que llegaron después» y hay una anomalía (14).
- **E96** **Dado** la copia de los clientes, **cuando** se mira lo guardado, **entonces** está el CUIT
  de cada cliente activo, y no están su DNI, su razón social, su domicilio, su correo ni su nota.
- **E85** **Dado** E22 y una venta armada que el cliente no lleva, **cuando** se toca «No llevó»,
  **entonces** queda anotado con «Sin mandar» y sale solo al volver la conexión.
- **E58** **Dado** dos dispositivos que corrigieron la misma venta sin conexión, y la corrección
  hecha después llega primero, **cuando** llega la otra, **entonces** queda aplicada la que llegó
  primero, la otra va a «Hecho sin conexión» con los dos lados, y las dos quedan en Quién hizo qué
  (R8.3; reemplaza a Zócalo 08 · E58).
- **E97** **Dado** un celular con la opción prendida, **cuando** se abre la aplicación con conexión
  y se vende, y después se queda sin conexión y abre Vender, **entonces** la huella se pide una sola
  vez, al abrir Vender sin conexión, y no otra vez en esa apertura (R6.7).
- **E98** **Dado** un celular que no puede cifrar con la huella, **cuando** se quiere prender
  «Trabajar sin conexión», **entonces** no se prende, dice por qué, y ese celular no entra sin
  conexión (R6.7).
- **E99** **Dado** una computadora con la opción prendida y sin conexión, **cuando** se recarga la
  pestaña, **entonces** sigue andando con lo guardado; **y cuando** se cierra la pestaña y se vuelve
  a abrir sin conexión, lo guardado no se puede leer hasta entrar con conexión (R6.7).
- **E100** **Dado** una venta hecha sin conexión en una sesión cerrada hace 31 días, **cuando**
  llega, **entonces** no se aplica, queda en Quién hizo qué como intento rechazado y quien la mandó
  ve el aviso (R7.5).
- **E101** **Dado** una venta hecha sin conexión que al llegar va a «Hecho sin conexión»,
  **cuando** quien la hizo abre la aplicación con conexión, **entonces** ve un aviso que dice qué fue
  y que quedó para revisar, y la venta figura «En revisión» (R10.4).
- **E102** **Dado** un cierre de caja hecho sin conexión que llega después de que otra persona cerró
  esa caja, **cuando** quien tiene «Revisar las anomalías» lo abre en «Hecho sin conexión»,
  **entonces** tiene «Rechazar» y «Visto», no «Aceptar»; con «Visto», queda como recuento del cierre
  que valió y la diferencia aparece en el cierre siguiente; y quien lo cerró recibe el aviso
  (R11.3).
- **E88** **Dado** el celular con la opción prendida y la computadora sin ella, vinculados y sin
  internet, con la conexión directa, **cuando** se cobra una venta en la computadora, **entonces**
  queda guardada una sola vez, en el celular, y sale por el celular al volver la conexión.
- **E103** **Dado** un Vendedor con «Trabajar sin conexión» prendido en el celular, **cuando** un
  Administrador le corta las sesiones con «Cerrar todas» mientras el celular sigue sin conexión, se
  cobra una venta en ese celular y después vuelve la conexión, **entonces** la venta no se aplica: queda
  en «Hecho sin conexión» con el motivo «Sesión cortada», y el Vendedor ve el aviso de que quedó para
  revisar (R8.2, R10.4).
- **E104** **Dado** el tope de 24 horas y un celular cuyo último contacto con el servidor fue hace 30
  horas, **cuando** llega una venta hecha sin conexión 26 horas después de ese contacto, **entonces**
  no se aplica sola: queda en «Hecho sin conexión» con el motivo «Pasado el tope de horas» (R4.3,
  R8.2).
