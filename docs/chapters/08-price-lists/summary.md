# 08 · Listas de precios: resumen

Los proveedores y sus listas, de donde salen los productos, en Catálogo → Listas. En tres etapas:
**a. la lista a mano**, **b. los lectores generados por IA** y **c. otros formatos y ofertas**.
Reglas completas en [rules.md](rules.md); sus pantallas, por su funcionalidad, en
[screens.md](screens.md).

**Estado:** etapa a, reglas, pantallas y diseño técnico aprobados; se está programando; etapas b y c,
reglas y pantallas aprobadas (etapa 1).

**Lo que ve cada rol:** la etapa a, cualquiera que use Listas, con sus permisos. Con su permiso cada una (02 · R9.2): «Lectores generados por IA» (que incluye «IA»), «Otros formatos y ofertas», «Productos propios y combos» (la lista propia; sin él no se ven los productos propios, los servicios ni los combos en ningún lado, y armar un combo pide además «Cambiar los datos de un producto») y «Productos en dólares»; lo que dejan en los datos (una oferta, una lista en dólares) vale para todos (R17). Quien no tiene «Atajos de teclado» (Zócalo 13) hace todo con el mouse.

## Cada regla en una línea (etapa a)

- **La pantalla y los permisos:** en el celular y en la computadora; «Ver costos», «Administrar
  proveedores» y «Cargar listas» (los dos últimos incluyen el primero); sin permiso se ven solo los
  datos de contacto de los proveedores; todo necesita conexión; cada dato se guarda al cambiarlo, con
  «Deshacer» (R1).
- **Los proveedores:** nombre único, CUIT, vendedor, teléfono, correo y nota (en la lista, el contacto
  en una línea, con el correo y la nota más apagados; el motivo de «No se pudo leer», en una línea,
  entero al pasar el mouse o al tocarlo); darlo de baja, desde el «…» de su pantalla, quita su costo
  de sus productos y da de baja los que solo traía él, después de ver cuántos y confirmar, sin
  «Deshacer»; se vuelve atrás con «Reactivar» (R2).
- **Cómo cobra:** si sus precios incluyen IVA, sus descuentos (para todas las marcas o para
  una), su IVA de arranque y qué pasa al cambiar esto: recalcular con la última lista, después de ver
  cuántos costos cambian, o desde la próxima. El costo es lo que se paga por una unidad, sin IVA, con
  los descuentos uno sobre otro; no se redondea y deja ver su cuenta (R3).
- **Subir una lista:** un archivo Excel, CSV o PDF con texto, sin decir nada más; el sistema reconoce de quién es y,
  deduce el proveedor: si lo reconoce su lector, no pregunta; si lo deduce por el nombre, pregunta si es ese; si no, se elige de la lista (quien carga listas puede dar de alta uno nuevo); varias a la vez, de proveedores distintos; se puede cancelar en cualquier momento, también mientras se aplica, sin que quede nada a medias; el archivo se guarda como respaldo y se borra solo (al reemplazarlo una lista aplicada más nueva, a los días fijados si nunca se aplicó, o los más viejos al pasar el tamaño fijado); la fecha es la de la planilla o, si
  no la dice o es imposible, la del servidor; completa o de solo cambios; una en espera por proveedor, y la que llega mientras otra se aplica espera su turno; sin tope de filas, con un aviso antes de leer una muy grande; el avance
  siempre a la vista (R4).
- **Los lectores:** uno por cada formato de planilla de cada proveedor; cada uno dice si una
  planilla es suya; si ninguno la reconoce, el lector automático intenta leerla solo y, si lo logra,
  queda guardado; todo resultado se comprueba; si no se puede leer, no se pregunta nada: la lista
  espera a un lector y queda una anomalía; se ven y se desactivan en Administración → Lectores; un
  lector nuevo vale desde la planilla siguiente, sin reiniciar nada, y corre encerrado, con un tope por
  bloque; los de un programador llegan sin proveedor y quedan asociados al primero cuya lista se
  aplica, o al que se les elija en «Otras cosas» del lector, en Lectores (R5).
- **Ver qué cambia y aplicar:** nada se guarda hasta aplicar; el resumen (el archivo y quién la subió
  en una línea apagada; la variación promedio, en «?») y el detalle con el costo anterior y el nuevo; aparte, los costos que cambian más que un porcentaje; aplicar dice lo que va a
  pasar y avisa si da de baja demasiado; todo o nada; no se aplica dos veces ni se deshace; una lista
  más vieja que la última no se aplica (R6).
- **Lo que hace una lista:** crea los productos nuevos (sin margen, «un.»), actualiza los que ya
  existían sin tocar lo cambiado a mano, da de baja los que ya no trae ningún proveedor y trae de
  vuelta los que reaparecen, con su margen (R7).
- **Los productos de un proveedor:** una lista simple con código, descripción, marca y costo, hasta
  que exista el catálogo (R8).
- **El registro:** cada cambio a Quién hizo qué, con el costo anterior y el nuevo de cada producto, y
  de los datos personales del proveedor (su CUIT, su razón social, su nota y el contacto del
  vendedor) solo qué cambió; las listas que no se pudieron leer y las
  filas salteadas, a las anomalías, con el detalle de las filas solo para quien ve costos (R9).
- **Afuera:** alta y baja de productos a mano, listas escritas en la aplicación, listas que llegan
  solas, el aviso para remarcar, los bultos, el precio sugerido, marcar las columnas a mano, los PDF
  escaneados, las ofertas por cantidad y las monedas que no son pesos ni dólares.

## La etapa b: los lectores generados por IA (R10 y R11)

- **Cuándo:** cuando ningún lector entiende una planilla y el lector automático duda, una IA escribe
  el lector: el código que lee ese formato. Queda guardado, y las planillas siguientes con ese
  formato no pasan por la IA. La IA decide sola qué columna es qué (por ejemplo, cuál es el precio
  por unidad).
- **El chat con la IA:** si la IA tiene una duda al escribir un lector, la pregunta como en un
  chat, y pregunta todo lo que necesite. También se le puede escribir primero al ver qué cambia una
  lista de un lector generado («leíste mal la marca: corregilo»), y la IA corrige el lector.
- **Quién chatea:** solo quien tiene el permiso «Chatear con la IA», además de «Cargar listas». Si
  quien subió la lista no lo tiene, no contesta o cierra la pantalla, la lista espera con la
  pregunta abierta, y la contesta cualquier otra persona que tenga los dos permisos.
- **Lo conversado queda guardado con el lector,** para ver después por qué lee como lee, y va a
  Quién hizo qué.
- **Si se acaban los créditos de la IA,** el chat se deshabilita y un mensaje lo dice.
- **La IA no lee los precios ni calcula nada:** solo escribe el lector. Lo que el lector devuelve
  pasa la misma comprobación que cualquier otro; si no la pasa, se le devuelven los errores para que
  lo corrija, hasta la cantidad de intentos que fija un Administrador (de arranque, 3), y si tampoco,
  la lista no se lee y queda la anomalía.
- **La primera lista de un lector generado espera a que alguien la revise;** las siguientes entran
  como cualquiera.
- **El servicio:** Claude, con clave de API (constitución, XIV). Toda la IA del sistema se configura
  en un solo lugar de Administración (06): la clave, el modelo para cada uso, el más barato que
  alcance (lectores, chat con la IA, comprobantes
  de compra, duplicados, buscar con una foto) y el tope mensual (de arranque, US$ 20). Los lectores
  entran en el tope: alcanzado, no se generan, la lista espera con su anomalía y las que ya tienen
  lector siguen andando. La que quedó sin leer se reintenta a mano, con «Probar de nuevo con la IA»,
  que pide «Cargar listas» y «Lectores generados por IA».
- **La IA se apaga:** entera o por uso, en Administración (Zócalo 10 · R1). Con «Lectores de listas»
  apagado, las listas se leen con los lectores que ya hay y con el automático; la que ninguno lee
  espera como «No se pudo leer», con «La IA está apagada», sin anomalías de la IA, hasta que haya
  un lector de una versión nueva: es la única excepción a que todo se pueda hacer sin IA, y vale
  igual con el tope alcanzado. El chat con la IA tiene su propio interruptor, con su gasto y su
  modelo: apagado, la IA sigue escribiendo lectores y la lista «Con una pregunta» espera. La vuelta
  que termina en la primera pregunta de la IA es de los lectores; desde el primer mensaje de una
  persona, del chat. Los
  cinco usos arrancan prendidos (R10.16, R10.17, Zócalo 10 · R2.12).
- **La clave:** nunca se vuelve a mostrar (solo sus últimos 4 caracteres, con «Cambiar», «Quitar» y
  «Probar»), se guarda cifrada y no llega a la aplicación. La cambia solo quien tiene un permiso
  propio, «Cambiar la clave de la IA», que no se suma al rol Administrador: lo tiene el rol
  «Superadministrador», con todo lo del Administrador más esa clave y el certificado de ARCA (10),
  que al instalar recibe el primer Administrador.
- **Sin clave** no se generan lectores: lo que no se puede leer da el error y la anomalía.

## La etapa c: otros formatos y ofertas (R12 a R15)

- **Un PDF con texto** se lee como una planilla: cada formato tiene su lector y, si no lo hay, la IA
  lo escribe. **Un PDF escaneado no se acepta,** tampoco si lo es solo en algunas páginas: avisa y
  pide la lista en Excel o en PDF con texto (R12).
- **Una oferta** es un descuento por porcentaje con fecha de fin. La trae la lista del proveedor o se
  carga a mano, por producto o por marca de un proveedor, con «Cargar listas». Si la planilla trae
  un precio de oferta, el sistema calcula el porcentaje. Si a un producto le tocan la suya y la de
  su marca, manda la del producto. Las ofertas por cantidad quedan afuera (R13).
- **La fecha de fin** es obligatoria al cargarla a mano; si la lista no la dice, vale hasta la próxima
  lista de ese proveedor, y si la dice y la lista siguiente ya no trae la oferta, termina ahí (una de
  «Solo cambios» que no trae el producto no la termina). Entre una cargada a mano y una de la lista
  para el mismo producto, manda la última cargada.
- **Mientras dura, baja el costo y el precio de venta baja con él;** al terminar, vuelve solo. La
  ficha y el resultado de la búsqueda dicen hasta cuándo.
- **Cuenta para el proveedor en uso** (07): mientras dura, ese proveedor puede pasar a ser el más
  barato, y «Para comprar» (11) lo sugiere.
- **La copia para trabajar sin conexión** (15) trae el precio de oferta y su fecha de fin; pasada la
  fecha, muestra el precio normal.
- **Se anotan** en Quién hizo qué las ofertas cargadas, cambiadas y anuladas. Una oferta que baja el
  costo más del porcentaje para revisar va a las anomalías.

- **La lista propia** (R14): está desde la instalación como un proveedor más; se carga con una
  planilla modelo que tiene la columna «Servicio». Un producto propio es un producto como cualquiera;
  el precio de un servicio es su precio de venta, tal como se escribió, sin redondear. Sus productos
  no entran en «Para comprar» (11). La ve quien tiene «Productos propios y combos».
- **Las listas en dólares** (R15): la moneda se marca en «Cómo cobra» o viene en cada fila; el costo
  se pasa a pesos con la cotización, una sola, que se carga en Administración confirmando cuántos
  precios cambian. Sin cotización, la lista no se aplica y lo que viene en dólares dice «sin precio».
  Al cumplir 7 días sin cambiarla (06), va a las anomalías. Las otras monedas se saltean.

## Lo que falta decidir

Nada.
