# 06 · Administración: reglas

Lo que un Administrador fija para todos y cumplen todos los dispositivos, sus anomalías, sus
pantallas y los usos de la IA. Lo que cada persona elige para sí misma está en Configuración
(Zócalo 04). Se construye en dos etapas: **a. Ajustes para todos** y **b. Anomalías** (R9), que se
construye con el capítulo 08. Cada ajuste para todos tiene su rango y su valor de arranque en su
regla, acá; el capítulo que lo usa dice para qué sirve.

**Estado:** aprobado y programado; R8 y los tipos de anomalía, con el capítulo 08; R12 (las fotos de
los productos), aprobada.

**Lo que no está acá, y por qué:**

- **La zona horaria del negocio no se cambia desde la aplicación:** se fija una sola vez, al instalar
  el sistema, porque cambiarla corre el día de todo lo que se cuenta por día. Acá solo se ve (R5).
- **No hay un tiempo de sesión por rol:** en un negocio chico no hace falta; vale el mismo para todos
  (R6.4).
- **No hay «Volver a los valores de arranque»:** cada valor anterior queda en Quién hizo qué (R2.5).

## 1. La pantalla

- **R1.1** **Más → Administración**, en el celular y en la computadora, con las mismas reglas.
- **R1.2** **La ve cualquiera con sesión**, sin permiso: a cualquiera le sirve saber cómo está fijado lo
  que usa. Solo quien tiene «Cambiar los ajustes» (R1.4) puede cambiar algo; sin ese permiso cada
  ajuste se ve con su valor, sin poder tocarlo, y la pantalla dice arriba qué permiso hace falta
  para cambiarlo y los nombres de los roles que lo tienen (por ejemplo, «Administrador»), aunque no
  tenga «Ver las personas»: es la excepción a 02 · R9.2, para que sepa a quién pedírselo. Los nombres
  de las personas que tienen esos roles, y quién da el permiso, siguen pidiendo «Ver las personas».
- **R1.3** **Cada ajuste dice qué cambia en su ayuda «?»**, al lado del ajuste, y la pantalla dice
  arriba que lo que se fija acá vale para todos. A la vista, cada ajuste muestra su nombre, su valor y
  su rango, corto («1 a 365»); la línea que explica qué cambia va en su «?», no a la vista
  (Zócalo 00 · R3.2). Los ajustes se agrupan por tema, en 12 grupos y unos 60 ajustes:
  - primero, los de la ferretería: los precios (el redondeo, R3; los márgenes rápidos, R4; los días
    de un costo viejo, R14.4; y las fotos de los productos, R12), las listas de precios (R8, con la
    cotización del dólar y los días sin cambiarla, R14.1 a R14.3), vender (R15), la factura (R16), el
    depósito (R17), las compras (R18), los clientes (R19) y la caja y los números del negocio, con las
    categorías de gastos (R20);
  - después, el negocio (la zona horaria, R5, y los datos del negocio, R16.2), el acceso (los tiempos
    de la sesión, R6, los días del vínculo, R7, y la entrada, R11), sin conexión (R21), y mejoras y
    errores y procesos (R22).

  La IA tiene su pantalla (R13). Cada capítulo que trae un ajuste para todos lo suma acá,
  en su grupo, con las mismas reglas.
- **R1.4** **El permiso es «Cambiar los ajustes»,** en el grupo «Administración», que deja cambiar
  cualquier ajuste de esta pantalla. Como todo permiso, al empezar lo tiene el rol Administrador
  (Zócalo 02 · R7.4; 02 · R9.4). **No cambia** la clave de la IA (R13.2) ni el CUIT y el
  certificado de ARCA (R16.3), que piden cada uno su permiso, solo del rol Superadministrador.
- **R1.5** **El servidor controla cada cambio:** sin el permiso, lo rechaza sin cambiar nada,
  diciendo qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo
  qué (05 · R1.2).
- **R1.6** **Necesita conexión:** los ajustes están en el servidor. Sin conexión, la pantalla se ve
  gris con lo último que se vio, con «Reintentar», y no deja cambiar nada.
- **R1.7** **Con el celular y la computadora vinculados,** ir a Administración se espeja como
  cualquier pantalla (Zócalo 03 · R6). Un cambio hecho en uno se ve en los dos, porque es el mismo
  valor para todos.
- **R1.8** **En la computadora, con el teclado se llega por grupo, no por ajuste,** con el permiso
  «Atajos de teclado» (21; 02 · R9.2): Alt + G, su atajo de arranque (21 · R3.1), lleva
  la marca a la lista de los grupos, donde cada grupo se elige con su letra sola, sin Alt, como en el
  menú (21 · R2.7); esas letras no cuentan en las 8 de la pantalla. Sin el permiso, cada grupo
  se abre tocándolo. Adentro del grupo, ↑ y ↓ recorren sus ajustes, y ← y → las opciones de cada
  uno. Son decenas de ajustes en muchos grupos: no entran en las 8 letras fijas de una pantalla ni
  con una por grupo, y una tecla por opción llenaría la pantalla de letras sin ahorrar nada. En el
  celular no hay atajos (21 · R1.2): las letras no existen ahí.
- **R1.9** **En el celular, una página por grupo,** como los Ajustes del teléfono: Administración
  muestra la lista de los grupos (R1.3) y cada grupo se abre en su propia página, con sus ajustes;
  «‹ Atrás» vuelve a la lista. Lo de arriba de la pantalla (que vale para todos y, sin el permiso,
  qué permiso hace falta, R1.2) se ve en la lista de los grupos. Los ajustes, sus reglas y cómo se
  guardan son los mismos que en la computadora; cambia solo dónde está cada uno.
- **R1.10** **Las pantallas de Administración tienen un acceso directo de una a otra,** además del
  menú: los ajustes, Anomalías (R9), IA (R13), Archivos de listas (R10) y Lectores (08 · R5.8). Desde
  cualquiera de ellas se pasa a las demás de un toque, sin volver a Más. Cada acceso aparece solo
  para quien puede abrir esa pantalla (Zócalo 00 · R1.8), con el número de las anomalías abiertas en
  el de Anomalías (R9.5).

## 2. Cómo se guarda un ajuste

- **R2.1** **Se guarda al cambiarlo,** sin botón «Guardar». Abajo aparece un aviso con lo que cambió
  y «Deshacer» durante 5 segundos; deshacer vuelve al valor anterior y queda como otro cambio. No
  hay ventana de confirmación, salvo en el redondeo (R3.4) y la cotización del dólar (R14.2), porque
  cambian muchos precios a la vez.
- **R2.2** **Un valor que no vale no se guarda:** se dice en el lugar por qué y cuál es el rango
  (por ejemplo, «Entre 1 y 365 días»), y el ajuste sigue con el valor que tenía. Todo ajuste que
  es un número tiene su rango, escrito en su regla; salvo donde dice otra cosa, es un número
  entero.
- **R2.3** **Si dos personas cambian el mismo ajuste a la vez,** la segunda no pisa a la primera: el
  cambio no se guarda y se ve «Lo cambió <persona> recién: ahora vale <valor>», con el valor nuevo
  ya en la pantalla, para que decida de nuevo. Si cambian ajustes distintos, se guardan los dos.
- **R2.4** **Los dispositivos abiertos reciben el ajuste nuevo con su próximo pedido al servidor:**
  no hay aviso en vivo, para no gastar datos (constitución, III). Mientras tanto, lo que decide el
  servidor (cuándo vence una sesión) ya usa el valor nuevo.
- **R2.5** **Cada cambio va a Quién hizo qué,** con quién lo hizo, el ajuste, el valor anterior y el
  nuevo (05 · R1.1).

## 3. El redondeo

- **R3.1** **El precio de venta que calcula el sistema se redondea siempre para arriba**, al
  múltiplo siguiente del paso elegido. Un precio que ya es múltiplo queda igual. Con el paso de
  $ 1.000: $ 15.001 pasa a $ 16.000, y $ 15.000 queda en $ 15.000.
- **R3.2** **Se elige solo el paso,** de esta lista: sin redondeo, $ 0,05, $ 0,10, $ 0,50, $ 1,
  $ 5, $ 10, $ 50, $ 100, $ 500, $ 1.000, $ 5.000 o $ 10.000 (un 1 o un 5 seguido de ceros, entre
  un centavo y diez mil pesos). «Sin redondeo» es el paso de un centavo: el peso no tiene fracciones
  de centavo. De arranque, $ 1.000. La dirección no se elige: siempre para arriba.
- **R3.3** **Dónde se aplica lo dice cada capítulo que calcula un precio** (el catálogo, la venta).
  El precio que alguien escribe a mano no se redondea, ni el de un servicio, que es el que está
  escrito en la lista propia (08 · R14.5; 10 · R7.7). La excepción es el cobro con un recargo
  por medio de pago o por cuotas (no con un descuento): ahí se redondea todo el total que
  se cobra, también esos precios (10 · R3.8).
- **R3.4** **Cambiar el paso recalcula en ese momento todos los precios de venta guardados.** Antes
  de guardar, se ve cuántos precios cambian y se confirma con «Cambiar 3.412 precios» o se cancela: es
  una de las dos confirmaciones de la pantalla, con la de la cotización del dólar (R14.2), porque
  cambia de golpe todos los precios del negocio. Si no
  cambia ningún precio, se guarda sin preguntar. Este ajuste no lleva «Deshacer»: para volver se
  elige el paso anterior, que muestra de nuevo cuántos cambian. Si entre que se vio el número y se
  confirmó cambió cuántos precios cambian, no se aplica: se vuelve a preguntar con el número nuevo.
- **R3.5** **Todos los precios quedan con el mismo redondeo:** no hay precios con el paso viejo y
  otros con el nuevo. Si recalcular falla, no cambia nada: ni el paso ni ningún precio.
- **R3.6** **Los precios se muestran con los decimales del paso:** con pasos de $ 1 o más, sin
  decimales («$ 16.000»); con $ 0,10 o $ 0,50, con un decimal; con $ 0,05 o sin redondeo, con dos
  («$ 1.201,37»). Los costos y la cuenta de un precio («Así se calcula») muestran siempre sus
  centavos, para que la cuenta cierre. No hay otro ajuste para ver los importes con decimales.
- **R3.7** **Los ejemplos del panel:** con «Ver costos» (08 · R1.2), unos productos del catálogo con su
  precio calculado y cómo queda con el paso que se mira; sin él, ejemplos inventados, porque con el
  precio calculado y el margen se podría sacar el costo.

## 4. Los márgenes rápidos

- **R4.1** **Son los cinco márgenes que se eligen de un toque para un producto** (capítulo 07), del
  primero al quinto; con «Atajos de teclado» (21), sus atajos de arranque son Alt + 1 a Alt + 5
  (07, pantallas). De arranque: 300, 200, 100, 50 y 25 %.
- **R4.2** **Siempre son cinco,** enteros de 1 a 10.000 %, sin repetirse. Se ordenan solos de mayor
  a menor: el primero es siempre el más alto.
- **R4.3** **Cambiar un margen rápido no cambia ningún producto:** el margen de cada producto queda
  guardado en el producto, y los márgenes rápidos solo sirven para elegirlo. Cambiar el margen de muchos
  productos a la vez no se hace desde acá.

## 5. La zona horaria del negocio

- **R5.1** **Se ve, no se cambia:** se fija al instalar el sistema y es la misma para todos
  (Zócalo 00 · R8.4). La pantalla la muestra con su nombre y la hora actual del negocio («Buenos
  Aires · 14:32»), en el formato de la hora de cada persona (Zócalo 04 · R3).

## 6. Los tiempos de la sesión

- **R6.1** **Son los dos que terminan una sesión** (Zócalo 01 · R3.1): sin uso y desde que se entró.
- **R6.2** **Se eligen de una lista:** sin uso, 15, 30, 60 o 120 minutos; desde que se entró, 4, 8,
  12 o 24 horas. De arranque, 60 minutos y 8 horas.
- **R6.3** **Un cambio vale desde ese momento para todas las sesiones, también las abiertas.** Si se
  acorta y una sesión ya pasó el tiempo nuevo, se termina en su próximo pedido al servidor, y la
  persona ve la entrada encima de lo que tenía, sin perder nada (Zócalo 01 · R3.4). Quien hizo el
  cambio también, si su sesión ya pasó el tiempo nuevo.
- **R6.4** **Valen igual para todas las personas,** cualquiera sea su rol.

## 7. Los días del vínculo

- **R7.1** **Son los días que dura un vínculo entre celular y computadora** desde la última vez que
  los dos estuvieron en espejo (Zócalo 03 · R2.2).
- **R7.2** **De 1 a 365 días;** de arranque, 30.
- **R7.3** **Un cambio vale desde ese momento para todos los vínculos, también los que ya existen.**
  Si se acorta y un vínculo ya pasó el plazo nuevo, se termina en su próximo contacto con el
  servidor, como si hubiera vencido (Zócalo 03 · R2.3).

## 8. Las listas de precios

- **R8.1** **Cuánto tiene que cambiar un costo para marcarlo «para revisar»** al ver qué cambia una
  lista (08 · R6.4): un porcentaje entero de 1 a 1.000; de arranque, 50 %.
- **R8.2** **Cuántos productos de un proveedor tiene que dar de baja una lista para avisarlo antes
  de aplicar** (08 · R6.5): un porcentaje entero de 1 a 100; de arranque, 20 %.
- **R8.3** **El tamaño máximo del archivo de una lista** (08 · R4.2): de 1 a 100 MB; de arranque,
  30 MB.
- **R8.5** **Desde cuántas filas se avisa antes de leer una planilla** (08 · R4.12): un entero de
  1.000 a 10.000.000; de arranque, 200.000. No es un tope: es cuándo se pregunta.
- **R8.6** **Cuánto pueden ocupar entre todos los archivos de las listas** (08 · R4.4): de 10 MB a
  100.000 MB; de arranque, 100 MB. Al pasarlo, se borran los más viejos; el más nuevo queda siempre.
- **R8.7** **A los cuántos días se borra el archivo de una lista que nunca se aplicó** (08 · R4.4): de
  1 a 3.650; de arranque, 30.
- **R8.4** **Valen desde la lista siguiente que se sube;** una lista que ya está en espera se vuelve
  a mirar con los valores nuevos.

## 9. Las anomalías

- **R9.1** **Una anomalía es algo que el sistema encontró y alguien tiene que mirar:** una
  diferencia entre el sistema y la realidad, o algo que no pudo hacer solo. Cada capítulo suma las
  suyas (R9.8).
- **R9.2** **Más → Administración → Anomalías**, en el celular y en la computadora. Muestra las
  abiertas, de la más nueva a la más vieja, cada una con su tipo, cuándo pasó, de qué se trata y un
  enlace a lo que la causó, que dice su capítulo. Se filtra por tipo, eligiendo primero el capítulo
  y después su tipo, y por estado.
- **R9.3** **Un solo permiso:** «Revisar las anomalías», en el grupo «Administración», que deja
  verlas y marcarlas, y aceptar o rechazar lo de «Hecho sin conexión» (R9.9). Al empezar lo tiene el
  rol Administrador (Zócalo 02 · R7.4). Sin él, la opción no está en el menú (Zócalo 02 · R7.7).
- **R9.4** **Los estados:** abierta; **revisada**, cuando alguien la marca «Revisada», con una nota
  si quiere (R9.11); y **cerrada**, cuando deja de valer sola, según lo que diga su capítulo. Una
  revisada se puede volver a abrir. Las revisadas y las cerradas se ven con el filtro.
- **R9.5** **Cuántas hay abiertas se ve en el menú,** en Más y en Administración, para quien tiene
  el permiso; sin abiertas, no hay número. El número llega con los pedidos que ya hace la
  aplicación, sin aviso en vivo (constitución, III).
- **R9.6** **Necesita conexión,** como toda la pantalla (R1.6), y se espeja como cualquiera (R1.7).
- **R9.7** **Marcar una anomalía como revisada o volver a abrirla va a Quién hizo qué,** con la nota
  (05 · R1.1).
- **R9.11** **«Marcar revisada» abre una hoja corta** con la nota, que es opcional, y «Listo», en
  los dos dispositivos: así el teclado del celular no separa la nota del botón. «Listo» la marca
  revisada, con la nota si se escribió; cerrar la hoja sin «Listo» no marca nada. En la computadora,
  con «Atajos de teclado», Alt + M (su atajo de arranque) abre esa hoja para la anomalía elegida.
- **R9.8** **Los tipos de anomalía,** cada uno con lo que muestra y cómo se cierra en su capítulo:

  | Capítulo | Tipos |
  |---|---|
  | Sin conexión (Zócalo 08 · R11, Zócalo 08 · R7.6) | «Hecho sin conexión» · «Hora imposible» |
  | La IA (R13.19) | «La IA llegó al 80 % del tope» · «Se alcanzó el tope de la IA» · «La clave de la IA no anda» |
  | Listas de precios (08 · R9.2, R16.2) | «No se pudo leer la lista» · «Filas salteadas» · «Oferta grande» · «Cotización sin actualizar» |
  | Stock (09 · R10.4) | «No inventariado» · «Ajuste grande» |
  | Vender (10 · R9.4) | «Precio a mano por debajo del costo» · «Factura sin emitir» · «Datos de factura sin verificar» · «Cambio sin la venta» · «Combo sin precio» · «Precio distinto sin conexión» · «Falta el monto para pedir el DNI» |
  | Compras (11 · R12.2) | «Precio distinto al de la lista» · «Recibido sin producto» · «El total no da» · «La anulación dejó el stock en 0» |
  | Clientes (13 · R12.2) | «Se pasó del límite de cuenta corriente» · «Venta sin conexión sobre el límite» · «Posible cliente duplicado» |
  | Números del negocio (14 · R17.2) | «Diferencia de caja» · «Diferencia con el posnet o el banco» · «Ventas que llegaron después del cierre», que conserva ese nombre aunque junta también los cobros de cuenta corriente y los movimientos de caja que llegaron después · «La caja no se cerró» |
  | Conteos (16 · R9.3) | «Diferencia grande en un conteo» · «Conteo abierto hace mucho» · «Encontrado sin producto» |

  Mejoras y errores (Zócalo 09) y Procesos (17) no suman anomalías. **Una «hora no confirmada» que es
  posible no es una anomalía:** queda solo como marca en Quién hizo qué (05 · R2.2); va a las
  anomalías solo la imposible, como «Hora imposible» (Zócalo 08 · R7.6). **Un renglón recibido «sin
  producto» que corresponde a un pedido de cliente hecho por descripción** no suma «Recibido sin
  producto» (11 · R5.15).
- **R9.9** **«Hecho sin conexión» no se marca «Revisada»: se decide.** Junta, por envío, lo que
  llegó hecho sin conexión y el servidor no aplicó, con el dispositivo, la persona, la hora en que
  se hizo y la de llegada; cada cosa dice qué es y por qué no pasó y, si chocó con lo que hizo otro
  dispositivo, muestra los dos lados (Zócalo 08 · R11.1, Zócalo 08 · R11.2). Cada cosa tiene **«Aceptar»** y
  **«Rechazar»,** y el envío entero también, a la vista en el envío («Aceptar las 5», «Rechazar las
  5») además de en su «Otras cosas» (Zócalo 00 · R2.14); rechazar pide confirmación, con lo que va a
  pasar, y una decisión no se deshace (Zócalo 08 · R11.3, Zócalo 08 · R11.8). Decide quien tiene «Revisar las
  anomalías», y nadie acepta ni rechaza lo que hizo él mismo (Zócalo 08 · R11.4). La anomalía se
  cierra sola cuando todo el envío quedó decidido (Zócalo 08 · R11.7).
- **R9.10** **Una anomalía puede ofrecer lo que la resuelve,** para quien tiene el permiso de eso:
  desde «No inventariado» se abre el «Hay N» de ese producto, con «Ajustar stock» (09 · R7.4); desde
  «Posible cliente duplicado», unir los dos clientes (13 · R12.2).

## 10. Los archivos de las listas

- **R10.1** **Más → Administración → Archivos de listas** muestra los archivos que se guardan (08 ·
  R4.4), del más nuevo al más viejo: de qué proveedor, de qué lista y su estado, cuándo se subió y
  cuánto ocupa; y arriba, cuánto ocupan entre todos contra el tamaño de R8.6.
- **R10.2** **Quien tiene «Cambiar los ajustes» puede borrar uno a mano,** con «Deshacer» durante 5
  segundos (R2.1). El de una lista que se está leyendo o aplicando no se puede borrar. Borrar uno va a
  Quién hizo qué.
- **R10.3** **La ve quien tiene «Ver costos»** (08 · R1.2): muestra de qué proveedores son las listas.

## 11. La entrada

- **R11.1** **Las horas para entrar sin conexión** (Zócalo 08 · R2.2): cuánto tiempo después del
  último contacto con el servidor se puede entrar con la huella sin internet. Se eligen de una lista:
  4, 8, 12, 24, 48 o 72 horas; de arranque, 24. Más horas es más tiempo en que un celular perdido se
  abre sin que el servidor se entere.
- **R11.2** **Los intentos de entrar por minuto, por dispositivo** (Zócalo 01 · R2.9): uno para
  Google y otro para la huella, enteros de 3 a 60; de arranque, 10 y 20.
- **R11.3** **Los intentos fallidos por hora, por cuenta** (Zócalo 01 · R2.10): un entero de 5 a 100;
  de arranque, 20.
- **R11.4** **Valen desde el próximo intento,** sin cortar ninguna sesión abierta. Las horas sin
  conexión las recibe cada celular con su próximo pedido al servidor (R2.4): uno sin conexión sigue
  con las que tenía.

## 12. Las fotos de los productos

Van en el grupo de los precios (R1.3).

- **R12.1** **El tamaño máximo del archivo de una foto** (07 · R8.4): de 1 a 30 MB; de arranque, 20 MB.
- **R12.2** **Vale desde la foto siguiente que se pone;** las ya guardadas quedan como están. El
  máximo cuida la memoria del servidor: más grande no entra en lo que tiene para abrir fotos.
- **R12.3** **En qué tamaño se guarda la foto no es un ajuste:** lo fija el sistema, para ocupar en
  el disco lo menos posible (07 · R8.5).

## 13. La IA

La clave, los modelos, el tope mensual, los interruptores y cómo sigue todo sin la IA. La aplicación
funciona entera sin IA (constitución, XIV): la IA ahorra trabajo, con un tope de gasto que nunca se
pasa.

- **R13.1** **Más → Administración → IA** junta todo lo de la IA del sistema, en un solo lugar: la
  clave, el interruptor general y el de cada funcionalidad (R13.7), el modelo de cada uso, el tope
  mensual (R13.12) y lo gastado en el mes, en total y por uso. La ve quien tiene «IA» (R13.20), como
  Administración (R1), sin la clave, y necesita conexión: sin ella se ve gris, con «Reintentar».
- **R13.2** **La clave de la IA la pone, la cambia, la quita y la prueba solo quien tiene «Cambiar la
  clave de la IA»,** un permiso propio del grupo «Administración» que no se le suma al rol
  Administrador. Lo tiene el rol **«Superadministrador»**: todo lo del Administrador más los permisos
  que solo él tiene, este y «Cargar el certificado de ARCA» (R1.4). Al instalar, el rol lo recibe el
  primer Administrador, y esos permisos los da solo quien los tiene (02 · R7.4, R7.14).
- **R13.3** **El modelo de cada uso** (los lectores, el chat con la IA, los comprobantes de compra, los
  duplicados y buscar con una foto) se elige de la lista de modelos de Claude, en el renglón de su uso
  (R13.7), con «Cambiar los ajustes», y vale desde el próximo pedido. **Estas reglas no le escriben un
  valor de arranque:** para cada uso va el modelo más barato que alcance, y cuál es lo fija el diseño
  técnico, probándolo con datos reales.
- **R13.12** **El tope mensual de la IA** es un importe en dólares, para todos los usos juntos: un
  entero de US$ 1 a US$ 500; de arranque, US$ 20. Lo fija quien tiene «Cambiar los ajustes». El mes es
  el del calendario, en la zona del negocio. Lo gastado se calcula con lo que consumió cada pedido a
  Claude, y la pantalla lo muestra en total y por uso. Al llegar al 80 % avisa (R13.15), y alcanzado el
  tope lo que usa IA deja de usarla (R13.16).
- **R13.4** **Además del tope del mes (R13.12), un tope por persona y por día,** en
  dólares, para todos sus usos juntos: un entero de US$ 1 a US$ 100; de arranque, US$ 2. Lo cambia quien
  tiene «Cambiar los ajustes», como el tope del mes, en la misma pantalla, debajo de él; quien solo
  tiene «IA» lo ve sin poder cambiarlo. Una persona que lo alcanza deja
  de usar la IA hasta el día siguiente, con lo mismo que pasa con el tope del mes alcanzado (R13.16)
  pero solo para ella; los demás siguen. Lo que la IA hace sola, sin que nadie la pida, no
  cuenta para ninguna persona.
- **R13.5** **Los intentos de la IA para corregir un lector** (08 · R10.4): de 1 a 10; de arranque,
  3.
- **R13.6** **Cada cambio va a Quién hizo qué** (05 · R1.1), en el grupo «Administración»: poner,
  cambiar, quitar y probar la clave, sin la clave; cambiar un modelo o el tope, con el valor anterior
  y el nuevo; prender o apagar la IA o uno de sus usos (R13.11).
- **R13.7** **La aplicación funciona entera sin IA, y la IA se prende y se apaga acá**
  (constitución, XIV). Arriba hay un **interruptor general,** «Usar la IA», con lo gastado en el mes
  entre todas las funcionalidades frente al tope (R13.12). Debajo, un renglón por cada funcionalidad
  que usa IA, cada uno con su interruptor, lo que lleva gastado en el mes, en dólares, y el modelo
  con que trabaja (R13.3):

  | Funcionalidad | Qué hace la IA | Apagada |
  |---|---|---|
  | Lectores de listas | Escribe el lector de una planilla o de un PDF que ningún lector reconoce (08 · R10, R12.3) | Las listas se leen con los lectores que ya hay y con el lector automático; la que ninguno lee espera un lector de una versión nueva, que es la única excepción a que todo se pueda hacer sin IA (08 · R10.16) |
  | Chat con la IA | Pregunta sus dudas al escribir un lector y recibe lo que se le pide corregir (08 · R10.7 a R10.11) | No se chatea: la lista «Con una pregunta» espera, y un lector que lee mal no se corrige desde la aplicación (08 · R10.17) |
  | Duplicados | Compara las descripciones parecidas (07 · R11.3) | Se sugieren solo con reglas (07 · R11.4) |
  | Buscar con una foto | Describe la pieza de la foto, en Catálogo y en Vender (07 · R15; 10 · R2.16) | Se busca tipeando (07 · R15.3) |
  | Comprobantes de compra | Lee la foto o el PDF de un remito o una factura (11 · R7) | El comprobante se carga a mano (11 · R7.8) |

  Son las cinco funcionalidades que usan IA. **De arranque están todos prendidos,** el general y los
  cinco: sin clave cargada no gastan nada, y al cargarla ya andan. Una funcionalidad nueva que la use
  suma acá su renglón, con su camino sin IA escrito en su capítulo.
- **R13.8** **Con el interruptor general apagado, todas las funcionalidades quedan apagadas,** sin
  perder cómo estaba cada una: sus interruptores se ven como estaban, sin poder tocarse, y al
  prender el general cada una vuelve a su estado. Una funcionalidad usa la IA solo si están
  prendidos el general y el suyo.
- **R13.9** **Apagar vale desde el próximo pedido:** no sale ningún pedido nuevo a Claude por esa
  funcionalidad, y uno que ya salió, termina. Apagar no cambia la clave, el tope ni el modelo, y lo
  gastado en el mes se sigue contando y mostrando por uso.
- **R13.10** **Apagada, una funcionalidad sigue por su camino sin IA** (la tabla de R13.7), igual
  que con el tope alcanzado (R13.16), con una diferencia: **no es un error.** No suma ninguna
  anomalía de la IA (R13.19), y cada lugar dice «La IA está apagada» en vez del aviso del tope. Con la
  funcionalidad prendida y sin clave, o con el tope alcanzado, vale lo de siempre (R13.16 a R13.18).
- **R13.11** **Los interruptores los cambia quien tiene «Cambiar los ajustes»,** como el modelo y
  el tope, con las reglas de cualquier ajuste (R2): se guardan al tocarlos, con «Deshacer». Cada
  cambio va a Quién hizo qué, con el interruptor, cómo estaba y cómo quedó.
- **R13.13** **El servicio es Claude, con una clave de API** (constitución, XIV). El servidor es el
  único que habla con Claude: la clave se guarda cifrada y nunca llega a la aplicación.
- **R13.14** **La clave nunca se vuelve a mostrar:** se ven solo sus últimos 4 caracteres, con
  «Cambiar», «Quitar» y «Probar» para quien tiene «Cambiar la clave de la IA» (R13.2). «Probar» le
  hace a Claude un pedido mínimo y dice el resultado: «La clave anda», «La clave no vale», «La cuenta
  no tiene crédito» o «No se pudo llegar a Claude».
- **R13.15** **Al llegar al 80 % del tope, avisa:** en la pantalla de la IA y con una anomalía
  (R13.19).
- **R13.16** **Alcanzado el tope, lo que usa IA deja de usarla y lo dice,** hasta el mes siguiente o
  hasta que se suba el tope: cada uso sigue por su camino sin IA (la tabla de R13.7). Un pedido que ya
  salió, termina. Nada de lo que no usa IA se frena: nada del mostrador.
- **R13.17** **Sin clave** pasa lo mismo que con el tope alcanzado, y cada lugar dice «Falta cargar la
  clave de la IA».
- **R13.18** **Si Claude rechaza la clave o la cuenta se queda sin crédito,** lo que usa IA se
  comporta igual, dice cuál fue, y queda una anomalía (R13.19).
- **R13.19** **Las anomalías de la IA** (R9):
  - **«La IA llegó al 80 % del tope»** y **«Se alcanzó el tope de la IA»:** con lo gastado por uso.
    Se cierran solas al empezar el mes siguiente o al subir el tope.
  - **«La clave de la IA no anda»:** Claude la rechazó o la cuenta no tiene crédito. Se cierra sola
    cuando un pedido vuelve a andar.
  - Un uso apagado no suma ninguna de estas (R13.10).
- **R13.20** **Toda la IA es del permiso «IA»** (02 · R9.2): quien no lo tiene no usa nada con IA y
  no ve la pantalla IA de Administración. Con él, la ve aunque no tenga «Administración completa».

## 14. El dólar y los costos viejos

- **R14.1** **La cotización del dólar** es un ajuste de Listas de precios (08 · R15.3), que es el
  capítulo que la define; Vender solo la usa. Es una sola para todo el negocio: cuántos pesos vale
  un dólar, mayor que 0 y hasta $ 1.000.000, con hasta dos decimales. No tiene valor de arranque:
  se carga. Sin cotización, lo que viene en dólares dice «sin precio» y su lista no se aplica
  (08 · R15.4).
- **R14.2** **Cambiarla recalcula los precios de lo que tiene el costo en dólares, y se confirma
  antes,** como el redondeo (R3.4): se ve cuántos precios cambian y se confirma con «Cambiar N
  precios» o se cancela; si no cambia ninguno, se guarda sin preguntar. Todo o nada, y sin
  «Deshacer»: para volver se carga la anterior (08 · R15.3). La cambia quien tiene «Cambiar los
  ajustes».
- **R14.3** **Los días sin cambiar la cotización** desde los que queda la anomalía «Cotización sin
  actualizar», si hay productos con el costo en dólares (08 · R15.9), también de Listas de precios:
  de 1 a 90; de arranque, 7.
- **R14.4** **Los días desde los que un costo es viejo** y no cuenta para elegir el proveedor más
  barato (07 · R10.3): de 7 a 730; de arranque, 90.

## 15. Vender

- **R15.1** **Los ajustes de Vender** (10 · R9.5), con las reglas de cualquier ajuste (R2). Valen
  desde la venta siguiente: una venta ya cobrada no cambia.

  | Ajuste | Qué fija | Rango | De arranque |
  |---|---|---|---|
  | Tope de descuento | Hasta qué porcentaje descuenta cualquiera con «Vender», sin «Hacer descuentos sobre el tope» (10 · R3.4) | Un entero de 0 a 100 %; con 0, todo descuento pide el permiso | 10 % |
  | Ventas en espera | Cuántas a la vez por dispositivo (10 · R2.11) | De 1 a 20 | 5 |
  | Recargo o descuento por medio de pago | Un porcentaje para Efectivo, Débito, Transferencia o QR y Cuenta corriente (10 · R5.5) | Cada uno, de 50 % de descuento a 100 % de recargo, con hasta dos decimales | 0 % cada uno |
  | Cuotas de Crédito | La lista de cantidades de cuotas, cada una con su recargo (10 · R5.6) | De 1 a 12 renglones; cada cantidad, de 1 a 24 cuotas, sin repetirse; cada recargo, de 0 a 200 %, con hasta dos decimales | 1, 3 y 6 cuotas, con 0 % cada una |
  | Vigencia de los presupuestos | Los días que vale un presupuesto, y el precio de un pedido de cliente (10 · R17.3) | De 1 a 90 días | 7 días |
  | Días para retirar un pedido de cliente | Desde el aviso hasta «Sin retirar» (10 · R18.10) | De 1 a 365 días | 30 días |
  | Plazo de cambios y devoluciones | Los días desde la venta (10 · R15.2) | De 1 a 365 días | 15 días |
  | Garantía de lo fallado | Los meses en que se acepta algo fallado (10 · R15.3) | De 1 a 60 meses | 6 meses |
  | Diferencia de precio sin conexión | El porcentaje desde el que una venta hecha sin conexión va a las anomalías (10 · R8.4) | Un entero de 1 a 100 % | 10 % |

- **R15.2** **Las horas para vender sin conexión** no son un ajuste aparte: son las de la entrada
  (R11.1, R21.1; Zócalo 08 · R4.3). **La cotización del dólar y sus días** tampoco son de Vender: son de Listas
  de precios (R14.1, R14.3).

## 16. La factura

- **R16.1** **Los ajustes de la factura** (10 · R9.5):

  | Ajuste | Qué fija | Rango | De arranque |
  |---|---|---|---|
  | Monto para identificar al comprador | El total desde el que una venta a consumidor final pide el DNI (10 · R10.3) | Un importe en pesos enteros, de $ 1 a $ 1.000.000.000 | No tiene: se carga al instalar; mientras falta, no se pide el DNI y hay una anomalía (10 · R10.3) |
  | Plazo de una factura pendiente | Los días que se reintenta sola antes de la anomalía «Factura sin emitir» (10 · R10.7) | De 1 a 10 días | 5 días |
  | Días del enlace a la factura | A los cuántos días vence el enlace al PDF (10 · R11.4) | De 1 a 365 días | 30 días |

- **R16.2** **Los datos del negocio** que llevan la factura y su PDF se cargan acá, con «Cambiar los
  ajustes»: la razón social, el nombre de fantasía, el domicilio, la condición frente al IVA, el
  número del punto de venta (un entero de 1 a 99.999), el logo y el teléfono (10 · R10.1, R11.6). No
  tienen valor de arranque.
  - La razón social y el domicilio, de hasta 120 letras; el teléfono, de hasta 30. Ninguno vacío.
  - El nombre de fantasía, lo que dice el cartel del negocio («Ferretería El Tornillo»), es opcional,
    de hasta 120 letras; si está vacío, en su lugar va la razón social.
  - El país no es un dato que se carga: Ferrebress es de Argentina.
  - La condición frente al IVA se elige entre Responsable inscripto, Monotributista y Exento.
  - El logo es un PNG o un JPG de hasta 1 MB; el sistema lo achica para la factura.
- **R16.3** **El CUIT del negocio y el certificado de ARCA** los carga y los cambia solo quien tiene
  «Cargar el certificado de ARCA», del rol Superadministrador (10 · R10.13; 02 · R7.4). El
  certificado no se vuelve a mostrar: se ve si está cargado y hasta cuándo vale, con «Cambiar» y
  «Probar». Cargarlo va a Quién hizo qué, sin el certificado.

## 17. El depósito

- **R17.1** **El ajuste grande de stock** (09 · R5.8): el porcentaje y la cantidad que tienen que
  pasarse, las dos a la vez, para que un ajuste vaya a las anomalías; el porcentaje, un entero de
  1 a 1.000 %, y la cantidad, un entero de 1 a 10.000; de arranque, 50 % y 10, en la unidad del
  producto. Es también el tope de las diferencias de un conteo (16 · R9.3). Vale desde el ajuste
  siguiente.
- **R17.2** **Los ajustes de los conteos** (16 · R7.8):

  | Ajuste | Rango | De arranque |
  |---|---|---|
  | Días de ventas que se miran para ordenar los productos | De 30 a 365 | 90 |
  | Cuánto de lo que se mueve son los A | Un entero de 50 a 95 % | 80 % |
  | Cuánto de lo que se mueve son los B | Un entero de 1 a 49 % | 15 % |
  | Cada cuántos meses se cuentan los A | De 1 a 12 | 1 |
  | Cada cuántos meses se cuentan los B | De 1 a 24 | 3 |
  | Cada cuántos meses se cuentan los C | De 1 a 36 | 6 |
  | A los cuántos días un conteo abierto va a las anomalías (16 · R5.5) | De 1 a 90 | 7 |

  Los porcentajes de A y B juntos no pasan de 100 %. Valen desde la próxima vez que se abre «Para
  contar».

## 18. Las compras

- **R18.1** **Los ajustes de Compras:**

  | Ajuste | Rango | De arranque |
  |---|---|---|
  | A los cuántos días de enviado un pedido a un proveedor dice «Atrasado» (11 · R4.9) | De 1 a 90 días | 7 días |
  | Desde qué diferencia entre el total de un comprobante y la suma de sus renglones va a las anomalías (11 · R6.4) | En pesos enteros, de $ 0 a $ 1.000.000; con 0, cualquier diferencia va | $ 1.000 |
  | Cuántas fotos puede tener un comprobante (11 · R7.3) | De 1 a 30 | 10 |
  | El tamaño máximo del PDF de un comprobante (11 · R7.3) | De 1 a 50 MB | 10 MB |

- **R18.2** **El porcentaje «para revisar»** de las listas (R8.1) es también el que usa Compras para
  comparar lo pagado con la lista (11 · R2.3).

## 19. Los clientes

- **R19.1** **Los días desde los que una deuda está «Atrasada»** (13 · R5.5): de 1 a 365; de
  arranque, 30; con 30, una deuda está atrasada desde el día 31.

## 20. La caja y los números del negocio

- **R20.1** **Los ajustes de la caja y de «Cómo va el negocio»:**

  | Ajuste | Rango | De arranque |
  |---|---|---|
  | Hasta qué diferencia un cierre de caja se guarda sin ir a las anomalías; vale también para la comparación con el posnet y el banco (14 · R4.6, R6.3) | En pesos enteros, de $ 0 a $ 1.000.000; con 0, cualquier diferencia va | $ 1.000 |
  | El fondo para el cambio que se propone dejar al cerrar (14 · R5.1) | En pesos enteros, de $ 0 a $ 10.000.000 | No tiene: se carga al instalar |
  | A los cuántos días sin cerrar la caja queda la anomalía «La caja no se cerró» (14 · R7.5) | De 1 a 30 días | 2 días |
  | Los días sin ninguna venta desde los que un producto con stock «no rota» (14 · R13.4) | De 30 a 730 días | 90 días |

- **R20.2** **Las categorías de gastos** son una lista corta que arma quien tiene «Cambiar los
  ajustes» (14 · R14.1): se agrega una y se la da de baja. De arranque:
  Sueldos, Alquiler, Servicios, Impuestos, Flete, Mantenimiento, Limpieza, Librería, Comida y Otros. Es una sola lista para los gastos de la caja y los que no salen de
  ella.
- **R20.3** **Una categoría con gastos no se borra: se da de baja,** deja de ofrecerse y sus gastos
  la conservan; una sin gastos se borra. El nombre no se repite, y siempre queda al menos una
  (14 · R14.2). Cada cambio va a Quién hizo qué (14 · R17.1).

## 21. Sin conexión

- **R21.1** **Las horas para trabajar sin conexión** son las de entrar (R11.1): un solo ajuste para
  las dos cosas (Zócalo 08 · R4.3); también para vender sin conexión.
- **R21.2** **A los cuántos días una copia avisa que está vieja** (Zócalo 08 · R6.6): de 1 a 30; de
  arranque, 3.
- **R21.3** **A las cuántas horas de algo sin mandar la luz se pone en rojo** (Zócalo 08 · R10.3): de
  1 a 24; de arranque, 4.
- **R21.4** **Cada dispositivo los recibe con su próximo pedido al servidor;** uno sin conexión
  sigue con los que tenía (R11.4).

## 22. Mejoras y errores, y procesos

- **R22.1** **Cuántas fotos puede llevar un aviso** (Zócalo 09 · R9.2): de 0 a 10; de arranque, 3.
- **R22.2** **A los cuántos días de terminado un aviso se borran su captura y sus fotos**
  (Zócalo 09 · R9.1): de 1 a 365; de arranque, 90.
- **R22.3** **Cuántos procesos puede haber** (Zócalo 12 · R2.5): de 1 a 500; de arranque, 50.
- **R22.4** **Cuántos pasos y decisiones puede tener un dibujo** (Zócalo 12 · R7.3): de 10 a 300; de
  arranque, 60.

## 23. Lo que ve cada rol

- **R23.1** **La versión simplificada de Administración,** que ve cualquiera que entra a
  Administración: la zona horaria, para verla (R5); el redondeo (R3), los márgenes rápidos (R4), los
  datos del negocio, el CUIT y el certificado de ARCA y el monto para pedir el DNI (R16.1), las
  categorías de gastos (R20.2, R20.3) y el fondo para el cambio (R20.1), que cada cierre de caja
  propone (14 · R5.1); Anomalías, simplificadas (R23.3), para quien tiene «Revisar las anomalías»; y
  el acceso a Lectores (08). Cómo se guarda cada ajuste, igual que siempre (R2).
- **R23.2** **Los demás ajustes** valen con el valor que tengan, el de arranque de su regla si nadie
  lo cambió, y no se ven ni se cambian sin el permiso «Administración completa» (constitución, XIII).
- **R23.3** **Las anomalías, sin «Administración completa»:** las abiertas, de la más nueva a la más
  vieja, con su detalle, «Marcar revisada» (R9.11) y lo que la resuelve (R9.10); sin filtros, sin ver
  las revisadas ni las cerradas y sin volver a abrir una.
- **R23.4** **Con el permiso «Administración completa»** (02 · R9.2): todos los demás ajustes, en sus
  grupos y con sus rangos: los tiempos de la sesión (R6), los días del vínculo (R7), la entrada (R11),
  sin conexión (R21), mejoras y errores y procesos (R22), los de conectar una IA (R23.8), la hora de
  actualizar (R23.10) y los de la ferretería (R8, R12, R14.4, R15, R17 a R19, R20.1 salvo el fondo
  para el cambio, y los demás de R16.1: el plazo de una factura pendiente y los días del enlace a la
  factura); los filtros de las anomalías y las revisadas y cerradas, con volver a abrir una (R9); y
  Archivos de listas (R10). Quien no lo tiene no los ve ni los cambia; valen igual, con el valor que
  tengan, y cada archivo de una lista se borra solo, como dice R8. Si igual pide cambiar uno, armando
  el pedido a mano, el servidor contesta como si el ajuste no existiera y anota el intento como
  rechazado en Quién hizo qué (R1.5; 05 · R1.2).
- **R23.6** **La cotización del dólar y los días sin cambiarla (R14.1 a R14.3):** los ve quien tiene
  el permiso «Productos en dólares» (02 · R9.2).
- **R23.7** **Lo que suma cada parte a Administración:** sus pantallas propias (la de IA, R13.20; la de
  las IA conectadas, 19) las ve quien tiene su permiso; sus números, quien tiene además
  «Administración completa»; sus tipos de anomalía (R9.8) existen siempre, para todos, porque todo
  está instalado (02 · R9.3).
- **R23.8** **Los ajustes de conectar una IA (19):** los minutos para confirmar lo que pide una IA
  (Zócalo 11 · R6.4), cuántos pedidos por minuto acepta cada conexión y cuántos renglones trae cada
  respuesta (Zócalo 11 · R7.1) y cuántos días dura una conexión (Zócalo 11 · R3.4): 10 minutos (de 1 a
  60), 30 pedidos por minuto (de 1 a 300), 100 renglones (de 10 a 1.000) y 30 días (de 1 a 365) de
  arranque.
- **R23.9** **Sacarle «Administración completa» a un rol no cambia ningún ajuste** (02 · R9.6): los
  que se cambiaron siguen valiendo con su valor, sin verse para ese rol, y se vuelven a ver al darle
  el permiso de nuevo.
- **R23.10** **La hora de actualizar:** la hora en punto en que el servidor se pone al día con una
  versión nueva, fuera del horario del local (ADR-024); de arranque, las 3, de 0 a 23. Con
  «Administración completa».
- **R23.11** **Quien no tiene «Atajos de teclado»** (21; 02 · R9.2) hace todo lo de este
  capítulo con el mouse o con el dedo, y el teclado hace solo lo del navegador (Zócalo 00 · R2.16).
  Las teclas que nombra son sus atajos de arranque, que cada persona puede cambiar (21 · R5).

## Escenarios

### La pantalla y el permiso

- **E01** **Dado** cualquier persona con sesión, sin importar sus permisos, **cuando** abre Más,
  **entonces** ve Administración, y al abrirla ve todos los ajustes que le tocan con su valor (R23).
- **E02** **Dado** una persona sin «Cambiar los ajustes», **cuando** abre Administración, **entonces**
  ningún ajuste se puede tocar y arriba dice que hace falta «Cambiar los ajustes» y qué roles lo
  tienen.
- **E03** **Dado** una persona sin «Cambiar los ajustes», **cuando** le manda al servidor un cambio de
  un ajuste por fuera de la pantalla, **entonces** el servidor lo rechaza diciendo qué permiso falta,
  el ajuste no cambia y queda el intento rechazado en Quién hizo qué.
- **E04** **Dado** un rol nuevo armado sin «Cambiar los ajustes», **cuando** se mira el rol
  Administrador, **entonces** tiene «Cambiar los ajustes» en el grupo «Administración».
- **E05** **Dado** una persona a la que le quitan «Cambiar los ajustes» mientras tiene la pantalla
  abierta, **cuando** intenta cambiar un ajuste, **entonces** no se guarda, se le dice que ya no tiene
  el permiso y la pantalla queda sin poder tocarse (Zócalo 02 · R7.8).
- **E06** **Dado** un dispositivo sin conexión, **cuando** se abre Administración, **entonces** se ve
  gris lo último que se vio, con «Reintentar», y no se puede cambiar nada.
- **E07** **Dado** un dispositivo sin conexión que nunca abrió Administración, **cuando** se abre,
  **entonces** dice que hace falta conexión, con «Reintentar».
- **E08** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se cambia un
  ajuste, **entonces** el celular muestra el valor nuevo.
- **E91** **Dado** Administración en el celular, **cuando** se abre, **entonces** se ve la lista de
  los grupos; **cuando** se toca «Vender», **entonces** se abre una página con solo los ajustes de
  Vender, y «‹ Atrás» vuelve a la lista.
- **E92** **Dado** Administración en la computadora, con «Atajos de teclado», **cuando** se toca
  Alt + G y después la letra de un grupo, sola, sin Alt, **entonces** la marca va a ese grupo y ↑ ↓
  recorren sus ajustes; en el celular no hay letras.
- **E95** **Dado** el ajuste de los días del vínculo, **cuando** se lo mira, en la computadora o en
  el celular, **entonces** se ve su rango corto, «1 a 365», y su ayuda «?», sin la línea que explica;
  **cuando** se abre la ayuda, **entonces** dice qué cambia.
- **E96** **Dado** Administración, **cuando** se abre el grupo de los precios, **entonces** están el
  redondeo, los márgenes rápidos, los días de un costo viejo y el tamaño máximo de la foto de los
  productos.
- **E97** **Dado** quien tiene «Revisar las anomalías» y «Ver costos», en Anomalías, **cuando** usa
  el acceso directo a Archivos de listas, **entonces** se abre Archivos de listas sin pasar por Más,
  y desde ahí llega igual a los ajustes, a IA y a Lectores; quien no tiene «Revisar las anomalías»
  no ve el acceso a Anomalías.
- **E113** **Dado** una persona sin «Cambiar los ajustes» ni «Ver las personas», **cuando** abre
  Administración, **entonces** arriba dice que hace falta «Cambiar los ajustes» y qué roles lo tienen
  (por ejemplo, «Administrador»), sin los nombres de las personas, y no queda ningún intento rechazado en
  Quién hizo qué (R1.2).

### Guardar

- **E09** **Dado** quien tiene el permiso, **cuando** cambia un margen rápido, **entonces** se guarda
  sin tocar ningún botón, aparece el aviso con «Deshacer» y en Quién hizo qué queda quién, el ajuste,
  el valor anterior y el nuevo.
- **E10** **Dado** E09, **cuando** toca «Deshacer» antes de los 5 segundos, **entonces** el margen
  vuelve al valor anterior y en Quién hizo qué queda otro cambio, del nuevo al anterior.
- **E11** **Dado** E09, **cuando** pasan los 5 segundos, **entonces** el aviso se va y ya no se puede
  deshacer desde ahí.
- **E12** **Dado** dos personas con la pantalla abierta, **cuando** la primera cambia los días del
  vínculo a 15 y después la segunda los cambia a 60 sin haber visto el 15, **entonces** el cambio de
  la segunda no se guarda, ve «Lo cambió <la primera> recién: ahora vale 15 días» y el valor en
  pantalla pasa a 15.
- **E13** **Dado** dos personas con la pantalla abierta, **cuando** una cambia el redondeo y la otra
  los días del vínculo, **entonces** se guardan los dos.
- **E14** **Dado** un dispositivo abierto en otra pantalla, **cuando** alguien cambia un ajuste,
  **entonces** el dispositivo no le pide nada al servidor por eso, y recibe el valor nuevo con su
  próximo pedido.

### El redondeo

- **E15** **Dado** el paso de $ 1.000, **cuando** el sistema calcula un precio de $ 15.001,
  **entonces** queda en $ 16.000; y uno de $ 15.000 queda en $ 15.000.
- **E16** **Dado** el paso de $ 50, **cuando** el sistema calcula un precio de $ 1.201, **entonces**
  queda en $ 1.250.
- **E17** **Dado** «sin redondeo», **cuando** el sistema calcula un precio de $ 1.201,003,
  **entonces** queda en $ 1.201,01 y se muestra «$ 1.201,01».
- **E17b** **Dado** el paso de $ 0,50, **cuando** el sistema calcula un precio de $ 1.201,20,
  **entonces** queda en $ 1.201,50 y se muestra «$ 1.201,5».
- **E17c** **Dado** el paso de $ 10.000, **cuando** el sistema calcula un precio de $ 3.630,
  **entonces** queda en $ 10.000.
- **E17d** **Dado** el paso de $ 1.000, **cuando** se mira la cuenta de un precio de costo
  $ 1.649,14, **entonces** el costo se muestra «$ 1.649,14» y el precio que se cobra, «$ 4.000».
- **E18** **Dado** precios guardados, **cuando** se elige otro paso, **entonces** antes de guardar se
  ve cuántos precios cambian, con «Cambiar <cuántos> precios» y «Cancelar».
- **E19** **Dado** E18, **cuando** se confirma, **entonces** todos los precios de venta guardados
  quedan redondeados con el paso nuevo, y en Quién hizo qué queda el cambio con cuántos precios
  cambiaron.
- **E20** **Dado** E18, **cuando** se cancela, **entonces** no cambia ni el paso ni ningún precio.
- **E21** **Dado** que con el paso nuevo no cambia ningún precio (o no hay precios guardados),
  **cuando** se elige, **entonces** se guarda sin preguntar.
- **E22** **Dado** que recalcular los precios falla a mitad, **cuando** se confirma, **entonces** no
  cambia ni el paso ni ningún precio, y se dice que no se pudo guardar, con «Reintentar».
- **E23** **Dado** un cambio de redondeo, **cuando** se mira el aviso de abajo, **entonces** no tiene
  «Deshacer».
- **E24** **Dado** un pedido al servidor con un paso que no está en la lista (por ejemplo, $ 300),
  **cuando** llega, **entonces** se rechaza sin cambiar nada.
- **E41** **Dado** E18, **cuando** antes de confirmar cambian los costos y con el paso nuevo pasan a
  cambiar otros precios, **entonces** no se aplica y se vuelve a ver cuántos cambian ahora, para
  confirmar de nuevo.

### Los márgenes rápidos

- **E25** **Dado** los márgenes de arranque, **cuando** se cambia el 100 por 150, **entonces** quedan
  300, 200, 150, 50 y 25, y el tercero elige 150.
- **E26** **Dado** los márgenes de arranque, **cuando** se cambia el 25 por 400, **entonces** se
  ordenan solos: 400, 300, 200, 100 y 50, y el primero elige 400.
- **E27** **Dado** los márgenes de arranque, **cuando** se cambia el 50 por 200, **entonces** no se
  guarda y se dice que ya hay un margen rápido de 200 %.
- **E28** **Dado** un margen rápido, **cuando** se escribe 0, 10.001, un número con decimales o se
  deja vacío, **entonces** no se guarda y se dice que va un entero entre 1 y 10.000.
- **E29** **Dado** productos con margen de 100 %, **cuando** se cambia el margen rápido de 100 por
  120, **entonces** esos productos siguen con 100 % y su precio no cambia.

### La zona horaria

- **E30** **Dado** quien tiene «Cambiar los ajustes», **cuando** abre Administración, **entonces** ve
  la zona horaria del negocio y la hora actual, sin poder cambiarla.
- **E31** **Dado** una persona que eligió a. m./p. m. en su Configuración, **cuando** mira la zona
  horaria, **entonces** la hora del negocio se ve con a. m./p. m.

### Los tiempos de la sesión

- **E32** **Dado** quien tiene el permiso, **cuando** abre el tiempo sin uso, **entonces** solo puede
  elegir 15, 30, 60 o 120 minutos; y el tope, 4, 8, 12 o 24 horas.
- **E33** **Dado** el tiempo sin uso en 60 minutos y una sesión con 40 minutos sin pedidos, **cuando**
  se lo pasa a 30, **entonces** esa sesión termina en su próximo pedido y la persona ve la entrada
  encima de lo que tenía, sin perder nada.
- **E34** **Dado** el tope en 8 horas y una sesión abierta hace 5 horas, **cuando** se lo pasa a 4,
  **entonces** esa sesión termina en su próximo pedido.
- **E35** **Dado** E34 y que la sesión es la de quien hizo el cambio, **cuando** el cambio se guarda,
  **entonces** el cambio queda guardado y su sesión termina en su próximo pedido.
- **E36** **Dado** el tope en 8 horas y una sesión abierta hace 5 horas, **cuando** se lo pasa a 12,
  **entonces** esa sesión sigue hasta las 12 horas desde que se entró.
- **E37** **Dado** un pedido al servidor con un tiempo que no está en la lista (por ejemplo, 45
  minutos), **cuando** llega, **entonces** se rechaza sin cambiar nada.

### Los días del vínculo

- **E38** **Dado** quien tiene el permiso, **cuando** escribe 0, 366, un número con decimales o deja
  vacío, **entonces** no se guarda y se dice «Entre 1 y 365 días».
- **E39** **Dado** los días en 30 y un vínculo que estuvo en espejo por última vez hace 20 días,
  **cuando** se los pasa a 15, **entonces** ese vínculo se termina en su próximo contacto con el
  servidor, como si hubiera vencido.
- **E40** **Dado** los días en 30 y un vínculo que estuvo en espejo por última vez hace 20 días,
  **cuando** se los pasa a 60, **entonces** ese vínculo sigue hasta los 60 días desde ese último
  espejo.

### Las listas de precios y sus archivos

- **E42** **Dado** quien tiene «Cambiar los ajustes», **cuando** escribe 0, 1.001 o un número con
  decimales en el porcentaje para revisar, **entonces** no se guarda y se dice «Entre 1 y 1.000 %».
- **E43** **Dado** el porcentaje para revisar en 50 % y una lista en espera con un costo que sube 40
  %, **cuando** se cambia el ajuste a 30 % y se vuelve a mirar la lista, **entonces** ese costo
  aparece «para revisar».
- **E44** **Dado** el tamaño máximo, **cuando** se escribe 0 o 101, **entonces** no se guarda y se
  dice «Entre 1 y 100 MB».
- **E53** **Dado** quien tiene «Cambiar los ajustes», **cuando** borra un archivo en Archivos de
  listas, **entonces** se borra, aparece «Deshacer» y queda en Quién hizo qué; la lista se sigue
  viendo con «Ya no se guarda el archivo».
- **E54** **Dado** una lista leyéndose, **cuando** se quiere borrar su archivo, **entonces** no se
  puede, y se dice por qué.
- **E55** **Dado** 80 MB de archivos y el tamaño en 100 MB, **cuando** se abre Archivos de listas,
  **entonces** arriba dice «80 MB de 100 MB».
- **E99** **Dado** tres archivos de listas subidos el 01/12, el 05/12 y el 09/12, **cuando** se abre
  Archivos de listas, **entonces** el primero es el del 09/12 y el último, el del 01/12.

### Las anomalías

- **E45** **Dado** una persona sin «Revisar las anomalías», **cuando** abre Más → Administración,
  **entonces** no ve Anomalías; si la abre por su dirección, ve que no tiene permiso y cuál hace
  falta.
- **E46** **Dado** una persona sin «Revisar las anomalías», **cuando** pide las anomalías o marca una
  por fuera de la pantalla, **entonces** el servidor lo rechaza diciendo qué permiso falta y queda
  el intento en Quién hizo qué.
- **E47** **Dado** dos anomalías abiertas, **cuando** quien tiene el permiso mira el menú,
  **entonces** Más y Administración muestran un 2.
- **E48** **Dado** una anomalía abierta, **cuando** se la marca «Revisada» con una nota,
  **entonces** deja de verse entre las abiertas, el número del menú baja y en Quién hizo qué queda
  quién la revisó y la nota.
- **E93** **Dado** una anomalía abierta, en el celular o en la computadora, **cuando** se toca
  «Marcar revisada», **entonces** se abre una hoja corta con la nota vacía y «Listo»; **cuando** se
  toca «Listo» sin escribir nada, **entonces** queda revisada sin nota.
- **E98** **Dado** una anomalía abierta elegida en la computadora, con «Atajos de teclado», **cuando**
  se toca Alt + M, **entonces** se abre la hoja de «Marcar revisada» de esa anomalía.
- **E94** **Dado** la hoja de «Marcar revisada» abierta con una nota escrita, **cuando** se la cierra
  sin tocar «Listo», **entonces** la anomalía sigue abierta.
- **E49** **Dado** una anomalía revisada, **cuando** se la busca con el filtro y se la vuelve a
  abrir, **entonces** vuelve a las abiertas.
- **E50** **Dado** una anomalía que su capítulo cierra sola, **cuando** eso pasa, **entonces** deja
  de verse entre las abiertas sin que nadie la toque, y se ve con el filtro como cerrada.
- **E51** **Dado** ninguna anomalía abierta, **cuando** se abre Anomalías, **entonces** dice que no
  hay nada para revisar.
- **E52** **Dado** un dispositivo sin conexión, **cuando** se abre Anomalías, **entonces** se ve gris
  lo último que se vio, con «Reintentar», y no se puede marcar nada.
- **E77** **Dado** una anomalía «No inventariado» y una persona con «Revisar las anomalías» y
  «Ajustar stock», **cuando** la abre, **entonces** puede abrir el «Hay N» de ese producto desde
  ahí; sin «Ajustar stock», solo la marca «Revisada».

### La entrada

- **E56** **Dado** las horas sin conexión en 8 y un celular que habló con el servidor hace 10 horas,
  **cuando** se abre la entrada sin conexión, **entonces** todo está apagado y dice «Para entrar
  hace falta internet».
- **E57** **Dado** las horas sin conexión en 24 y un celular sin conexión desde hace 2 horas,
  **cuando** alguien con conexión las pasa a 4, **entonces** ese celular sigue con 24 hasta su
  próximo pedido al servidor.
- **E58** **Dado** los intentos con Google en 3 por minuto, **cuando** alguien prueba entrar 4 veces en
  un minuto desde el mismo dispositivo, **entonces** el cuarto no se intenta y la entrada dice cuánto
  falta.
- **E59** **Dado** quien tiene el permiso, **cuando** escribe 2 o 61 en los intentos por minuto, o 4 o
  101 en los fallidos por hora, **entonces** no se guarda y se dice el rango.
- **E73** **Dado** las horas para entrar sin conexión en 24, **cuando** se las pasa a 8,
  **entonces** valen también para trabajar sin conexión: un dispositivo que las recibió deja de
  poder trabajar sin conexión a las 8 horas de su último contacto con el servidor (Zócalo 08 · R4.4).

### Las fotos de los productos

- **E60** **Dado** quien tiene el permiso, **cuando** pone el tamaño máximo de una foto en 10 MB,
  **entonces** una foto de 12 MB no se guarda y dice «Una foto JPEG, PNG o WebP de hasta 10 MB»; las
  fotos ya guardadas siguen.
- **E61** **Dado** quien tiene el permiso, **cuando** escribe 31 en el tamaño máximo de una foto, **entonces**
  no se guarda y se dice el rango.

### El dólar

- **E64** **Dado** productos con el costo en dólares y la cotización en $ 1.000, **cuando** se la
  cambia a $ 1.100, **entonces** antes de guardar se ve cuántos precios cambian, con «Cambiar
  <cuántos> precios» y «Cancelar»; al confirmar, cambian todos y el aviso no tiene «Deshacer».
- **E65** **Dado** E64, **cuando** se cancela, **entonces** no cambia la cotización ni ningún
  precio.
- **E66** **Dado** ningún producto con el costo en dólares, **cuando** se carga la cotización,
  **entonces** se guarda sin preguntar.

### Los demás ajustes de la ferretería

- **E67** **Dado** una instalación nueva, **cuando** se abre Administración, **entonces** la
  cotización del dólar, el monto para identificar al comprador y los datos del negocio están sin
  cargar y lo dicen; los demás ajustes tienen su valor de arranque.
- **E68** **Dado** una persona con «Cambiar los ajustes» y sin el rol Superadministrador,
  **cuando** abre Administración, **entonces** ve que el certificado de ARCA está cargado y hasta
  cuándo vale, y no lo puede cambiar; si lo manda al servidor, lo rechaza (10 · R10.13).
- **E69** **Dado** una instalación nueva, **cuando** se miran los ajustes de Vender, **entonces** el
  tope de descuento es 10 %, las cuotas de Crédito son 1, 3 y 6 con 0 % cada una, los días para
  retirar un pedido son 30 y la diferencia de precio sin conexión es 10 %.
- **E70** **Dado** el tope de descuento en 10 %, **cuando** se lo pasa a 15 %, **entonces** se
  guarda con «Deshacer», y desde la venta siguiente quien tiene solo «Vender» descuenta hasta 15 %.
- **E78** **Dado** quien tiene «Cambiar los ajustes», **cuando** escribe 150 en el tope de
  descuento, 0 en las ventas en espera o 0 en los días de un pedido «Atrasado», **entonces** no se
  guarda, se dice el rango en el lugar («Entre 0 y 100 %», «Entre 1 y 20», «Entre 1 y 90 días») y
  el ajuste sigue con el valor que tenía.
- **E79** **Dado** los A en 80 % y los B en 15 %, **cuando** se quiere pasar los B a 30 %,
  **entonces** no se guarda: juntos pasarían de 100 %.
- **E80** **Dado** la lista de cuotas de Crédito con 1, 3 y 6, **cuando** se agrega otra vez 3
  cuotas o una de 30 cuotas, **entonces** no se guarda y se dice por qué.
- **E112** **Dado** los datos del negocio cargados sin nombre de fantasía, **cuando** se lee el nombre
  del negocio para la factura, **entonces** es la razón social; **y con** «Ferretería El Tornillo»
  cargado, es ese.
- **E71** **Dado** las categorías de gastos de arranque, **cuando** se agrega «Publicidad»,
  **entonces** se ofrece al cargar un gasto; **cuando** se quiere agregar otra «publicidad»,
  **entonces** no se guarda y se dice que ya existe.
- **E72** **Dado** la categoría «Flete» con gastos cargados, **cuando** se la da de baja,
  **entonces** deja de ofrecerse y sus gastos la conservan; **dado** una sola categoría activa,
  **cuando** se la quiere dar de baja, **entonces** no se puede, y se dice por qué.

### «Hecho sin conexión»

- **E74** **Dado** un envío de tres ventas hechas sin conexión por alguien dado de baja, **cuando**
  quien tiene «Revisar las anomalías» abre la anomalía, **entonces** ve el dispositivo, la persona,
  la hora en que se hizo y la de llegada, cada venta con por qué no pasó, y «Aceptar» y «Rechazar»
  en cada una y, a la vista, «Aceptar las 3» y «Rechazar las 3» del envío entero; no hay «Revisada».
- **E75** **Dado** E74, **cuando** acepta dos y rechaza una, confirmando el rechazo, **entonces** la
  anomalía se cierra sola y queda en Quién hizo qué quién decidió cada cosa (Zócalo 08 · R12.2).
- **E76** **Dado** una persona con «Revisar las anomalías» y un envío con algo que hizo ella misma,
  **cuando** lo abre, **entonces** no puede aceptar ni rechazar lo suyo, y el servidor lo rechaza si
  se lo pide directo.
- **E81** **Dado** algo hecho sin conexión con «hora no confirmada» que cae entre el último
  contacto del dispositivo y su llegada, **cuando** se abre Anomalías, **entonces** no hay ninguna
  anomalía por esa hora; **dado** una hora anterior al último contacto, sí la hay.
- **E82** **Dado** una persona con «Revisar las anomalías», **cuando** mira Más, **entonces**
  Anomalías no es una opción de Más: se llega por Más → Administración → Anomalías, y el número de
  las abiertas se ve en Más y en Administración.

### La IA

- **E62** **Dado** una persona con «Cambiar los ajustes» y sin «Cambiar la clave de la IA»,
  **cuando** abre Más → Administración → IA, **entonces** ve los últimos 4 caracteres de la clave,
  lo gastado en el mes y el tope de US$ 20, cambia el modelo de un uso y el tope, y no ve «Cambiar»,
  «Quitar» ni «Probar» de la clave.
- **E63** **Dado** el Superadministrador, **cuando** cambia la clave de la IA, **entonces** se
  guarda, se ven solo sus últimos 4 caracteres y en Quién hizo qué queda el cambio, sin la clave.
- **E83** **Dado** la pantalla de la IA, **cuando** se la mira, **entonces** arriba está el
  interruptor general con lo gastado en el mes frente al tope («US$ 6,40 de US$ 20»), y debajo los
  cinco renglones (Lectores de listas, Chat con la IA, Duplicados, Buscar con una foto y
  Comprobantes de compra),
  cada uno con su interruptor, lo que lleva gastado en el mes y su modelo.
- **E84** **Dado** Duplicados apagado y las otras cuatro prendidas, **cuando** quien tiene «Cambiar
  los ajustes» apaga el interruptor general, **entonces** ninguna funcionalidad le pide nada a
  Claude y los cinco interruptores se ven como estaban, sin poder tocarse; **cuando** lo vuelve a
  prender, Duplicados sigue apagado y las otras cuatro, prendidas.
- **E85** **Dado** «Comprobantes de compra» apagado, **cuando** se abre Anomalías, **entonces** no
  hay ninguna anomalía por eso, y al recibir se carga a mano (11 · R7.8).
- **E86** **Dado** una persona con «IA» y sin «Cambiar los ajustes», **cuando** abre la pantalla de
  la IA, **entonces** ve los interruptores, lo gastado y los modelos sin poder tocarlos; si le manda el
  cambio al servidor, lo rechaza diciendo qué permiso falta.
- **E87** **Dado** quien tiene «Cambiar los ajustes», **cuando** apaga «Buscar con una foto»,
  **entonces** se guarda con «Deshacer», queda en Quién hizo qué con cómo estaba y cómo quedó, y lo
  gastado en el mes por esa funcionalidad se sigue viendo.
- **E88** **Dado** una lectura de comprobante que ya salió a Claude, **cuando** se apaga
  «Comprobantes de compra», **entonces** esa lectura termina y la siguiente ya no sale.
- **E89** **Dado** una instalación nueva, sin clave de la IA, **cuando** se abre la pantalla de la
  IA, **entonces** el interruptor general y los cinco de las funcionalidades están prendidos, lo
  gastado es US$ 0 y cada lugar dice «Falta cargar la clave de la IA»; **cuando** se carga la
  clave, las cinco andan sin tocar ningún interruptor.
- **E90** **Dado** «Lectores de listas» prendido y «Chat con la IA» apagado, **cuando** se mira la
  pantalla, **entonces** cada uno muestra su gasto del mes y su modelo por separado.
- **E111** **Dado** una persona con «IA» y sin «Cambiar los ajustes», **cuando** abre la pantalla
  de la IA, **entonces** ve el tope por persona sin poder cambiarlo; por fuera de la pantalla, el
  servidor lo rechaza (R13.4).
- **E110** **Dado** el tope por persona en US$ 2 y una persona que gastó US$ 2 hoy, **cuando** busca con una foto, **entonces** se busca como con la IA apagada, y otra persona que no llegó a su tope sí usa la IA; **y al** día siguiente la primera vuelve a usarla.
- **E116** **Dado** quien tiene «Cambiar la clave de la IA», **cuando** carga una clave,
  **entonces** queda guardada, se ven solo sus últimos 4 caracteres y Quién hizo qué dice que la
  puso, sin la clave.
- **E117** **Dado** una clave cargada, **cuando** cualquiera pide la pantalla de la IA o lo que sea
  al servidor, **entonces** nunca recibe la clave entera.
- **E118** **Dado** un Administrador sin «Cambiar la clave de la IA», **cuando** abre la pantalla,
  **entonces** cambia los modelos y el tope, y no ve «Cambiar», «Quitar» ni «Probar»; si manda una
  clave al servidor, la rechaza.
- **E119** **Dado** una instalación nueva, **cuando** se miran los roles, **entonces** el primer
  Administrador tiene el rol «Superadministrador», y el rol Administrador no tiene «Cambiar la clave
  de la IA».
- **E120** **Dado** una clave que no vale, **cuando** se toca «Probar», **entonces** dice «La clave
  no vale»; con una cuenta sin crédito, «La cuenta no tiene crédito».
- **E121** **Dado** el tope en US$ 20 y US$ 16 gastados en el mes, **cuando** se abre la pantalla,
  **entonces** avisa que se llegó al 80 %, y hay una anomalía «La IA llegó al 80 % del tope».
- **E122** **Dado** el tope alcanzado, **cuando** se pide algo que usa IA, **entonces** no sale ningún
  pedido a Claude, ese uso sigue por su camino sin IA y dice por qué, y lo que no usa IA anda como
  siempre.
- **E123** **Dado** E122, **cuando** empieza el mes siguiente o se sube el tope, **entonces** la IA
  vuelve a usarse y la anomalía del tope se cierra sola.
- **E124** **Dado** quien tiene «Cambiar los ajustes», **cuando** escribe un tope negativo o un
  texto, **entonces** no se guarda y se dice en el lugar por qué.
- **E125** **Dado** una clave cargada, **cuando** se toca «Quitar», **entonces** lo que usa IA deja
  de usarla y cada lugar dice «Falta cargar la clave de la IA».
- **E126** **Dado** el modelo de un uso, **cuando** se lo cambia, **entonces** el próximo
  pedido de ese uso sale con el nuevo, y queda en Quién hizo qué el anterior y el nuevo.

### Lo que ve cada rol

- **E100** **Dado** un Administrador sin «Administración completa», **cuando** abre Más → Administración, **entonces** ve el redondeo, los márgenes rápidos, la zona horaria, los datos del negocio y la factura (el monto para pedir el DNI), las categorías de gastos, el fondo para el cambio, Anomalías y Lectores, y nada más.
- **E101** **Dado** el tope de descuento sin cambiar, **cuando** quien no tiene «Administración completa» vende con un descuento del 12 %, **entonces** vale el tope de arranque, 10 %, aunque no lo pueda ver ni cambiar.
- **E102** **Dado** una persona con «Revisar las anomalías» y sin «Administración completa»,
  **cuando** abre Anomalías, **entonces** se ven solo las abiertas, sin filtros.
- **E103** **Dado** una persona con «Administración completa» y «Conteos», **cuando** abre Administración, **entonces** está el grupo del depósito con los ajustes de los conteos.
- **E104** **Dado** una persona con «IA» y sin «Administración completa», **cuando** abre
  Administración, **entonces** está el acceso a IA, con la clave, el tope y los interruptores.
- **E105** **Dado** una persona sin «IA», **cuando** abre Administración, **entonces** no hay acceso a
  IA.
- **E106** **Dado** una persona sin «Administración completa» y el ajuste sin cambiar, **cuando** busca Archivos de listas, **entonces** no está, y un archivo de una lista que nunca se aplicó se borra solo a los 30 días.
- **E107** **Dado** el tope de descuento cambiado a 15 % y un rol al que se le sacó «Administración completa», **cuando** alguien con ese rol vende con 12 % de descuento, **entonces** vale el 15 %; **y cuando** se le da de nuevo el permiso, **entonces** ve el ajuste en 15 %.
- **E108** **Dado** la hora de actualizar en las 3, **cuando** sale una versión nueva a las 15,
  **entonces** el servidor se actualiza a las 3 de la madrugada siguiente.
- **E109** **Dado** una instalación nueva, **cuando** quien tiene «Administración completa» mira los
  ajustes de conectar una IA, **entonces** están en 10 minutos, 30 pedidos por minuto, 100 renglones
  y 30 días.
- **E114** **Dado** una persona sin «Administración completa», **cuando** le manda al servidor un cambio
  de un ajuste de la versión completa, **entonces** no cambia nada, el servidor contesta como si el
  ajuste no existiera y en Quién hizo qué queda el intento rechazado, una vez aunque insista (R23.4).
