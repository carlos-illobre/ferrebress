# 07 · Catálogo: resumen

Productos, proveedores, costo, margen, precio, búsqueda y la ficha del producto, en tres etapas:
**a. catálogo base**, **b. código y foto** (con 03b) y **c. duplicados e historia** (después de 08a).

**Estado:** etapa a hecha, en dos partes: **a1**, el servidor y buscar, con sus [reglas](rules.md)
aprobadas; **a2**, las pantallas (Productos y la ficha, con las pestañas Productos · Listas). Carlos
probó las dos. Etapa b, en dos partes: **b1**, el código de barras, con sus reglas (sección 7)
aprobadas; **b2**, la foto, en dos: **b2a**, desde el mismo dispositivo, con sus reglas (sección 8)
aprobadas; **b2b**, que la computadora se la pida al celular, con su regla (R8.12) escrita, a aprobar. Abajo, lo confirmado que no está en las reglas (sobre todo,
de la etapa c).

## Lo confirmado

- **Los productos salen solo de las listas de precios:** nunca se dan de alta a mano. Lo que se da
  de alta a mano es el proveedor y su lista.
- **La baja la hace la lista:** si una lista nueva deja de traer un producto, ese producto pierde
  el costo de ese proveedor; si ya no lo trae ningún proveedor, queda dado de baja. No hay baja a
  mano.
- **Unidades:** un., kg, m y L. Lo que va por unidad, en cantidades enteras; lo fraccionado, hasta
  un decimal.
- **IVA del producto:** 21 % (de arranque), 10,5 % o 27 %. No hay productos exentos.
- **Cambiar un dato** del producto o del proveedor se guarda al cambiarlo, con «Deshacer» 5
  segundos y sin botón «Guardar».
- **Los proveedores, cómo cobran y el permiso «Ver costos»** están en el capítulo 08, que los
  necesita para sus listas.
- **El código del proveedor** es único dentro de cada proveedor; dos proveedores pueden usar el
  mismo.
- **El proveedor en uso** (etapa c, cuando un producto tiene más de un proveedor): el costo sale del
  más barato, salvo que alguien haya elegido otro a mano; entonces se respeta y la ficha avisa que
  hay uno más barato, con un toque para pasarse. Un costo de más de 90 días no cuenta para elegir el
  más barato. En la etapa a cada producto tiene un solo proveedor: el mismo código en dos
  proveedores son dos productos (08 · R7.1).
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
  calcula» muestra la cuenta.
- **Permisos:** «Cambiar márgenes» y «Cambiar los datos de un producto» (la unidad y el IVA); con
  «Ver costos» (08 · R1.2) se ven el margen, los proveedores, los costos y «Así se calcula», y sin
  él, solo el precio de venta (R4.1). Ver el catálogo y los precios de venta pide solo la sesión.
- **Teclado en la computadora:** ↑ ↓ cambian de producto sin salir de la búsqueda, «/» vuelve a
  ella, Alt + 1 a 5 eligen el margen, Alt + M lleva a otro margen, Alt + U y Alt + I a la unidad y
  al IVA, Alt + K al código de barras, Alt + E escanea con el celular y F1 pliega «Así se calcula».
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
  su cuenta arriba. Alt + O lleva a la foto.
- **Pedírsela al celular (b2b):** en la ficha de la computadora, «Sacar con el celular» se la pide al
  celular vinculado (03 · R10); llega achicada a 1.600 píxeles y se sube como un archivo elegido, con
  «Deshacer». Apagado sin conexión con el servidor. Elegir otro producto cierra el pedido; una foto ya
  en camino queda en el producto para el que se pidió (R8.12).

- **Todo proveedor manda su lista:** sin lista no se sabe qué se va a facturar, así que no hay
  lista escrita a mano.
- **Un producto dado de baja** deja de aparecer en la búsqueda, salvo que tenga stock (se suma con
  09); si una lista posterior lo vuelve a traer, vuelve solo, con su margen de antes.
- **La descripción, la marca y el código de barras** los pone siempre la lista; la unidad, el IVA y
  el código de barras cambiados a mano, no. Hasta que exista la ficha, todo producto arranca como «un.».

## Lo que falta preguntar al retomarla

Nada.
