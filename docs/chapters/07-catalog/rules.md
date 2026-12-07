# 07 · Catálogo: reglas

Los productos con su margen y su precio de venta, y buscarlos. **Los productos salen solo de las
listas de precios** (capítulo 08): el catálogo no da de alta ni de baja nada; pone lo que la lista
no trae (la unidad, el IVA si se cambia a mano y el margen) y calcula el precio.

Se construye en tres etapas (roadmap): **a. Catálogo base**, en dos partes, **a1. el servidor y
buscar** (este documento) y **a2. las pantallas** (la lista, la ficha y el teclado, en
`screens.md`); **b. Código y foto**, en dos partes, **b1. el código de barras** (sección 7) y **b2. la
foto**, a su vez en dos: **b2a. la foto desde el mismo dispositivo** (sección 8) y **b2b. que la
computadora se la pida al celular** (con las fotos de 03); y **c. Duplicados e historia**, que se
escriben cuando les toque.
Lo que Carlos ya confirmó de la etapa c está en el [resumen](summary.md).

**Estado:** a1, reglas aprobadas y programadas; a2, las [pantallas](screens.md), aprobadas, en el
diseño técnico; b1, aprobada; b2a, aprobada; b2b, aprobada; c, por escribir.

**Lo que no está acá, y por qué:**

- **No se da de alta ni de baja un producto a mano:** los crea y los da de baja una lista (08 · R7).
- **No hay cambio de margen de varios productos a la vez:** cada producto tiene el suyo.
- **No hay proveedor en uso:** en esta etapa cada producto tiene un solo proveedor; el mismo código en
  dos proveedores son dos productos (08 · R7.1). Unir productos y elegir el proveedor más barato es de
  la etapa c.
- **No hay preferencia de ver los importes con decimales:** el precio se muestra con los decimales
  del paso del redondeo (R2.3), que ya decide.
- **Vender** un producto sin precio o sin costo es del capítulo de Ventas.

## 1. El producto

- **R1.1** **Un producto tiene:** el código de su proveedor, la descripción, la marca y el código de
  barras que pone su lista (08 · R7.2, R7.3); su costo, de esa lista; y lo que pone el catálogo: la
  unidad, el IVA, el margen y, si se lo cargó a mano, el código de barras (R7).
- **R1.2** **La unidad:** un., kg, m o L; todo producto arranca como «un.». Lo que va por unidad se
  vende en cantidades enteras; lo fraccionado (kg, m, L), hasta con un decimal.
- **R1.3** **El IVA:** 21 %, 10,5 % o 27 %, el que dice la lista o el de arranque del proveedor
  (08 · R3.6). No hay productos exentos. Cambiado a mano, ninguna lista lo vuelve a tocar (08 · R7.3).
- **R1.4** **Cambiar la unidad o el IVA** pide «Cambiar los datos de un producto». Se guarda al
  cambiarlo, sin botón «Guardar», con «Deshacer» durante 5 segundos (como 06 · R2.1). «Deshacer» lo
  deja como estaba: un IVA que ponía la lista vuelve a ser de la lista, que lo sigue poniendo. Hay un
  solo aviso a la vez en toda la aplicación: un cambio nuevo, de este dato o de otro, reemplaza el
  «Deshacer» anterior aunque no hayan pasado los 5 segundos. Vale también para el margen (R2.7).
- **R1.5** **Si dos personas cambian el mismo dato a la vez,** la segunda no pisa a la primera: su
  cambio no se guarda y se le dice «Lo cambió otra persona recién: ahora dice <valor>», con el valor
  nuevo ya en la pantalla, para que decida de nuevo (como los datos de un proveedor, 08, y los
  ajustes, 06 · R2.3). Si cambian datos distintos, se guardan los dos.
- **R1.6** **Un producto dado de baja** (08 · R7.4) no aparece en la búsqueda; se ve con el filtro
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
  cuenta (08 · R3.4), el margen, el IVA y el redondeo.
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
  100.000 productos, contesta en menos de 100 ms. Buscar sin conexión llega con la etapa b de Sin
  conexión (capítulo 15), junto con vender sin conexión (constitución, IV).
- **R3.5** **Como mucho 200.000 productos que no están dados de baja,** el doble de los que se
  esperan: una lista que haría pasar ese número no se aplica, y lo dice (08 · R7.7). Los dados de baja
  no cuentan.
- **R3.4** **Sin nada escrito,** en orden alfabético (hasta que exista Vender, que puede ordenar por lo
  más vendido). Se filtra por marca, por «Sin precio», por «Dados de baja» y por «Sin foto» (R8.7).
  Arriba se ve cuántos productos hay, cuántos están sin precio y cuántos sin foto.

## 4. Quién ve qué

- **R4.1** **Ver el catálogo y los precios de venta pide solo la sesión.** Con «Ver costos» se ven
  además el margen, el proveedor, el costo y «Así se calcula»; sin él, solo el precio de venta: con el
  margen y el precio a la vista se podría sacar el costo. Por lo mismo, «Ver quién hizo qué» incluye
  «Ver costos» (05 · R3.1).
- **R4.2** **El servidor controla cada cambio:** sin el permiso, lo rechaza sin cambiar nada,
  diciendo qué permiso hace falta (02 · R7.6), y queda como intento rechazado en Quién hizo qué
  (05 · R1.2).
- **R4.3** **Dos permisos nuevos,** en el grupo «Catálogo»: «Cambiar márgenes» (incluye «Ver costos»)
  y «Cambiar los datos de un producto» (la unidad, el IVA, el código de barras y la foto). Como todo permiso nuevo, se le suman solos al rol
  Administrador (02 · R7.4).

## 5. Quién hizo qué

- **R5.1** **Cada cambio de margen, de unidad, de IVA, de código de barras y de foto de un
  producto** va a Quién hizo qué, con quién lo hizo, el producto y el valor de antes y el de después,
  en el grupo «Catálogo». De la foto, si se puso, se cambió o se sacó, sin la imagen (R8.2).

## 6. El espejo y sin conexión

- **R6.1** **Con el celular y la computadora vinculados,** lo buscado, los filtros y el producto
  elegido se espejan como en cualquier pantalla (03 · R6).
- **R6.2** **Sin conexión,** se ve en gris lo último que se vio, con «Reintentar», y no se puede
  cambiar nada (como 06 · R1.6).

## 7. El código de barras

- **R7.1** **Un producto tiene a lo sumo un código de barras:** el que pone su lista o uno cargado a
  mano. El cargado a mano es de 4 a 32 letras y números: se le sacan los signos (espacios, guiones,
  puntos) y, si lo que queda es otra cosa, no se guarda y se dice «Un código de 4 a 32 letras y
  números». El de la lista queda como viene.
- **R7.2** **Cargarlo a mano** pide «Cambiar los datos de un producto»: en la ficha se lo escanea con
  el lector (03 · R9) o se lo tipea, y reemplaza al que tenía. «Sacar el código» lo deja sin código.
  Se guarda al cambiarlo, con «Deshacer» como R1.4, que lo deja como estaba. Dos personas a la vez:
  R1.5.
- **R7.3** **Cargado o sacado a mano, ninguna lista lo vuelve a tocar** (08 · R7.3), como la unidad y
  el IVA. «Deshacer» devuelve también eso: si era el de la lista, la lista lo vuelve a poner.
- **R7.4** **Si otro producto ya tiene ese código,** se guarda igual y la ficha dice cuál lo tiene,
  con un acceso a su ficha: puede ser el mismo artículo de otro proveedor, que con la etapa c se
  podrá unir. Mientras tanto, buscar ese código muestra los dos.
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
  ficha. Así anda también un lector por USB, que escribe el código y aprieta Enter.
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
  foto en la ficha; tocarla la abre a pantalla completa, y Esc o «atrás» la cierra. Sin foto, la ficha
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
- **R8.11** **Con el teclado (computadora):** Alt + O lleva a la foto de la ficha, Enter elige un
  archivo, y con un producto elegido Ctrl + V pega como su foto una imagen copiada (un texto copiado se
  pega como siempre, donde está el cursor). «Sacar con el celular» está al lado de «Elegir un
  archivo»: se llega con Alt + O y Tab, sin atajo propio.
- **R8.12** **«Sacar con el celular»** (b2b), en la ficha de la computadora, le pide la foto al celular
  vinculado, con el servicio de 03 · R10. Lo ve quien tiene «Cambiar los datos de un producto», y está
  apagado sin conexión con el servidor (R8.9: aunque el celular y la computadora se hablen por el
  Wi-Fi, la foto no se podría guardar) y mientras otra foto sube (R8.8). El celular dice «La computadora
  quiere una foto de <descripción>». La que llega, achicada a 1.200 píxeles, se sube como un archivo
  elegido en la computadora: con su avance, sus mensajes (R8.4, R8.8) y «Deshacer». Elegir otro
  producto en la computadora cierra el pedido en los dos; si la foto ya estaba viajando o subiendo,
  sigue y queda en el producto para el que se pidió, con el aviso que lo nombra (E73). Elegir,
  arrastrar o pegar un archivo con el pedido abierto lo cierra: vale el archivo. Mientras una foto del
  celular está llegando, las otras formas de poner una foto están apagadas, en todos los productos.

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
- **E47** **Dado** la computadora con un lector por USB, **cuando** lee el código de un producto (lo
  escribe en la búsqueda y aprieta Enter), **entonces** se abre su ficha.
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
- **E70** **Dado** la ficha en la computadora, **cuando** se aprieta Alt + O y Enter, **entonces** se
  abre para elegir un archivo; **y cuando** se toca la foto, se ve a pantalla completa y Esc la
  cierra.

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
  100 % al primero, **entonces** ese producto se queda en su lugar con su precio nuevo y ↓ lleva al
  siguiente.
- **E32** **Dado** la ficha de un producto con costo $ 1.500 y los márgenes rápidos de arranque,
  **cuando** la mira quien tiene «Cambiar márgenes», **entonces** cada margen rápido dice el precio
  que daría, con el paso de ahora.
- **E33** **Dado** un producto que la lista del 14/8 dejó de traer, **cuando** se abre su ficha,
  **entonces** dice «Dado de baja desde la lista del 14/8» a quien tiene «Ver costos», y solo «Dado
  de baja» a quien no; y se le puede cambiar el margen.
- **E34** **Dado** la computadora con el cursor en cualquier lugar de Catálogo → Productos, **cuando**
  se aprieta «/», **entonces** el cursor va a la búsqueda; con Esc, la búsqueda se vacía.
- **E35** **Dado** la computadora, **cuando** se abre Catálogo, **entonces** se ve Productos, la ficha
  dice «Elegí un producto» y ↓ elige el primero.
- **E36** **Dado** el filtro «Sin precio», **cuando** se elige «Dados de baja», **entonces** «Sin
  precio» se saca; la marca elegida sigue.
- **E37** **Dado** la búsqueda con «caño 1/2"», **cuando** se escribe la comilla (Mayús + 2),
  **entonces** el margen del producto elegido no cambia; con Alt + 2, sí.
- **E38** **Dado** el filtro «Dados de baja» y 12 productos dados de baja, **cuando** se lo mira,
  **entonces** arriba dice «12 dados de baja».

