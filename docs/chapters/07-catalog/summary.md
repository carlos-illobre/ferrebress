# 07 · Catálogo: resumen

Productos, proveedores, costo, margen, precio, búsqueda y la ficha del producto, en tres etapas:
**a. catálogo base**, **b. código y foto** (con 03b) y **c. duplicados e historia** (después de 08a).
Reglas completas en [rules.md](rules.md); las pantallas, en [screens.md](screens.md).

**Estado:** etapa a hecha, en dos partes: **a1**, el servidor y buscar, con sus [reglas](rules.md)
aprobadas; **a2**, las pantallas (Productos y la ficha, con las pestañas Productos · Listas). Carlos
probó las dos. Etapa b, en dos partes: **b1**, el código de barras, con sus reglas (sección 7)
aprobadas; **b2**, la foto, en dos: **b2a**, desde el mismo dispositivo, con sus reglas (sección 8)
aprobadas; **b2b**, que la computadora se la pida al celular, con su regla (R8.12) aprobada. Etapa
c: reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** las etapas a y b, cualquiera que use Catálogo, con sus permisos. La etapa c, quien tiene el permiso «Duplicados e historia»; buscar con una foto pide además «IA» (R17; 02 · R9.2). Quien no tiene «Atajos de teclado» (Zócalo 13) hace todo con el mouse, y la búsqueda sigue andando con un lector por USB (R17.5).

## Lo confirmado

- **Los productos salen solo de las listas de precios:** nunca se dan de alta a mano. Lo que se da
  de alta a mano es el proveedor y su lista.
- **La baja la hace la lista:** si una lista nueva deja de traer un producto, ese producto pierde
  el costo de ese proveedor; si ya no lo trae ningún proveedor, queda dado de baja. No hay baja a
  mano.
- **Unidades:** un., kg, m y L. Lo que va por unidad, en cantidades enteras; en kg, hasta dos
  decimales; en m y L, hasta uno (10).
- **IVA del producto:** 21 % (de arranque), 10,5 % o 27 %. No hay productos exentos.
- **Cambiar un dato** del producto o del proveedor se guarda al cambiarlo, con «Deshacer» 5
  segundos y sin botón «Guardar».
- **Los proveedores, cómo cobran y el permiso «Ver costos»** están en el capítulo 08, que los
  necesita para sus listas.
- **El código del proveedor** es único dentro de cada proveedor; dos proveedores pueden usar el
  mismo.
- **El proveedor en uso** (cuando un producto tiene más de un proveedor, R10): el costo sale del
  más barato, salvo que alguien haya elegido otro a mano, con «Cambiar márgenes»; entonces se respeta
  y la ficha avisa que hay uno más barato, con un toque para pasarse. Un costo de más de 90 días (06)
  no cuenta para elegir el más barato. El mismo código en dos proveedores son dos productos (08 ·
  R7.1) hasta que se unen.
- **El precio de venta:** costo × (1 + margen) × (1 + IVA), con el margen sobre el costo sin IVA,
  redondeado para arriba al múltiplo del paso de Administración. Con costo $ 1.500, margen 100 % e
  IVA 21 %: $ 3.630, que con el paso de $ 1.000 se cobra $ 4.000.
- **El margen:** uno de los cinco márgenes rápidos de Administración, o un porcentaje entero de 1 a
  10.000 escrito a mano; sin margen, el producto dice «sin precio», y sin costo, «sin costo». El
  precio nuevo se ve en menos de 100 ms. No hay cambio de margen de varios productos a la vez.
- **El redondeo:** el paso es un 1 o un 5 seguido de ceros, de $ 0,05 a $ 10.000, o «sin redondeo»
  (un centavo); el precio final se muestra con los decimales del paso, y los costos y «Así se
  calcula», con sus centavos (06 · R3.2 y R3.6).
- **Buscar:** las palabras en cualquier orden, sin acentos ni mayúsculas, palabras empezadas, con
  un error de tipeo; la coincidencia exacta de código va primera, y un código escrito entero se
  encuentra aunque tenga signos. Necesita conexión: el catálogo vive en el servidor y se baja de a
  partes. Hasta 100.000 productos, en menos de 100 ms.
- **La lista:** sin nada escrito, en orden alfabético hasta que exista Vender. Filtros por marca y
  «Sin precio»; arriba, el total y cuántos están sin precio.
- **La ficha:** en la computadora, al lado de la lista; en el celular, ocupa la pantalla. «Así se
  calcula» muestra la cuenta; arranca plegado, en los dos, con el precio final a la vista.
- **Permisos:** «Cambiar márgenes» y «Cambiar los datos de un producto» (la unidad y el IVA); con
  «Ver costos» (08 · R1.2) se ven el margen, los proveedores, los costos y «Así se calcula», y sin
  él, solo el precio de venta (R4.1). Ver el catálogo y los precios de venta pide solo la sesión.
- **«Otras cosas» de la ficha:** la unidad, el IVA, «Así se calcula», el código de barras, la foto,
  el stock, los proveedores, unir y la historia (Zócalo 00 · R2.14). Todo se hace con el mouse.
- **Atajos de arranque (con «Atajos de teclado», Zócalo 13):** ↑ ↓ cambian de producto sin salir de
  la búsqueda; ocho letras fijas para la lista y la ficha juntas: «/» vuelve a la búsqueda, Alt + E
  escanea con el celular, Alt + 1 a 5 eligen el margen y Alt + M lleva a otro margen; Alt + . abre
  «Otras cosas» (R17.5).
- **El código de barras (b1):** uno por producto; lo pone la lista, como viene, o se carga a mano
  (de 4 a 32 letras y números, sin los signos) desde la ficha, escaneado o tipeado, con «Cambiar los datos de un producto». Cargado
  o sacado a mano, ninguna lista lo vuelve a tocar. Si otro producto lo tiene, se guarda igual y se
  avisa. Escanear en la búsqueda abre la ficha del único que lo tiene, deja la lista si son varios,
  y si es ninguno ofrece cargárselo a uno (si lo tiene un dado de baja, lo dice). Un UPC-A y su
  EAN-13 con un 0 adelante son el mismo código. Una lista sin la columna del código no lo toca. Enter con un código entero hace lo mismo (un lector por
  USB anda). Sin conexión, lo leído queda escrito hasta que vuelve.
- **La foto (b2a):** una por producto, la pone una persona (ninguna lista), con «Cambiar los datos de
  un producto»: en el celular con su cámara o de la galería; en la computadora, eligiendo, arrastrando
  o pegando un archivo. JPEG, PNG o WebP de hasta 20 MB, sin edición, achicada y sin los datos del
  archivo (ubicación). Se guarda al elegirla, con «Deshacer»; la anterior se borra. Miniatura en la
  lista, grande en la ficha y a pantalla completa al tocarla; filtro «Sin foto», que va con todos, y
  su cuenta arriba. «Foto», en «Otras cosas» de la ficha, lleva a ella.
- **Pedírsela al celular (b2b):** en la ficha de la computadora, «Sacar con el celular» se la pide al
  celular vinculado (Zócalo 03 · R10); llega achicada a 1.200 píxeles y se sube como un archivo elegido, con
  «Deshacer». Apagado sin conexión con el servidor. Elegir otro producto cierra el pedido; una foto ya
  en camino queda en el producto para el que se pidió (R8.12).

- **Todo proveedor manda su lista:** sin lista no se sabe qué se va a facturar, así que no hay
  lista escrita a mano.
- **Un producto dado de baja** deja de aparecer en la búsqueda, salvo que tenga stock (R9.2, 09); si una lista posterior lo vuelve a traer, vuelve solo, con su margen de antes.
- **La descripción, la marca y el código de barras** los pone siempre la lista; la unidad, el IVA y
  el código de barras cambiados a mano, no. Hasta que exista la ficha, todo producto arranca como «un.».

## La etapa c: duplicados e historia

Sus reglas están en las secciones 9 a 16 de [rules.md](rules.md).

### Encontrar duplicados

- **Se sugieren primero sin IA:** el mismo código de barras, o la misma descripción sin acentos,
  mayúsculas, signos ni espacios. Para las descripciones parecidas, Claude (constitución, XIV) dice
  de cada par candidato (los que el buscador ya encuentra parecidos) «es el mismo», «puede ser» o «son distintos», con el motivo. Alcanzado el
  tope de la IA, o con «Duplicados» apagado en Administración (Zócalo 10 · R1), quedan solo las reglas.
- **Nada se une solo:** siempre lo decide una persona.
- **Se buscan** al aplicar una lista, solo con sus productos nuevos y con los permisos de quien la
  aplicó (sin «IA» o sin «Unir productos», solo con reglas), y a pedido, con «Buscar duplicados», en
  todo el catálogo. Un grupo de más de 20 productos con el mismo código o la misma descripción no se
  sugiere par por par: queda anotado.
- **Una sugerencia** muestra los dos productos lado a lado (descripción, marca, código de barras,
  proveedor, costo y fecha de la lista, unidad, foto, stock y el motivo), con «Es el mismo», «Son
  distintos», que no vuelve a aparecer, y «Después». En las seguras, «Es el mismo» es el botón
  principal; las «Claude: puede ser» van al final de la cola, con «Después» como botón principal.
- **Une y separa** quien tiene «Unir productos», que necesita también «Ver costos» (08) e incluye
  «Duplicados e historia» (02 · R7.1); al instalar, el Administrador (Zócalo 02 · R7.4).

### Unir

- **Se elige el principal y quedan sus datos:** descripción, código de barras, foto, margen, unidad,
  IVA, mínimo y «viene de a N». Los códigos de los dos proveedores quedan en el producto unido, y
  su descripción, marca y código de barras los sigue actualizando solo la lista del proveedor del
  principal. Las
  ventas, los pedidos, los apartados, los renglones de compra y la anomalía «no inventariado» del
  otro pasan al unido.
- **El stock se suma** (09). Si alguno estaba «sin contar», el unido queda «sin contar», muestra el
  número que tenía el otro y va primero en «Para contar» (16).
- **El sector y el mínimo** son los del principal; si no tiene, los del otro. Si los sectores eran
  distintos, avisa.
- **Con distinta unidad no se unen** hasta igualarla. Con distinto IVA se unen, quedan con el del
  principal y avisa.
- **Una lista nueva que trae un producto ya unido** actualiza el costo de ese proveedor dentro del
  unido; no crea otro producto.
- **A un producto unido se le suman más proveedores,** de a uno.
- **Dos códigos de un mismo proveedor no se unen:** los duplicados son entre proveedores.

### Separar y deshacer

- **Separar** saca un proveedor del producto, que vuelve a ser un producto propio con el mismo margen,
  sector y unidad, sin la foto, el mínimo ni «viene de a N». Se dice cuánto stock se lleva; lo que no se dice queda «sin contar» (09). Las
  ventas pasadas quedan en el producto original.
- **Unir se deshace** con «Deshacer»; después, separando.

### La historia

- **«Historia», en la ficha del producto,** muestra todo lo que le pasó, con filtros: «Precio» (costo,
  margen y precio de venta, con lo que lo cambió), «Stock» (09) y «Datos» (unidad, IVA, código, foto,
  uniones). Arriba, un gráfico chico del precio de venta en el tiempo. El costo y el margen se ven
  con «Ver costos»; el precio de venta, cualquiera.
- **La historia es solo de productos,** y llega hasta los 5 años que guarda Quién hizo qué (05).

### Quién hizo qué (05) y pantallas

- **Se anotan** unir (cuál quedó, los datos descartados, el stock de cada uno), separar, «Son
  distintos» y la sugerencia de Claude con su motivo.
- **Catálogo → Duplicados,** con las sugerencias, su número y un filtro por motivo, en un desplegable con la
  cantidad de cada uno. En la ficha: la
  lista de proveedores con su costo y el proveedor en uso, «Unir con…» y «Separar». Necesita conexión.

### Lo que otros capítulos suman a la ficha y a la búsqueda (R9)

- **El stock y sus marcas** (09), **el sector** (16), **el mínimo** (09) y **«Viene de a N»** (11),
  que se cargan con «Cambiar los datos de un producto»; **la letra de conteo, A, B o C**, que se
  calcula sola por lo que se vende (16); **los combos y los servicios** (10); **la oferta**
  (08 · R13) y **el costo en dólares** (08 · R15).

### Buscar con una foto

- **En Catálogo y en Vender, sin permiso propio:** en el celular, con su cámara; en la computadora, se
  la pide al celular vinculado, y sin él se ve la cámara con «Vinculá el celular».
- **Con la cámara del celular se le saca una foto a la pieza;** Claude la describe con palabras de
  ferretería y esas palabras van al buscador de siempre. Entra en el tope de la IA, necesita conexión
  y nunca frena: siempre se puede tipear. Sin clave, con el tope alcanzado o con la IA apagada
  (Zócalo 10 · R1), se ve apagada y dice el motivo. La foto no se guarda: solo las palabras, en Quién hizo qué.

## Lo que falta decidir

Nada.
