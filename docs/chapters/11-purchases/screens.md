# 11 · Compras: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista se puede cambiar sin tocar la lógica (constitución, «Cómo se trabaja»). Las reglas están
en [rules.md](rules.md); acá se nombran por su número.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md).

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (Zócalo 00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (Zócalo 13; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado.
- **Los estados de siempre:** cargando (Zócalo 00 · R7), sin conexión (gris con lo último que se vio y
  «Reintentar», R1.5; salvo recibir a mano, R11.1), sin permiso (Zócalo 00 · R1.8; Zócalo 02 · R7.7) y vacía (su título y la acción;
  la explicación en «?», Zócalo 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.6).
- **Lo que no se puede usar no se ve:** cada pantalla y cada acción aparecen solo para quien tiene
  su permiso (R1.2, R1.3). Los precios y los costos, solo con «Ver costos».

## 1. Depósito → Para comprar

Lo que hay que pedir, por proveedor (sección 3). La ve quien tiene «Encargar compras».

**Muestra:**

- Arriba, cuántos productos hay para comprar, de cuántos proveedores, y cuándo se calculó, con
  «Actualizar» (R3.8).
- Un grupo por proveedor, con su nombre, cuántos renglones tiene y, con «Ver costos», el costo
  estimado (R3.2). Lo que no tiene proveedor va en un grupo aparte, al final.
- En cada grupo, los renglones: el producto, cuánto hay (con «N apartados» o «sin contar»), su
  mínimo, por qué está («Stock bajo», «Pedido de Juan Pérez: 2», «No llevó: 3 veces»), cuánto ya
  está pedido, la cantidad sugerida, que ya lo descuenta (R3.3), a cuántas cajas redondea si «viene
  de a N» y, con «Ver costos», el costo (R3.4).
- Un buscador por producto o proveedor, y filtros por motivo: «Stock bajo», «Pedidos de clientes» y
  «No llevó».

**Se puede:**

- Cambiar la cantidad de un renglón (R3.3); una que no vale se rechaza en el lugar.
- Pasar un renglón a otro proveedor que lo venda, viendo el costo de cada uno (R3.5).
- Quitar un renglón que vino de «No llevó», con «Deshacer»; sale solo cuando entra en un pedido que
  se manda (R3.6).
- Tildar renglones de un proveedor y «Armar pedido»: lleva al pedido en borrador (pantalla 3)
  (R3.7). Vienen tildados los que tienen cantidad sugerida; uno con sugerida 0, porque ya está
  pedido, entra solo si se le escribe una cantidad.
- Abrir la ficha de un producto (07).

**Vacía:** dice que no hay nada para comprar, y que un producto aparece acá cuando baja de su
mínimo, cuando lo pide un cliente o cuando se lo pasa desde «No llevó».

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para el buscador y para «Armar pedido»; ↑ ↓ recorren los
renglones, la barra tilda, Enter lleva a la cantidad. En «Otras cosas» de cada renglón, pasarlo a otro
proveedor, quitarlo (el que vino de «No llevó») y abrir la ficha del producto; en «Otras cosas» de la
pantalla, «Actualizar» y los filtros por motivo.

## 2. Depósito → Pedidos a proveedores

Los pedidos a proveedores (R4.10). La ve quien tiene «Encargar compras»; quien tiene solo «Recibir
mercadería» llega a los que esperan mercadería desde «Recibir» (pantalla 4).

**Muestra:**

- Arriba, dos filtros chicos, cada uno con su cantidad: «Esperan mercadería» y «Atrasados». Filtran
  al tocarlos; tocar de nuevo saca el filtro. Se ven solo los que tienen algo (Zócalo 00 · R3.7).
- Los pedidos, del más nuevo al más viejo, cada uno con su proveedor, su estado (R4.6), su fecha,
  cuántos días lleva si espera mercadería, «Atrasado» si corresponde (R4.9), cuántos renglones
  tiene y cuántos llegaron.
- Filtros por estado, por proveedor y «Atrasados»; un buscador por proveedor o producto.

**Se puede:** armar un pedido de cero (pantalla 3) y abrir uno.

**Vacía:** dice que no hay pedidos, con «Armar pedido» y un acceso a «Para comprar».

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para armar un pedido y para el buscador; ↑ ↓ recorren los
pedidos; Enter abre el elegido. Los filtros, en «Otras cosas» de la pantalla.

## 3. El pedido

Un pedido, en cualquiera de sus estados. Se llega desde «Para comprar», desde «Pedidos a proveedores» o al armar
uno de cero.

**Muestra:**

- El proveedor, con su teléfono; el estado; quién lo armó y cuándo; quién lo mandó y cuándo; los días
  que lleva y «Atrasado» (R4.9); si se canceló o se cerró, quién, cuándo y el motivo.
- Los renglones: código del proveedor, descripción, cantidad (en cajas si «viene de a N», con − y +
  de a una caja y las unidades al lado, R4.3), para qué cliente
  es (R4.8) y, si ya se mandó, cuánto llegó y cuánto falta. Con «Ver costos», el costo de cada uno y
  el costo estimado del pedido.
- Las compras que se recibieron contra él, con un acceso a cada una.

**Se puede, con «Encargar compras»:**

- **En borrador:** elegir el proveedor (de cero), sumar productos que él vende buscando o
  escaneando, cambiar cantidades y quitar renglones; todo se guarda al cambiarlo, con «Deshacer»
  (R4.2). Borrar el borrador.
- **Mandarlo** por WhatsApp o en PDF (R4.4): antes se ve el texto tal como va a salir. Queda
  «Enviado», con «Deshacer» (R4.5). Un pedido ya enviado se puede volver a mandar.
- **Cancelarlo,** si está «Enviado», o **cerrarlo como incompleto,** si está «Recibido en parte», con
  un motivo opcional y «Deshacer» (R4.7).

**Se puede, con «Recibir mercadería»:** «Recibir» contra él, si espera mercadería (pantalla 5).

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para sumar un producto, para mandar por WhatsApp y para
recibir; ↑ ↓ recorren los renglones; Enter lleva a la cantidad. En «Otras cosas» de cada renglón,
quitarlo; en «Otras cosas» del pedido, el PDF, borrar el borrador, cancelarlo y cerrarlo como incompleto.

## 4. Depósito → Recibir

La entrada para recibir y las compras ya recibidas (R5.14). La ve quien tiene «Recibir mercadería» o
«Anular compras».

**Muestra:**

- Las recepciones a medio cargar, con quién las empezó y cuándo, para retomarlas o descartarlas
  (R5.12).
- Los pedidos que esperan mercadería, con su proveedor, sus días y lo que falta, para recibir contra
  uno (R5.1).
- Las compras recibidas, de la más nueva a la más vieja: proveedor, comprobante, fecha, quién la
  recibió y sus marcas (anulada, corregida, «Falta la factura», «Sin mandar»). Se busca por
  proveedor, número de comprobante o producto.

**Se puede:**

- «Recibir mercadería», sin pedido o contra uno (pantalla 5), con «Recibir mercadería».
- Abrir una compra (pantalla 6).

**Sin conexión,** en un dispositivo con «Trabajar sin conexión»: solo «Recibir mercadería» sin
pedido y a mano, y las recepciones propias sin mandar; lo demás, gris (sección 11).

**Vacía:** dice que todavía no se recibió nada, con «Recibir mercadería».

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para recibir y para el buscador; ↑ ↓ recorren; Enter abre.
En «Otras cosas» de una recepción a medio cargar, descartarla.

## 5. Recibir mercadería

Cargar lo que llegó y confirmarlo (secciones 5 a 7). También es la pantalla con la que se corrige
una compra (R10.5), con lo que había ya cargado.

**El recorrido,** en este orden en los dos (R5.13): en el celular, seis pasos, uno por pantalla; en la computadora, en una sola pantalla que se baja, con el resumen siempre a la vista:

1. **La foto** (sección 7): «Sacar foto» en el celular, con la cámara o la galería; en la
   computadora, «Sacar con el celular» o subirla como archivo, también sin el celular vinculado
   (R7.3); en los dos, el PDF. Se pueden sumar
   fotos del mismo comprobante. Mientras lee se ve el avance, con «Cancelar». Si no se puede usar
   (tope del mes, sin clave, sin conexión, no se pudo leer), dice por qué y se sigue a mano (R7.8).
   Se puede seguir sin foto.
2. **De quién es:** el proveedor sale de la foto (R7.4) o del pedido; si no hay foto, o la foto no
   lo reconoce, se elige de la lista con un buscador. Si tiene pedidos que esperan mercadería, se
   ofrecen. Si no existe, se lo da de alta ahí mismo escribiendo su nombre; el que ya existe se
   rechaza en el lugar (R5.1).
3. **El comprobante:** factura (A, B o C), remito o «sin comprobante»; el número; la fecha; el plazo
   de pago, que viene de la ficha del proveedor; y, con «Ver costos» o «Ver la deuda con
   proveedores», el neto, el IVA por tasa, «Otros impuestos y percepciones», el descuento al pie y
   el total (sección 6). El número repetido se rechaza en el lugar, diciendo qué compra lo tiene
   (R6.2).
4. **Los renglones,** uno por vez en el celular: el producto, lo pedido y lo que falta (si es contra
   un pedido), cuánto llegó (si «viene de a N», arranca en cajas, con − y + de a una caja y las
   unidades al lado, y se pasa a unidades si no llegaron cajas enteras, R5.4), cuánto llegó roto, su sector o
   «Sin sector» y, con «Ver costos», el precio. Cada renglón muestra sus marcas: «no pedido»,
   «revisalo», «sin producto», «elegí el producto», «para Juan Pérez» y, con «Ver costos», el precio
   distinto al de la lista, con los dos números (R2.3); si hay descuento al pie, también el precio
   con el descuento repartido (R2.7).
5. **Escanear lo que llegó:** cada lectura lleva al renglón de ese producto o lo suma (R5.13).
6. **Confirmar:** un resumen con cuántos productos se reciben, cuántos van a «Fallados», cuántos
   quedan «sin producto», lo que falta del pedido, cuánto suma a la deuda si es una factura y, si el
   total no da, la diferencia (R6.4). El botón dice lo que va a pasar, en los dos: «Recibir · suma
   $ X a la deuda» (R5.11). Sin ninguna cantidad mayor que 0 ni un renglón «sin producto», no se
   confirma y dice por qué (R5.16). Con un renglón sin producto elegido, tampoco: el renglón dice
   «Elegí el producto o dejalo sin producto» (R7.4).

**Se puede:**

- Sumar un renglón buscando o escaneando; sumar uno «sin producto», con su descripción (R2.4), y
  decir de qué pedido de cliente por descripción es, si es de uno (R5.15); quitar un renglón.
- En un renglón que la foto no reconoció, elegir el producto o dejarlo «sin producto» (R7.4).
- Elegirle un sector a un producto que no tiene, con un toque y sin otro permiso (R5.10).
- Salir sin confirmar: queda a medio cargar (R5.12). Descartarla.
- Después de confirmar: avisarles por WhatsApp, con un toque, a los clientes a los que les llegó
  algo de su pedido (R5.9), y volver a «Recibir».

**Si falla al confirmar:** dice por qué, no se movió nada y lo cargado sigue ahí, con «Reintentar».

**Sin conexión:** sin la foto y sin pedido; al confirmar dice que quedó guardada en el dispositivo
y que sale sola al volver la conexión (R11.2).

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para la foto, para sumar un renglón, para sumar uno «sin
producto», para escanear (Alt + E) y para confirmar; ↑ ↓ recorren los renglones; Enter pasa de la
cantidad al renglón siguiente. En «Otras cosas» de cada renglón, quitarlo, elegir el producto o dejarlo
«sin producto», el pedido de cliente al que va y el sector; en «Otras cosas» de la pantalla,
descartarla.

## 6. La compra

Una compra ya recibida. Se llega desde «Recibir», desde un pedido o desde la factura en un
proveedor.

**Muestra:**

- El proveedor, el comprobante con sus datos, el plazo y el vencimiento; quién la recibió y cuándo;
  de qué pedido es; si está anulada, quién, cuándo y el motivo; si se corrigió, quién y cuándo, y
  «Ver lo que había», que muestra la versión anterior debajo de la actual: se levanta la actual
  para verla (R10.5).
- Los renglones: producto, cantidad, lo roto, las marcas («no pedido», «sin producto») y, con «Ver
  costos», el precio y el aviso de precio distinto al de la lista.
- Con «Ver la deuda con proveedores»: lo que debe su factura, lo pagado y sus pagos y notas de
  crédito.
- «Falta la factura», si se recibió con remito (R6.5).

**Se puede:**

- **Unirle la factura,** con «Recibir mercadería», si se recibió con remito: se cargan sus datos, a
  mano o con la foto, se tildan las otras compras con remito de ese proveedor que la misma factura
  cubre, y se ven las diferencias con lo recibido en todas (R6.5).
- **Unir un renglón «sin producto» a su producto,** con «Recibir mercadería» (R2.5).
- **Corregirla,** con «Recibir mercadería» (pantalla 5): antes de confirmar se ve lo que cambia en
  el stock y en la deuda (R10.6).
- **Anularla,** con «Anular compras», con un motivo opcional: el botón dice lo que va a pasar
  (R10.1).

## 7. Negocio → Proveedores

La deuda con los proveedores (sección 8). La ve cualquiera con sesión: sin «Ver la deuda con
proveedores» se ven los proveedores con sus datos de contacto y los importes tapados, pero con
«Vencido», «A favor» y las fechas de vencimiento a la vista (R1.3).

**Muestra:**

- Arriba, el total que se debe, cuánto está vencido y cuánto hay de saldo a favor; lo vencido
  filtra al tocarlo.
- Los proveedores, cada uno con lo que se le debe, lo vencido marcado, su próximo vencimiento y su
  saldo a favor. Se ordenan por el vencimiento más cercano; un buscador filtra mientras se escribe.
- Una vista «Facturas»: todas las que deben algo, de todos los proveedores, ordenadas por
  vencimiento, con lo vencido marcado (R8.8).

**Se puede:**

- Abrir un proveedor (pantalla 8).
- Bajar la planilla para el contador, eligiendo el período (R6.7).

**Vacía:** dice que no se le debe nada a nadie.

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para el buscador y para «Facturas»; ↑ ↓ recorren; Enter
abre. La planilla para el contador, en «Otras cosas» de la pantalla.

## 8. El proveedor: deuda, facturas y pagos

Lo que se le debe y se le pagó a un proveedor. Sus datos, cómo cobra y sus listas están en Catálogo
→ Listas (08).

**Muestra:**

- Sus datos de contacto y su plazo de pago (R8.2).
- Lo que se le debe y lo vencido o, si no se le debe nada, su saldo a favor, con de dónde sale en una
  línea corta y el detalle en su «?» (R8.10).
- **Facturas:** cada una con su tipo, su número, su fecha, su total, lo pagado, lo que falta y su
  vencimiento, con «Vencida» si corresponde; primero las que deben, por vencimiento. Las compras
  con remito y sin factura, aparte, con «Falta la factura». Cada una lleva a su compra (pantalla 6).
- **Pagos y notas de crédito:** del más nuevo al más viejo, con su fecha, su importe, su medio, el
  descuento por pronto pago si lo tuvo, a qué facturas se aplicó, lo que quedó como saldo a favor y
  quién lo anotó. Los anulados siguen a la vista, marcados, con quién los anuló y por qué.

**Se puede:**

- **Anotar un pago,** con «Registrar pagos a proveedores»: la fecha (de arranque, hoy), el importe,
  el medio, el descuento por pronto pago y una nota; las facturas se tildan o, sin tildar ninguna,
  va a las más viejas, y se ve cómo queda cada una antes de confirmar (R8.4 a R8.7). Si es en
  efectivo, dice que sale de la caja; si es más de lo que se debe, cuánto queda como saldo a favor.
  Al confirmar, «Deshacer» (R8.11).
- **Cargar una nota de crédito,** con el mismo permiso, a mano o con la foto; si es por fallados, se
  eligen de la lista de fallados abiertos de ese proveedor, con cuántas unidades de cada uno
  (sección 9).
- **Anular un pago o una nota de crédito,** con el mismo permiso y un motivo obligatorio: antes de
  confirmar se ve qué facturas vuelven a deber, qué fallados se reabren y, si el pago fue en efectivo,
  qué pasa en la caja (R8.11, R8.12, R9.5). Si su saldo a favor ya se usó, no se puede y dice en qué
  factura (R8.13).
- **Cambiar el plazo de pago,** con «Administrar proveedores», con «Deshacer» (R8.2).

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para anotar un pago, para la nota de crédito y para cada
parte; ↑ ↓ recorren; Enter abre la compra de la factura elegida. En «Otras cosas» de cada pago o nota de
crédito, anularlo; en «Otras cosas» de la ficha, cambiar el plazo de pago.

## Lo que se agrega a otras pantallas

- **Administración** ([capítulo 06](../06-administration/screens.md)): los días para «Atrasado»
  (R4.9), el tope de la diferencia del total (R6.4) y los topes de la foto (R7.3); en la pantalla de
  anomalías, las de este capítulo (R12.2).
- **La ficha del producto** (07): «viene de a N» (R4.3).
- **La ficha del proveedor** (08): el plazo de pago (R8.2) y el CUIT, que también llega leído de la
  foto (R7.4).
- **«Cómo va el negocio»** (14): la deuda con proveedores y, aparte, el saldo a favor, con «Ver la
  deuda con proveedores» (R1.2).
- **Depósito → Fallados** (09): lo que llega roto (R5.7) y lo que cierra una nota de crédito (R9.3).
- **«Sacar N»** (09): el motivo «Devolución al proveedor» (R9.4).
- **Pedidos de clientes** (10): lo que llega para un pedido, también el tomado por descripción
  (R5.9, R5.15).
- **La caja** (14): «Pago a proveedor» (R8.6) y el «Ajuste de caja» de un pago anulado después del
  cierre (R8.12).
