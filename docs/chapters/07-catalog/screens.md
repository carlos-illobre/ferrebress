# 07 · Catálogo: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista es provisoria y se puede cambiar sin tocar la lógica (constitución, «Cómo se trabaja»).
Las reglas están en [rules.md](rules.md); acá se nombran por su número.

**Estado:** a2, aprobadas y programadas; lo del código de barras (b1), aprobadas; lo de la foto
(b2a), aprobadas; pedírsela al celular (b2b), aprobadas. Van enteras, sin
dividir: la lista y la ficha son una sola pantalla en la computadora.

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos (largos en la
  computadora, resumidos en el celular). En la computadora todo se hace con el teclado; en el
  celular, con una mano y sin desplazarse al costado.
- **Los estados de siempre:** cargando (00 · R7), sin conexión (gris con lo último que se vio y
  «Reintentar», R6.2: todo a la vista y apagado, sin poder cambiar nada) y vacía (dice qué hacer).
- **Se espejan** con el celular y la computadora vinculados: lo buscado, los filtros y el producto
  elegido (R6.1). También cerrar la ficha: «atrás» en el celular deja a la computadora en «Elegí un
  producto».
- **Lo que no se puede usar no se ve:** cada acción aparece solo para quien tiene su permiso, y sin
  «Ver costos» no hay margen, costo, proveedor ni «Así se calcula» (R4.1).
- **Fuera de esta etapa:** el stock (capítulo
  09), «Agregar a la venta» (Vender) y elegir entre varios proveedores (c).

## 1. Catálogo → Productos

Lo que abre Catálogo: los productos y su búsqueda. «Listas» (08 · pantalla 1) queda como la
segunda opción de Catálogo.

**Muestra:**

- Una caja para buscar (R3.1, R3.2), que busca mientras se escribe, esperando un momento entre letra
  y letra para no pedir una vez por cada una, con «Escanear» al lado (el lector, 03 · pantalla 2).
- Los filtros: por marca, «Sin precio», «Dados de baja» y «Sin foto» (R3.4, R1.6, R8.7). La marca se
  elige en una caja que sugiere las del catálogo mientras se escribe, y se combina con cualquiera de
  los otros; «Sin precio» y «Dados de baja» no van juntos: elegir uno saca el otro. «Sin foto» va
  con todos.
- Arriba, cuántos productos hay, cuántos están sin precio y cuántos sin foto: «30 productos · 4 sin
  precio · 12 sin foto» (E16, R8.7); con una marca elegida, los de esa marca. Con «Dados de baja»,
  cuántos dados de baja hay y cuántos de ellos sin foto: «12 dados de baja · 5 sin foto», también con
  la marca.
- Los productos, en el orden de R3.2 con algo escrito y en orden alfabético sin nada (R3.4), cada uno
  con su miniatura (o su lugar vacío, sin foto: R8.6), su descripción, su marca, su código y su
  precio de venta con los decimales del paso (R2.3), o
  «sin precio» o «sin costo» (R2.4), igual para todos: elegir el margen se hace en la ficha. Con «Ver
  costos», también su margen.
- De a 50: al llegar al final de la lista se trae la página siguiente sola.

**Se puede:**

- «Escanear» un código: queda escrito en la búsqueda; con un solo producto, se abre su ficha; con
  varios, quedan en la lista (R7.5). Enter en la búsqueda con un código entero de un solo producto
  también abre su ficha (R7.6).
- Si solo lo tiene uno dado de baja: «Lo tiene <descripción>, dado de baja», con un acceso a su
  ficha (R7.5).
- Si ningún producto tiene el código leído: «Ningún producto tiene el código <código>» y, con
  «Cambiar los datos de un producto», «Cargarlo a un producto». Elegirlo pone la pantalla en
  «Elegí a qué producto cargarle el código <código>», con «Cancelar»: se busca por palabras, y el
  producto que se elige se queda con el código, con «Deshacer» (R7.5).
- Elegir un producto para ver su ficha (pantalla 2). En la computadora, la ficha está siempre al lado
  de la lista, con el elegido; al abrir la pantalla no hay ninguno elegido y la ficha dice «Elegí un
  producto». En el celular, la ficha ocupa la pantalla y «atrás» vuelve a la lista, a donde estaba.
- Un producto cambiado desde la ficha se queda en su lugar de la lista, ya con su precio nuevo, hasta
  la próxima búsqueda, aunque por el filtro ya no correspondería (con «Sin precio», se le pone margen
  a uno y se sigue con el de abajo).

**Vacía:**

- Sin productos en el catálogo: dice que los productos salen de las listas de precios, con un acceso
  a Listas.
- Sin resultados para lo buscado o los filtros: lo dice y ofrece sacar los filtros.

**Teclado (computadora):**

- «/» lleva a la búsqueda desde cualquier lugar de la pantalla; Esc la vacía.
- Alt + E escanea con el celular para buscar (03 · R9.5).
- ↑ ↓ cambian de producto sin sacar el cursor de la búsqueda, y la ficha muestra el elegido; sin
  ninguno elegido, ↓ elige el primero.

## 2. La ficha del producto

**Muestra:**

- Su foto, o «Sin foto» (R8.6). Tocarla la abre a pantalla completa; Esc o «atrás» la cierra.
- Su descripción, su marca, el código de su proveedor y su código de barras, o «Sin código de
  barras». Si lo cargó alguien a mano, lo dice. Si otro producto tiene el mismo código: «También lo
  tiene <descripción>», con un acceso a su ficha (R7.4).
- La unidad y el IVA (R1.2, R1.3), y si el IVA lo puso alguien a mano.
- El precio de venta, con los decimales del paso, o «sin precio» o «sin costo» (R2.4).
- Si está dado de baja: «Dado de baja» (R1.6). Con «Ver costos», desde cuándo: «Dado de baja desde
  la lista del <fecha>» (la fecha de la lista o, si no tiene, la de cuando se aplicó), o «Dado de
  baja: su proveedor se dio de baja».
- Con «Ver costos»:
  - el margen;
  - el proveedor, con un acceso a su pantalla (08 · pantalla 4);
  - el costo, con sus centavos;
  - la lista de la que sale el costo, con su fecha y un acceso a esa lista en Listas;
  - «Así se calcula» (R2.6): el costo con su propia cuenta (08 · R3.4), × (1 + margen), × (1 + IVA),
    el precio sin redondear y el redondeo, con sus centavos. En la computadora arranca abierto; en
    el celular, plegado.

**Se puede:**

- Con «Cambiar márgenes» (R2.7): elegir uno de los cinco márgenes rápidos de Administración, cada uno
  con el precio que daría, o escribir otro, entero de 1 a 10.000 (E09: «Un número entero de 1 a
  10.000»). Se guarda al elegirlo, con «Deshacer» durante 5 segundos, y el precio nuevo se ve en
  menos de 100 ms. Mientras se guarda, los márgenes se ven apagados.
- Con «Cambiar márgenes», si tiene margen: «Sacar el margen», que lo deja «sin precio» (R2.1).
- Con «Cambiar los datos de un producto» (R1.4): cambiar la unidad o el IVA, de su lista. Se guarda al
  elegirlo, con «Deshacer» durante 5 segundos; «Deshacer» deja el IVA como estaba, de la lista o
  puesto a mano.
- El aviso con «Deshacer» es uno solo: el cambio siguiente, de cualquier dato, lo reemplaza (R1.4).
- Con «Cambiar los datos de un producto» (R7.2): cargarle el código de barras, escaneándolo
  («Escanear el código») o tipeándolo en su caja (de 4 a 32 letras y números, R7.1: «Un código de 4
  a 32 letras y números»), y «Sacar el código» si tiene uno. Se guarda al cargarlo, con «Deshacer».
- Con «Cambiar los datos de un producto» (R8.2, R8.3): ponerle la foto o cambiarla. En el celular,
  «Sacar la foto» (la cámara del teléfono) y «Elegir de la galería»; en la computadora, elegir un
  archivo, arrastrarlo a la ficha o pegar una imagen con Ctrl + V. Con una foto puesta, la cámara
  dice «Sacar otra foto», y «Quitar la foto» la quita. Se guarda al elegirla, con «Deshacer».
- En la computadora, también «Sacar con el celular» (R8.12): le pide la foto al celular vinculado, con
  la pantalla de 03 (pantalla 3). Apagado sin conexión con el servidor y mientras otra foto sube. La
  que llega se sube como un archivo elegido, con su avance y «Deshacer». Elegir otro producto, o
  elegir, arrastrar o pegar un archivo, cierra el pedido; mientras la foto del celular llega, lo demás
  de la foto está apagado.
- Mientras la foto sube, el avance, y no se puede poner otra (R8.8). Si no es una foto que sirve, el
  mensaje de R8.4.
- Un producto dado de baja se cambia igual (R1.6, R8.10).
- Si otra persona lo cambió recién: «Lo cambió otra persona recién: ahora dice <valor>», con el valor
  nuevo ya en la ficha (R1.5, E04).
- Si una lista de su proveedor se está aplicando y el cambio no tuvo su turno: «Se está aplicando una
  lista de este proveedor: probá en un momento», sin cambiar nada.
- Si no se pudo guardar: «No se pudo guardar. Probá de nuevo.», con el valor de antes.
- Sin el permiso, el dato se ve y no se puede tocar. Si se lo quitan con la ficha abierta, el cambio
  no se guarda y dice qué permiso falta (R4.2).
- Una descripción larga se parte en renglones: nunca se corta.

**Teclado (computadora):**

- Alt + 1 a 5 eligen el margen rápido de esa tecla (con Alt, porque se pueden apretar mientras se
  escribe: Mayús + 2 es la comilla).
- Alt + M lleva a la caja del margen: Enter guarda y Esc vuelve a la búsqueda.
- Alt + U y Alt + I llevan a las opciones de la unidad y del IVA: ← → las recorren y Enter elige.
- F1 pliega y despliega «Así se calcula».
- Alt + K lleva a la caja del código de barras: Enter guarda, Esc vuelve a la búsqueda y, con el
  cursor ahí, Alt + E lo escanea con el celular.
- Alt + O lleva a la foto: Enter elige un archivo, y Tab lleva a «Sacar con el celular». Ctrl + V, con una imagen copiada, la pone como foto
  del producto elegido (R8.11).
