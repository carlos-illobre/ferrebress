# 07 · Catálogo: reglas

Los productos con su margen y su precio de venta, y buscarlos. **Los productos salen solo de las
listas de precios** (capítulo 08): el catálogo no da de alta ni de baja nada; pone lo que la lista
no trae (la unidad, el IVA si se cambia a mano y el margen) y calcula el precio.

Se construye en tres etapas (roadmap): **a. Catálogo base**, en dos partes, **a1. el servidor y
buscar** (este documento) y **a2. las pantallas** (la lista y la ficha, con sus atajos de arranque, en
`screens.md`); **b. Código y foto**, en dos partes, **b1. el código de barras** (sección 7) y **b2. la
foto**, a su vez en dos: **b2a. la foto desde el mismo dispositivo** (sección 8) y **b2b. que la
computadora se la pida al celular** (con las fotos de 03); y **c. Duplicados e historia** (secciones
9 a 16): lo que otros capítulos suman a la búsqueda y a la ficha, el proveedor en uso, los
duplicados, la historia y buscar con una foto. Cada regla de la etapa c en una línea, en el
[resumen](summary.md).

**Estado:** a1, reglas aprobadas y programadas; a2, las [pantallas](screens.md), aprobadas, en el
diseño técnico; b1, aprobada; b2a, aprobada; b2b, aprobada; c, reglas y pantallas aprobadas (etapa 1).

**Lo que no está acá, y por qué:**

- **No se da de alta ni de baja un producto a mano:** los crea y los da de baja una lista (08 · R7).
- **No hay cambio de margen de varios productos a la vez:** cada producto tiene el suyo.
- **El mismo código en dos proveedores son dos productos** (08 · R7.1) hasta que una persona los une
  (sección 12): desde ahí el producto tiene más de un proveedor y su costo sale del proveedor en uso
  (sección 10).
- **No hay preferencia de ver los importes con decimales:** el precio se muestra con los decimales
  del paso del redondeo (R2.3), que ya decide.
- **Vender** un producto sin precio o sin costo es del capítulo de Ventas.

## 1. El producto

- **R1.1** **Un producto tiene:** el código de su proveedor, la descripción, la marca y el código de
  barras que pone su lista (08 · R7.2, R7.3); su costo, de esa lista; y lo que pone el catálogo: la
  unidad, el IVA, el margen y, si se lo cargó a mano, el código de barras (R7).
- **R1.2** **La unidad:** un., kg, m o L; todo producto arranca como «un.». Lo que va por unidad se
  vende en cantidades enteras; en kg, hasta con dos decimales; en m y L, hasta con uno (10). Cambiarle
  la unidad a un producto con stock lo deja «sin contar» (09).
- **R1.3** **El IVA:** 21 %, 10,5 % o 27 %, el que dice la lista o el de arranque del proveedor
  (08 · R3.6). No hay productos exentos. Cambiado a mano, ninguna lista lo vuelve a tocar (08 · R7.3).
- **R1.4** **Cambiar la unidad o el IVA** pide «Cambiar los datos de un producto». Se guarda al
  cambiarlo, sin botón «Guardar», con «Deshacer» durante 5 segundos (como Zócalo 06 · R2.1). «Deshacer» lo
  deja como estaba: un IVA que ponía la lista vuelve a ser de la lista, que lo sigue poniendo. Hay un
  solo aviso a la vez en toda la aplicación: un cambio nuevo, de este dato o de otro, reemplaza el
  «Deshacer» anterior aunque no hayan pasado los 5 segundos. Vale también para el margen (R2.7).
  La unidad se cambia aunque el producto tenga stock o esté en algo abierto: qué pasa con su stock y
  con lo abierto lo dice 09 · R9.1.
- **R1.5** **Si dos personas cambian el mismo dato a la vez,** la segunda no pisa a la primera: su
  cambio no se guarda y se le dice «Lo cambió otra persona recién: ahora dice <valor>», con el valor
  nuevo ya en la pantalla, para que decida de nuevo (como los datos de un proveedor, 08, y los
  ajustes, Zócalo 06 · R2.3). Si cambian datos distintos, se guardan los dos.
- **R1.6** **Un producto dado de baja** (08 · R7.4) no aparece en la búsqueda, salvo mientras le
  queda stock (R9.2); se ve con el filtro
  «Dados de baja», con su margen guardado, que busca por palabras empezadas y por marca, sin el error
  de tipeo de R3.1. Se le pueden cambiar el margen, la unidad y el IVA, para dejarlo listo. Si una
  lista lo vuelve a traer, vuelve solo, con su margen (08 · R7.5).

## 2. El margen y el precio

- **R2.1** **El margen** es uno de los cinco márgenes rápidos de Administración (06 · R4) o un
  porcentaje entero de 1 a 10.000 escrito a mano. Un producto nuevo no tiene margen (08 · R7.2).
  «Sacar el margen» lo deja sin margen, y por eso «sin precio» (R2.4), con «Deshacer» como cualquier
  cambio.
- **R2.2** **El precio de venta** es costo × (1 + margen) × (1 + IVA), con el margen sobre el costo
  sin IVA, redondeado para arriba al múltiplo del paso de Administración (06 · R3). Con costo
  $ 1.500, margen 100 % e IVA 21 %, da $ 3.630, que con el paso de $ 1.000 se cobra $ 4.000.
- **R2.3** **El paso del redondeo** es un 1 o un 5 seguido de ceros, de $ 0,05 a $ 10.000, o «sin
  redondeo», que es un centavo (06 · R3.2). El precio de venta se muestra con los decimales del paso
  (con $ 0,05, dos; con $ 1.000, ninguno); el costo y «Así se calcula», siempre con sus centavos
  (06 · R3.6).
- **R2.4** **Sin margen,** el producto dice «sin precio»; **sin costo** (su proveedor dejó de traerlo
  o se dio de baja), «sin costo».
- **R2.5** **El precio cambia solo** cuando cambia el costo (una lista, 08 · R7.6), el margen, el IVA o
  el paso del redondeo (06 · R3), sin que nadie haga nada más.
- **R2.6** **«Así se calcula»** muestra la cuenta del precio, paso a paso: el costo con su propia
  cuenta (08 · R3.4), el margen, el IVA y el redondeo. Arranca plegado en la computadora y en el
  celular, con el precio final siempre a la vista: desplegado, en el celular ocupa media ficha y
  deja el stock fuera de la vista. Se despliega y se vuelve a plegar con un toque; con «Atajos de teclado» (Zócalo 13), también con
  una tecla.
- **R2.7** **Cambiar el margen** pide «Cambiar márgenes», que incluye «Ver costos» (08 · R1.2): quien
  elige un margen ve el costo sobre el que lo pone. Se guarda al cambiarlo, con «Deshacer» durante 5
  segundos, y el precio nuevo se ve en menos de 100 ms. Mientras uno se guarda, no se elige otro: así
  el segundo no sale del primero, que todavía no se guardó. Dos personas a la vez: R1.5.

## 3. Buscar

- **R3.1** **Se busca por palabras:** en cualquier orden, sin acentos ni mayúsculas, con palabras
  empezadas («torn» encuentra «tornillo»), en el código, la descripción y la marca; hasta 8 palabras.
  Una palabra de 4 letras o más, escrita entera, puede tener un error de tipeo («tornilo» encuentra
  «tornillo»); una a medio escribir, no («torni» con un error no encuentra nada).
- **R3.2** **Un código escrito entero va primero:** el del proveedor o el de barras, aunque tenga
  signos («A-1.2» encuentra «A12»). Un código de barras de 12 números y el mismo con un 0 adelante
  son el mismo (UPC-A y EAN-13): «036000291452» encuentra «0036000291452».
- **R3.3** **Necesita conexión:** el catálogo vive en el servidor y se baja de a partes. Con hasta
  100.000 productos, contesta en menos de 100 ms. Sin conexión, la pantalla Catálogo no busca
  (R6.2); para vender, recibir y contar se busca en la copia del catálogo que guarda el dispositivo
  con «Trabajar sin conexión» (15 · R6.2; constitución, IV).
- **R3.5** **Como mucho 200.000 productos que no están dados de baja,** el doble de los que se
  esperan: una lista que haría pasar ese número no se aplica, y lo dice (08 · R7.7). Los dados de baja
  no cuentan.
- **R3.4** **Sin nada escrito,** en orden alfabético (hasta que exista Vender, que puede ordenar por lo
  más vendido). Se filtra por marca, por «Sin precio», por «Dados de baja» y por «Sin foto» (R8.7).
  Arriba se ve cuántos productos hay, cuántos están sin precio y cuántos sin foto.

## 4. Quién ve qué

- **R4.1** **Ver el catálogo y los precios de venta pide solo la sesión.** Con «Ver costos» se ven
  además el margen, el proveedor, el costo y «Así se calcula»; sin él, solo el precio de venta: con el
  margen y el precio a la vista se podría sacar el costo. Por lo mismo, en Quién hizo qué los costos
  se tapan a quien no tiene «Ver costos» (05 · R3.1).
- **R4.2** **El servidor controla cada cambio:** sin el permiso, lo rechaza sin cambiar nada,
  diciendo qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo qué
  (Zócalo 05 · R1.2).
- **R4.3** **Dos permisos nuevos,** en el grupo «Catálogo»: «Cambiar márgenes» (incluye «Ver costos»;
  deja también elegir el proveedor en uso, R10.4)
  y «Cambiar los datos de un producto» (la unidad, el IVA, el código de barras, la foto, el mínimo y
  «Viene de a N», R9.5; y armar combos, 10). Como todo permiso nuevo, se le suman solos al rol
  Administrador (Zócalo 02 · R7.4).

## 5. Quién hizo qué

- **R5.1** **Cada cambio de margen, de unidad, de IVA, de código de barras y de foto de un
  producto** va a Quién hizo qué, con quién lo hizo, el producto y el valor de antes y el de después,
  en el grupo «Catálogo». De la foto, si se puso, se cambió o se sacó, sin la imagen (R8.2).

## 6. El espejo y sin conexión

- **R6.1** **Con el celular y la computadora vinculados,** lo buscado, los filtros y el producto
  elegido se espejan como en cualquier pantalla (Zócalo 03 · R6).
- **R6.2** **Sin conexión,** se ve en gris lo último que se vio, con «Reintentar», y no se puede
  cambiar nada (como Zócalo 06 · R1.6).

## 7. El código de barras

- **R7.1** **Un producto tiene a lo sumo un código de barras:** el que pone su lista o uno cargado a
  mano. El cargado a mano es de 4 a 32 letras y números: se le sacan los signos (espacios, guiones,
  puntos) y, si lo que queda es otra cosa, no se guarda y se dice «Un código de 4 a 32 letras y
  números». El de la lista queda como viene.
- **R7.2** **Cargarlo a mano** pide «Cambiar los datos de un producto»: en la ficha se lo escanea con
  el lector (Zócalo 03 · R9) o se lo tipea, y reemplaza al que tenía. «Sacar el código» lo deja sin código.
  Se guarda al cambiarlo, con «Deshacer» como R1.4, que lo deja como estaba. Dos personas a la vez:
  R1.5.
- **R7.3** **Cargado o sacado a mano, ninguna lista lo vuelve a tocar** (08 · R7.3), como la unidad y
  el IVA. «Deshacer» devuelve también eso: si era el de la lista, la lista lo vuelve a poner.
- **R7.4** **Si otro producto ya tiene ese código,** se guarda igual y la ficha dice cuál lo tiene,
  con un acceso a su ficha: puede ser el mismo artículo de otro proveedor, que se puede unir
  (sección 12) y queda sugerido en Duplicados (R11.2). Mientras tanto, buscar ese código muestra los
  dos.
- **R7.5** **Leer un código en la búsqueda** lo deja escrito ahí, y se busca como cualquier código
  escrito entero (R3.2), aunque haya filtros puestos:
  - si un solo producto lo tiene, se abre su ficha;
  - si lo tienen varios, quedan en la lista para elegir uno;
  - si ninguno, dice «Ningún producto tiene el código <código>» y, a quien tiene «Cambiar los datos de
    un producto», le ofrece «Cargarlo a un producto»: se busca por palabras, se elige uno y el código
    queda guardado en él (R7.2), con «Deshacer»;
  - si ninguno activo pero sí uno dado de baja, dice «Lo tiene <descripción>, dado de baja», con un
    acceso a su ficha, en vez de ofrecer cargarlo.
- **R7.6** **Enter en la búsqueda,** con un código escrito entero que tiene un solo producto, abre su
  ficha. Así anda también un lector por USB, que escribe el código y aprieta Enter: la búsqueda es un
  formulario que se manda con Enter, como cualquiera del navegador, y anda sin «Atajos de teclado»
  (Zócalo 03 · R9.9).
- **R7.7** **Sin conexión,** lo leído queda escrito en la búsqueda, en gris como todo (R6.2), y se
  busca solo cuando vuelve. Cargar un código no se puede (R6.2).

## 8. La foto

- **R8.1** **Un producto tiene a lo sumo una foto,** para reconocerlo en el mostrador. La pone una
  persona: ninguna lista trae fotos ni las toca.
- **R8.2** **Ponerla, cambiarla o sacarla** pide «Cambiar los datos de un producto». Se guarda al
  elegirla, sin confirmar, con «Deshacer» durante 5 segundos (R1.4), que deja la foto de antes o el
  producto sin foto. Pasado eso, la foto de antes se borra y no se recupera. «Quitar la foto» lo deja
  sin foto, también con «Deshacer». Dos personas a la vez: R1.5, con la foto nueva ya en la ficha.
- **R8.3** **De dónde sale:**
  - en el celular, «Sacar la foto» abre la cámara propia del teléfono (con su enfoque, su flash y su
    «repetir») y, al aceptarla, queda puesta (con una foto ya puesta, dice «Sacar otra foto»); «Elegir de la galería» usa una que ya está en el
    celular;
  - en la computadora, se elige un archivo, se lo arrastra a la ficha o se pega una imagen copiada
    con Ctrl + V (por ejemplo, de la página del fabricante);
  - en la computadora, también «Sacar con el celular», que se la pide al celular vinculado (R8.12).
- **R8.4** **Se acepta una foto JPEG, PNG o WebP de hasta el tamaño de Administración** (06 · R12.1;
  de arranque, 20 MB). Otra cosa no se guarda, no cambia nada y dice «Una foto JPEG, PNG o WebP de
  hasta 20 MB», con el tamaño de ahora. Una foto HEIC (la de un iPhone elegida de la
  galería) dice «Ese formato no se puede usar: sacala con la cámara», que la entrega en JPEG. Un
  archivo que dice ser una imagen y no se puede leer dice «No se pudo leer la foto».
  Con menos de 2 GB libres en el disco del servidor no se acepta ninguna y dice «No hay lugar para
  más fotos: avisale al administrador». Quien manda 3 archivos en 10 minutos que hacen caer al que
  achica las fotos espera 10 minutos para subir otra («Muchos pedidos seguidos: esperá un momento.»).
- **R8.5** **Se guarda como sale, sin edición:** derecha según cómo se sostuvo el celular, sin
  recortar ni girar a mano. **El archivo que se sube nunca se guarda:** se achica y se guarda solo
  lo achicado, en dos tamaños que fija el sistema (06 · R12.3), los justos para la ficha y la lista
  en el celular y la computadora: la de la ficha, de 800 píxeles de lado más largo y de 60 KB como
  mucho (si no entra, se baja la calidad y, si hace falta, el tamaño), y una miniatura cuadrada de 192
  píxeles, recortada al centro, para la lista. De lo que trae el archivo se guarda solo la imagen: ni
  el lugar donde se sacó, ni el modelo del celular, ni la fecha.
- **R8.6** **Dónde se ve,** con solo la sesión (R4.1): la miniatura en cada renglón de la lista y la
  foto en la ficha; tocarla la abre a pantalla completa, y la × o «atrás» la cierra (con «Atajos de teclado», también
  Esc). Sin foto, la ficha
  dice «Sin foto» y el renglón deja su lugar vacío, así los renglones quedan alineados.
- **R8.7** **El filtro «Sin foto»** se combina con todos: con la marca, con «Sin precio» y con
  «Dados de baja». Arriba se suma cuántos están sin foto: «30 productos · 4 sin precio · 12 sin
  foto». Como los otros dos números, cuenta todo el catálogo o la marca elegida, sin mirar lo buscado
  ni los filtros (R3.4): así dice siempre cuánto falta. Con «Dados de baja»: «12 dados de baja · 5 sin
  foto».
- **R8.8** **Mientras se sube,** la ficha muestra el avance y no deja poner otra; si se corta la
  conexión o el servidor no la recibe, dice «No se pudo guardar. Probá de nuevo.» y la foto queda como
  estaba. Si se elige otro producto mientras sube, la subida sigue y la foto queda en el producto
  para el que se eligió.
- **R8.9** **Sin conexión** se ve la foto que ya se había visto, en gris como todo (R6.2), y poner una
  no se puede. Con el celular y la computadora vinculados, la foto nueva se ve en los dos (R6.1), y
  **las imágenes las pide cada uno al servidor,** aunque estén conectados directo (la excepción de
  03 · R6.2): el celular que sigue a la computadora baja las miniaturas y las fotos que ella muestra.
  Mientras la aplicación está abierta, una imagen ya vista no se vuelve a bajar; no se guardan en el
  dispositivo.
- **R8.10** **Un producto dado de baja** se puede fotografiar igual (R1.6).
- **R8.11** **En la computadora:** «Foto», en «Otras cosas» de la ficha (Zócalo 00 · R2.14), lleva a la
  foto, con «Elegir un archivo» y, al lado, «Sacar con el celular». Con un producto elegido, pegar
  (Ctrl + V, lo que hace el navegador al pegar) pone como su foto una imagen copiada; un texto copiado
  se pega como siempre, donde está el cursor. Con «Atajos de teclado» (Zócalo 13), Enter sobre la
  foto elige un archivo, y Tab lleva a «Sacar con el celular».
- **R8.12** **«Sacar con el celular»** (b2b), en la ficha de la computadora, le pide la foto al celular
  vinculado, con el servicio de Zócalo 03 · R10. Lo ve quien tiene «Cambiar los datos de un producto», y está
  apagado sin conexión con el servidor (R8.9: aunque el celular y la computadora se hablen por el
  Wi-Fi, la foto no se podría guardar) y mientras otra foto sube (R8.8). El celular dice «La computadora
  quiere una foto de <descripción>». La que llega, achicada a 1.200 píxeles, se sube como un archivo
  elegido en la computadora: con su avance, sus mensajes (R8.4, R8.8) y «Deshacer». Elegir otro
  producto en la computadora cierra el pedido en los dos; si la foto ya estaba viajando o subiendo,
  sigue y queda en el producto para el que se pidió, con el aviso que lo nombra (E73). Elegir,
  arrastrar o pegar un archivo con el pedido abierto lo cierra: vale el archivo. Mientras una foto del
  celular está llegando, las otras formas de poner una foto están apagadas, en todos los productos.

## Lo que no está en la etapa c, y por qué

- **Nada se une solo:** ni una regla ni Claude unen dos productos; lo decide siempre una persona
  (R11.6). Una unión equivocada mezcla el stock y las ventas de dos artículos distintos.
- **Dos códigos de un mismo proveedor no se unen:** los duplicados son entre proveedores (R12.3). Si
  un proveedor trae dos veces lo mismo, se le pide que corrija su lista.
- **No se unen de a muchos:** cada par se mira y se decide; a un producto unido se le suman más
  proveedores de a uno (R12.10).
- **No hay historia de proveedores, de clientes ni de ventas:** «Historia» es solo de productos
  (R14.6). Lo demás se consulta en Quién hizo qué (05).
- **La foto con la que se busca no se guarda,** ni en el dispositivo ni en el servidor (R15.4): sirve
  para encontrar palabras, no para quedarse.
- **Nada del mostrador espera a la IA:** sin conexión, sin clave o con el tope alcanzado, los
  duplicados se sugieren solo con reglas y la búsqueda se tipea (R11.4, R15.3; constitución, XIV).
- **No hay avisos que lleguen solos** cuando aparecen duplicados: se ve su número en el menú
  (R11.1).
- **Las reglas del stock, el sector, el mínimo, «Viene de a N», los combos, los servicios, las
  ofertas y los dólares** están en sus capítulos (09, 16, 11, 10 y 08). Acá solo se dice dónde se
  ven en la búsqueda y en la ficha (sección 9).

## 9. Lo que otros capítulos suman a la búsqueda y a la ficha

- **R9.1** **El stock se ve en cada resultado de la búsqueda y en la ficha,** con solo la sesión: la
  cantidad con su unidad y las marcas «sin contar», «N apartados» y «stock bajo» (09). Un combo y un
  servicio no muestran stock propio (10).
- **R9.2** **Un producto dado de baja que todavía tiene stock sigue apareciendo en la búsqueda,**
  marcado «Dado de baja», hasta que su stock llega a 0 (09); desde ahí se ve solo con el filtro
  «Dados de baja» (R1.6). Uno dado de baja y «sin contar» no aparece, salvo que haya recibido compras
  (09).
- **R9.3** **En la ficha se corrige el stock** con «Hay N» y «Sacar N», y se ve su historia (09).
  Quién puede y qué pasa lo dice Stock.
- **R9.4** **El sector** del producto se ve en la ficha, o «Sin sector», y se le pone desde ahí,
  eligiéndolo de la lista de sectores, con «Contar stock» (16). Se guarda al elegirlo, con
  «Deshacer» (R1.4).
- **R9.5** **El mínimo** (09) y **«Viene de a N»** (11) se ven en la ficha y se cargan a mano ahí, con
  «Cambiar los datos de un producto» (R4.3). Los dos son opcionales, y se guardan al cambiarlos, con
  «Deshacer» (R1.4).
- **R9.6** **Un combo** (10) es un producto más del catálogo: se busca como cualquiera, marcado
  «Combo», y su ficha muestra sus componentes con sus cantidades, su descuento y su precio. Se arma
  en Catálogo → Productos, con «Cambiar los datos de un producto». No tiene proveedor, costo ni
  margen propios, su precio se redondea al paso, no hay combos dentro de combos (10) y no se une ni se
  separa (R12.3).
- **R9.7** **Los productos propios y los servicios** (10) salen de la lista propia de la ferretería
  (08 · R14). Un producto propio es un producto como cualquiera. Un servicio se ve marcado
  «Servicio»: su ficha no tiene stock, costo, margen ni «Así se calcula», y su precio es el que dice
  la lista propia, sin redondear (08 · R14.5).
- **R9.8** **Una oferta** (08 · R13): mientras dura, el resultado de la búsqueda y la ficha dicen «En
  oferta hasta el <fecha>» junto al precio, con solo la sesión. Con «Ver costos», «Así se calcula»
  muestra además el paso de la oferta, con su porcentaje.
- **R9.9** **Un costo en dólares** (08 · R15): con «Ver costos», «Así se calcula» muestra el costo en
  dólares y la cotización con la que se pasó a pesos. El precio de venta se ve siempre en pesos. Sin
  cotización cargada, lo que viene en dólares dice «sin precio» (08 · R15.4).

## 10. El proveedor en uso

- **R10.1** **Un producto puede tener más de un proveedor,** después de unirlo con su duplicado
  (sección 12). Con «Ver costos», la ficha los muestra todos: cada uno con su código, su costo con su
  cuenta (08 · R3.4) y la fecha de la lista de la que sale.
- **R10.2** **El costo del producto es el de su proveedor en uso: el más barato.** Se comparan los
  costos como los calcula Listas (08 · R3.1): sin IVA, con sus descuentos, con la oferta que esté
  vigente (08 · R13.5) y, si está en dólares, pasado a pesos con la cotización (08 · R15.2). Con el
  mismo costo, queda el de la lista más nueva.
- **R10.3** **Un costo viejo no cuenta para elegir el más barato:** el que sale de una lista de más
  días que los que fija un Administrador (06 · R14.4); de arranque, 90. Puede ser un precio que el proveedor
  ya no respeta. Si todos son viejos, se elige el más barato entre todos. La ficha marca cada costo
  viejo con «Lista de hace N días».
- **R10.4** **Si alguien elige otro proveedor a mano, se respeta,** aunque no sea el más barato. La
  ficha dice «Elegido a mano» y, si hay uno más barato que cuenta, lo avisa: «Bulonera Centro lo
  tiene a $ 1.420,00, un 8 % menos», con «Volver al más barato», que saca la elección a mano (el que
  avisa es el más barato: un solo botón). Elegir el proveedor o volver al más barato pide «Cambiar márgenes»
  (R4.3), porque cambia el precio; se guarda al hacerlo, con «Deshacer» (R1.4).
- **R10.5** **El proveedor en uso se vuelve a elegir solo** cada vez que cambia algo que lo decide:
  una lista aplicada, una oferta que empieza o termina, la cotización, o un costo que pasa a ser
  viejo. El precio de venta cambia con él, sin que nadie haga nada (R2.5). Si el elegido a mano deja
  de traer el producto o se da de baja, la elección a mano se pierde y vuelve a valer el más barato.
- **R10.6** **«Así se calcula»** dice de qué proveedor sale el costo y, si fue elegido a mano, lo
  dice.
- **R10.7** **Si ningún proveedor le da costo,** el producto dice «sin costo» (R2.4); si ninguno lo
  trae ya, queda dado de baja (08 · R7.4).

## 11. Encontrar duplicados

- **R11.1** **Catálogo → Duplicados** muestra las sugerencias pendientes: pares de productos que
  pueden ser el mismo artículo, de proveedores distintos. La ve quien tiene «Unir productos» (R16.1);
  cuántas hay pendientes se ve en el menú, al lado de «Duplicados», y llega con los pedidos que la
  aplicación ya hace (constitución, III).
- **R11.2** **Primero se sugiere con reglas, sin IA.** Dos productos de proveedores distintos son una
  sugerencia si tienen:
  - **el mismo código de barras,** comparado como en la búsqueda (R3.2): motivo «Mismo código de
    barras»;
  - **la misma descripción,** sin mirar acentos, mayúsculas, signos ni espacios («Tarugo S-8» y
    «TARUGO S8»): motivo «Misma descripción».

  Entran también los dados de baja: un artículo que pasó a otro proveedor queda dado de baja con su
  stock, y unirlo es la forma de pasarlo (09). No entran los combos, los servicios, dos productos
  que comparten un proveedor ni un par ya marcado «Son distintos» (R11.7). **Un grupo de más de 20
  productos con el mismo código de barras o la misma descripción** (todos «S/D», o un código repetido
  por un error de una lista) no se sugiere par por par: queda anotado cuántos productos se saltearon
  (R16.3).
- **R11.3** **Para las descripciones parecidas, Claude** (constitución, XIV). Los pares candidatos
  son los que el buscador ya encuentra parecidos: productos de proveedores distintos que aparecen al
  buscar la descripción del otro, con las reglas de R3.1, y no son iguales.
  De cada par, Claude dice «es el mismo», «puede ser» o «son distintos», con el motivo en una frase.
  Los dos primeros quedan como sugerencia, con el motivo «Claude: es el mismo» o «Claude: puede ser»
  y su frase a la vista; «son distintos» no se muestra y ese par no se vuelve a consultar. A Claude se
  le mandan la descripción, la marca, la unidad y el código de barras de cada producto: nunca costos,
  márgenes, precios ni proveedores.
- **R11.4** **Alcanzado el tope de la IA, quedan solo las reglas** (08 · R11.8); lo mismo sin clave,
  sin crédito o si Claude no contesta. La pantalla lo dice («Solo con reglas: se alcanzó el tope de
  la IA de este mes») y nada se frena. **Con «Duplicados» apagado en Administración,** o con toda
  la IA apagada (06 · R13.7), pasa lo mismo sin ser un error: quedan solo las reglas, la pantalla
  dice «Solo con reglas: la IA está apagada» y no se suma ninguna anomalía. Las sugerencias que
  Claude ya había dado quedan como estaban.
- **R11.5** **Cuándo se buscan:**
  - **al aplicar una lista** (08 · R6), solo con sus productos nuevos, cada uno contra todo el
    catálogo. Se hace después de aplicar, sin demorarlo, con los permisos de quien la aplicó: si no
    tiene «IA» o «Unir productos», se buscan solo con reglas (R11.2), y lo que gasta la IA queda a su
    nombre;
  - **a pedido,** con «Buscar duplicados», en todo el catálogo, con el avance a la vista (Zócalo 00 ·
    R7.3) y «Cancelar». Hay una sola búsqueda a la vez: si otra persona ya la pidió, se ve su
    avance.
- **R11.6** **Nada se une solo:** una sugerencia, también la de «Mismo código de barras», espera a
  que una persona decida.
- **R11.7** **Una sugerencia muestra los dos productos lado a lado:** descripción, marca, código de
  barras, proveedor, costo y fecha de su lista, unidad, foto, stock y el motivo. Se contesta con:
  - **«Es el mismo»,** que lleva a unirlos (sección 12);
  - **«Son distintos»,** que la saca y ese par no vuelve a aparecer, ni por reglas ni por Claude.
    Lleva «Deshacer» (R1.4);
  - **«Después»,** que la deja pendiente, al final de la lista.
- **R11.8** **El orden y el filtro:** primero las más seguras («Mismo código de barras», «Misma
  descripción», «Claude: es el mismo», «Claude: puede ser»). Se filtra por motivo con un
  desplegable que dice la cantidad de cada motivo.
- **R11.11** **La acción principal depende de qué tan segura es la sugerencia** (Zócalo 00 · R1.12). En las
  seguras («Mismo código de barras», «Misma descripción» y «Claude: es el mismo»), **«Es el mismo» es
  el botón principal**. Las dudosas, «Claude: puede ser», van al final de la cola, también detrás de
  las que se dejaron para «Después», y en ellas **«Después» es el botón principal**, el destacado:
  comparar dos productos parecidos, a veces sin foto, es fácil de errar, y ante la duda conviene
  dejarla. «Es el mismo» y «Son distintos» siguen estando, con las mismas reglas. Vale
  igual en el celular y en la computadora.
- **R11.9** **Una sugerencia se cierra sola** cuando sus dos productos ya son uno, o cuando deja de
  ser cierta (a uno le cambiaron el código de barras, o los dos pasaron a tener un proveedor en
  común).
- **R11.10** **Si dos personas contestan la misma sugerencia,** vale la primera; la segunda ve «Ya la
  resolvió otra persona» y la lista al día.

## 12. Unir

- **R12.1** **Se une** desde una sugerencia, con «Es el mismo», o desde la ficha de un producto, con
  «Unir con…», que deja buscar el otro como en el catálogo. Pide «Unir productos».
- **R12.2** **Se elige cuál es el principal, y quedan sus datos:** la descripción con su marca, el
  código de barras, la foto, el margen, la unidad, el IVA, el mínimo (si no tiene, el del otro,
  R12.6) y «Viene de a N». Los códigos de los dos proveedores quedan en el producto unido, cada uno con su costo. Los datos del otro se
  descartan. De ahí en más, la descripción, la marca y el código de barras del unido los actualiza
  solo la lista del proveedor del principal (08 · R7.3); las de los otros proveedores cambian su
  costo y nada más.
- **R12.3** **No se unen,** y se dice por qué en el lugar:
  - **dos productos con un proveedor en común:** «Los dos son de Bulonera Centro: los duplicados son
    entre proveedores»;
  - **dos productos con distinta unidad:** «Tienen distinta unidad (un. y kg): igualala y volvé a
    unir», con un acceso a cada ficha;
  - un combo o un servicio (R9.6, R9.7).
- **R12.4** **Antes de unir se ve lo que va a pasar:** qué datos quedan y cuáles se descartan, el
  stock que resulta, el sector, el proveedor en uso y el precio de venta que queda, con sus avisos
  (R12.5 a R12.7). Se une con «Unir en este», con lo que queda escrito arriba («Queda Tarugo S8, con 34
  un.»), sin otra confirmación: se puede deshacer (R12.11).
- **R12.5** **El stock se suma** (09), y también lo apartado. Si alguno estaba «sin contar», el unido
  queda «sin contar», muestra el número que tenía el otro y va primero en «Para contar» (16).
- **R12.6** **El sector** es el del principal; si no tiene, el del otro. Si eran distintos, avisa:
  «Estaban en Estante 4 y en Pasillo 2: queda en Estante 4». **El mínimo,** lo mismo: el del
  principal y, si no tiene, el del otro (09 · R9.3).
- **R12.7** **Con distinto IVA se unen:** queda el del principal, y avisa («Uno tenía 21 % y el otro
  10,5 %: queda 21 %»).
- **R12.8** **Todo lo del otro pasa al unido:** sus ventas, sus pedidos, sus apartados, sus renglones
  de compra, su anomalía «no inventariado» (si los dos tenían una, queda una sola con la suma, 09),
  su lugar en los combos que lo tenían como componente (10), su historia (R14.6) y sus otras
  sugerencias pendientes.
- **R12.9** **El costo y el precio del unido** salen del proveedor en uso (sección 10), con el margen
  del principal: al unir, el precio de venta puede cambiar, y se ve antes (R12.4).
- **R12.10** **A un producto unido se le suman más proveedores,** de a uno, uniendo de nuevo.
- **R12.11** **Unir se deshace con «Deshacer»,** durante 5 segundos (R1.4): los dos productos vuelven
  a estar como estaban, con su stock, su foto y sus datos. Pasado eso, se vuelve atrás separando
  (sección 13), y la foto y los datos descartados del otro ya no se recuperan.
- **R12.12** **Una lista nueva que trae un producto ya unido** actualiza el costo de ese proveedor
  dentro del unido: no crea otro producto (08 · R7.1 reconoce el producto por el código dentro de su
  proveedor, también en un producto unido).
- **R12.13** **No se une mientras se aplica una lista** de alguno de sus proveedores: dice «Se está
  aplicando una lista de este proveedor: probá en un momento». Si dos personas unen lo mismo a la
  vez, se une una sola vez, y la segunda lo ve ya unido.
- **R12.14** **Lo hecho sin conexión que llega después de unir** (15) y nombra al producto que dejó
  de existir se aplica al unido.

## 13. Separar

- **R13.1** **Separar saca un proveedor de un producto unido,** desde la lista de proveedores de su
  ficha. Pide «Unir productos». Un producto con un solo proveedor no se separa.
- **R13.2** **Lo separado vuelve a ser un producto propio,** con el código y el costo de ese
  proveedor, la descripción, la marca y el código de barras que trae su lista, y el mismo margen,
  sector y unidad que el producto del que sale. No hereda la foto, el mínimo ni «Viene de a N».
- **R13.3** **El stock:** al separar se dice cuánto se lleva el producto separado, que se resta del
  que queda; no puede ser más de lo que hay. Lo que no se dice queda «sin contar» (09): sin decir
  nada, el separado arranca «sin contar» y el otro conserva su stock.
- **R13.4** **Las ventas pasadas quedan en el producto original,** con sus pedidos, sus apartados y
  su historia. La historia del separado empieza ahí, diciendo de qué producto salió.
- **R13.5** **Se separa con un botón que dice lo que va a pasar** («Separar Aceros Litoral y llevarse
  12 un.»). No lleva «Deshacer»: se vuelve atrás uniendo de nuevo.
- **R13.6** **El producto que queda vuelve a elegir su proveedor en uso** (R10.5): si el separado era
  el más barato, su costo y su precio cambian, y se ve antes de separar.

## 14. La historia

- **R14.1** **«Historia», en la ficha del producto,** muestra todo lo que le pasó, de lo más nuevo a
  lo más viejo. Se lee de Quién hizo qué (constitución, V), hasta donde este guarda: 5 años (05).
  Se baja de a partes.
- **R14.2** **Tres filtros,** que se combinan; sin ninguno, se ve todo:
  - **«Precio»:** cada cambio del costo, del margen y del precio de venta, con lo que lo cambió: una
    lista (cuál, de qué proveedor), un margen puesto a mano, el IVA, el redondeo, una oferta que
    empezó o terminó, la cotización, o el proveedor en uso;
  - **«Stock»:** cada cambio de stock, con su motivo (09);
  - **«Datos»:** la unidad, el IVA, el código de barras, la foto (si se puso, se cambió o se sacó),
    y las uniones y separaciones.
- **R14.3** **Cada renglón dice** cuándo, qué cambió, el valor de antes y el de después, qué lo causó
  y quién lo hizo.
- **R14.4** **Arriba, un gráfico chico del precio de venta en el tiempo,** con todo lo que la
  historia guarda. Tocar un punto lleva a su renglón.
- **R14.5** **Quién ve qué:** el precio de venta, el stock y los datos, cualquiera con sesión; el
  costo, el margen y los proveedores, solo con «Ver costos» (R4.1). Sin él, de una lista se ve que
  cambió el precio, y no el costo ni de quién es. El servidor manda solo lo que cada uno puede ver.
- **R14.6** **La historia es solo de productos.** La de un producto unido junta la de los dos, y dice
  cuáles renglones vienen del que dejó de existir.
- **R14.7** **Necesita conexión** (R6.2), y no se guarda en el dispositivo.

## 15. Buscar con una foto

- **R15.1** **En el celular, «Buscar con una foto»,** al lado de la caja de búsqueda de Catálogo y de
  la de Vender (10), abre la cámara del teléfono para sacarle una foto a la pieza que trae el
  cliente. En la computadora está solo con un celular vinculado: la foto se le pide a él, como la de
  la mercadería que llega (Zócalo 03 · R10; 11 · R7.3). Sin celular vinculado, la cámara se ve igual, con
  «Vinculá el celular»: al tocarla, ofrece vincularlo (03), en lugar de no verse.
- **R15.2** **Claude la describe con palabras de ferretería** (qué es, el material, la medida si se
  ve): esas palabras quedan escritas en la caja y se buscan como cualquier búsqueda (R3.1). Se pueden
  corregir tipeando.
- **R15.3** **Nunca frena:** siempre se puede tipear, también mientras se espera la respuesta, y
  tipear la cancela. Necesita conexión y entra en el tope de la IA (Zócalo 10 · R2): sin conexión, sin
  clave o con el tope alcanzado, el botón se ve apagado y dice por qué. Con «Buscar con una foto»
  apagado en Administración, o con toda la IA apagada (06 · R13.7), también: dice «La IA está
  apagada», se busca tipeando y no es un error.
- **R15.4** **La foto no se guarda:** viaja al servidor, de ahí a Claude, y se descarta. Queda solo
  lo que Claude contestó, en Quién hizo qué (R16.3).
- **R15.5** **Si Claude no la reconoce o no contesta a tiempo,** dice «No pude reconocerla: escribí
  qué es» y la caja queda como estaba.
- **R15.6** **No tiene permiso propio:** la usa quien puede buscar en esa pantalla (en Catálogo,
  cualquiera con sesión, R4.1).

## 16. Permisos, Quién hizo qué, el espejo y sin conexión de la etapa c

- **R16.1** **Un permiso nuevo, «Unir productos»,** en el grupo «Catálogo»: deja ver Duplicados,
  pedir «Buscar duplicados», contestar una sugerencia, unir y separar. Incluye «Ver costos» (08 ·
  R1.2): al tildarlo, se tilda solo (02 · R7.1). Como todo permiso nuevo, se le suma solo al rol
  Administrador (Zócalo 02 · R7.4). Sin él, «Duplicados» no está en el menú (Zócalo 02 · R7.7).
- **R16.2** **El servidor controla cada pedido** (R4.2): sin el permiso lo rechaza sin cambiar nada y
  queda como intento rechazado.
- **R16.3** **A Quién hizo qué** (Zócalo 05 · R1.1), en el grupo «Catálogo»:
  - **unir:** cuál quedó, los datos descartados del otro y el stock que tenía cada uno;
  - **separar:** qué proveedor se separó y cuánto stock se llevó;
  - **«Son distintos»,** con los dos productos;
  - **cada sugerencia de Claude,** con su respuesta y su motivo;
  - **«Buscar duplicados»:** quién lo pidió y cuántas sugerencias dejó; y, en esa búsqueda o en la de
    una lista, cuántos productos se saltearon por estar en un grupo de más de 20 (R11.2);
  - **elegir el proveedor en uso a mano,** o volver al más barato;
  - **buscar con una foto:** quién y las palabras que devolvió Claude, sin la foto.
- **R16.4** **Todo lo de la etapa c necesita conexión** (R6.2): Duplicados, unir, separar, la
  historia y buscar con una foto. Con el celular y la computadora vinculados, se espeja como
  cualquier pantalla (R6.1): la sugerencia abierta, lo elegido antes de unir y los filtros de la
  historia.

## 17. Lo que ve cada rol

- **R17.1** **Para cualquiera que use Catálogo,** con sus permisos: las etapas a y b: el producto, el margen y el precio, buscar, quién ve qué, el código de barras y la foto con la cámara del celular (R1 a R9).
- **R17.2** **La etapa c es del permiso «Duplicados e historia»** (02 · R9.2): el proveedor en uso, encontrar duplicados, unir, separar, la historia y buscar con una foto (R10 a R16). Quien no lo tiene: no ve la pestaña Duplicados, la ficha no tiene la historia ni los proveedores de un producto unido, y la búsqueda no tiene el botón de la foto. El costo de un producto unido sale del proveedor en uso para todos (02 · R9.3).
- **R17.3** **Buscar con una foto y las sugerencias de duplicados con IA:** piden además el permiso «IA» (02 · R9.3): quien no lo tiene no ve el botón de la foto, y las sugerencias que pide salen solo de las reglas.
- **R17.4** **Fuera de esta etapa, con la tienda (18):** desinstalar «Duplicados e historia» no deja mientras haya productos unidos: primero se separan (18 · R4.3).
- **R17.5** **Quien no tiene «Atajos de teclado»** (Zócalo 13; 02 · R9.2) hace todo con el mouse, y la búsqueda sigue
  andando con un lector por USB (R7.6). Con ella, las teclas de la lista y de la ficha son sus atajos
  de arranque ([pantallas](screens.md)), que cada persona puede cambiar.

## Escenarios

### El producto

- **E01** **Dado** un producto nuevo de una lista, **cuando** se lo mira, **entonces** es «un.», tiene
  el IVA de su lista y dice «sin precio».
- **E02** **Dado** quien tiene «Cambiar los datos de un producto», **cuando** le pasa la unidad a kg,
  **entonces** se guarda sin tocar «Guardar» y aparece «Deshacer», que durante 5 segundos la vuelve a
  «un.».
- **E03** **Dado** un producto con el IVA cambiado a mano a 27 %, **cuando** se aplica una lista que
  dice 21 %, **entonces** el producto sigue con 27 %.
- **E04** **Dado** dos personas que miran un producto con margen 50 %, **cuando** la primera lo pasa a
  80 % y después la segunda a 60 %, **entonces** queda 80 % y a la segunda se le dice «Lo cambió otra
  persona recién: ahora dice 80 %».
- **E05** **Dado** un producto que la última lista dejó de traer, **cuando** se busca su descripción,
  **entonces** no aparece; con el filtro «Dados de baja», sí, con su margen.

### El margen y el precio

- **E06** **Dado** un producto con costo $ 1.500 e IVA 21 % y el paso en $ 1.000, **cuando** se le
  elige margen 100 %, **entonces** su precio es $ 4.000 y «Así se calcula» muestra $ 3.630 antes de
  redondear.
- **E07** **Dado** el paso en $ 0,05 y un precio calculado de $ 10,12, **cuando** se lo mira,
  **entonces** se cobra $ 10,15 y se ve con dos decimales.
- **E08** **Dado** «sin redondeo» y un precio calculado de $ 10,123, **cuando** se lo mira,
  **entonces** se cobra $ 10,13.
- **E09** **Dado** quien tiene «Cambiar márgenes», **cuando** escribe 0, 10.001 o 12,5, **entonces** no
  se guarda y se dice «Un número entero de 1 a 10.000».
- **E10** **Dado** un producto con margen, **cuando** una lista le cambia el costo, **entonces** su
  precio cambia solo, con el mismo margen.
- **E11** **Dado** un producto que su proveedor dejó de traer, **cuando** se lo mira con el filtro
  «Dados de baja», **entonces** dice «sin costo».

### Buscar

- **E12** **Dado** un producto «Tornillo autoperforante 8 x 1», **cuando** se busca «autoperf torn»,
  «tornilo» o «TORNILLO», **entonces** aparece.
- **E13** **Dado** un producto con código «A-1.2» y otro cuya descripción tiene «A12», **cuando** se
  busca «A12», **entonces** el del código va primero.
- **E14** **Dado** un producto con código de barras 7790001000017, **cuando** se lo escribe entero,
  **entonces** aparece primero.
- **E15** **Dado** 100.000 productos, **cuando** se busca una palabra, **entonces** contesta en menos de
  100 ms.
- **E16** **Dado** 30 productos, 4 sin margen, **cuando** se abre el catálogo sin nada escrito,
  **entonces** se ven en orden alfabético y arriba dice «30 productos · 4 sin precio».

### Quién ve qué

- **E17** **Dado** una persona sin ningún permiso del catálogo, **cuando** mira un producto, **entonces**
  ve su precio de venta, y no su margen, su costo, su proveedor ni «Así se calcula».
- **E18** **Dado** un rol al que se le tilda «Cambiar márgenes», **cuando** se lo mira, **entonces**
  «Ver costos» quedó tildado solo y no se puede destildar.
- **E19** **Dado** una persona sin «Cambiar márgenes», **cuando** le manda al servidor un margen,
  **entonces** no cambia nada, se le dice qué permiso falta y queda en Quién hizo qué como rechazado.
- **E20** **Dado** un cambio de margen de 50 % a 80 %, **cuando** se abre Quién hizo qué, **entonces**
  se ve quién lo hizo, el producto, 50 % y 80 %.

### El espejo y sin conexión

- **E21** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se busca y se
  elige un producto, **entonces** el celular muestra lo mismo.
- **E22** **Dado** el catálogo abierto, **cuando** se corta la conexión, **entonces** se ve en gris lo
  último que se vio, con «Reintentar», y no se puede cambiar el margen.

### Lo que se sumó al revisar el diseño

- **E23** **Dado** un producto con el IVA de su lista en 21 %, **cuando** se lo pasa a 27 % y se toca
  «Deshacer», **entonces** vuelve a 21 % y la próxima lista que diga 10,5 % se lo cambia.
- **E24** **Dado** un producto «Tornillo», **cuando** se busca «tornilo», **entonces** aparece; **y
  cuando** se busca «tornu», **entonces** no.
- **E25** **Dado** 199.990 productos activos, **cuando** se aplica una lista que crearía 20 más,
  **entonces** no se aplica y dice que se pasaría de 200.000.
- **E26** **Dado** una persona sin sesión, **cuando** pide el catálogo al servidor, **entonces** no
  recibe nada.
- **E27** **Dado** dos productos dados de baja, «Gancho Bremen» y «Grampa», **cuando** con el filtro
  «Dados de baja» se busca «ganc» o se elige la marca Bremen, **entonces** aparece solo el gancho.
- **E28** **Dado** un rol al que se le tilda «Ver quién hizo qué», **cuando** se lo mira, **entonces**
  «Ver costos» quedó tildado solo y no se puede destildar.

### El código de barras (b1)

- **E39** **Dado** un producto sin código de barras y quien tiene «Cambiar los datos de un producto»,
  **cuando** en su ficha escanea «7790001000017», **entonces** queda guardado, con «Deshacer», y
  buscarlo encuentra ese producto.
- **E40** **Dado** E39, **cuando** se aplica una lista que le trae otro código, **entonces** sigue con
  «7790001000017».
- **E41** **Dado** un producto con el código de su lista, **cuando** se le carga otro y se toca
  «Deshacer», **entonces** vuelve el de la lista, y la próxima lista se lo puede cambiar.
- **E42** **Dado** un producto, **cuando** se le tipea «12 3» o un código de 33 letras, **entonces** no
  se guarda y dice «Un código de 4 a 32 letras y números».
- **E43** **Dado** «Tarugo S8» con el código 7790001000017, **cuando** se le carga el mismo código a
  «Tarugo 8 mm» de otro proveedor, **entonces** se guarda y la ficha dice que también lo tiene
  «Tarugo S8»; **y cuando** se escanea ese código en la búsqueda, quedan los dos en la lista.
- **E44** **Dado** un producto con código, **cuando** se toca «Sacar el código», **entonces** queda sin
  código y la próxima lista no se lo vuelve a poner.
- **E45** **Dado** la búsqueda de Catálogo, **cuando** se escanea el código de un solo producto,
  **entonces** el código queda escrito y se abre su ficha.
- **E46** **Dado** la búsqueda de Catálogo y quien tiene «Cambiar los datos de un producto», **cuando**
  se escanea un código que ningún producto tiene, **entonces** dice «Ningún producto tiene el código
  …» con «Cargarlo a un producto»; **y cuando** se busca «martillo» y se elige uno, el código queda
  guardado en él. Sin el permiso, solo lo dice.
- **E47** **Dado** la computadora con un lector por USB, con o sin «Atajos de teclado», **cuando** lee
  el código de un producto (lo escribe en la búsqueda y aprieta Enter), **entonces** se abre su ficha.
- **E48** **Dado** el celular sin conexión, **cuando** escanea en la búsqueda, **entonces** el código
  queda escrito en gris; **y cuando** vuelve la conexión, se busca solo.
- **E49** **Dado** quien no tiene «Cambiar los datos de un producto», **cuando** le manda al servidor
  un código para un producto, **entonces** lo rechaza sin cambiar nada (R4.2).
- **E50** **Dado** un cambio de código de «7790001000017» a «7790001000024», **cuando** se abre Quién
  hizo qué, **entonces** dice quién, qué producto y los dos códigos.
- **E51** **Dado** un producto con el código «0036000291452» en su lista, **cuando** se escanea
  «036000291452», **entonces** se abre su ficha.
- **E52** **Dado** un producto dado de baja con el código 7790001000017 y ninguno activo con ese
  código, **cuando** se lo escanea en la búsqueda, **entonces** dice «Lo tiene <descripción>, dado
  de baja», con un acceso a su ficha, y no ofrece cargarlo.
- **E53** **Dado** quien tiene «Cambiar los datos de un producto», **cuando** le carga a un producto
  «AB-123.4», **entonces** se guarda «AB1234».
- **E54** **Dado** un producto con el código de su lista, **cuando** se aplica una lista de su
  proveedor sin la columna del código de barras, **entonces** sigue con su código; **y cuando** se
  aplica una con esa columna y la celda vacía, queda sin código.
- **E55** **Dado** el filtro de la marca Bremen, **cuando** se escanea el código de un producto de otra
  marca, **entonces** se abre su ficha.

### La foto (b2a)

- **E56** **Dado** un producto sin foto y quien tiene «Cambiar los datos de un producto» en el
  celular, **cuando** toca «Sacar la foto» y acepta la que sacó, **entonces** queda puesta, con
  «Deshacer», y se ve en su renglón y en su ficha.
- **E57** **Dado** un producto con foto, **cuando** se le pone otra y se toca «Deshacer» antes de los 5
  segundos, **entonces** vuelve la de antes; **y si** se dejan pasar, la de antes ya no se puede
  recuperar.
- **E58** **Dado** un producto con foto, **cuando** se toca «Quitar la foto», **entonces** queda sin
  foto, con «Deshacer», y la ficha dice «Sin foto».
- **E59** **Dado** la ficha en la computadora, **cuando** se copia una imagen de una página y se
  aprieta Ctrl + V, **entonces** queda como la foto del producto elegido; **y cuando** se arrastra un
  archivo JPEG a la ficha, también.
- **E60** **Dado** la ficha, **cuando** se elige un PDF, un archivo de 21 MB o un texto con nombre
  «.jpg», **entonces** no cambia nada y dice «Una foto JPEG, PNG o WebP de hasta 20 MB» (o «No se
  pudo leer la foto», el del texto).
- **E61** **Dado** el celular, **cuando** se elige de la galería una foto HEIC, **entonces** no cambia
  nada y dice «Ese formato no se puede usar: sacala con la cámara».
- **E62** **Dado** una foto sacada con el celular de costado y con su ubicación guardada, **cuando** se
  pone, **entonces** se ve derecha y lo guardado no tiene la ubicación.
- **E63** **Dado** quien no tiene «Cambiar los datos de un producto», **cuando** mira la ficha,
  **entonces** ve la foto y no tiene cómo cambiarla; **y cuando** le manda una foto al servidor, la
  rechaza sin cambiar nada (R4.2).
- **E64** **Dado** 30 productos, 12 de ellos sin foto y 4 de esos sin precio, **cuando** se eligen
  «Sin foto» y «Sin precio», **entonces** quedan los 4 y arriba sigue diciendo «30 productos · … · 12
  sin foto».
- **E65** **Dado** una foto que se está subiendo, **cuando** se corta la conexión, **entonces** dice
  «No se pudo guardar. Probá de nuevo.» y el producto queda con la foto de antes.
- **E66** **Dado** una foto que se está subiendo para «Martillo», **cuando** se elige otro producto,
  **entonces** la foto queda en «Martillo» y no en el elegido.
- **E67** **Dado** dos personas con la ficha de «Martillo» abierta, **cuando** la primera le pone una
  foto y después la segunda otra, **entonces** queda la primera y a la segunda se le dice «Lo cambió
  otra persona recién», con la foto nueva a la vista.
- **E68** **Dado** el celular y la computadora vinculados, **cuando** el celular le pone una foto al
  producto que muestran, **entonces** la computadora la ve sin hacer nada.
- **E69** **Dado** un cambio de foto, **cuando** se abre Quién hizo qué, **entonces** dice quién, qué
  producto y si la puso, la cambió o la sacó.
- **E70** **Dado** la ficha en la computadora, **cuando** se elige «Foto» en su menú «Otras cosas» y se toca
  «Elegir un archivo», **entonces** se abre para elegir un archivo; **y cuando** se toca la foto, se ve a pantalla
  completa y la × la cierra; con «Atajos de teclado», también Esc.

### Pedírsela al celular (b2b)

- **E71** **Dado** la ficha de «Martillo» en la computadora, con el celular vinculado y conectado,
  **cuando** se toca «Sacar con el celular», **entonces** el celular dice «La computadora quiere una
  foto de Martillo carpintero»; **y cuando** se saca y se acepta, la foto queda puesta en «Martillo»,
  se ve en los dos y la computadora ofrece «Deshacer».
- **E72** **Dado** E71 con el pedido esperando, **cuando** en la computadora se elige otro producto,
  **entonces** el pedido se cierra en los dos.
- **E73** **Dado** E71 con la foto ya viajando, **cuando** en la computadora se elige otro producto,
  **entonces** la foto queda puesta en «Martillo» y el aviso dice «Le pusiste la foto a Martillo
  carpintero».
- **E74** **Dado** la computadora sin conexión con el servidor y conectada directo con el celular,
  **cuando** se mira la ficha, **entonces** «Sacar con el celular» se ve apagado.
- **E75** **Dado** una persona sin «Cambiar los datos de un producto», **cuando** mira la ficha en la
  computadora, **entonces** no ve «Sacar con el celular».
- **E76** **Dado** una foto puesta con «Sacar con el celular», **cuando** se abre Quién hizo qué,
  **entonces** dice que esa persona le puso la foto al producto, igual que si la hubiera elegido en la
  computadora.

### Las pantallas (a2)

- **E29** **Dado** el catálogo abierto, **cuando** se escribe «torn» letra por letra, **entonces** la
  lista se pone al día mientras se escribe, sin pedirle al servidor una vez por cada letra.
- **E30** **Dado** más de 50 productos, **cuando** se llega al final de la lista, **entonces** llegan
  los 50 siguientes solos.
- **E31** **Dado** el filtro «Sin precio» y quien tiene «Cambiar márgenes», **cuando** le pone margen
  100 % al primero, **entonces** ese producto se queda en su lugar con su precio nuevo y se puede
  elegir el siguiente de un toque (con «Atajos de teclado», ↓).
- **E32** **Dado** la ficha de un producto con costo $ 1.500 y los márgenes rápidos de arranque,
  **cuando** la mira quien tiene «Cambiar márgenes», **entonces** cada margen rápido dice el precio
  que daría, con el paso de ahora.
- **E33** **Dado** un producto que la lista del 14/8 dejó de traer, **cuando** se abre su ficha,
  **entonces** dice «Dado de baja desde la lista del 14/8» a quien tiene «Ver costos», y solo «Dado
  de baja» a quien no; y se le puede cambiar el margen.
- **E34** **Dado** la computadora con «Atajos de teclado» y el cursor en cualquier lugar de Catálogo → Productos, **cuando**
  se aprieta «/», **entonces** el cursor va a la búsqueda; con Esc, la búsqueda se vacía.
- **E35** **Dado** la computadora, **cuando** se abre Catálogo, **entonces** se ve Productos, la ficha
  dice «Elegí un producto»; con «Atajos de teclado», ↓ elige el primero.
- **E36** **Dado** el filtro «Sin precio», **cuando** se elige «Dados de baja», **entonces** «Sin
  precio» se saca; la marca elegida sigue.
- **E37** **Dado** «Atajos de teclado» y la búsqueda con «caño 1/2"», **cuando** se escribe la comilla (Mayús + 2),
  **entonces** el margen del producto elegido no cambia; con Alt + 2, sí.
- **E38** **Dado** el filtro «Dados de baja» y 12 productos dados de baja, **cuando** se lo mira,
  **entonces** arriba dice «12 dados de baja».

### Lo que otros capítulos suman (c)

- **E77** **Dado** un producto con 12 un. en stock, 2 apartadas y por debajo de su mínimo, **cuando**
  se lo busca, **entonces** su renglón y su ficha dicen «12 un.», «2 apartados» y «stock bajo».
- **E78** **Dado** un producto dado de baja con 3 un. en stock, **cuando** se busca su descripción,
  **entonces** aparece, marcado «Dado de baja»; **y cuando** su stock llega a 0, deja de aparecer y
  se ve solo con el filtro «Dados de baja».
- **E79** **Dado** un servicio «Copia de llave» de la lista propia, **cuando** se abre su ficha,
  **entonces** dice «Servicio» y su precio, y no tiene stock, costo, margen ni «Así se calcula».
- **E80** **Dado** un producto con una oferta vigente hasta el 31/8, **cuando** lo busca alguien sin
  «Ver costos», **entonces** ve su precio de oferta y «En oferta hasta el 31/8», y no el porcentaje.
- **E81** **Dado** un producto con costo en dólares y quien tiene «Ver costos», **cuando** abre «Así
  se calcula», **entonces** ve el costo en dólares, la cotización usada y el costo en pesos.
- **E160** **Dado** quien tiene «Ver costos», en el celular, **cuando** abre la ficha de un producto,
  **entonces** «Así se calcula» está plegado, el precio final se ve y el stock queda a la vista;
  **cuando** lo toca, se despliega con la cuenta, y otro toque lo vuelve a plegar.
- **E82** **Dado** un combo de dos componentes, **cuando** se lo busca, **entonces** aparece marcado
  «Combo» y su ficha muestra sus componentes con sus cantidades.

### El proveedor en uso (c)

- **E83** **Dado** un producto unido que Bulonera Centro trae a $ 1.420 y Aceros Litoral a $ 1.540,
  las dos listas de este mes, **cuando** se mira su ficha, **entonces** el proveedor en uso es
  Bulonera Centro y el precio sale de $ 1.420.
- **E84** **Dado** E83 y los días de un costo viejo en 90, **cuando** la lista de Bulonera Centro
  pasa a tener 91 días, **entonces** el proveedor en uso pasa a ser Aceros Litoral, el precio cambia
  solo y el costo de Bulonera Centro dice «Lista de hace 91 días».
- **E85** **Dado** un producto cuyos dos costos salen de listas de más de 90 días, **cuando** se mira
  su ficha, **entonces** el proveedor en uso es el más barato de los dos.
- **E86** **Dado** E83, **cuando** quien tiene «Cambiar márgenes» elige a mano Aceros Litoral, **entonces** el
  costo pasa a $ 1.540, la ficha dice «Elegido a mano» y avisa que Bulonera Centro lo tiene más
  barato, con «Volver al más barato»; y aparece «Deshacer».
- **E87** **Dado** E86, **cuando** una lista nueva de Bulonera Centro lo baja todavía más,
  **entonces** el proveedor en uso sigue siendo Aceros Litoral.
- **E88** **Dado** E86, **cuando** una lista completa de Aceros Litoral deja de traer el producto,
  **entonces** el proveedor en uso vuelve a ser Bulonera Centro y ya no dice «Elegido a mano».
- **E89** **Dado** E83 y una oferta de 15 % de Aceros Litoral, **cuando** empieza, **entonces** su
  costo pasa a $ 1.309 y es el proveedor en uso; **y cuando** termina, vuelve Bulonera Centro.
- **E90** **Dado** una persona sin «Ver costos», **cuando** mira la ficha de un producto unido,
  **entonces** no ve sus proveedores ni sus costos; **y dado** una con «Ver costos» y sin «Cambiar
  márgenes», ve los proveedores y no puede elegir otro: si le manda la elección al servidor, la
  rechaza sin cambiar nada.

### Encontrar duplicados (c)

- **E91** **Dado** «Tarugo S8» de Bulonera Centro y «Tarugo 8 mm» de Aceros Litoral, los dos con el
  código de barras 7790001000017, **cuando** se aplica la lista que crea el segundo, **entonces**
  Duplicados tiene una sugerencia con el motivo «Mismo código de barras», y los dos siguen siendo
  productos distintos.
- **E92** **Dado** «Tarugo S-8» y «TARUGO S8» de dos proveedores, **cuando** se buscan duplicados,
  **entonces** hay una sugerencia «Misma descripción».
- **E93** **Dado** dos productos de Bulonera Centro con la misma descripción, **cuando** se buscan
  duplicados, **entonces** no hay sugerencia.
- **E94** **Dado** «Tarugo nylon 8 mm» y «Taco fischer S8 nylon» de dos proveedores, **cuando**
  Claude contesta «puede ser: los dos son tarugos de nylon de 8 mm», **entonces** hay una sugerencia
  «Claude: puede ser» con esa frase, y queda en Quién hizo qué.
- **E95** **Dado** un par del que Claude dice «son distintos», **cuando** se abre Duplicados,
  **entonces** no figura, y la próxima búsqueda no vuelve a consultarlo.
- **E96** **Dado** lo que se le manda a Claude de un par, **cuando** se lo revisa, **entonces** tiene
  la descripción, la marca, la unidad y el código de barras, y no tiene costos, márgenes, precios ni
  proveedores.
- **E97** **Dado** el tope de la IA alcanzado, **cuando** se pide «Buscar duplicados», **entonces**
  se sugiere solo con reglas, la pantalla dice por qué y no se le pide nada a Claude.
- **E98** **Dado** una lista que crea 40 productos, **cuando** se aplica, **entonces** se buscan
  duplicados solo de esos 40, y aplicar no tarda más por eso.
- **E99** **Dado** una sugerencia, **cuando** se toca «Son distintos», **entonces** sale de la lista,
  aparece «Deshacer», y ni las reglas ni Claude la vuelven a traer.
- **E100** **Dado** una sugerencia, **cuando** se toca «Después», **entonces** sigue pendiente, al
  final de la lista, y el número del menú no cambia.
- **E157** **Dado** una sugerencia «Claude: puede ser», otra «Misma descripción» y una tercera
  «Misma descripción» que se dejó para «Después», **cuando** se abre Duplicados, en el celular o en
  la computadora, **entonces** la «Claude: puede ser» va última, detrás de la que se dejó para
  «Después».
- **E158** **Dado** una sugerencia «Claude: puede ser» a la vista, **cuando** se mira, **entonces**
  «Después» es el botón principal, en el celular y en la computadora; «Es el mismo» y «Son
  distintos» siguen estando.
- **E159** **Dado** una sugerencia «Mismo código de barras» a la vista, **cuando** se mira, **entonces**
  «Es el mismo» es el botón principal, en el celular y en la computadora; «Son distintos» y
  «Después» siguen estando.
- **E101** **Dado** 30 sugerencias, 4 de «Mismo código de barras», **cuando** se filtra por ese
  motivo, **entonces** quedan las 4; sin filtro, van primeras.
- **E167** **Dado** 300 productos de distintos proveedores con la misma descripción «S/D», **cuando**
  se buscan duplicados, **entonces** no se sugiere ningún par entre ellos y queda anotado que se
  saltearon 300 productos (R11.2).
- **E168** **Dado** una persona con «Cargar listas» y sin «IA», **cuando** aplica una lista con
  productos nuevos, **entonces** sus duplicados se buscan solo con reglas y no se gasta nada de la IA
  (R11.5).
- **E161** **Dado** 30 sugerencias, 4 de «Mismo código de barras» y 26 de «Misma descripción», **cuando**
  se abre el filtro por motivo, **entonces** es un desplegable que dice «Mismo código de barras 4» y
  «Misma descripción 26».
- **E102** **Dado** una persona sin «Unir productos», **cuando** mira Catálogo, **entonces** no ve
  «Duplicados»; y si le pide las sugerencias al servidor, no se las da.
- **E103** **Dado** dos personas con la misma sugerencia abierta, **cuando** la primera toca «Son
  distintos» y después la segunda «Es el mismo», **entonces** vale la primera y la segunda ve «Ya la
  resolvió otra persona».
- **E104** **Dado** un producto dado de baja con 6 un. y uno activo de otro proveedor con el mismo
  código de barras, **cuando** se buscan duplicados, **entonces** hay una sugerencia con los dos.
- **E105** **Dado** una búsqueda de duplicados en marcha, **cuando** otra persona toca «Buscar
  duplicados», **entonces** ve el avance de la que ya corre y no empieza otra.
- **E106** **Dado** Duplicados abierto, **cuando** se corta la conexión, **entonces** se ve gris con
  lo último que se vio, con «Reintentar», y no se puede contestar ninguna sugerencia.

### Unir (c)

- **E107** **Dado** «Tarugo S8» (Bulonera Centro, 20 un., margen 100 %, con foto) y «Tarugo 8 mm»
  (Aceros Litoral, 14 un., margen 80 %), **cuando** se los une con el primero como principal,
  **entonces** queda un producto «Tarugo S8» con 34 un., margen 100 %, su foto y los códigos de los
  dos proveedores; el otro deja de existir y aparece «Deshacer».
- **E108** **Dado** E107, **cuando** se toca «Deshacer» antes de los 5 segundos, **entonces** vuelven
  los dos productos, con 20 y 14 un., cada uno con su margen y su foto.
- **E109** **Dado** E107, **cuando** se abre Quién hizo qué, **entonces** dice quién los unió, cuál
  quedó, los datos descartados del otro y el stock que tenía cada uno.
- **E110** **Dado** dos duplicados, uno con 20 un. y otro «sin contar» que recibió 6, **cuando** se
  los une, **entonces** el unido queda «sin contar», muestra lo que tenía el otro y va primero en
  «Para contar».
- **E111** **Dado** dos duplicados, uno en «Estante 4» y otro en «Pasillo 2», **cuando** se los va a
  unir con el primero como principal, **entonces** avisa que estaban en sectores distintos y queda
  en «Estante 4».
- **E112** **Dado** un principal sin sector y el otro en «Pasillo 2», **cuando** se los une,
  **entonces** el unido queda en «Pasillo 2».
- **E113** **Dado** dos duplicados, uno en «un.» y otro en «kg», **cuando** se los quiere unir,
  **entonces** no se unen y dice que hay que igualar la unidad, con un acceso a cada ficha.
- **E114** **Dado** dos duplicados con IVA 21 % y 10,5 %, **cuando** se los une con el primero como
  principal, **entonces** se unen, queda 21 % y lo avisa.
- **E115** **Dado** dos productos del mismo proveedor, **cuando** se elige «Unir con…» de uno al
  otro, **entonces** no se unen y dice que los duplicados son entre proveedores.
- **E116** **Dado** un producto unido, **cuando** se aplica una lista de Aceros Litoral que trae su
  código con otro costo, **entonces** cambia el costo de Aceros Litoral dentro del unido y no se crea
  ningún producto.
- **E117** **Dado** un producto ya unido de dos proveedores, **cuando** se lo une con un duplicado de
  un tercero, **entonces** queda con tres proveedores.
- **E118** **Dado** el otro producto con 3 ventas, un pedido de un cliente con 2 un. apartadas y una
  anomalía «no inventariado», **cuando** se los une, **entonces** las ventas, el pedido, lo apartado
  y la anomalía quedan en el unido.
- **E119** **Dado** un principal con margen 100 % y costo $ 1.540, y el otro con costo $ 1.420,
  **cuando** se los va a unir, **entonces** antes de unir se ve que el precio pasa a salir de
  $ 1.420 con margen 100 %.
- **E120** **Dado** una persona sin «Unir productos», **cuando** le manda al servidor una unión,
  **entonces** la rechaza sin cambiar nada, dice qué permiso falta y queda como rechazado en Quién
  hizo qué.
- **E121** **Dado** una lista de Bulonera Centro aplicándose, **cuando** se quiere unir un producto
  suyo, **entonces** no se une y dice que pruebe en un momento.
- **E122** **Dado** dos personas con la misma unión a la vista, **cuando** las dos la confirman,
  **entonces** se une una sola vez y el stock se suma una sola vez.
- **E123** **Dado** una venta hecha sin conexión de «Tarugo 8 mm», **cuando** llega al servidor
  después de que se lo unió con «Tarugo S8», **entonces** queda como una venta de «Tarugo S8» y
  descuenta su stock.
- **E124** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se elige el
  principal de una unión, **entonces** el celular muestra lo mismo.
- **E125** **Dado** un combo o un servicio, **cuando** se mira su ficha, **entonces** no tiene «Unir
  con…»; y si se le pide la unión al servidor, la rechaza.

### Separar (c)

- **E126** **Dado** un producto unido con 34 un., margen 100 %, en «Estante 4», **cuando** se separa
  a Aceros Litoral diciendo que se lleva 14, **entonces** queda un producto nuevo con el código y el
  costo de Aceros Litoral, la descripción de su lista, margen 100 %, «Estante 4» y 14 un., y el
  original queda con 20.
- **E127** **Dado** E126 sin decir cuánto se lleva, **cuando** se separa, **entonces** el separado
  queda «sin contar» y el original conserva sus 34 un.
- **E128** **Dado** un producto unido con 34 un., **cuando** se quiere separar llevándose 40,
  **entonces** no se guarda y dice que no puede llevarse más de 34.
- **E129** **Dado** E126, **cuando** se miran las ventas pasadas, **entonces** siguen todas en el
  producto original, y la historia del separado empieza diciendo de cuál salió.
- **E130** **Dado** un producto unido cuyo proveedor en uso es Bulonera Centro, **cuando** se va a
  separar a Bulonera Centro, **entonces** antes de separar se ve que el costo y el precio del que
  queda cambian.
- **E131** **Dado** un producto con un solo proveedor, **cuando** se mira su ficha, **entonces** no
  tiene «Separar».
- **E132** **Dado** una separación, **cuando** se abre Quién hizo qué, **entonces** dice quién, qué
  proveedor se separó y cuánto stock se llevó.

### La historia (c)

- **E133** **Dado** un producto al que una lista le subió el costo y después alguien le cambió el
  margen, **cuando** quien tiene «Ver costos» abre «Historia» con el filtro «Precio», **entonces**
  ve los dos cambios, el más nuevo primero, cada uno con el valor de antes y el de después, qué lo
  causó y quién.
- **E134** **Dado** E133, **cuando** la abre alguien sin «Ver costos», **entonces** ve que el precio
  de venta cambió dos veces, y no ve el costo, el margen ni el proveedor; si se los pide al servidor,
  no se los da.
- **E135** **Dado** un producto con una venta, un ajuste y un cambio de foto, **cuando** se elige
  «Stock», **entonces** quedan la venta y el ajuste; con «Datos», el cambio de foto.
- **E136** **Dado** un producto cuyo precio cambió cuatro veces, **cuando** se abre «Historia»,
  **entonces** el gráfico muestra los cuatro cambios en el tiempo, y tocar uno lleva a su renglón.
- **E137** **Dado** un producto unido, **cuando** se abre su historia, **entonces** están los
  renglones de los dos, y los del que dejó de existir lo dicen.
- **E138** **Dado** un producto sin ningún cambio todavía, **cuando** se abre «Historia»,
  **entonces** dice desde qué lista existe y que todavía no cambió nada.
- **E139** **Dado** la ficha abierta sin conexión, **cuando** se abre «Historia», **entonces** dice
  que necesita conexión, con «Reintentar».

### Buscar con una foto (c)

- **E140** **Dado** el celular con conexión, **cuando** se toca «Buscar con una foto», se le saca una
  foto a un codo de bronce y Claude contesta «codo bronce 1/2 rosca», **entonces** esas palabras
  quedan en la caja de búsqueda y la lista muestra lo que coincide.
- **E141** **Dado** E140, **cuando** se revisa lo guardado, **entonces** la foto no está en el
  celular ni en el servidor, y Quién hizo qué dice quién buscó y las palabras, sin la foto.
- **E142** **Dado** el celular sin conexión, o el tope de la IA alcanzado, **cuando** se mira la
  búsqueda, **entonces** «Buscar con una foto» se ve apagado, dice por qué, y se puede tipear.
- **E143** **Dado** una foto mandada y Claude que todavía no contestó, **cuando** se empieza a
  tipear, **entonces** se busca lo tipeado y la respuesta de Claude no pisa la caja.
- **E144** **Dado** una foto que Claude no reconoce, **cuando** contesta, **entonces** dice «No pude
  reconocerla: escribí qué es» y la caja queda como estaba.
- **E145** **Dado** el celular y la computadora vinculados, **cuando** en el celular se busca con una
  foto, **entonces** la computadora muestra las palabras y los mismos resultados.
- **E146** **Dado** alguien sin sesión, **cuando** le manda una foto al servidor para buscar,
  **entonces** no recibe nada y no se le pide nada a Claude.

### Lo que se sumó al cerrar la etapa c

- **E147** **Dado** un producto unido cuyo principal era de Bulonera Centro, **cuando** una lista de
  Aceros Litoral trae su código con otra descripción y otro costo, **entonces** cambia el costo de
  Aceros Litoral y la descripción queda igual; **y cuando** la trae cambiada una lista de Bulonera
  Centro, la descripción cambia.
- **E148** **Dado** un producto unido con foto, mínimo 10 y «Viene de a 12», **cuando** se separa a
  un proveedor, **entonces** el separado queda sin foto, sin mínimo y sin «Viene de a N».
- **E149** **Dado** quien tiene «Cambiar los datos de un producto», **cuando** le carga a un producto
  el mínimo 10 y «Viene de a 12», **entonces** se guardan, con «Deshacer»; sin el permiso, se ven y
  no se pueden tocar, y el servidor rechaza el cambio.
- **E150** **Dado** «Tarugo nylon 8 mm» de un proveedor y «Tarugo de nylon 8mm S8» de otro, que
  aparece al buscar la descripción del primero, **cuando** se buscan duplicados, **entonces** ese par
  se le consulta a Claude; un par que el buscador no encuentra parecido, no.
- **E151** **Dado** la computadora sin celular vinculado, **cuando** se mira la búsqueda de Catálogo
  o la de Vender, **entonces** «Buscar con una foto» se ve con «Vinculá el celular», y al tocarlo
  ofrece vincularlo; con el celular vinculado, le pide la foto a él; en el celular, está en las dos
  y abre su cámara.
- **E152** **Dado** un producto en kg, **cuando** se escribe la cantidad 0,25, **entonces** vale; en
  m o L, 0,25 no vale y 0,3 sí.
- **E153** **Dado** un producto dado de baja y «sin contar» que no recibió compras, **cuando** se
  busca su descripción, **entonces** no aparece.
- **E154** **Dado** quien tiene «Contar stock», **cuando** en la ficha de un producto «Sin sector»
  elige «Estante 4», **entonces** queda guardado, con «Deshacer»; quien tiene «Cambiar los datos de
  un producto» y no «Contar stock» ve el sector y no lo puede cambiar, y el servidor rechaza el
  cambio.
- **E155** **Dado** «Duplicados» apagado en Administración, **cuando** se pide «Buscar duplicados»,
  **entonces** se sugiere solo con reglas, la pantalla dice «Solo con reglas: la IA está apagada»,
  no se le pide nada a Claude y no hay ninguna anomalía; las sugerencias «Claude: puede ser» que ya
  estaban siguen ahí.
- **E156** **Dado** «Buscar con una foto» apagado en Administración, **cuando** se mira la búsqueda
  de Catálogo en el celular, **entonces** el botón se ve apagado, dice «La IA está apagada», y se
  puede tipear.

### Lo que ve cada rol

- **E162** **Dado** una persona sin «Duplicados e historia», **cuando** abre Catálogo, **entonces** las pestañas son Productos · Listas · Ítems libres.
- **E163** **Dado** una persona sin «Duplicados e historia», **cuando** abre la ficha de un producto, **entonces** no tiene la historia.
- **E164** **Dado** una persona con «Duplicados e historia» y sin «IA», **cuando** busca en el celular, **entonces** no hay botón de la foto y se tipea.
- **E166** **Dado** una persona sin «Atajos de teclado», **cuando** abre Catálogo → Productos en la
  computadora, **entonces** las letras con Alt no hacen nada, ningún renglón muestra la marca de las
  flechas, y todo se hace con el mouse: elegir un producto, el margen rápido, «Otras cosas» y la foto.

#### Fuera de esta etapa (con la tienda, 18)

- **E165** **Dado** dos productos unidos, **cuando** se quiere desinstalar «Duplicados e historia», **entonces** no deja y dice que hay productos unidos para separar.
