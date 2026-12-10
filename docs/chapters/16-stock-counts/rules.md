# 16 · Conteos: reglas

Los sectores del local y contar lo que hay en cada uno. Contar es lo que le pone a cada producto su
primer número de stock y lo que después lo mantiene parecido al estante (09). Tiene que poder
hacerse de a poco, con el celular en una mano, entre cliente y cliente.

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que no está acá, y por qué:**

- **No hay inventario general con el local cerrado:** se cuenta por sector, de a uno, y el local
  sigue vendiendo. Lo vendido o recibido mientras tanto se aplica encima (R5.3).
- **Quien cuenta no ve cuánto debería haber:** si lo ve, cuenta hasta llegar a ese número. Las
  diferencias aparecen recién en «Revisar» (R6.2).
- **El cierre no espera la aprobación de otra persona:** se aplica al cerrar. Lo que llama la
  atención va a las anomalías y se mira después (R6.5).
- **Un conteo cerrado no se anula:** entre el conteo y el arrepentimiento ya se vendió. Se corrige
  con otro conteo o con «Hay N» (09 · R5.1).
- **Un producto tiene un solo sector y un solo stock:** no se lleva cuánto hay en cada lugar (09).
  Lo que está repartido en dos lugares se suma en el mismo renglón (R2.5).
- **No se cuentan productos sueltos de cualquier sector:** «Para contar» propone sectores enteros
  (R7.5). Para corregir un solo producto está «Hay N» (09).
- **Lo encontrado que no está en el catálogo no crea un producto:** los productos salen de las
  listas (08). Se anota y va a las anomalías (R4.8).
- **No hay etiquetas ni planos del local:** el sector es un nombre.

## 1. La pantalla y los permisos

- **R1.1** **Depósito → Conteos**, en el celular y en la computadora, con las mismas reglas. Tiene
  «Para contar» (R7), los sectores (R2), el conteo de un sector (R4), «Revisar y cerrar» (R6) y el
  historial (R6.10). En el celular está pensada para una mano: se cuenta parado frente al estante.
- **R1.2** **Los permisos de este capítulo,** en el grupo «Depósito»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Contar stock | Crear, renombrar, ordenar y borrar sectores; ponerle el sector a un producto; empezar un conteo, contar y descartar un conteo abierto |

  **Los sectores** (crear, renombrar, ordenar, borrar y ponérselos a los productos) los arma quien
  tiene «Contar stock» o «Ajustar stock», con o sin el permiso «Conteos» (R10.1): se entra desde el
  «…» de Stock. **Cerrar un conteo** pide «Ajustar stock» (09 · R1.3), porque cambia el stock. **Ponerle el
  sector a un producto que no tiene, al recibirlo,** alcanza con «Recibir mercadería» (R3.3). Como
  todo permiso nuevo, «Contar stock» se le suma solo al rol Administrador (Zócalo 02 · R7.4).
- **R1.3** **Conteos la ve quien tiene «Contar stock» o «Ajustar stock».** El sector de cada
  producto lo ve cualquiera con sesión, en la ficha y al vender (09 · R3.5).
- **R1.4** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada, diciendo
  qué permiso hace falta (Zócalo 02 · R7.6), y queda como intento rechazado en Quién hizo qué (Zócalo 05 · R1.2).
- **R1.5** **Con el celular y la computadora vinculados,** la pantalla se espeja como cualquiera
  (Zócalo 03 · R6): el sector abierto, lo contado y «Revisar». La computadora escanea con el celular
  (Zócalo 03 · R9.5).
- **R1.6** **Los cambios de un sector se guardan al hacerlos,** sin botón «Guardar», con «Deshacer»
  durante 5 segundos (como Zócalo 06 · R2.1). Lo contado se guarda renglón por renglón, al confirmarlo.
  Cerrar un conteo se confirma antes, porque no se deshace (R6.5).

## 2. Los sectores

- **R2.1** **Un sector es un lugar del local con un nombre libre** («Pasillo 2 · Estante 4»,
  «Depósito del fondo»). El nombre es obligatorio y único, sin distinguir acentos ni mayúsculas.
- **R2.2** **Están en una sola lista, que se ordena a mano** como se recorre el local. Un sector
  nuevo va al final. En la computadora, un sector se cambia de lugar arrastrándolo o con sus botones
  «Subir» y «Bajar»;
  en el celular no se arrastra: cada sector tiene «Subir» y «Bajar», que lo mueven un lugar, como
  en Listas.
- **R2.3** **De cada sector se ve:** cuántos productos tiene, cuándo se cerró su último conteo y
  quién lo cerró (o «Nunca se contó»), y si tiene un conteo abierto, con quién lo empezó y cuándo.
- **R2.4** **Un producto tiene un solo sector, o ninguno** («Sin sector»). Es el que se ve en la
  ficha y al vender (09 · R3.5).
- **R2.5** **Lo que está en otro lugar se suma en el mismo renglón:** si de un producto hay 8 en su
  estante y 12 en el depósito, al contar su sector se cuentan los 20 (R4.5).
- **R2.6** **Borrar un sector con productos** los deja «Sin sector», y antes avisa cuántos son. Con
  «Deshacer» vuelven a ese sector. Un sector con un conteo abierto no se borra: se dice por qué, y
  primero se lo cierra o se lo descarta.
- **R2.7** **Renombrar u ordenar un sector** no cambia nada de sus productos ni de sus conteos; los
  conteos cerrados muestran el nombre que tiene hoy.

## 3. Ponerle el sector a un producto

- **R3.1** **Se pone de tres formas,** con «Contar stock»:
  - desde la ficha del producto (07 · R9.4);
  - desde la lista de stock (09 · R3.6), eligiendo varios productos a la vez y un sector para
    todos, o «Sin sector»;
  - al contar el producto en un sector (R3.2).
- **R3.2** **Contar en un sector un producto que no es de ese sector** lo pasa a ese sector: si
  estaba «Sin sector», sin preguntar; si estaba en otro, avisa en cuál estaba, con «Pasarlo acá» y
  «Cancelar». El cambio vale desde ese momento, aunque el conteo después se descarte.
- **R3.3** **Al recibir mercadería** (11 · R5.10), un producto sin sector muestra «Sin sector» y se
  le elige uno con un toque. Alcanza con «Recibir mercadería», sin «Contar stock»: quien recibe es
  quien guarda la mercadería. Vale solo para el producto que no tiene sector; cambiárselo al que ya
  tiene pide «Contar stock» (R3.1). No se pide: se puede recibir sin elegirlo.
- **R3.4** **En la lista de stock se filtra por sector y por «Sin sector»** (09 · R3.7), para
  encontrar lo que falta ubicar.
- **R3.5** **Los servicios y los combos no tienen sector ni se cuentan:** no tienen stock propio
  (09 · R3.8). Un producto dado de baja con stock sí se cuenta.

## 4. Contar

- **R4.1** **Empezar un conteo** es abrir el de un sector, con «Contar stock». Si el sector ya tiene
  uno abierto, se lo retoma (R5.1).
- **R4.2** **Se cuenta a ciegas:** mientras se cuenta no se ve el stock de ningún producto, ni si lo
  contado coincide. Tampoco en la búsqueda del conteo.
- **R4.3** **El producto se elige** de tres formas:
  - **escaneando** su código (Zócalo 03 · R9);
  - **buscando** por texto, con las reglas de la búsqueda del catálogo (07 · R3);
  - **recorriendo la lista del sector,** que muestra sus productos en orden alfabético, primero los
    que falta contar y después los contados, con lo que se contó de cada uno.

  Elegido el producto, se escribe la cantidad, con los decimales de su unidad (09 · R3.1). Vale 0.
- **R4.4** **«Contar escaneando»** suma 1 al producto con cada lectura, sin escribir nada, y muestra
  cuánto lleva. Con cada lectura, el contador muestra un «clic» visible, para que se note que
  sumó. En el celular, además, vibra, pero solo después de que la persona tocó la pantalla una vez,
  porque el navegador no deja vibrar antes. Sirve para lo que se cuenta de a uno. La cámara queda abierta y lee de corrido, como
  al vender (10), hasta que se la cierra: no se cierra sola después de cada lectura (03 · R9.2).
  En el celular no es un botón aparte: es una forma de «Escanear», que se elige al abrir la cámara
  (leer un producto y escribir su cantidad, o contar escaneando, de a 1 por lectura).
- **R4.5** **Contar un producto que ya se contó en este conteo** muestra lo que ya había («Ya
  contaste 8») y ofrece «Sumar» (8 + 12 = 20) o «Reemplazar» (queda 12). En «Contar escaneando»
  siempre suma.
- **R4.6** **Un código leído que es de varios productos** deja elegir cuál (07 · R7.5). **Uno que no
  es de ningún producto** ofrece anotarlo como «Encontrado sin producto» (R4.8) o, con «Cambiar los
  datos de un producto», cargarle el código a un producto (07 · R7.5) y contarlo.
- **R4.7** **Del sector se baja un PDF para imprimir,** con el nombre del sector, la fecha y, por
  producto, el código, la descripción, la unidad y un lugar para anotar la cantidad. No trae
  cantidades esperadas. Lo contado en papel se tipea después en el conteo, como cualquier renglón.
- **R4.8** **«Encontrado sin producto»:** lo que está en el estante y no está en el catálogo se
  anota con una descripción y una cantidad, las dos obligatorias. Se ofrece al escanear un código
  que no es de ningún producto, y también desde «Otras cosas» del conteo, para lo que no tiene código. No suma stock a nada, y al cerrar
  el conteo va a las anomalías (R9.3).
- **R4.9** **Dos personas pueden contar el mismo sector a la vez,** cada una en su dispositivo: cada
  una ve lo que contó la otra, con su nombre, al abrir el conteo y cada vez que guarda un renglón.
  Si las dos cuentan el mismo producto, la segunda ve lo que contó la primera y elige «Sumar» o
  «Reemplazar» (R4.5).
- **R4.10** **Un renglón contado se puede corregir o quitar** mientras el conteo está abierto, con
  «Contar stock». Quitarlo lo deja como no contado.
- **R4.11** **De cada renglón queda** quién lo contó y cuándo (R5.3).
- **R4.12** **Un producto está en un solo conteo abierto.** Si al contarlo acá ya estaba contado en
  el conteo abierto de otro sector, el aviso de R3.2 lo dice también, sin decir cuánto se contó,
  porque se cuenta a ciegas (R4.2): «Está en Estante 1, y ya se contó ahí». Con «Pasarlo acá» queda en este conteo, que es el último, con lo que se cuenta
  acá, y su renglón sale del otro; con «Cancelar», no cambia nada.

## 5. El conteo abierto

- **R5.1** **Hay un solo conteo abierto por sector.** Queda guardado en el servidor y se retoma
  desde cualquier dispositivo, por la misma persona o por otra con «Contar stock». Puede haber
  conteos abiertos de varios sectores a la vez.
- **R5.2** **Un conteo abierto no cambia el stock** ni se ve fuera de Conteos: mientras tanto, el
  stock es el de antes.
- **R5.3** **Cada producto se compara con el stock del momento en que se contó,** no con el del
  cierre: ese es su «esperado». Lo vendido o recibido después de contarlo se aplica encima al
  cerrar. Si a las 10 se cuentan 20, a las 11 se venden 3 y a las 12 se cierra, el stock queda en
  17. Con «Sumar», el momento es el de la primera vez que se contó; con «Reemplazar», el de la
  última. **Un «Hay N» hecho después de contarlo gana** (09 · R5.1): al cerrar, ese renglón ya no
  cambia el stock, que queda en lo que dijo el «Hay N», y el renglón sigue en el historial. **Si lo
  vendido después de contarlo deja la cuenta debajo de 0,** el stock queda en 0 y lo que faltó va a
  la anomalía «no inventariado», como una venta sin stock (09 · R4.2): contados 0 con 5 en el
  sistema y 3 vendidos después, queda en 0 con 3 no inventariados.
- **R5.4** **Un conteo abierto se descarta,** con «Contar stock»: no mueve ningún stock y lo contado
  se pierde. Se confirma antes, diciendo cuántos renglones tiene («Descartar el conteo con sus 34
  renglones»). Los sectores que se pusieron al contar (R3.2) quedan.
- **R5.5** **Un conteo abierto hace mucho va a las anomalías** (R9.3): pasados los días que fija un
  Administrador (06 · R17.2) desde que se empezó; de arranque, 7. Se sigue pudiendo contar, cerrar y
  descartar.

## 6. Revisar y cerrar

- **R6.1** **«Revisar y cerrar»** se abre desde el conteo, con «Ajustar stock». Es el único lugar
  donde se ve lo contado contra lo esperado. En el celular es un botón siempre a la vista; mientras
  quedan productos del sector sin contar, es uno más, y con todo contado pasa a ser la acción
  principal de la pantalla (Zócalo 00 · R1.12). Se puede abrir igual en los dos casos, con las mismas
  reglas.
- **R6.2** **Las diferencias:** de cada producto contado, lo contado, lo esperado (R5.3) y la
  diferencia, con las diferencias primero, de la más grande a la más chica; los que coinciden,
  después. Quien tiene «Ver costos» (08 · R1.2) ve además cada diferencia en pesos, al costo, y el
  total.
- **R6.3** **«Recontar»:** las diferencias que pasan el tope del ajuste grande (09 · R5.8) quedan
  marcadas «Recontar». Es una sugerencia: se puede volver al conteo, contar de nuevo ese producto y
  volver a «Revisar», o cerrar igual.
- **R6.4** **Lo del sector que no se contó** se lista aparte. De cada producto, o de todos juntos,
  se elige:
  - **«No se contó»** (de arranque): queda como estaba, también si estaba «sin contar».
  - **«No hay ninguno»:** queda en 0, como si se hubiera contado 0 en el momento de cerrar.
- **R6.5** **Cerrar** avisa primero si quedan productos de R6.4 sin mirar («Quedan 8 sin contar
  que no miraste: van como "No se contó"»), con «Verlos» y «Cerrar igual». Después se confirma con
  un botón que dice lo que va a pasar («Cerrar: 12 diferencias,
  3 pasan a 0»). Al cerrar se aplican todas las diferencias, cada una como un ajuste con el motivo
  «Conteo de <sector>» (09 · R4.1). Las que pasan el tope del ajuste grande además van a las
  anomalías (R9.3). No se espera la aprobación de nadie.
- **R6.6** **Todo o nada:** si cerrar falla o se corta, no queda ningún stock cambiado y el conteo
  sigue abierto, con el motivo y «Reintentar». Si dos personas cierran el mismo conteo a la vez, se
  cierra una sola vez; la segunda ve que ya se cerró.
- **R6.7** **Un producto «sin contar» que se cuenta** toma lo contado como su stock (09 · R2.5): no
  tiene esperado ni diferencia, no se marca «Recontar» y no va a las anomalías. Lo que había entrado
  antes se olvida.
- **R6.8** **Contar un producto cierra su anomalía «no inventariado»** (09 · R7.3), también si lo
  contado coincide con lo esperado, y si queda en 0 con «No hay ninguno». Cierra igual «La anulación
  dejó el stock en 0», de Compras (11 · R12.2).
- **R6.9** **Un conteo cerrado no se anula ni se vuelve a abrir.** Se corrige con otro conteo del
  sector o con «Hay N» en el producto (09 · R5.1).
- **R6.10** **El historial** muestra los conteos cerrados, del más nuevo al más viejo: el sector,
  cuándo se cerró, quiénes contaron, quién cerró, cuántos productos se contaron y cuántos tuvieron
  diferencia. Al abrir uno se ve cada renglón: contado, esperado, diferencia, quién lo contó y
  cuándo, y lo encontrado sin producto. Las diferencias en pesos, con «Ver costos».
- **R6.11** **Puede cerrar el mismo que contó,** si tiene los dos permisos. Queda quién contó cada
  renglón y quién cerró.

## 7. Qué contar primero

- **R7.1** **Los productos se ordenan por lo que mueven:** el costo de cada uno por las unidades
  que se vendieron de él en los últimos 90 días. Ordenados de mayor a menor, los que suman el 80 %
  del total son **A**; los que suman el 15 % siguiente, **B**; el resto, **C**. Un producto sin
  ventas en esos días, o sin costo, es C.
- **R7.2** **Cada cuánto se cuenta:** los A, cada mes; los B, cada 3 meses; los C, cada 6.
- **R7.3** **Un producto tiene el conteo vencido** cuando pasó ese tiempo desde su último conteo
  cerrado, o cuando nunca se contó. Dentro de cada letra van primero los que nunca se contaron y
  después los que hace más que se contaron. **Un «Hay N» no cuenta como conteo** (09 · R5.1): le
  pone un número al producto, pero no mueve su fecha de conteo ni lo saca de los vencidos.
- **R7.4** **Un producto «sin contar»** (09 · R2) tiene siempre el conteo vencido. El que quedó «sin
  contar» al unir duplicados (07 · R12) o al cambiarle la unidad (09 · R9) va primero en su letra.
- **R7.5** **«Para contar» muestra sectores,** no productos: ordenados por cuántos productos con el
  conteo vencido tienen, de más a menos, con cuántos son de cada letra. Se cuenta el sector entero.
  Un sector sin ninguno vencido no está.
- **R7.6** **Los productos con el conteo vencido que no tienen sector** se muestran aparte, con
  cuántos son y un acceso a la lista de stock filtrada por «Sin sector» (R3.4), para ubicarlos: sin
  sector no entran en ningún conteo propuesto.
- **R7.7** **La letra de cada producto (A, B o C)** dice cuánto se vende al costo, comparado con el
  resto (R7.1), y para eso sirve: para saber qué contar primero. Se calcula sola, con las ventas, y
  nadie la pone a mano. Se ve en Conteos y en la ficha del producto (07), con qué quiere decir y
  cada cuánto se cuenta esa letra (R7.2). No cambia nada más: ni el precio, ni el mínimo, ni lo que
  se compra.
- **R7.8** **Los números de este capítulo que fija un Administrador** (06 · R17.2, donde está el rango
  de cada uno; constitución, XIII), con su valor de arranque:

  | Ajuste | De arranque |
  |---|---|
  | Días de ventas que se miran para ordenar los productos | 90 |
  | Cuánto de lo que se mueve son los A | 80 % |
  | Cuánto de lo que se mueve son los B | 15 % |
  | Cada cuántos meses se cuentan los A | 1 |
  | Cada cuántos meses se cuentan los B | 3 |
  | Cada cuántos meses se cuentan los C | 6 |
  | A los cuántos días un conteo abierto va a las anomalías (R5.5) | 7 |

  Los porcentajes de A y B juntos no pasan de 100 %. Un cambio vale desde la próxima vez que se
  abre «Para contar».

## 8. Sin conexión

- **R8.1** **Se cuenta sin conexión** en el dispositivo que habilitó trabajar sin conexión (15), en
  un conteo que ese dispositivo ya tenía abierto: escaneando o buscando en la copia del catálogo.
  Lo contado queda guardado en el dispositivo y se manda solo al volver la conexión; mandarlo dos
  veces no lo duplica (constitución, IV).
- **R8.2** **Necesitan conexión:** crear, renombrar, ordenar y borrar sectores; ponerle el sector a
  un producto desde la ficha o desde la lista; empezar un conteo; «Revisar y cerrar»; descartar;
  bajar el PDF; «Para contar» y el historial. Sin conexión se ven en gris, con lo último que se vio
  y «Reintentar».
- **R8.3** **Lo contado sin conexión lleva la hora en que se contó,** calculada como dice Sin
  conexión (15; constitución, VI), que es la que vale para comparar (R5.3). Mientras no se mandó, el
  renglón se ve como pendiente (00, la luz de conexión).
- **R8.4** **Si al volver otra persona ya había contado el mismo producto,** lo contado sin conexión
  no pisa nada: quien lo contó ve lo que había y elige «Sumar» o «Reemplazar» (R4.9).
- **R8.5** **Lo contado sin conexión que llega cuando el conteo ya se cerró o se descartó se
  pierde:** no cambia ningún stock, no abre otro conteo y no va a las anomalías. Quien lo contó ve un
  aviso en ese dispositivo, que dice cuántos renglones se perdieron, de qué sector y por qué («El
  conteo de Estante 4 ya se cerró: 5 renglones que contaste sin conexión no entraron»).

## 9. Quién hizo qué y las anomalías

- **R9.1** **El cierre de un conteo es una sola acción** en Quién hizo qué (Zócalo 05 · R1.1), con el
  sector, quién cerró y, adentro, cada renglón: el producto, lo contado, lo esperado, la diferencia,
  quién lo contó y cuándo; lo que se eligió para lo no contado; y lo encontrado sin producto. El
  cambio de stock de cada producto va dentro de esa acción (09 · R10.1).
- **R9.2** **También se anotan:** empezar un conteo y descartarlo (con cuántos renglones tenía);
  crear, renombrar, ordenar y borrar un sector (con cuántos productos quedaron «Sin sector»); y
  ponerle o cambiarle el sector a un producto, con el anterior y el nuevo (los de una elección de
  varios, en una sola acción).
- **R9.3** **Las anomalías de este capítulo** (Zócalo 06 · R9):
  - **«Diferencia grande en un conteo»:** una por conteo cerrado que tuvo diferencias sobre el tope
    del ajuste grande (09 · R5.8), con cada producto, lo contado, lo esperado y la diferencia. La
    cierra una persona, marcándola «Revisada».
  - **«Conteo abierto hace mucho»** (R5.5): con el sector, quién lo empezó y cuándo. Se cierra sola
    al cerrar o descartar ese conteo.
  - **«Encontrado sin producto»** (R4.8): una por cada cosa encontrada, con la descripción, la
    cantidad, el sector y quién la anotó. La cierra una persona, marcándola «Revisada».

## 10. Lo que ve cada rol

- **R10.1** **Contar es el permiso «Conteos»** (02 · R9.2). Quien no lo tiene no ve la pestaña Conteos y corrige el stock a mano (09 · R11.2). Los sectores no dependen de ese permiso: existen siempre, se ven en la ficha y al vender, y quien recibe mercadería se los asigna a un producto que no tiene (R3.3).
- **R10.2** **Fuera de esta etapa, con la tienda (18):** desinstalarla no deja mientras haya un conteo abierto (18 · R4.3).
- **R10.3** **Quien no tiene «Atajos de teclado»** (Zócalo 13; 02 · R9.2) hace todo con el mouse, y el lector por USB
  sigue andando en el buscador (07 · R7.6). Con ella, las teclas de cada pantalla son sus atajos de
  arranque ([pantallas](screens.md)).

## Escenarios

### La pantalla y los permisos

- **E01** **Dado** una persona sin «Contar stock» ni «Ajustar stock», **cuando** mira el menú,
  **entonces** Conteos no está; en la ficha de un producto ve su sector y no lo puede cambiar.
- **E02** **Dado** una persona con «Contar stock» y sin «Ajustar stock», **cuando** cuenta un
  sector, **entonces** puede contar y descartar, y no tiene «Revisar y cerrar».
- **E03** **Dado** E02, **cuando** le manda al servidor el cierre de un conteo por fuera de la
  pantalla, **entonces** el servidor lo rechaza diciendo que hace falta «Ajustar stock», no cambia
  ningún stock y queda el intento rechazado en Quién hizo qué.
- **E04** **Dado** una persona sin «Contar stock», **cuando** le manda al servidor un sector nuevo o
  el sector de un producto por fuera de la pantalla, **entonces** el servidor lo rechaza.
- **E05** **Dado** alguien sin sesión, **cuando** pide cualquier cosa de este capítulo,
  **entonces** no recibe nada.
- **E06** **Dado** el celular y la computadora vinculados con un conteo abierto, **cuando** en la
  computadora se toca «Escanear» y el celular lee un código, **entonces** el producto queda elegido
  en los dos.

### Los sectores

- **E07** **Dado** quien tiene «Contar stock», **cuando** crea el sector «Pasillo 2 · Estante 4»,
  **entonces** queda al final de la lista, con 0 productos y «Nunca se contó».
- **E08** **Dado** un sector «Depósito», **cuando** se crea «deposito» o se renombra otro con ese
  nombre, **entonces** no se guarda y se dice que ya existe; sin nombre, tampoco.
- **E09** **Dado** tres sectores, **cuando** se sube el tercero al primer lugar, **entonces** la
  lista queda en ese orden para todos, y queda en Quién hizo qué.
- **E90** **Dado** tres sectores en el celular, **cuando** se toca «Subir» en el tercero dos
  veces, **entonces** queda primero; en el celular no se puede arrastrar un sector, y en la
  computadora sí.
- **E10** **Dado** un sector con 14 productos y sin conteo abierto, **cuando** se lo borra,
  **entonces** antes se avisa que 14 productos quedan «Sin sector»; al borrarlo, quedan así, con
  «Deshacer».
- **E11** **Dado** E10, **cuando** se toca «Deshacer», **entonces** el sector vuelve, en su lugar,
  con sus 14 productos.
- **E12** **Dado** un sector con un conteo abierto, **cuando** se lo quiere borrar, **entonces** no
  se puede y se dice que primero hay que cerrar o descartar el conteo.
- **E13** **Dado** un sector con un conteo cerrado, **cuando** se lo renombra, **entonces** el
  historial muestra ese conteo con el nombre nuevo.

### Ponerle el sector a un producto

- **E14** **Dado** un producto «Sin sector», **cuando** quien tiene «Contar stock» le elige un
  sector en la ficha, **entonces** se guarda sin tocar ningún botón, con «Deshacer», y se ve al
  venderlo.
- **E15** **Dado** la lista de stock filtrada por «Sin sector», **cuando** se eligen 20 productos y
  un sector, **entonces** los 20 quedan en ese sector, con «Deshacer», y en Quién hizo qué hay una
  sola acción con los 20.
- **E16** **Dado** un conteo abierto del sector «Estante 4» y un producto «Sin sector», **cuando**
  se lo cuenta ahí, **entonces** pasa a «Estante 4» sin preguntar.
- **E17** **Dado** E16 con un producto que está en «Estante 1», **cuando** se lo cuenta en «Estante
  4», **entonces** avisa que estaba en «Estante 1», con «Pasarlo acá» y «Cancelar»; con «Pasarlo
  acá» se cuenta y cambia de sector; con «Cancelar», no se cuenta ni cambia.
- **E18** **Dado** E17 con «Pasarlo acá», **cuando** después se descarta el conteo, **entonces** el
  producto sigue en «Estante 4».
- **E19** **Dado** una recepción de mercadería con un producto sin sector, **cuando** se la mira,
  **entonces** el renglón dice «Sin sector» y deja elegir uno con un toque; sin elegirlo, se recibe
  igual.
- **E20** **Dado** un servicio y un combo, **cuando** se los busca en un conteo, **entonces** no
  aparecen.
- **E81** **Dado** una persona con «Recibir mercadería» y sin «Contar stock», **cuando** al recibir
  le elige un sector a un producto «Sin sector», **entonces** se guarda; si le manda al servidor el
  cambio de sector de un producto que ya tiene uno, el servidor lo rechaza.

### Contar

- **E21** **Dado** un sector sin conteo abierto, **cuando** quien tiene «Contar stock» toca
  «Contar», **entonces** queda un conteo abierto de ese sector, con quién lo empezó y cuándo, y la
  lista de sus productos, todos como «falta contar».
- **E22** **Dado** un conteo abierto, **cuando** se elige un producto que tiene 12 en stock,
  **entonces** no se ve el 12 en ningún lado, ni en la búsqueda ni en la lista.
- **E23** **Dado** un conteo abierto, **cuando** se escanea un producto y se escribe 8,
  **entonces** el renglón queda guardado con 8, quién lo contó y cuándo, y el producto pasa a los
  contados.
- **E24** **Dado** un producto por unidad, **cuando** se escribe 2,5, un negativo o un texto,
  **entonces** no se guarda y se dice por qué; 0 se guarda.
- **E25** **Dado** «Contar escaneando», **cuando** se lee tres veces el mismo código, **entonces**
  ese producto lleva 3, sin haber escrito nada.
- **E91** **Dado** «Contar escaneando» en el celular, **cuando** se lee un código antes de que la
  persona haya tocado la pantalla, **entonces** el contador muestra el «clic» visible y no vibra;
  **cuando** se lee otro después de tocarla, **entonces** muestra el «clic» y vibra.
- **E26** **Dado** un producto ya contado con 8, **cuando** se lo vuelve a elegir y se escribe 12,
  **entonces** se ve «Ya contaste 8», con «Sumar» y «Reemplazar»; con «Sumar» queda 20; con
  «Reemplazar», 12.
- **E27** **Dado** un producto contado con 8, **cuando** en «Contar escaneando» se lo lee una vez,
  **entonces** queda en 9, sin preguntar.
- **E28** **Dado** un código que no es de ningún producto, **cuando** se lo escanea en un conteo,
  **entonces** se ofrece anotarlo como «Encontrado sin producto» y, solo con «Cambiar los datos de
  un producto», cargárselo a un producto.
- **E29** **Dado** un conteo abierto, **cuando** se anota «Encontrado sin producto» con «Llave
  francesa 10" sin marca» y 2, **entonces** queda en el conteo, y ningún stock cambia; sin
  descripción o sin cantidad, no se guarda.
- **E30** **Dado** un sector con 40 productos, **cuando** se baja su PDF, **entonces** trae el
  nombre del sector, la fecha y los 40 con código, descripción, unidad y un lugar para la cantidad,
  y ninguna cantidad esperada.
- **E31** **Dado** dos personas contando el mismo sector, **cuando** una guarda un renglón,
  **entonces** la otra lo ve con su nombre la próxima vez que guarda uno o abre el conteo.
- **E32** **Dado** E31, **cuando** la segunda cuenta 5 de un producto que la primera contó con 8,
  **entonces** ve «Ana ya contó 8», con «Sumar» y «Reemplazar».
- **E33** **Dado** un renglón contado con 8, **cuando** se lo quita, **entonces** el producto vuelve
  a «falta contar».
- **E87** **Dado** un conteo en el celular, **cuando** se toca «Escanear», **entonces** se elige
  entre leer un producto para escribir su cantidad o contar escaneando, y no hay un botón «Contar
  escaneando» aparte.
- **E82** **Dado** «Contar escaneando» en el celular, **cuando** se leen cinco códigos seguidos,
  **entonces** la cámara sigue abierta entre uno y otro, y se cierra recién cuando la persona la
  cierra.
- **E83** **Dado** conteos abiertos de «Estante 1» y «Estante 4», y un producto de «Estante 1»
  contado ahí con 8, **cuando** se lo cuenta en «Estante 4», **entonces** avisa que está en «Estante
  1» y que ya se contó ahí, sin decir cuánto; con «Pasarlo acá» queda en «Estante 4», contado solo en ese
  conteo, y en el de «Estante 1» ya no figura; con «Cancelar», sigue como estaba.

### El conteo abierto

- **E34** **Dado** un conteo abierto empezado en el celular, **cuando** otra persona con «Contar
  stock» abre ese sector en la computadora, **entonces** ve el mismo conteo, con lo contado, y
  sigue contando.
- **E35** **Dado** un sector con un conteo abierto, **cuando** se toca «Contar» en ese sector,
  **entonces** no se crea otro: se abre el que hay.
- **E36** **Dado** un conteo abierto con 30 renglones, **cuando** se mira el stock de esos
  productos, **entonces** es el de antes de contar.
- **E37** **Dado** un producto con 18 en stock contado con 20 a las 10, y una venta de 3 a las 11,
  **cuando** se cierra el conteo a las 12, **entonces** el esperado es 18, la diferencia + 2 y el
  stock queda en 17.
- **E38** **Dado** un producto con 18 contado con 20, y una compra de 10 recibida después,
  **cuando** se cierra, **entonces** el stock queda en 30.
- **E39** **Dado** un conteo abierto con 34 renglones, **cuando** se lo descarta, **entonces** antes
  se confirma con «Descartar el conteo con sus 34 renglones»; al confirmar, ningún stock cambia, el
  sector queda sin conteo abierto y queda en Quién hizo qué.
- **E40** **Dado** los días de un conteo abierto en 7, **cuando** un conteo lleva 8 días abierto,
  **entonces** hay una anomalía «Conteo abierto hace mucho», y se puede seguir contando.
- **E41** **Dado** E40, **cuando** el conteo se cierra o se descarta, **entonces** la anomalía se
  cierra sola.
- **E94** **Dado** un producto con 18 en stock contado con 20 en un conteo abierto, y después un
  «Hay 20» y una venta de 2, **cuando** se cierra el conteo, **entonces** el stock queda en 18, lo
  del «Hay N» menos lo vendido después, y el renglón contado sigue en el historial (R5.3).
- **E95** **Dado** un producto con 5 en el sistema contado con 0, y una venta de 3 después,
  **cuando** se cierra el conteo, **entonces** el stock queda en 0 y hay una anomalía «no
  inventariado» por 3 (R5.3).

### Revisar y cerrar

- **E88** **Dado** un conteo en el celular con productos del sector sin contar, **cuando** se lo
  mira, **entonces** «Revisar y cerrar» es un botón a la vista, sin destacar; **cuando** se cuenta el
  último, **entonces** pasa a ser la acción principal.
- **E42** **Dado** un conteo con un producto contado 9 y esperado 12, otro contado 5 y esperado 5,
  **cuando** se abre «Revisar y cerrar», **entonces** el primero va arriba, con − 3, y el segundo
  después, sin diferencia.
- **E43** **Dado** E42 y una persona con «Ver costos», **cuando** mira «Revisar», **entonces** ve
  además la diferencia en pesos (3 por el costo) y el total; sin «Ver costos», no ve pesos.
- **E44** **Dado** el ajuste grande en 50 % y 10, **cuando** un producto se contó 15 y se esperaban
  40, **entonces** está marcado «Recontar», y se puede cerrar igual.
- **E45** **Dado** E44, **cuando** se vuelve al conteo, se lo cuenta de nuevo con 38 («Reemplazar»)
  y se vuelve a «Revisar», **entonces** ya no está marcado.
- **E46** **Dado** un sector con 40 productos de los que se contaron 34, **cuando** se abre
  «Revisar y cerrar», **entonces** los 6 que faltan se listan aparte, todos en «No se contó».
- **E47** **Dado** E46, **cuando** a uno que tenía 4 se le elige «No hay ninguno» y se cierra,
  **entonces** ese queda en 0, con su ajuste «Conteo de <sector>», y los otros 5 quedan como
  estaban.
- **E48** **Dado** E46, **cuando** se elige «No hay ninguno» para todos juntos, **entonces** los 6
  pasan a esa opción, y se puede volver alguno a «No se contó».
- **E49** **Dado** un conteo listo para cerrar, **cuando** se mira el botón, **entonces** dice
  cuántas diferencias se aplican y cuántos productos pasan a 0.
- **E50** **Dado** E42, **cuando** se cierra, **entonces** el primer producto queda con 9, su
  historia del stock muestra «Conteo de <sector>», de 12 a 9, y el segundo no cambia.
- **E51** **Dado** E44, **cuando** se cierra sin recontar, **entonces** el stock queda en 15 y hay
  una anomalía «Diferencia grande en un conteo» con ese producto.
- **E52** **Dado** un producto «sin contar» que mostraba «entraron 24», **cuando** se lo cuenta con
  20 y se cierra, **entonces** su stock es 20, no figura como diferencia ni como «Recontar», y ya
  no muestra lo que había entrado.
- **E53** **Dado** un producto «sin contar» del sector que no se contó, **cuando** se cierra con
  «No se contó», **entonces** sigue «sin contar»; con «No hay ninguno», queda en 0.
- **E54** **Dado** un producto con una anomalía «no inventariado» abierta, **cuando** se cierra un
  conteo que lo contó, **entonces** la anomalía se cierra sola.
- **E55** **Dado** un conteo con una cosa «Encontrado sin producto», **cuando** se cierra,
  **entonces** hay una anomalía «Encontrado sin producto» con su descripción, su cantidad y el
  sector, y ningún stock cambió por ella.
- **E56** **Dado** que cerrar se corta a mitad, **cuando** se vuelve a mirar, **entonces** ningún
  stock cambió, el conteo sigue abierto y se puede cerrar de nuevo.
- **E57** **Dado** dos personas con el mismo conteo en «Revisar», **cuando** las dos tocan cerrar a
  la vez, **entonces** se cierra una sola vez y la segunda ve que ya se cerró.
- **E58** **Dado** un conteo cerrado, **cuando** se lo abre en el historial, **entonces** se ve cada
  renglón con lo contado, lo esperado, la diferencia, quién lo contó y cuándo, y no hay forma de
  anularlo ni de abrirlo de nuevo.
- **E59** **Dado** una persona con «Contar stock» y «Ajustar stock», **cuando** cuenta un sector y
  lo cierra, **entonces** queda como quien contó y como quien cerró.
- **E60** **Dado** un conteo sin ningún renglón contado, **cuando** se cierra con todo en «No se
  contó», **entonces** no cambia ningún stock y el conteo queda cerrado en el historial.

### Qué contar primero

- **E61** **Dado** tres productos que en los últimos 90 días movieron $ 800.000, $ 150.000 y
  $ 50.000 al costo, **cuando** se los ordena, **entonces** el primero es A, el segundo B y el
  tercero C.
- **E62** **Dado** un producto sin ventas en 90 días, o sin costo, **cuando** se lo ordena,
  **entonces** es C.
- **E63** **Dado** un producto A contado hace 5 semanas, uno B contado hace 2 meses y uno C que
  nunca se contó, **cuando** se mira cuáles están vencidos, **entonces** lo están el A y el C.
- **E64** **Dado** un sector con 12 productos vencidos y otro con 3, **cuando** se abre «Para
  contar», **entonces** el de 12 va primero, cada uno con cuántos son A, B y C; un sector sin
  vencidos no está.
- **E65** **Dado** un sector de «Para contar», **cuando** se lo toca, **entonces** se abre el conteo
  del sector entero, no solo de los vencidos.
- **E66** **Dado** 300 productos vencidos «Sin sector», **cuando** se abre «Para contar»,
  **entonces** se dice aparte que hay 300 sin sector, con el acceso a la lista de stock filtrada.
- **E67** **Dado** un producto que quedó «sin contar» al unir dos duplicados, **cuando** se mira su
  sector en «Para contar», **entonces** cuenta como vencido y va primero en su letra.
- **E68** **Dado** que un Administrador cambia «Cada cuántos meses se cuentan los A» a 2,
  **cuando** se abre «Para contar», **entonces** un A contado hace 5 semanas ya no está vencido.
- **E69** **Dado** los A en 80 %, **cuando** se quiere poner los B en 25 %, **entonces** no se
  guarda y se dice que entre los dos no pueden pasar de 100 %.
- **E70** **Dado** un sector cuyo conteo se cierra hoy con todos sus productos contados,
  **cuando** se abre «Para contar», **entonces** ese sector no está.
- **E84** **Dado** un producto con el conteo vencido, **cuando** se le hace un «Hay N», **entonces**
  sigue con el conteo vencido y su sector sigue en «Para contar».
- **E89** **Dado** el producto de E61 que es A, **cuando** se abre su ficha en Catálogo, **entonces**
  se ve «A», con que es de lo que más se vende y que se cuenta cada mes; su precio, su mínimo y lo
  que se compra no cambian por eso.

### Sin conexión

- **E71** **Dado** un celular con trabajar sin conexión habilitado y un conteo abierto en pantalla,
  **cuando** se corta la conexión y se cuentan 5 productos, **entonces** quedan guardados en el
  celular, marcados como pendientes.
- **E72** **Dado** E71, **cuando** vuelve la conexión, **entonces** los 5 renglones se mandan solos,
  una sola vez, con la hora en que se contó cada uno.
- **E73** **Dado** E71 y una venta de 2 de uno de esos productos cobrada después de contarlo,
  **cuando** se cierra el conteo, **entonces** esa venta se aplica encima de lo contado.
- **E74** **Dado** E71 y que mientras tanto otra persona contó uno de esos productos con 8,
  **cuando** vuelve la conexión, **entonces** quien contó sin conexión ve «Ana ya contó 8», con
  «Sumar» y «Reemplazar».
- **E75** **Dado** un dispositivo sin conexión, **cuando** se quiere crear un sector, empezar un
  conteo, cerrarlo o bajar el PDF, **entonces** no se puede y se dice que necesita conexión.
- **E76** **Dado** un dispositivo sin trabajar sin conexión habilitado y sin conexión, **cuando**
  se abre Conteos, **entonces** se ve en gris lo último que se vio, con «Reintentar», y no se puede
  contar.
- **E85** **Dado** E71 y que mientras tanto otra persona cerró ese conteo, **cuando** vuelve la
  conexión, **entonces** los 5 renglones no entran, ningún stock cambia por ellos, no hay ninguna
  anomalía, y quien los contó ve un aviso con el sector, los 5 renglones perdidos y que el conteo ya
  se había cerrado.
- **E86** **Dado** E71 y que mientras tanto el conteo se descartó, **cuando** vuelve la conexión,
  **entonces** pasa lo mismo, y el aviso dice que el conteo se descartó.

### Quién hizo qué y las anomalías

- **E77** **Dado** un conteo cerrado con 34 renglones, **cuando** se mira Quién hizo qué,
  **entonces** hay una sola acción, el cierre, con el sector y quién cerró, y adentro cada renglón
  con lo contado, lo esperado, la diferencia, quién lo contó y cuándo.
- **E78** **Dado** un conteo empezado y después descartado, **cuando** se mira Quién hizo qué,
  **entonces** figuran las dos acciones, con quién hizo cada una.
- **E79** **Dado** una anomalía «Diferencia grande en un conteo», **cuando** quien tiene «Revisar
  las anomalías» la abre, **entonces** ve cada producto con lo contado, lo esperado y la diferencia,
  con el enlace al conteo, y la puede marcar «Revisada» con una nota.
- **E80** **Dado** un conteo cerrado sin ninguna diferencia sobre el tope, **cuando** se abren las
  anomalías, **entonces** no hay ninguna «Diferencia grande en un conteo» de ese conteo.

### Lo que ve cada rol

- **E93** **Dado** un rol al que se le sacó «Conteos» y se le dio de nuevo, **cuando** alguien con ese rol abre la ficha de un producto, **entonces** tiene el sector que tenía.

#### Fuera de esta etapa (con la tienda, 18)

- **E92** **Dado** un conteo abierto, **cuando** se quiere desinstalar «Conteos», **entonces** no deja y dice qué conteo hay que cerrar.
