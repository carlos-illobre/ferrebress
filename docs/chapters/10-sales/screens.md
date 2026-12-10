# 10 · Vender: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve: la
vista es intercambiable y se cambia sin tocar la lógica (constitución, «Las etapas del proyecto»).
Las reglas están en [rules.md](rules.md) y sus partes
([factura y comprobante](rules-invoicing.md), [después de cobrar](rules-after-sale.md),
[presupuestos, pedidos y «No llevó»](rules-quotes-orders.md)); acá se nombran por su número.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md).

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (Zócalo 00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (Zócalo 13; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado. En el celular el cursor no arranca en una caja
  de texto (Zócalo 00 · R2.12).
- **Los estados de siempre:** cargando (Zócalo 00 · R7); sin conexión (lo que anda sin conexión sigue
  andando en un dispositivo con «Trabajar sin conexión», R8; lo demás, gris con lo último que se vio
  y «Reintentar», R1.7); sin permiso (Zócalo 00 · R1.8, Zócalo 02 · R7.7); y vacía (su título y la acción; la explicación en «?», Zócalo 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.8).
- **Lo que no se puede usar no se ve:** cada acción aparece solo para quien tiene su permiso (R1.2).
- **Los errores van en el lugar** y dicen qué hacer; nada pide confirmación, salvo anular y los
  reintegros (R1.9).
- **«Otras cosas»:** cada pantalla dice qué opciones tiene cada menú «Otras cosas» (Zócalo 00 · R2.14).
- **Atajos de arranque (computadora, con «Atajos de teclado»):** cada pantalla dice qué acciones llevan
  letra fija (como mucho ocho, Zócalo 13 · R3.1); qué letra lleva cada una se define con la maqueta,
  con las reglas de Zócalo 13. Sin el permiso, todo se hace con el mouse, también «Cobrar», y el
  lector de mostrador sigue andando en el buscador (R6.8, R20.5).

## 1. Vender

La venta en curso. Es lo primero que se abre (R1.1).

**Muestra:**

- **El buscador,** con el cursor ahí en la computadora (Zócalo 00 · R2.2). Cada resultado: descripción,
  marca, precio, stock con su unidad y sus marcas, y sector (R2.1).
- **Los renglones de la venta,** en el orden en que se agregaron: descripción, cantidad con su
  unidad, precio de una unidad e importe (R2.3), con lo que cada uno avise: no alcanza el stock, hay
  apartados, dado de baja, sin precio, precio a mano, por debajo del costo, precio que cambió
  (R2.5 a R2.7, R2.12, R3.2). Debajo de un renglón, su descuento (R3.5). Con «Ver costos», el costo y
  el margen, que se ven u ocultan con el ojo de arriba, sin un control propio de Vender (R2.3).
- **El cliente,** si se eligió, con su teléfono, su saldo y sus avisos (R4.3).
- **La cuenta del total:** la suma, el descuento sobre el total, el recargo o descuento por medio de
  pago, el redondeo y el total, cada uno en su renglón (R3.7). Cada número deja ver su cuenta.
- **Las ventas en espera,** con cuántas hay; cada una con su hora, quién la dejó, su cliente, sus
  renglones y su total; las pasadas a la caja, con quién las pasó (R2.11, R6.5).
- **El resumen de la última venta cobrada:** total, vuelto, estado de la factura y «Mandar la
  factura» (R5.10).
- **Sin conexión:** de cuándo es la copia del catálogo (R8.2) y, pasado el tope de horas, que hay
  que buscar conexión (R8.5).

**Se puede:**

- Buscar y agregar un producto, un servicio o un combo; leer códigos con la cámara, de corrido
  (R6.3), o pedírselo al celular vinculado (R6.4).
- Agregar un ítem libre, con su descripción, su precio y su IVA (R2.8).
- Cambiar la cantidad de un renglón (R2.4) y quitarlo, con «Deshacer».
- Poner un precio a mano, con «Poner precio a mano», y volver al calculado (R3.2).
- Cambiar el margen del producto, con «Cambiar márgenes» (R3.3).
- Hacer un descuento sobre un renglón o sobre el total (R3.4).
- Abrir un combo para ver sus componentes (R7.5).
- Elegir un cliente, darlo de alta rápido o sacarlo (R4.1, R4.2); «Cobrar cuenta», con «Cobrar
  cuentas corrientes» (R4.5).
- Ante un código que no es de ningún producto: venderlo como ítem libre o cargárselo a un producto
  (R2.10).
- Dejar la venta en espera y retomar otra (R2.11); vaciarla, con «Deshacer» (R2.13).
- «Pasar a la caja», en el celular; con más de una computadora, eligiendo a cuál (R6.5).
- «Buscar con una foto», al lado de la caja de búsqueda; en la computadora, la foto la saca el celular vinculado y, sin él, dice «Vinculá el celular» (R2.16; 07 · pantalla 7).
- «No llevó», con su motivo opcional, también sin conexión (R19.1, R19.2, R19.6).
- «Guardar como presupuesto», eligiendo la vigencia (R17.2, R17.3).
- Tomar un pedido de cliente del producto que se está mirando (R18.1).
- Cobrar (pantalla 2).

**Vacía:** dice que se busque o se lea un producto para empezar; el buscador ya está listo.

**Atajos de arranque (computadora, con «Atajos de teclado»):** todo se puede hacer sin sacar las manos del teclado. ↑ ↓ recorren los resultados sin
sacar el cursor del buscador y Enter agrega el elegido; con el buscador vacío, ↑ ↓ recorren los
renglones.

- **Letras fijas, ocho:** cobrar; escanear (Alt + E, Zócalo 03 · R9.7); la cantidad, el precio y quitar,
  del renglón marcado; el descuento, del renglón marcado o, sin renglón marcado, del total; el
  cliente; y dejar en espera.
- **«Otras cosas» de cada renglón de la venta:** volver al precio calculado, cambiar el margen, abrir el
  combo y tomar un pedido de cliente de ese producto.
- **«Otras cosas» de cada resultado del buscador:** tomar un pedido de cliente de ese producto.
- **«Otras cosas» de la venta,** el de la pantalla: el ítem libre, retomar la siguiente en espera, «Cobrar
  cuenta», sacar el cliente, vaciar, «No llevó» y guardar como presupuesto.

**Celular:** a la vista quedan solo el cliente, el buscador, «Escanear» y «Cobrar», con el total,
siempre, aunque la venta tenga muchos renglones; el buscador, «Escanear» y «Cobrar», a mano del
pulgar. Todo lo demás de la venta (el ítem libre, dejar en espera y retomar, «Cobrar cuenta», sacar
el cliente, vaciar, «No llevó», guardar como presupuesto, «Pasar a la caja» y «Buscar con una
foto») va en «Otras cosas» de la pantalla; lo de cada renglón (la cantidad, el precio, el descuento,
quitar y lo de su menú «Otras cosas» en la computadora), en «Otras cosas» del renglón. Se puede lo mismo que en la
computadora (Zócalo 00 · R1.5).

## 2. Cobrar

Se abre encima de la venta, desde «Cobrar». El mismo diálogo cobra una cuenta (13 · pantalla 4). No se puede abrir con la venta vacía o en $ 0, ni con
un renglón sin precio (R2.7, R2.14).

**Muestra:**

- El total, y la cuenta que lo arma.
- Los medios de pago: Efectivo, Débito, Crédito, Transferencia o QR y Cuenta corriente; «Saldo a
  favor» solo si el cliente tiene (R5.1). Los que no se pueden elegir dicen siempre el motivo, en tres o cuatro
  palabras, y el detalle en su ayuda «?» (R5.7).
- Efectivo ya elegido por todo el total (R5.2).
- De cada medio cargado, su importe y su recargo o descuento (R5.5); con Crédito, las cuotas (R5.6). El
  total con un recargo, siempre redondeado al paso; con un descuento, lo escrito a mano queda exacto
  (R3.8).
- «Faltan $ …», mientras lo cargado no cubre el total (R5.3).
- «Paga con» y el vuelto, con Efectivo (R5.4).
- Con Cuenta corriente: el saldo del cliente, su límite y, si se pasa o está atrasado, el aviso;
  sin «Vender sobre el límite», cuánto se puede cobrar así (R5.7).
- Si hace falta, el pedido del DNI (R10.3); y «Factura A», que pide el CUIT y muestra los datos que
  trae el padrón (R10.4), o las cajas para tipearlos si no hay conexión (R10.5).

**Se puede:**

- Cobrar de una, en efectivo, sin tocar nada más.
- Elegir otro medio, repartir el total entre varios y quitar uno.
- Anotar con cuánto paga.
- Elegir las cuotas.
- Pedir factura A y cargar el CUIT; cargar el DNI.
- Volver a la venta sin cobrar: lo cargado en el cobro no se pierde.

**Después de cobrar:** se cierra sola y queda Vender vacía, con el resumen de la venta cobrada
(R5.10). Vinculados, el otro dispositivo muestra «Cobrada» (R6.2). Si otra persona ya la había
cobrado, dice quién y cuándo (R6.6).

**Atajos de arranque (computadora, con «Atajos de teclado»):** Enter cobra; Esc vuelve a la venta. Es una hoja encima de la venta, con
su propio tope (Zócalo 13 · R3.1): una letra fija por cada medio de pago (Efectivo, Débito, Crédito,
Transferencia o QR, Cuenta corriente y, si lo hay, Saldo a favor), otra para «Paga con» y otra para
«Factura A», ocho en total. Quitar un medio cargado, en su menú «Otras cosas».

## 3. Mandar la factura

Se abre encima, desde el resumen de después de cobrar y desde una venta (pantalla 4).

**Muestra:** el estado de la factura; si hay más de un comprobante, cuál se manda (R11.7); el
teléfono del cliente, que se puede cambiar, o la caja para tipear uno (R11.3). Con la factura
pendiente o rechazada, que todavía no está emitida (R11.5).

**Se puede:** abrir WhatsApp con el mensaje y el enlace (R11.3); bajar el PDF.

**Sin conexión:** en gris (R11.8).

**El enlace que recibe el cliente** abre el PDF de la factura sin sesión; vencido, dice que ya no
está disponible y que se lo pida de nuevo al negocio (R11.4). No es una pantalla de la aplicación:
no tiene menú ni muestra nada más.

## 4. Vender → Ventas del día

Las ventas ya cobradas (R12).

**Muestra:**

- Arriba, con «Ver las ventas del día»: el total, cuántas ventas y el promedio; en el desplegable
  «Medios y aparte», lo cobrado con cada medio y, aparte, lo devuelto, lo anulado y los «Cobros de
  cuenta corriente» (R12.2). Con «Ver la
  ganancia», la ganancia (R12.3). Sin «Ver las ventas del día», nada de esto.
- El día que se mira, que se cambia con «Ver ventas de otros días»: de una lista de los últimos 7
  días, o con «Elegir fecha» (R12.1).
- Un buscador de ventas, por producto, cliente, importe o número de factura, que llega hasta la
  garantía de lo fallado y dice cuáles pasaron el plazo de cambios (R12.6).
- Las ventas, de la más nueva a la más vieja: hora, quién cobró, cliente, medios, total, estado de
  la factura y sus marcas («Anulada», «Corregida», «Con devolución», «Con cambio», «Sin mandar»,
  reintegro sin hacer).
- Al abrir una (en la computadora, al lado; en el celular, ocupa la pantalla): los renglones, los
  medios con sus importes, la factura y sus notas de crédito, y todo lo que le pasó después, con
  quién y cuándo (R12.4).
- «Actualizar», con la hora de lo que se ve (R12.7).

**Se puede,** desde una venta y cada cosa con su permiso (R12.5):

- Mandar la factura (pantalla 3).
- Anular: muestra lo que va a pasar y pide confirmar; el motivo es opcional (R13.2).
- Corregir, hasta el cierre de caja: se abre la venta como en Vender, y antes de guardar se ven el
  total anterior, el nuevo y la diferencia a cobrar o a devolver (R14).
- Cambiar o devolver (pantalla 5).
- Marcar «hecho» un reintegro (R15.7).
- Cambiar los datos de una factura rechazada y reintentarla (R10.7); emitir con la fecha de hoy la
  de una venta cuya fecha ARCA ya no acepta (R10.8).
- «Cambio sin la venta», con «Aceptar cambios sin la venta» (pantalla 5, R16).

**Vacía:** «Todavía no hay ventas hoy»; al buscar sin resultados, que se pruebe con otro dato o,
con el permiso, «Cambio sin la venta».

**Atajos de arranque (computadora, con «Atajos de teclado»):** las letras fijas son tres: Alt + B, el buscador; y en la venta abierta,
Alt + F, mandar la factura, y Alt + C, cambiar o devolver, lo que más se hace con una venta ya
cobrada. ↑ ↓ recorren las ventas y Enter abre la elegida. El resto (anular, corregir, marcar
«hecho» un reintegro, reintentar la factura rechazada o emitirla con la fecha de hoy) va en «Otras cosas»
de la venta. En «Otras cosas»
de la pantalla, actualizar, cambiar de día y «Cambio sin la venta».

## 5. Cambiar o devolver

Se abre desde una venta (pantalla 4), o sin venta con «Cambio sin la venta».

**El recorrido:**

1. Si la venta está fuera de plazo, lo dice y solo deja seguir marcando lo que vuelve como
   «Fallado», dentro de la garantía (R15.2, R15.3).
2. Qué vuelve: los renglones de la venta, cada uno con lo que todavía se puede devolver; se elige
   la cantidad y, si corresponde, «Fallado» (R15.1, R15.4). De un combo, entero o un componente
   (R15.11). Sin la venta, se busca cada producto en el catálogo (R16.3).
3. Qué se lleva, si es un cambio: se busca y se agrega como en Vender (R15.5).
4. La diferencia: lo que vale lo devuelto, lo que vale lo que se lleva y cuánto hay que cobrar o
   devolver, con su cuenta (R15.5, R15.6).
5. Cómo se arregla: si hay que cobrar, los medios de pago (pantalla 2); si hay que devolver,
   reintegro (con el medio, sin pasarse de lo pagado con cada uno, y el efectivo propuesto) o saldo
   a favor, que pide el cliente si la venta no tiene (R15.6 a R15.9). Sin la venta, nunca reintegro
   (R16.2).
6. El botón dice lo que va a pasar («Devolver $ 7.200 en efectivo», «Cambiar y cobrar $ 4.000»).

**Después:** si el reintegro es por débito, crédito o transferencia, dice qué hacer afuera y deja
el tilde de «hecho» (R15.7).

**Permisos:** el cambio, quien puede anular esa venta; la devolución sin llevarse nada, «Registrar
devoluciones»; sin la venta, «Aceptar cambios sin la venta» (R15.1, R16.1).

**Sin conexión:** el cambio anda; la devolución sin llevarse nada y el cambio sin la venta, en gris
(R15.14, R16.5).

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren los renglones, una letra fija marca «Fallado», otra pasa a
lo que se lleva y Enter en el último paso confirma.

## 6. Vender → Presupuestos

La lista de presupuestos (R17). Necesita conexión.

**Muestra:** un buscador por cliente, producto o número; un solo selector de estado, a la vista, con
cuántos hay en cada opción, también las que están en 0, que arranca en «Sin convertir» y se repite en «Otras cosas» de la pantalla (R17.7); y cada presupuesto
con su número, fecha, cliente, total, hasta cuándo vale, estado y quién lo hizo (R17.7). Al abrir
uno: sus renglones con cantidad y precio, sus descuentos, su total y, si está convertido, el acceso
a su venta.

**Se puede:** convertirlo en venta, que abre Cobrar ahí mismo, con los precios de R17.9, o «Llevar
a Vender» para cambiarle algo antes (R17.8); editarlo, si está
vigente, que lo abre en Vender y lo guarda con el mismo número (R17.13); borrarlo, si no está
convertido, con «Deshacer» (R17.14); mandarlo por WhatsApp o bajar su PDF (R17.11); empezar uno
nuevo, que lleva a Vender.

**Vacía:** dice que un presupuesto se arma en Vender y se guarda con «Guardar como presupuesto».

**Atajos de arranque (computadora, con «Atajos de teclado»):** una letra fija para el buscador; ↑ ↓ recorren y Enter abre; en el
presupuesto abierto, letras fijas para convertir y para mandar. En «Otras cosas» del presupuesto, editarlo,
bajar el PDF y borrarlo; en «Otras cosas» de la pantalla, el filtro por estado y empezar uno nuevo.

## 7. Vender → Pedidos de clientes

Los pedidos de clientes (R18). Necesita conexión.

**Muestra:** arriba, cuántos hay pendientes, cuántos llegaron (enteros o en parte) y cuántos están
sin retirar, que filtran al tocarlos; un buscador por nombre, teléfono o producto; y los pedidos,
en una sola lista ordenada por estado, sin un título por grupo, y dentro de cada estado del más viejo
al más nuevo (R18.11), cada uno
con sus renglones (producto o descripción, cantidad, y cuánto llegó y cuánto se retiró), nombre y
teléfono, día prometido, seña, estado y quién lo tomó (R18.3, R18.11). Los
que pasaron su día prometido sin llegar, marcados. De arranque no se ven los retirados ni los
cancelados.

**Se puede:**

- Tomar un pedido: uno o más renglones, cada uno con el producto (del buscador) o una descripción
  libre y su cantidad; nombre y teléfono (o un cliente guardado), día prometido opcional y seña opcional, que se cobra ahí mismo (R18.2, R18.4).
- Avisar por WhatsApp qué llegó, entero o en parte (R18.6).
- Convertir en venta lo que llegó, aunque falte el resto: abre Cobrar ahí mismo con la seña ya
  descontada, o «Llevar a Vender» para agregarle algo (R18.8).
- Cancelarlo, viendo antes que la seña queda como saldo a favor (R18.9).

**Vacía:** «No hay pedidos de clientes», con cómo tomar uno.

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para tomar un pedido y para el buscador; ↑ ↓ recorren y
Enter abre; en el pedido abierto, letras fijas para avisar y para convertir. Cancelarlo, en «Otras cosas»
del pedido; los filtros, en «Otras cosas» de la pantalla.

## 8. Negocio → Lo que no se vendió

Para quien tiene «Ver lo que no se vendió» (R19.4). Necesita conexión.

**Muestra:** arriba, el período elegido y el filtro por motivo, a la vista (R19.4); y los grupos,
por producto o descripción,
con cuántas veces se pidió, cuántas unidades, los motivos y el último precio mostrado, primero lo
que más se pidió. Al abrir un grupo, cada vez: cuándo, quién atendía, cantidad, precio y motivo.
«Actualizar», con la hora de lo que se ve.

**Se puede:** cambiar el período y el filtro; juntar dos grupos de descripción libre que son lo
mismo, con «Juntar con…», y separarlos; un grupo de un producto del catálogo no se junta (R19.4); pasar un producto a «para comprar», con «Encargar
compras»; lo ya pasado dice «En para comprar» (R19.5).

**Vacía:** «En este período no se anotó nada», con cómo se anota desde la venta.

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren y Enter abre un grupo; Alt + C pasa el elegido a «para
comprar», Alt + 5 a Alt + 8 eligen el motivo y Alt + P, con la letra del período, lo cambia
(R19.4). En «Otras cosas» de la pantalla, el período y el filtro por motivo, repetidos, y
actualizar; en «Otras cosas» de un grupo de descripción libre, «Juntar con…».

**Celular:** arriba, Hoy, Semana y Mes y la pastilla «Motivo», a la vista, que abre los motivos; el rango de fechas y
actualizar, en «Otras cosas» de la pantalla (R19.4).

## 9. Catálogo → Ítems libres

Para quien tiene «Cargar listas» (R2.9). Necesita conexión.

**Muestra:** los ítems libres vendidos que faltan revisar, del más nuevo al más viejo: descripción,
cantidad, precio, quién lo vendió y cuándo; con un filtro, los ya revisados, con a qué producto
corresponden.

**Se puede:** anotar a qué producto del catálogo corresponde, buscándolo, o marcarlo «Revisado»,
con «Deshacer»; y devolver uno ya revisado a la lista con «Volver a revisar» (R2.9).

**Vacía:** «No hay ítems libres para revisar».

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren, una letra fija busca el producto del elegido y otra lo
marca revisado. El filtro de los ya revisados, en «Otras cosas» de la pantalla; «Volver a revisar», en
«Otras cosas» de un ítem ya revisado.

## Lo que se agrega a otras pantallas

- **Catálogo (07):** armar y cambiar un combo, con sus componentes, sus cantidades y su descuento
  (R7.2); el combo en la búsqueda y en la ficha, con sus componentes y «Así se calcula» (R7.3); el
  aviso «sin precio» (R7.4); y en «Así se calcula», el costo en dólares y la cotización (R7.12).
- **Listas de precios (08):** la «lista propia», con la marca de servicio y su precio de venta
  (R7.6, R7.7); y en «Cómo cobra», si la lista viene en dólares (R7.11).
- **Administración (06):** los grupos «Vender» y «Factura» con los ajustes de R9.5 (las horas para
  vender sin conexión son las de Zócalo 06 · R11.1; la cotización y sus días son de 08 · R15); el CUIT y el certificado, solo para el Superadministrador (R10.13); y
  las anomalías de R9.4 en su pantalla.
- **Clientes (13):** desde la ficha, las ventas, los presupuestos y los pedidos del cliente, y su
  saldo a favor.
- **Números del negocio (14):** en el cierre de caja, los reintegros sin el tilde de «hecho»
  (R15.7).
