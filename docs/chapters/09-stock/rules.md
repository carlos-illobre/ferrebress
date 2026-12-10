# 09 · Stock: reglas

Cuánto hay de cada producto, qué lo mueve, cómo se corrige a mano, lo fallado y la anomalía de lo que
se vendió sin estar inventariado. El stock acompaña al mostrador y nunca lo frena: una venta se cobra
aunque el sistema diga que no hay.

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que no está acá, y por qué:**

- **El stock no frena ninguna venta:** lo que dice el sistema puede estar mal y el cliente está
  adelante. La diferencia se anota y se mira después (R4.2, R7).
- **No hay stock negativo:** lo que se vende de más deja el stock en 0 y va a las anomalías. Un
  número negativo no dice nada del estante.
- **No hay stock por sector ni por depósito:** el stock es uno solo por producto. El sector dice
  dónde buscarlo (16), no cuánto hay en cada lugar.
- **No se guarda el stock de cada día:** la base tiene solo el de hoy (constitución, V). Cómo llegó
  a ese número se lee en la historia (R10).
- **No hay avisos que lleguen solos** cuando un producto queda con stock bajo: se ve con su filtro
  y su número (R8).
- **Los presupuestos no reservan stock** (10): reservar para algo que puede no venderse deja
  mercadería parada.
- **Una venta de $ 0 no es la forma de regalar o de sacar mercadería** (10): se hace con «Sacar N» y
  su motivo (R5.2).
- **Cuánto vale el stock en pesos** está en «Cómo va el negocio» (14); acá, solo cantidades.
- **Cuánto pedir y a quién** es de Compras (11); **los sectores y contar,** de Conteos (16).

## 1. La pantalla y los permisos

- **R1.1** **Depósito → Stock**, en el celular y en la computadora, con las mismas reglas: la lista
  de los productos con su cantidad (R3). Lo fallado está en **Depósito → Fallados** (R6). Lo demás
  del stock se ve donde está el producto: al vender (10) y en el Catálogo y su ficha (07).
- **R1.2** **El stock lo ve cualquiera con sesión,** como los precios de venta (07 · R4.1): la
  cantidad, las marcas, el sector, el mínimo, la historia del stock y la lista de fallados. No se ve
  ningún costo.
- **R1.3** **Un permiso,** en el grupo «Depósito»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Ajustar stock | Corregir el stock a mano con «Hay N» y «Sacar N», deshacerlo, cerrar un fallado, entero o en parte, o cambiarle el proveedor, y cerrar un conteo (16) |

  Como todo permiso nuevo, se le suma solo al rol Administrador (Zócalo 02 · R7.4).
- **R1.4** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada, diciendo
  qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo qué (Zócalo 05 · R1.2).
  Lo que no se puede usar no aparece (Zócalo 02 · R7.7).
- **R1.5** **Ajustar necesita conexión,** como cerrar un fallado y cambiar un mínimo. Sin conexión
  se ve el último stock conocido, en gris, con la hora en que se vio y «Reintentar». En el
  dispositivo que habilitó trabajar sin conexión, la copia del catálogo trae el stock del momento en
  que se bajó y dice de cuándo es (15).
- **R1.6** **Con el celular y la computadora vinculados,** las pantallas se espejan como cualquiera
  (Zócalo 03 · R6): la lista, sus filtros, el producto abierto y lo que se está escribiendo en un ajuste.
- **R1.7** **Un ajuste se guarda al confirmarlo,** sin ventana de confirmación, con «Deshacer»
  durante 5 segundos, como cualquier cambio de un dato del producto (07 · R1.4).

## 2. Cómo arranca: «sin contar»

- **R2.1** **Todo producto arranca «sin contar»:** todavía nadie dijo cuánto hay. No es lo mismo
  que 0. Se muestra con la marca «sin contar» en lugar de la cantidad.
- **R2.2** **Pasa a tener un número** con su primer conteo cerrado (16) o con su primer «Hay N»
  (R5.1). Desde ahí tiene siempre un número, salvo lo que dice R9.
- **R2.3** **Vender un producto «sin contar» no avisa que no alcanza ni genera la anomalía «no
  inventariado»** (R7): no se sabe cuánto había. Sigue «sin contar».
- **R2.4** **Una compra que trae un producto «sin contar»** (11) no le pone un número: sigue «sin
  contar» y muestra cuánto entró y desde cuándo («sin contar · entraron 24 desde el 3/5»). Varias
  compras suman en ese número, y la fecha es la de la primera. Anular una de esas compras resta de
  lo que había entrado (11 · R10.2).
- **R2.5** **Al contarlo, lo contado es su stock** y lo que había entrado se olvida (16).
- **R2.6** **Un producto «sin contar» no entra en «stock bajo»** (R8) ni en lo que vale el stock
  (14), que dice cuántos productos quedan afuera.

## 3. Qué se ve

- **R3.1** **La cantidad va siempre con su unidad** (00 · R8.3): «12 un.», «3,25 kg», «4,5 m»,
  «0,5 L». Por unidad, enteras; en kg, hasta dos decimales; en m y L, hasta uno (07 y 10). Nunca es
  negativa.
- **R3.2** **Las marcas,** al lado de la cantidad, cuando valen:
  - «sin contar» (R2), en lugar de la cantidad;
  - «N apartados»: lo que está guardado para pedidos de clientes (10);
  - «stock bajo»: lo que no está apartado está por debajo de su mínimo (R8.2).
- **R3.3** **Dónde se ve:** en cada resultado de la búsqueda al vender y en el Catálogo, en el
  renglón de la venta, en la ficha del producto (07 · R9.1) y en Depósito → Stock.
- **R3.4** **El aviso de que no alcanza,** al vender (10 · R2.5), cuenta solo el stock libre, lo que
  no está apartado: con 5 en stock y 2 apartados, pedir 4 avisa que hay 3 libres. Avisa y no frena
  (R4.2).
- **R3.5** **El sector** del producto («Pasillo 2 · Estante 4»), si tiene, se ve en la ficha
  (07 · R9.4) y al venderlo. Los sectores, y cómo se le pone uno a un producto, son de Conteos (16).
- **R3.6** **Depósito → Stock** muestra los productos con su descripción, su marca, su código, su
  cantidad con las marcas y su sector, agrupados por sector, que es como se recorre el depósito: los
  sectores, en el orden de su lista (16 · R2.2), y dentro de cada uno, los productos en orden
  alfabético. Los productos sin sector van al final, en un grupo «Sin sector». Se busca mientras se escribe, con las
  reglas de la búsqueda del catálogo (07 · R3), o escaneando el código (Zócalo 03 · R9). Se baja de a
  partes. Al abrir un producto, en la computadora su tarjeta de stock (lo de la ficha que es del
  depósito: cantidad, sector, «Hay N», «Sacar N» e historia) se ve al costado de la lista, con
  la pantalla dividida como en Productos (07 · pantalla 1): la lista sigue a la vista, sin taparla, y
  la tarjeta tiene un enlace a la ficha completa; en el celular, la ficha ocupa la pantalla.
- **R3.7** **Los filtros de la lista,** que se combinan entre sí y con lo buscado: «Stock bajo»,
  «Sin contar», «Con apartados» y «Dados de baja con stock» (R9.2). Cada uno dice cuántos productos
  tiene. Se filtra además por sector y por «Sin sector» (16 · R3.4).
- **R3.8** **Lo que no tiene stock:** los servicios y los ítems libres (10) no tienen cantidad ni
  marcas, y no están en la lista. Un combo no tiene stock propio: el que cuenta es el de sus
  componentes (R4.4). Qué es cada uno lo dice el Catálogo (07 · R9.6 y R9.7).

## 4. Lo que mueve el stock

- **R4.1** **El stock de un producto cambia solo por:** una venta y lo que le pasa después
  (corrección, anulación, cambio, devolución) (10); una compra, su corrección o su anulación (11);
  un ajuste a mano (R5); el cierre de un conteo (16); el cierre de un fallado como «Lo cambió el
  proveedor» (R6.4); y unir o separar duplicados (R9.3). Nada más lo toca.
- **R4.2** **La venta nunca se frena por stock.** Vender descuenta lo vendido. Si se vende más de lo
  que hay, el stock queda en 0 y lo que faltó va a la anomalía «no inventariado» (R7). Con 3 en
  stock, vender 5 deja 0 y anota 2.
- **R4.3** **No mueven stock:** el ítem libre, los servicios y los presupuestos (10).
- **R4.4** **Un combo** descuenta de cada componente su cantidad por la cantidad de combos vendidos
  (10). Cada componente sigue las reglas de cualquier producto: si de uno no alcanza, queda en 0 y
  lo que faltó va a su anomalía.
- **R4.5** **Lo devuelto o cambiado vuelve al stock,** salvo que esté fallado: lo fallado va a
  «Fallados» (R6) y no suma (10 · R15.4).
- **R4.6** **Anular una venta** devuelve al stock lo que esa venta había descontado, y no más: si
  había vendido 5 con 3 en stock, vuelven 3 (R7.5). Corregir una venta mueve el stock por la
  diferencia, con la misma regla.
- **R4.7** **Una compra suma** lo recibido, en la unidad de venta (11). Lo que llega roto no suma:
  va a «Fallados» (R6.1). Anular una compra resta lo que había sumado; si no alcanza, el stock queda
  en 0 y va a las anomalías de Compras (11).
- **R4.8** **Lo apartado para un pedido de un cliente** (10) sigue siendo parte del stock: se puede
  vender o ajustar igual, con un aviso que dice cuántos hay apartados. Si después de la venta o del
  ajuste no queda lo apartado, el pedido vuelve a «Pendiente», o a «Llegó en parte» si le queda
  apartado otro producto; si lo apartado es de varios pedidos, lo pierde primero el más nuevo
  (10 · R18.7). Cuándo se aparta y para qué pedido lo dicen Compras (11 · R5.9) y Vender
  (10 · R18.6).
- **R4.9** **Lo hecho sin conexión** (una venta, una recepción; 15) mueve el stock cuando llega al
  servidor, sobre el stock de ese momento y con estas mismas reglas.
- **R4.10** **Dos movimientos a la vez sobre el mismo producto** se aplican los dos, uno después del
  otro: ninguno pisa al otro. Con 10 en stock, dos ventas de 3 al mismo tiempo dejan 4.

## 5. Corregir el stock a mano

- **R5.1** **«Hay N»,** en la ficha del producto, es la acción principal de su parte de stock
  (Zócalo 00 · R1.12): se dice cuántas hay y el sistema calcula la
  diferencia. Antes de confirmar se ve la cuenta («Había 12, hay 9: se restan 3»). Vale para un
  producto «sin contar», que pasa a tener ese número (R2.2), y vale 0. No cuenta como un conteo
  para «Para contar» (16 · R7.3).
- **R5.2** **«Sacar N»,** en la ficha: resta N, para una rotura, un regalo, el uso del local o una
  devolución al proveedor. Antes de confirmar se ve cuánto queda. N es mayor que 0 y no puede ser
  más de lo que hay: se rechaza, se dice en el lugar cuántas hay y se ofrece «Hay N», que es la
  forma de decir que hay otra cantidad. En un producto «sin contar» se anota lo sacado y el producto
  sigue «sin contar».
- **R5.3** **Las cantidades** se escriben con los decimales de la unidad del producto (R3.1). Una
  que no vale (un texto, un negativo, decimales de más) no se guarda y se dice en el lugar por qué.
- **R5.4** **El motivo** se elige de una lista, y es obligatorio:

  | Motivo | En «Hay N» | En «Sacar N» |
  |---|---|---|
  | Conté y hay otra cantidad | Sí, de arranque | No |
  | Rotura | Sí | Sí |
  | Robo o pérdida | Sí | Sí |
  | Uso del local | Sí | Sí |
  | Regalo | Sí | Sí |
  | Fallado | No | Sí |
  | Devolución al proveedor | No | Sí |
  | Otro | Sí | Sí |

  «Fallado» va solo con «Sacar N», porque hay que decir cuántos son: lo sacado va a «Fallados»
  (R6.1). «Devolución al proveedor» es para la mercadería sana que se le devuelve: sale del stock y
  no va a «Fallados»; si el proveedor la acredita, su nota de crédito se carga en Compras
  (11 · R9.4).
- **R5.5** **La nota** es opcional, salvo con «Otro», que la pide: sin nota no se guarda y se dice
  por qué.
- **R5.6** **Un «Hay N» con la misma cantidad que ya figura** no cambia el stock, pero queda anotado
  como revisado, con quién y cuándo, y cierra la anomalía «no inventariado» del producto (R7.3).
- **R5.7** **Ajusta quien tiene «Ajustar stock»** (R1.3). Sin el permiso, «Hay N» y «Sacar N» no
  aparecen.
- **R5.8** **Un ajuste grande** se guarda igual y además va a las anomalías (R10.4). Es grande el que
  cambia el stock en más del porcentaje **y** en más de la cantidad que fija un Administrador (06 · R17.1);
  de arranque, más del 50 % de lo que había y más de 10, en la unidad del producto. Tienen que
  pasarse las dos: de 2 a 0 es el 100 % pero son 2, y no es grande; de 500 a 480 son 20 pero es el
  4 %, y tampoco. Si había 0, alcanza con la cantidad. El primer número de un producto «sin contar»
  nunca es un ajuste grande: no hay con qué comparar. Antes de confirmar, la cuenta lo avisa
  («Es un cambio grande: queda anotado para revisar»), sin frenar.
- **R5.9** **Con apartados** (R4.8): si el ajuste deja menos que lo apartado, antes de confirmar se
  dice cuántos hay apartados y que el pedido vuelve a «Pendiente» o a «Llegó en parte» (10 · R18.7).
- **R5.10** **Se deshace con «Deshacer»,** durante 5 segundos (R1.7): el stock vuelve a lo que el
  ajuste había cambiado, sin perder lo que se vendió o entró en el medio, y vuelve también todo lo
  que el ajuste había causado (el fallado, la anomalía de ajuste grande, la anomalía «no
  inventariado» que había cerrado, el pedido que había pasado a «Pendiente»). Pasados los 5
  segundos, se corrige con otro ajuste.
- **R5.11** **Si dos personas ajustan el mismo producto a la vez con «Hay N»,** la segunda no pisa a
  la primera: su ajuste no se guarda y ve «Lo cambió otra persona recién: ahora hay <cantidad>»,
  para que decida de nuevo (como 07 · R1.5). Una venta o una compra en el medio no rechaza el
  ajuste: «Hay N» dice cuántas hay en ese momento.
- **R5.12** **«Hay N» y «Sacar N» son los mismos en toda la aplicación,** se abran desde donde se
  abran (la ficha del producto, una anomalía), y llevan textos cortos en la computadora y
  en el celular, con lo que explica en su ayuda «?» (Zócalo 00 · R3.2).

## 6. Fallados

- **R6.1** **Lo fallado no vuelve al stock ni se vende:** queda en la lista «Fallados», para
  reclamarle al proveedor. Llega ahí:
  - lo que devuelve un cliente como fallado (10 · R15.4);
  - lo que se encuentra fallado en el estante, con «Sacar N» y el motivo «Fallado» (R5.4), que
    además lo resta del stock;
  - lo que llega roto en una compra (11 · R5.7), que nunca sumó.
- **R6.2** **De cada fallado se guarda:** el producto, la cantidad, de dónde salió (la venta, el
  ajuste o la compra, con un enlace), quién lo anotó y cuándo, la nota si la tiene, y su proveedor.
  El proveedor es el de la compra, si llegó roto; si no, el proveedor en uso del producto
  (07 · R10), que se puede cambiar por otro de los proveedores de ese producto.
- **R6.3** **Depósito → Fallados** muestra los abiertos, agrupados por proveedor, del más viejo al
  más nuevo, con cuántos hay de cada proveedor. Los cerrados se ven con un filtro. Se busca por
  producto o por proveedor. La ve cualquiera con sesión (R1.2).
- **R6.4** **Un fallado se cierra de tres formas,** con «Ajustar stock»:
  - **«Lo cambió el proveedor»:** lo nuevo entra al stock, como una compra (R4.7, R2.4).
  - **«Lo pagó el proveedor»:** con su nota de crédito, que se carga en Compras (11). No mueve stock.
    Cargar en Compras una nota de crédito por un fallado lo cierra así (11 · R9.3). Mientras la
    aplicación no tenga Compras, esta forma no aparece.
  - **«Se descartó»:** no mueve stock.

  Queda quién lo cerró, cuándo y cómo, con una nota opcional.
- **R6.5** **Cerrarlo se deshace con «Deshacer»,** durante 5 segundos; después, un fallado cerrado no
  se vuelve a abrir, salvo lo que dice R6.9.
- **R6.6** **No se factura ni se cobra nada desde acá:** lo que el proveedor debe o paga está en
  Compras (11).
- **R6.7** **Se puede cerrar una parte:** al cerrar se dice cuántas unidades, de arranque todas;
  tiene que ser más que 0 y no más que las que quedan abiertas, con los decimales de la unidad
  (R3.1). Con 3 fallados de los que el proveedor cambia 2, se cierran 2 como «Lo cambió el
  proveedor» y queda 1 abierto. Cada cierre queda con su cantidad, su forma, quién y cuándo (R6.4),
  y el fallado sigue entre los abiertos mientras le queden unidades. Lo que queda se cierra después,
  de la misma forma o de otra.
- **R6.8** **Anular la compra que lo trajo roto** (11 · R10.2) quita lo que de ese fallado sigue
  abierto; lo ya cerrado queda como está.
- **R6.9** **Anular la nota de crédito que lo había cerrado** (11 · R9.5) lo reabre: las unidades
  que esa nota cerró como «Lo pagó el proveedor» vuelven a estar abiertas, con su proveedor y su
  origen. No mueve stock. Es la única forma de reabrir un fallado.

## 7. La anomalía «no inventariado»

- **R7.1** **Se genera sola** cuando una venta lleva más de lo que hay (R4.2): anota el producto,
  cuántas unidades faltaron y la venta. Un producto «sin contar» (R2.3), un servicio y un ítem libre
  nunca la generan.
- **R7.2** **Una sola anomalía abierta por producto,** que va sumando las unidades y las ventas:
  tres ventas sin stock del mismo producto son una anomalía con sus tres ventas, no tres.
- **R7.3** **Se cierra sola** cuando el producto se cuenta (16) o se le hace un «Hay N» (R5.1): ya
  alguien miró cuánto hay.
- **R7.4** **Desde la anomalía** (Zócalo 06 · R9) se abre el «Hay N» de ese producto con un toque, para
  quien tiene «Ajustar stock»; o se la marca «Revisada» con una nota, con «Revisar las anomalías»
  (Zócalo 06 · R9.3). Si después de revisada el producto se vuelve a vender sin stock, se abre una nueva.
- **R7.5** **Anular una venta que la había generado** devuelve al stock solo lo que la venta había
  descontado (R4.6), y la anomalía resta las unidades de esa venta. Si queda en cero, se cierra
  sola. Corregir la venta hace lo mismo por la diferencia.
- **R7.6** **Una devolución o un cambio** no tocan la anomalía: lo que vuelve es mercadería que
  está, y suma al stock (R4.5).

## 8. Stock bajo

- **R8.1** **Cada producto puede tener un mínimo,** opcional, cargado a mano en la ficha
  (07 · R9.5), con los decimales de su unidad y mayor que 0. Lo carga quien tiene «Cambiar los datos
  de un producto» (07 · R4.3), y se guarda al cambiarlo, con «Deshacer» (07 · R1.4). Vaciarlo lo
  saca. En la ficha, el mínimo y el sector (16) van juntos, plegados en «Sector y mínimo», con los
  dos valores en su resumen; se abre para cambiarlos.
- **R8.2** **Con el stock libre por debajo del mínimo,** el producto lleva la marca «stock bajo».
  El stock libre es lo que hay menos lo apartado para pedidos de clientes (R3.4): lo apartado ya
  tiene dueño y no sirve para el mostrador. Con mínimo 5, un producto con 6 y 2 apartados tiene 4
  libres y lleva la marca. Con el libre igual al mínimo, no. Sin mínimo, o «sin contar» (R2.6),
  nunca.
- **R8.3** **Se ve** con el filtro «Stock bajo» de la lista y con un número en Depósito, en el menú,
  que dice cuántos productos están con stock bajo; sin ninguno, no hay número. El número llega con
  los pedidos que la aplicación ya hace, sin aviso en vivo (constitución, III).
- **R8.4** **Cuánto pedir** lo sugiere Compras, en «Para comprar» (11 · R3), que toma de acá los
  productos con stock bajo.
- **R8.5** **Un producto dado de baja no lleva «stock bajo»:** ya no se repone.

## 9. Productos que cambian

- **R9.1** **Cambiarle la unidad a un producto con stock** (07 · R1.4) lo deja «sin contar»: 12
  unidades no son 12 kilos. Antes de guardar se avisa, y si tenía apartados, también cuántos. Con
  «Deshacer» vuelve la unidad y el stock que tenía. La unidad se cambia aunque haya algo abierto con
  ese producto: los pedidos a proveedores, los pedidos de clientes y los conteos abiertos conservan
  su cantidad, sin convertirla, marcada «en la unidad anterior» para que alguien la corrija.
- **R9.2** **Un producto dado de baja con stock** (08 · R7.4) sigue apareciendo al buscar y se sigue
  vendiendo, con su último precio y un aviso (10). Está en el filtro «Dados de baja con stock». Al
  llegar a 0 deja de aparecer al buscar (07 · R9.2). **Uno dado de baja y «sin contar»** no aparece
  al buscar: nadie dijo que haya. La excepción es el que recibió compras (R2.4): tiene mercadería
  que entró, así que sigue apareciendo y está en el mismo filtro, con lo que entró.
- **R9.3** **Unir dos duplicados** (07 · R12) suma el stock en el producto que queda. Si alguno
  estaba «sin contar», el unido queda «sin contar» y muestra el número que tenía el otro, como lo
  que entró (R2.4). **Separarlos** (07 · R13) pide cuánto se lleva el que sale: lo que no se dice
  queda «sin contar». El que sale no hereda el mínimo. **Al unir, el mínimo** es el del principal; si
  no tiene, el del otro, como el sector (07 · R12.6).
- **R9.4** **Cuando un artículo pasa a otro proveedor,** el stock no pasa solo: el producto viejo
  queda dado de baja con su stock (R9.2), y el stock pasa al unirlos como duplicados (R9.3).
- **R9.5** **Un producto dado de baja que vuelve** con una lista posterior (08 · R7.5) vuelve con el
  stock que tenía.

## 10. La historia, Quién hizo qué y las anomalías

- **R10.1** **Cada cambio de stock va a Quién hizo qué** (Zócalo 05 · R1.1), con el producto, el antes y el
  después, quién y cuándo, lo que lo causó (venta, compra, ajuste, devolución, anulación, conteo,
  fallado) y, si es un ajuste, su motivo y su nota. Lo de una venta, una compra o un conteo va dentro
  de la acción de esa venta, esa compra o ese conteo, no como una acción aparte por producto.
- **R10.2** **«Historia del stock»,** en la ficha del producto (es el filtro «Stock» de su historia,
  07): cada cambio, del más nuevo al más viejo, con cuánto había, cuánto quedó, quién lo hizo,
  cuándo, por qué, y un enlace a la venta, la compra o el conteo. La ve quien ve el stock (R1.2),
  aunque no tenga «Ver quién hizo qué». Se baja de a partes y necesita conexión.
- **R10.3** **También van a Quién hizo qué:** deshacer un ajuste; anotar, cambiarle el proveedor y
  cerrar un fallado, con cuántas unidades y de qué forma; y cambiar el mínimo de un producto, con el
  valor anterior y el nuevo.
- **R10.4** **Las anomalías de este capítulo** (Zócalo 06 · R9):
  - **«No inventariado»** (R7): una abierta por producto, con las unidades y las ventas. Se cierra
    sola al contar el producto o con un «Hay N», o cuando anular sus ventas la deja en cero.
  - **«Ajuste grande»** (R5.8): una por ajuste, con el producto, el antes y el después, el motivo,
    la nota y quién lo hizo. La cierra una persona, marcándola «Revisada»; se cierra sola solo si
    el ajuste se deshace. Las diferencias grandes de un conteo van a las anomalías con este mismo
    tope (16).

  Un «Hay N» o un conteo del producto cierran además la anomalía «La anulación dejó el stock en 0»,
  que es de Compras (11 · R12.2).
- **R10.5** **Los números de este capítulo que fija un Administrador** (06 · R17.1; constitución, XIII): el
  porcentaje y la cantidad del ajuste grande (R5.8), de arranque 50 % y 10. Valen desde el ajuste
  siguiente.

## 11. Lo que ve cada rol

- **R11.1** **Este capítulo lo tiene cualquiera que use Stock,** entero, con sus permisos.
- **R11.2** **Quien no tiene el permiso «Conteos» (16; 02 · R9.2)** no cuenta: un producto «sin contar» le pasa a tener un número solo con una corrección a mano (R5). Los sectores existen igual y los ve cualquiera (16 · R3.3).
- **R11.3** **Un combo vendido descuenta sus componentes siempre,** lo venda quien lo venda (02 · R9.3); quien no tiene «Productos propios y combos» no ve los combos (10 · R20.4).
- **R11.4** **Quien no tiene «Atajos de teclado»** (Zócalo 13; 02 · R9.2) hace todo con el mouse. Con ella, las teclas de
  cada pantalla son sus atajos de arranque ([pantallas](screens.md)).

## Escenarios

### La pantalla y los permisos

- **E01** **Dado** una persona con sesión y sin «Ajustar stock», **cuando** abre Depósito → Stock y
  la ficha de un producto, **entonces** ve la cantidad, las marcas, el sector, el mínimo y la
  historia del stock, y no ve «Hay N» ni «Sacar N».
- **E02** **Dado** una persona sin «Ajustar stock», **cuando** le manda al servidor un ajuste por
  fuera de la pantalla, **entonces** el servidor lo rechaza diciendo qué permiso falta, el stock no
  cambia y queda el intento rechazado en Quién hizo qué.
- **E03** **Dado** alguien sin sesión, **cuando** pide el stock de un producto, **entonces** no
  recibe nada.
- **E04** **Dado** una persona sin «Ver costos», **cuando** mira Stock, la ficha, la historia del
  stock y Fallados, **entonces** no ve ningún costo.
- **E05** **Dado** un dispositivo sin conexión, **cuando** se abre Depósito → Stock, **entonces** se
  ve en gris el último stock que se vio, con su hora y «Reintentar», y no se puede ajustar.
- **E06** **Dado** un dispositivo con trabajar sin conexión habilitado y sin conexión, **cuando** se
  busca un producto para vender, **entonces** se ve el stock que traía la copia del catálogo, con
  de cuándo es.
- **E07** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se filtra
  «Stock bajo» y se abre un producto, **entonces** el celular muestra el mismo filtro y el mismo
  producto.
- **E08** **Dado** un rol nuevo sin permisos de Depósito, **cuando** se mira el rol Administrador,
  **entonces** tiene «Ajustar stock».

### «Sin contar»

- **E09** **Dado** un producto recién creado por una lista, **cuando** se lo mira, **entonces**
  dice «sin contar» y no una cantidad.
- **E10** **Dado** un producto «sin contar», **cuando** se venden 3, **entonces** la venta no avisa
  que no alcanza, no hay anomalía «no inventariado» y el producto sigue «sin contar».
- **E11** **Dado** un producto «sin contar», **cuando** se recibe una compra con 24, **entonces**
  sigue «sin contar» y muestra que entraron 24 y desde qué día.
- **E12** **Dado** E11, **cuando** se recibe otra compra con 12, **entonces** muestra que entraron
  36, desde el día de la primera.
- **E13** **Dado** E12, **cuando** se le hace «Hay 30», **entonces** su stock es 30 un., deja de
  decir «sin contar» y ya no muestra lo que había entrado.
- **E14** **Dado** un producto «sin contar» con mínimo 5, **cuando** se mira el filtro «Stock
  bajo», **entonces** no está; está en «Sin contar».
- **E15** **Dado** un producto «sin contar», **cuando** se le hace «Hay 0», **entonces** su stock
  es 0 un. y, si se vende después, genera «no inventariado».
- **E100** **Dado** E12, **cuando** se anula la compra de 12, **entonces** el producto sigue «sin
  contar» y muestra que entraron 24.

### Qué se ve

- **E16** **Dado** un producto en kg con stock 3,25, **cuando** se lo mira en la búsqueda, en el
  renglón de la venta, en la ficha y en Stock, **entonces** en los cuatro dice «3,25 kg».
- **E17** **Dado** un producto con 5 un. y 2 apartados, **cuando** se lo busca al vender,
  **entonces** dice «5 un.» y «2 apartados».
- **E18** **Dado** E17, **cuando** se ponen 4 en la venta, **entonces** avisa que hay 3 libres y
  deja seguir; con 3, no avisa.
- **E19** **Dado** un producto con sector «Pasillo 2 · Estante 4», **cuando** se lo agrega a una
  venta o se abre su ficha, **entonces** se ve el sector.
- **E20** **Dado** la lista de Stock, **cuando** se escribe parte de la descripción o se escanea un
  código, **entonces** quedan los productos que coinciden, mientras se escribe.
- **E21** **Dado** la lista de Stock, **cuando** se eligen «Stock bajo» y «Con apartados» a la vez,
  **entonces** quedan solo los que cumplen las dos, y cada filtro dice cuántos tiene.
- **E22** **Dado** un servicio y un combo, **cuando** se mira Depósito → Stock, **entonces** el
  servicio no está, y el combo no muestra una cantidad propia.
- **E23** **Dado** 20.000 productos, **cuando** se abre Stock, **entonces** se ven los primeros, del
  primer sector y en orden alfabético, y los demás se bajan al avanzar.
- **E114** **Dado** los sectores «Pasillo 1» y «Pasillo 2», en ese orden, y un producto sin sector,
  **cuando** se abre Stock, **entonces** se ven primero los productos de «Pasillo 1», después los
  de «Pasillo 2», cada grupo en orden alfabético, y al final el que no tiene sector, en «Sin
  sector».
- **E113** **Dado** la lista de Stock en la computadora, **cuando** se abre un producto, **entonces**
  su tarjeta de stock se ve al costado, con la pantalla dividida, y la lista sigue a la vista; tocar otro, o con «Atajos de teclado» ↑ ↓, lo elige y la tarjeta cambia a ese.

### Lo que mueve el stock

- **E24** **Dado** un producto con 10 un., **cuando** se cobra una venta con 3, **entonces** quedan
  7 un. y la historia muestra la venta, de 10 a 7.
- **E25** **Dado** un producto con 3 un., **cuando** se cobra una venta con 5, **entonces** la venta
  se cobra, el stock queda en 0 un. y hay una anomalía «no inventariado» por 2.
- **E26** **Dado** un producto con 0 un., **cuando** se cobra una venta con 1, **entonces** el stock
  sigue en 0 y la anomalía anota 1.
- **E27** **Dado** una venta con un ítem libre y un servicio, **cuando** se cobra, **entonces** no
  cambia el stock de ningún producto.
- **E28** **Dado** un presupuesto con 10 de un producto que tiene 10, **cuando** se lo guarda,
  **entonces** el producto sigue con 10 y sin apartados.
- **E29** **Dado** un combo de 2 tornillos y 1 taco, con 10 tornillos y 10 tacos, **cuando** se
  venden 3 combos, **entonces** quedan 4 tornillos y 7 tacos.
- **E30** **Dado** E29 con solo 4 tornillos, **cuando** se venden 3 combos, **entonces** los
  tornillos quedan en 0 con una anomalía «no inventariado» por 2, y los tacos en 7.
- **E31** **Dado** una venta de 2 de un producto que quedó con 8, **cuando** el cliente devuelve 1
  en buen estado, **entonces** el stock es 9.
- **E32** **Dado** E31, **cuando** lo devuelto se marca fallado, **entonces** el stock sigue en 8 y
  hay un fallado de 1 en «Fallados».
- **E33** **Dado** un producto con 10 del que se vendieron 3, **cuando** se anula esa venta,
  **entonces** el stock vuelve a 10 y la historia muestra la anulación.
- **E34** **Dado** una venta de 5 corregida a 2, **cuando** se guarda la corrección, **entonces**
  vuelven 3 al stock.
- **E35** **Dado** un producto con 7 un., **cuando** se recibe una compra con 12, **entonces** el
  stock es 19 y la historia muestra la compra.
- **E36** **Dado** una compra de 12 en la que 2 llegaron rotos, **cuando** se la recibe,
  **entonces** el stock suma 10 y hay un fallado de 2 con el proveedor de esa compra.
- **E37** **Dado** un producto con 5 un. y 2 apartados para un pedido, **cuando** se venden 4 a otro
  cliente, **entonces** la venta avisa, se cobra, el stock queda en 1 y el pedido vuelve a
  «Pendiente».
- **E38** **Dado** un producto con 10 un. y una venta de 4 hecha sin conexión, **cuando** la venta
  llega al servidor después de que otra venta dejó el stock en 2, **entonces** el stock queda en 0
  y la anomalía anota 2.
- **E39** **Dado** un producto con 10 un., **cuando** dos dispositivos cobran a la vez una venta de
  3 cada uno, **entonces** quedan 4.

### Corregir a mano

- **E40** **Dado** un producto con 12 un. y quien tiene «Ajustar stock», **cuando** escribe «Hay 9»,
  **entonces** antes de confirmar ve «Había 12, hay 9: se restan 3», con el motivo «Conté y hay
  otra cantidad» ya elegido.
- **E41** **Dado** E40, **cuando** confirma, **entonces** el stock es 9, aparece el aviso con
  «Deshacer» y la historia muestra el ajuste, de 12 a 9, con su motivo y quién lo hizo.
- **E42** **Dado** E41, **cuando** toca «Deshacer» dentro de los 5 segundos, **entonces** el stock
  vuelve a 12.
- **E43** **Dado** E41 y una venta de 1 cobrada en esos 5 segundos (quedan 8), **cuando** se toca
  «Deshacer», **entonces** el stock es 11: vuelve lo del ajuste y la venta queda.
- **E44** **Dado** un producto con 12 un., **cuando** se hace «Sacar 2» con el motivo «Uso del
  local», **entonces** quedan 10 y la historia lo muestra con ese motivo.
- **E45** **Dado** un producto con 3 un., **cuando** se escribe «Sacar 5», **entonces** no se
  guarda, se dice que hay 3 y se ofrece «Hay N».
- **E46** **Dado** «Sacar N», **cuando** se escribe 0, un negativo o un texto, **entonces** no se
  guarda y se dice que va una cantidad mayor que 0.
- **E47** **Dado** un producto por unidad, **cuando** se escribe «Hay 2,5», **entonces** no se
  guarda y se dice que va una cantidad entera; en uno en kg, «Hay 2,55» se guarda y «Hay 2,555» no.
- **E48** **Dado** un ajuste con el motivo «Otro» y sin nota, **cuando** se confirma, **entonces**
  no se guarda y se pide la nota; con «Rotura» y sin nota, se guarda.
- **E49** **Dado** «Hay N», **cuando** se mira la lista de motivos, **entonces** no están «Fallado»
  ni «Devolución al proveedor»; en «Sacar N» no está «Conté y hay otra cantidad».
- **E50** **Dado** un producto con 12 un., **cuando** se confirma «Hay 12», **entonces** el stock
  sigue en 12, la historia anota que se revisó, y si tenía una anomalía «no inventariado» abierta,
  se cierra.
- **E51** **Dado** el ajuste grande en 50 % y 10, y un producto con 40 un., **cuando** se escribe
  «Hay 15», **entonces** la cuenta avisa que es un cambio grande; al confirmar, el stock es 15 y hay
  una anomalía «Ajuste grande» con el antes, el después, el motivo y quién.
- **E52** **Dado** el ajuste grande en 50 % y 10, **cuando** un producto pasa de 2 a 0, y otro de
  500 a 480, **entonces** ninguno de los dos genera la anomalía.
- **E53** **Dado** el ajuste grande en 50 % y 10, y un producto con 0 un., **cuando** se hace «Hay
  30», **entonces** hay anomalía «Ajuste grande»; con «Hay 8», no.
- **E54** **Dado** un producto «sin contar», **cuando** se hace «Hay 300», **entonces** no hay
  anomalía «Ajuste grande».
- **E55** **Dado** E51, **cuando** se toca «Deshacer», **entonces** el stock vuelve a 40 y la
  anomalía se cierra sola.
- **E56** **Dado** un producto con 5 un. y 3 apartados, **cuando** se escribe «Hay 2», **entonces**
  antes de confirmar se dice que hay 3 apartados y que el pedido vuelve a «Pendiente»; al confirmar,
  pasa eso.
- **E57** **Dado** dos personas con la ficha del mismo producto, que dice 12, **cuando** una
  confirma «Hay 9» y enseguida la otra «Hay 10», **entonces** el de la segunda no se guarda y ve
  «Lo cambió otra persona recién: ahora hay 9 un.».
- **E58** **Dado** un producto «sin contar», **cuando** se hace «Sacar 1» con el motivo «Rotura»,
  **entonces** queda anotado en la historia y el producto sigue «sin contar».
- **E59** **Dado** un dispositivo sin conexión, **cuando** se abre la ficha de un producto,
  **entonces** «Hay N» y «Sacar N» están apagados, y se dice que ajustar necesita conexión.
- **E101** **Dado** un producto con 12 un., **cuando** se hace «Sacar 5» con el motivo «Devolución
  al proveedor», **entonces** quedan 7, la historia lo muestra con ese motivo y no hay nada nuevo en
  «Fallados».
- **E112** **Dado** la ficha de un producto en el celular o en la computadora, **cuando** se abre
  «Hay N» o «Sacar N», **entonces** sus títulos y botones están con los textos cortos, lo que
  explica está en su ayuda «?», y los dos dispositivos dicen lo mismo.
- **E115** **Dado** un producto en el «Estante 4» con mínimo 5, **cuando** se abre su ficha,
  **entonces** el sector y el mínimo están plegados en «Sector y mínimo», con «Estante 4 · mín. 5» en
  su resumen, y «Hay N» es la acción principal de su parte de stock; **cuando** se abre «Sector y
  mínimo», **entonces** se pueden cambiar, con su permiso.

### Fallados

- **E60** **Dado** un producto con 8 un., **cuando** se hace «Sacar 2» con el motivo «Fallado»,
  **entonces** quedan 6 y hay un fallado de 2 en «Fallados», con el proveedor en uso del producto,
  quién lo anotó y un enlace al ajuste.
- **E61** **Dado** E60, **cuando** se toca «Deshacer», **entonces** el stock vuelve a 8 y el fallado
  ya no está.
- **E62** **Dado** un fallado de un producto con dos proveedores, **cuando** quien tiene «Ajustar
  stock» le cambia el proveedor por el otro, **entonces** pasa al grupo de ese proveedor y queda en
  Quién hizo qué.
- **E63** **Dado** un fallado de 2 de un producto con 6 un., **cuando** se lo cierra como «Lo cambió
  el proveedor», **entonces** el stock es 8, el fallado queda cerrado con quién y cuándo, y la
  historia del stock muestra la entrada.
- **E64** **Dado** un fallado, **cuando** se lo cierra como «Se descartó», **entonces** queda
  cerrado y el stock no cambia.
- **E65** **Dado** un fallado abierto, **cuando** en Compras se carga una nota de crédito del
  proveedor por ese fallado, **entonces** el fallado queda cerrado como «Lo pagó el proveedor» y el
  stock no cambia.
- **E66** **Dado** un fallado de un producto «sin contar», **cuando** se lo cierra como «Lo cambió
  el proveedor», **entonces** el producto sigue «sin contar» y suma lo que entró.
- **E67** **Dado** una persona sin «Ajustar stock», **cuando** abre Fallados, **entonces** ve la
  lista y no puede cerrar ninguno; si lo intenta por fuera de la pantalla, el servidor lo rechaza.
- **E68** **Dado** fallados de tres proveedores, **cuando** se abre Fallados, **entonces** se ven
  agrupados por proveedor, con cuántos tiene cada uno, y los cerrados solo con su filtro.
- **E69** **Dado** un fallado cerrado hace un minuto, **cuando** se lo mira, **entonces** no se
  puede volver a abrir.
- **E102** **Dado** un fallado de 3 de un producto con 6 un., **cuando** se cierran 2 como «Lo
  cambió el proveedor», **entonces** el stock es 8, queda un cierre de 2 con quién y cuándo, y el
  fallado sigue abierto por 1.
- **E103** **Dado** E102, **cuando** el que queda se cierra como «Se descartó», **entonces** el
  fallado deja de estar entre los abiertos y el stock sigue en 8.
- **E104** **Dado** un fallado de 3, **cuando** se quieren cerrar 4, o 0, **entonces** no se guarda
  y se dice cuántos quedan abiertos.
- **E111** **Dado** un fallado de 3 del que una nota de crédito cerró 2 como «Lo pagó el proveedor»,
  **cuando** esa nota se anula en Compras (11), **entonces** el fallado vuelve a estar abierto por
  3 y el stock no cambia.
- **E105** **Dado** un fallado de 2 que llegó roto en una compra, todavía abierto, **cuando** esa
  compra se anula (11), **entonces** deja de estar en «Fallados».

### «No inventariado»

- **E70** **Dado** un producto con 0 un., **cuando** se lo vende tres veces (1, 2 y 1), **entonces**
  hay una sola anomalía abierta, por 4 unidades, con las tres ventas.
- **E71** **Dado** E70, **cuando** se le hace «Hay 6», **entonces** el stock es 6 y la anomalía se
  cierra sola.
- **E72** **Dado** E70, **cuando** se cierra un conteo que cuenta ese producto, **entonces** la
  anomalía se cierra sola.
- **E73** **Dado** E70 y quien tiene «Ajustar stock» y «Revisar las anomalías», **cuando** abre la
  anomalía, **entonces** tiene «Hay N» de ese producto a un toque.
- **E74** **Dado** E70, **cuando** se la marca «Revisada» con una nota y después se vende 1 más sin
  stock, **entonces** se abre una anomalía nueva por 1.
- **E75** **Dado** un producto con 3 un. y una venta de 5 (stock 0, anomalía por 2), **cuando** se
  anula esa venta, **entonces** el stock vuelve a 3 y la anomalía, que queda en cero, se cierra
  sola.
- **E76** **Dado** E70, **cuando** se anula la venta de 2, **entonces** el stock sigue en 0 y la
  anomalía queda por 2, con dos ventas.
- **E77** **Dado** E70, **cuando** un cliente devuelve 1 en buen estado, **entonces** el stock es 1
  y la anomalía sigue por 4.

### Stock bajo

- **E78** **Dado** un producto con mínimo 5, **cuando** su stock es 4, **entonces** lleva «stock
  bajo»; con 5, no.
- **E79** **Dado** dos productos con stock bajo, **cuando** se mira el menú, **entonces** Depósito
  muestra un 2; al dejar de estarlo los dos, no muestra número.
- **E80** **Dado** una persona sin «Cambiar los datos de un producto», **cuando** abre la ficha,
  **entonces** ve el mínimo y no lo puede cambiar; por fuera de la pantalla, el servidor lo rechaza.
- **E81** **Dado** quien tiene «Cambiar los datos de un producto», **cuando** escribe un mínimo de
  10, **entonces** se guarda sin tocar ningún botón, con «Deshacer», y queda en Quién hizo qué con
  el valor anterior.
- **E82** **Dado** un mínimo, **cuando** se escribe 0, un negativo o un texto, **entonces** no se
  guarda y se dice por qué; al vaciarlo, el producto queda sin mínimo.
- **E83** **Dado** un producto con stock bajo, **cuando** se abre «Para comprar» (11), **entonces**
  está ahí.
- **E84** **Dado** un producto dado de baja con mínimo 5 y stock 2, **cuando** se mira «Stock
  bajo», **entonces** no está.
- **E106** **Dado** un producto con mínimo 5, stock 6 y 2 apartados, **cuando** se lo mira,
  **entonces** lleva «stock bajo» y cuenta en el número de Depósito; sin apartados, no.
- **E107** **Dado** un producto con mínimo 5, stock 7 y 2 apartados, **cuando** se lo mira,
  **entonces** no lleva «stock bajo»: tiene 5 libres.

### Productos que cambian

- **E85** **Dado** un producto por unidad con 12 un., **cuando** se le cambia la unidad a kg,
  **entonces** antes de guardar se avisa que queda «sin contar», y al guardar queda así.
- **E86** **Dado** E85, **cuando** se toca «Deshacer», **entonces** vuelve a «12 un.».
- **E87** **Dado** un producto dado de baja con 3 un., **cuando** se lo busca al vender,
  **entonces** aparece, con un aviso, y está en «Dados de baja con stock».
- **E88** **Dado** E87, **cuando** se venden los 3, **entonces** deja de aparecer al buscar y sale
  del filtro.
- **E89** **Dado** dos duplicados con 4 y 6 un., **cuando** se los une, **entonces** el que queda
  tiene 10 un.
- **E90** **Dado** dos duplicados, uno con 6 un. y otro «sin contar», **cuando** se los une,
  **entonces** el que queda está «sin contar» y muestra los 6.
- **E91** **Dado** un producto unido con 10 un., **cuando** se separa un proveedor diciendo que se
  lleva 4, **entonces** el que sale tiene 4 y el otro 6.
- **E92** **Dado** E91 sin decir cuánto se lleva, **cuando** se separa, **entonces** el que sale
  queda «sin contar».
- **E93** **Dado** un producto dado de baja con 5 un., **cuando** una lista posterior lo vuelve a
  traer, **entonces** vuelve con 5 un.
- **E108** **Dado** un producto dado de baja y «sin contar» que nunca recibió una compra,
  **cuando** se lo busca al vender, **entonces** no aparece ni está en «Dados de baja con stock».
- **E109** **Dado** un producto dado de baja y «sin contar» que muestra «entraron 6», **cuando** se
  lo busca al vender, **entonces** aparece, con su aviso, y está en «Dados de baja con stock».
- **E110** **Dado** un producto unido con mínimo 10, **cuando** se separa un proveedor,
  **entonces** el que sale queda sin mínimo.
- **E118** **Dado** dos duplicados, el principal con mínimo 10 y el otro con mínimo 4, **cuando** se
  los une, **entonces** el unido queda con mínimo 10; **y dado** un principal sin mínimo, queda con
  mínimo 4 (R9.3).
- **E119** **Dado** un producto de 12 un. que está en un pedido a proveedor abierto por 6 un.,
  **cuando** se le cambia la unidad a kg, **entonces** el stock queda «sin contar» y el pedido sigue
  con 6, marcado «en la unidad anterior» (R9.1).

### La historia, Quién hizo qué y las anomalías

- **E94** **Dado** un producto con una compra, dos ventas y un ajuste, **cuando** se abre su
  historia del stock, **entonces** se ven los cuatro cambios, del más nuevo al más viejo, cada uno
  con cuánto había, cuánto quedó, quién, cuándo, por qué y su enlace.
- **E95** **Dado** una persona sin «Ver quién hizo qué», **cuando** abre la historia del stock de
  un producto, **entonces** la ve.
- **E96** **Dado** una venta de tres productos, **cuando** se mira Quién hizo qué, **entonces** hay
  una sola acción, la venta, y adentro el antes y el después del stock de cada producto.
- **E97** **Dado** un ajuste, **cuando** se mira Quién hizo qué, **entonces** figura con el
  producto, el antes, el después, el motivo, la nota y quién lo hizo; si se deshizo, figura también
  el deshacer.
- **E98** **Dado** que un Administrador cambia el porcentaje del ajuste grande a 30 %, **cuando**
  se hace un ajuste de 40 a 25, **entonces** genera la anomalía; los ajustes anteriores no cambian.
- **E99** **Dado** una anomalía «Ajuste grande», **cuando** quien tiene «Revisar las anomalías» la
  marca «Revisada» con una nota, **entonces** deja de estar entre las abiertas.

### Lo que ve cada rol

- **E116** **Dado** una persona sin «Conteos» y un producto «sin contar», **cuando** lo corrige a mano a 12, **entonces** pasa a tener 12.
- **E117** **Dado** una persona sin «Conteos», **cuando** abre la ficha de stock de un producto, **entonces** ve el sector del producto, como cualquiera (R11.2).
