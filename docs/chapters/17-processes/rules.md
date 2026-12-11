# 17 · Procesos: reglas

Los procesos de la ferretería, dibujados: cómo se hace cada trabajo de todos los días. Sirven para
explicarle cómo se trabaja a quien empieza y para que el dueño vea dónde se puede mejorar. Los
dibuja y los cambia la ferretería, en un editor dentro de la aplicación.

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que no está acá, y por qué:**

- **No miden nada:** un proceso no dice cuánto tarda cada paso ni cuántas veces se hizo. Es un
  dibujo para leer, no un tablero.
- **No mandan sobre la aplicación:** cambiar un dibujo no cambia cómo funciona ninguna pantalla, y
  la aplicación no obliga a seguir los pasos. Las reglas están en los capítulos.
- **No usa los símbolos del formato estándar (BPMN):** quien atiende al público no los conoce.
  Alcanzan cajas, preguntas y flechas.
- **Un solo dibujo por proceso:** sin subprocesos ni dibujos dentro de dibujos. Un proceso largo se
  parte en dos procesos.
- **No se dibuja sin conexión:** no es el trabajo de todos los días (constitución, IV).
- **El editor no sabe nada de la ferretería:** no conoce las cosas de la aplicación ni las personas, y un paso no
  abre ninguna pantalla. Se construye aparte para poder usarlo en otros proyectos (R4.8).
- **Los procesos del sistema se dibujan al final,** con el manual, cuando las reglas ya no cambian
  (R6).

## 1. La pantalla y los permisos

- **R1.1** **Más → Procesos,** en el celular y en la computadora, con las mismas reglas. Muestra los
  procesos, cada uno con su nombre y para qué es, en orden alfabético, y se buscan mientras se
  escribe, sin distinguir acentos ni mayúsculas.
- **R1.2** **Los permisos de este capítulo,** en el grupo «Procesos»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Ver procesos | Ver los procesos vigentes y bajarlos como imagen o PDF |
  | Dibujar procesos | Crear un proceso, cambiarle el nombre, dibujar su borrador, publicarlo, descartar el borrador y borrar el proceso |

  «Dibujar procesos» incluye «Ver procesos»: al tildarlo en un rol, el otro se tilda solo (02 · R7.1). Al empezar, los dos los tienen el Administrador y el Superadministrador, y Vendedor no
  (02 · R9.4).
- **R1.3** **Sin «Ver procesos», la opción no está en el menú** (00 · R1.8, 02 · R7.7).
- **R1.4** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada, diciendo
  qué permiso hace falta (02 · R7.6), y queda como intento rechazado en Quién hizo qué (05 · R1.2).
  Un borrador no se le da a quien no tiene «Dibujar procesos», ni pidiéndolo por fuera de la
  pantalla.
- **R1.5** **Todo necesita conexión:** los procesos están en el servidor. Sin conexión, con la
  aplicación abierta, la pantalla se ve gris con lo último que se vio y la fecha en que se vio, con
  «Reintentar», y no deja dibujar ni publicar. Lo último que se vio queda solo mientras la
  aplicación siga abierta, sin guardarse en el dispositivo (15 · R4.5), y es lo único que anda: se
  baja como imagen, que se arma en el dispositivo (R5.8); el PDF lo arma el servidor y necesita
  conexión. Es una excepción a la pantalla común de sin conexión (00 · R4.4), donde solo
  quedan salir y avisar: acá también se puede bajar como imagen y reintentar. **Al recargar o al
  abrir la aplicación sin conexión,** Procesos se ve como la pantalla común de sin conexión, sin lo
  último que se vio.
- **R1.6** **Con el celular y la computadora vinculados,** la pantalla se espeja como cualquiera
  (03 · R6), también el editor con lo que se está dibujando.

## 2. Los procesos

- **R2.1** **De un proceso se guarda:** el nombre (obligatorio y único, sin distinguir acentos ni
  mayúsculas), para qué es (una frase, opcional), su versión vigente y su borrador, si los tiene.
- **R2.2** **Se crea** con solo el nombre. Nace con un borrador vacío y sin versión vigente: no lo
  ve quien solo tiene «Ver procesos» hasta que se publica (R5.2).
- **R2.3** **El nombre y para qué es se guardan al cambiarlos,** sin botón «Guardar», con «Deshacer»
  durante 5 segundos (06 · R2.1), y valen en el momento para todos: no pasan por el borrador.
- **R2.4** **Borrar un proceso** borra su versión vigente y su borrador. Se confirma con un botón
  que dice lo que va a pasar («Borrar “Abrir el local”»), porque no se recupera con «Deshacer».
  Lo que tenía queda en Quién hizo qué (R7.1).
- **R2.5** **Cuántos procesos puede haber** lo fija un Administrador (R7.3; de arranque, 50). Al
  llegar al tope, crear otro dice por qué no se puede.

## 3. El dibujo

- **R3.1** **Un diagrama simple por proceso,** hecho de tres cosas:
  - **Pasos:** una caja con lo que se hace («Abrir la puerta»), obligatorio, y **quién lo hace,**
    opcional: un rol o un puesto, escrito a mano («Quien atiende», «El dueño»), nunca el nombre de
    una persona (constitución, X).
  - **Decisiones:** una pregunta («¿Hay conexión?») con dos salidas o más, cada una con su
    respuesta («Sí», «No»).
  - **Flechas:** dicen qué sigue a qué. De un paso sale una sola; de una decisión, una por
    respuesta. Una flecha puede volver a un paso anterior («Volver a revisar»).
- **R3.2** **Tiene un comienzo y al menos un final:** el comienzo es el primer paso; un final es un
  paso del que no sale ninguna flecha.
- **R3.3** **Las cajas se acomodan solas:** quien dibuja dice qué sigue a qué, no dónde va cada
  caja. El dibujo sale siempre ordenado, de arriba hacia abajo, y se lee igual en el celular y en
  la computadora.
- **R3.4** **Quién hace cada paso se ve a simple vista:** todos los pasos de un mismo rol se
  distinguen igual en todo el dibujo, y el dibujo dice qué roles participan. Cada rol tiene un color
  fijo en el dibujo, que no cambia aunque cambie el orden de los pasos: mover, agregar o borrar un
  paso no le cambia el color a ningún rol. Hay cinco colores fijos, siempre los mismos: rojo,
  amarillo, verde, celeste y negro; cada rol del dibujo tiene uno de ellos y lo conserva. Así, un
  dibujo tiene como mucho cinco roles: el sexto no se puede elegir, y se dice por qué.
- **R3.5** **Los topes** los fija un Administrador (R7.3): cuántos pasos y decisiones puede tener un
  dibujo, de arranque 60. Lo que se escribe en un paso, hasta 80 letras; quién lo hace y cada
  respuesta, hasta 30.
- **R3.6** **Lo escrito se muestra como texto:** un paso con código o con una dirección de internet
  se ve tal cual, sin ejecutar ni abrir nada, en la pantalla y en lo que se baja.

## 4. El editor

- **R4.1** **Con «Dibujar procesos» se puede,** en el borrador: agregar un paso o una decisión
  después de cualquier otro, o al final; cambiar lo que dice y quién lo hace; agregarle, cambiarle
  o quitarle respuestas a una decisión; cambiar a dónde va una flecha; mover un paso antes o
  después de otro; y borrar un paso o una decisión.
  - **Mover un paso «antes» o «después»** lo cambia de lugar con el de al lado; las flechas quedan
    como estaban. Una decisión no se mueve.
  - **Al agregar un paso después de una decisión,** se pregunta «¿Después de qué respuesta?», y el
    paso va en esa salida.
- **R4.2** **Al borrar un paso del medio,** lo que le seguía queda unido a lo que venía antes. Al
  borrar una decisión con cosas en sus salidas, se avisa cuántos pasos se van con ella y se
  confirma con «Borrar la decisión y sus 4 pasos»; después aparece «Deshacer», como en cualquier
  cambio del dibujo.
- **R4.3** **Cada cambio se guarda solo,** en el borrador, sin botón «Guardar»; se ve cuándo se
  guardó por última vez. Si no se pudo guardar, se dice, con «Reintentar», y lo dibujado no se
  pierde de la pantalla.
- **R4.4** **«Deshacer» y «Rehacer»** valen para todos los cambios hechos desde que se abrió el
  editor, de a uno.
- **R4.5** **Todo se hace tocando una caja y eligiendo qué hacer:** en la computadora con el mouse, y
  en el celular con una mano; no hace falta arrastrar nada. Las acciones principales están a la vista
  y las demás en «Otras cosas» de lo elegido o de la pantalla (00 · R2.14). **Con el permiso
  «Atajos de teclado»** (21; 02 · R9.2), en la computadora todo se hace además con el teclado: las flechas
  recorren el dibujo siguiendo sus flechas, Enter cambia lo elegido y los atajos de arranque son
  Alt + P (agregar un paso), Alt + D (agregar una decisión), Alt + B (borrar lo elegido) y Alt + U
  (publicar) (21 · R3.1).
- **R4.6** **Un dibujo que no entra en la pantalla** se puede achicar, agrandar y recorrer, en el
  editor y al mirarlo: con los botones «+» y «−», siempre a la vista, con la rueda del mouse y, en el
  celular, pellizcando. Con «Atajos de teclado», también con + y −.
- **R4.7** **Si dos personas dibujan el mismo borrador a la vez,** no se pisan sin saberlo: el
  cambio de la segunda no se guarda, ve que otra persona cambió el borrador, quién, y se le
  muestra el borrador como quedó para seguir desde ahí.
- **R4.8** **El editor no depende de nada de la ferretería:** dibuja pasos, decisiones y flechas, y no
  sabe qué es ninguna cosa de la aplicación. Los permisos, dónde se guarda y los procesos que vienen
  cargados se los da la aplicación. Cómo se arma para llevarlo a otros proyectos es del diseño
  técnico.

## 5. El borrador y la versión vigente

- **R5.1** **Cada proceso tiene, como mucho, una versión vigente y un borrador.** La vigente es la
  que vale; el borrador es la que se está cambiando.
- **R5.2** **Quien tiene «Ver procesos» ve solo la vigente.** Un proceso sin versión vigente no le
  aparece. El borrador lo ve quien tiene «Dibujar procesos», que ve además, en la lista, qué
  procesos tienen un borrador con cambios y cuáles todavía no se publicaron nunca.
- **R5.3** **Al abrir el editor de un proceso sin borrador,** el borrador arranca como una copia de
  la vigente.
- **R5.4** **«Publicar»** pone el borrador como versión vigente, en el momento y para todos. Se
  confirma con un botón que dice lo que va a pasar («Publicar: lo van a ver todos»). El proceso
  queda sin borrador. La vigente anterior no se guarda como versión: queda en Quién hizo qué
  (R7.1).
- **R5.5** **No se publica un borrador incompleto.** Se dice en el lugar qué falta, y lleva a cada
  cosa: no tiene ningún paso; un paso o una pregunta sin texto; una decisión con menos de dos
  salidas o con una respuesta sin texto; una flecha que no va a ningún lado; un paso al que no se
  llega desde el comienzo.
- **R5.6** **«Descartar el borrador»** lo borra y el proceso sigue con su vigente. Se confirma,
  porque no se recupera. En un proceso que nunca se publicó no hay nada a lo que volver: ahí se
  borra el proceso (R2.4).
- **R5.7** **Se puede comparar el borrador con la vigente:** el editor muestra la vigente en
  su lugar, sin salir, y se vuelve al borrador con un toque. Al lado no: dos dibujos no se leen en
  una pantalla.
- **R5.8** **Se baja como imagen (PNG) o como PDF,** con el nombre del proceso, quién hace cada paso
  y la fecha en que se publicó. Quien tiene «Ver procesos» baja la vigente; quien tiene «Dibujar
  procesos» baja también el borrador, que sale marcado «Borrador». La imagen se arma en el
  dispositivo, y por eso también se baja sin conexión lo último que se vio; el PDF lo arma el
  servidor y necesita conexión (R1.5).

## 6. Los procesos del sistema

- **R6.1** **Ferrebress trae dibujados los procesos del sistema:** vender, cobrar, cerrar la caja,
  recibir mercadería y contar. Se dibujan al final, junto con el manual (constitución, etapa 5),
  cuando las reglas ya no cambian.
- **R6.2** **Vienen cargados en el editor, como vigentes, para adaptarlos:** la ferretería los
  cambia, les cambia el nombre o los borra como a cualquier proceso suyo. Cada uno dice «Viene con
  la aplicación» hasta que se lo cambia. **Cualquier cambio lo adapta:** publicar un dibujo,
  cambiarle el nombre o cambiar para qué es. Desde ahí es de la ferretería: deja de decir «Viene con
  la aplicación» y una versión nueva no lo pisa (R6.3).
- **R6.3** **Lo que la ferretería cambió no se pisa:** si una versión nueva de la aplicación trae
  otro dibujo de un proceso del sistema, el que nadie tocó se actualiza solo; el que la ferretería
  adaptó queda como está y ofrece «Ver el que trae la aplicación», para compararlo y, si se
  quiere, tomarlo como borrador.
- **R6.5** **Cada proceso del sistema dice de qué permiso depende,** si depende de alguno
  (02 · R9.3): «contar» lo ve solo quien tiene «Conteos» (16); los demás, cualquiera que vea los procesos.
  Sin ese permiso no aparece, tampoco el que la ferretería adaptó.
- **R6.4** **Hasta que existan,** Más → Procesos arranca vacía y dice qué hacer.

## 7. Quién hizo qué y Administración

- **R7.1** **A Quién hizo qué** (05 · R1.1) va, con quién y cuándo: crear un proceso; cambiarle el
  nombre o para qué es, con lo anterior y lo nuevo; publicar, con el dibujo que había y el que
  quedó; descartar el borrador; y borrar un proceso, con el dibujo que tenía. Los cambios del
  borrador no se anotan uno por uno: el borrador no vale hasta publicarse, y lo que cambió queda
  anotado al publicar. Bajar un proceso es mirar: no se anota (05 · R1.3).
- **R7.2** **Este capítulo no suma anomalías** (06 · R9).
- **R7.3** **Los números de este capítulo** se suman a Administración (06), en el grupo «Procesos»,
  con las reglas de cualquier ajuste para todos (06 · R2):
  - cuántos procesos puede haber: de arranque, 50;
  - cuántos pasos y decisiones puede tener un dibujo: de arranque, 60.

  El rango de cada uno está en Administración (06 · R22.3, R22.4).

  Bajar un tope no borra nada: lo que ya lo pasa queda, y no deja agregar más.

## 8. Lo que ve cada rol

- **R8.1** **El capítulo entero es de los permisos «Ver procesos» y «Dibujar procesos»** (R1.2;
  02 · R9.2): sin «Ver procesos» no está Más → Procesos (R1.3).
- **R8.3** **Quien no tiene «Atajos de teclado»** (21; 02 · R9.2): todo lo de este capítulo se hace con el mouse o con el dedo, y el teclado hace solo lo del navegador (00 · R2.16). Las teclas que nombra son sus atajos de arranque, que valen con ese permiso y que cada persona puede cambiar (21 · R5).

## Escenarios

### La pantalla y los permisos

- **E01** **Dado** una persona con «Ver procesos» y sin «Dibujar procesos», **cuando** abre Más →
  Procesos, **entonces** ve los procesos que tienen versión vigente, y no ve «Proceso nuevo»,
  «Dibujar» ni ningún borrador.
- **E02** **Dado** una persona sin «Ver procesos», **cuando** mira Más, **entonces** no está
  Procesos; si lo abre por la dirección, ve que le falta el permiso (02 · R7.7).
- **E03** **Dado** un rol al que se le tilda «Dibujar procesos», **cuando** se lo mira, **entonces**
  «Ver procesos» quedó tildado solo y no se puede destildar.
- **E04** **Dado** una persona con «Ver procesos» y sin «Dibujar procesos», **cuando** pide por
  fuera de la pantalla el borrador de un proceso, o intenta publicarlo, **entonces** el servidor lo
  rechaza diciendo qué permiso falta, no cambia nada y queda el intento rechazado en Quién hizo
  qué.
- **E05** **Dado** alguien sin sesión, **cuando** pide cualquier cosa de este capítulo, **entonces**
  no recibe nada.
- **E06** **Dado** la aplicación abierta en un dispositivo que se quedó sin conexión, **cuando** se
  abre Más → Procesos, **entonces** se ve gris lo último que se vio, con la fecha en que se vio y «Reintentar», y no se puede dibujar ni
  publicar.
- **E48** **Dado** un proceso visto el 05/12 y la aplicación abierta en un dispositivo que se quedó
  sin conexión, **cuando** se lo abre, **entonces** se ve gris, dice que es lo visto el 05/12, y se
  puede bajar como imagen y tocar «Reintentar», además de salir y avisar.
- **E57** **Dado** un proceso abierto con conexión, **cuando** se corta la conexión con la aplicación
  abierta, **entonces** se sigue viendo lo último que se vio y se puede bajar como imagen, con «PDF» en
  gris porque necesita conexión; **y cuando** se recarga sin conexión, se ve la pantalla común de sin
  conexión (R1.5).
- **E07** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se agrega un
  paso en el editor, **entonces** el celular lo ve.
- **E08** **Dado** varios procesos, **cuando** se escribe «local» en el buscador, **entonces** queda
  «Abrir el local», sin distinguir acentos ni mayúsculas.

### Los procesos

- **E09** **Dado** quien tiene «Dibujar procesos», **cuando** crea un proceso con el nombre
  «Cerrar el local», **entonces** queda creado, con un borrador vacío y sin versión vigente, y
  quien solo tiene «Ver procesos» no lo ve.
- **E10** **Dado** un proceso «Abrir el local», **cuando** se crea otro «abrir el local» o se le
  cambia el nombre a otro por ese, **entonces** no se guarda y se dice que ya existe.
- **E11** **Dado** un proceso publicado, **cuando** se le cambia el nombre, **entonces** se guarda
  sin tocar ningún botón, con «Deshacer», y todos ven el nombre nuevo sin publicar nada.
- **E12** **Dado** un proceso, **cuando** se lo quiere borrar, **entonces** se ve «Borrar “Abrir el
  local”» y «Cancelar»; al confirmar, nadie lo ve más y en Quién hizo qué queda el dibujo que
  tenía.
- **E13** **Dado** el tope de procesos en 50 y 50 procesos, **cuando** se quiere crear otro,
  **entonces** no se puede y se dice por qué.

### El dibujo y el editor

- **E14** **Dado** un borrador vacío, **cuando** se agrega el paso «Abrir la puerta», hecho por
  «Quien abre», **entonces** queda como comienzo y como final del dibujo.
- **E15** **Dado** un borrador con los pasos A y B seguidos, **cuando** se agrega un paso después
  de A, **entonces** queda entre A y B, y el dibujo se acomoda solo.
- **E16** **Dado** un borrador, **cuando** se agrega la decisión «¿Hay conexión?», **entonces**
  nace con las salidas «Sí» y «No», y se le puede agregar una tercera con su respuesta.
- **E17** **Dado** una decisión con dos salidas, **cuando** se quiere quitar una, **entonces** se
  puede, y el borrador queda incompleto para publicar (E32).
- **E18** **Dado** los pasos A, B y C seguidos, **cuando** se borra B, **entonces** A queda unido a
  C.
- **E19** **Dado** una decisión con 4 pasos en sus salidas, **cuando** se la quiere borrar,
  **entonces** se ve «Borrar la decisión y sus 4 pasos» y «Cancelar».
- **E20** **Dado** un paso al final de una salida, **cuando** se cambia su flecha para que vuelva a
  un paso anterior, **entonces** el dibujo muestra la vuelta y se puede publicar.
- **E21** **Dado** un paso, **cuando** se escribe un texto de 81 letras, **entonces** no se guarda y
  se dice que van hasta 80.
- **E22** **Dado** el tope en 60 y un dibujo con 60 pasos y decisiones, **cuando** se quiere agregar
  otro, **entonces** no se puede y se dice por qué.
- **E23** **Dado** el editor abierto, **cuando** se hacen tres cambios y se toca «Deshacer» dos
  veces y «Rehacer» una, **entonces** quedan los dos primeros cambios, guardados.
- **E24** **Dado** el editor en la computadora, **cuando** se agrega un paso, se le pone quién lo
  hace, se lo mueve y se lo borra sin tocar el mouse, **entonces** se puede hacer todo.
- **E25** **Dado** el editor en el celular, **cuando** se toca una caja, **entonces** se ofrece qué
  hacer con ella (cambiar, agregar después, mover, borrar), y nada pide arrastrar.
- **E26** **Dado** que guardar un cambio falla, **cuando** se mira el editor, **entonces** el cambio
  sigue en la pantalla, se dice que no se guardó y hay «Reintentar».
- **E27** **Dado** dos personas con el mismo borrador abierto, **cuando** una agrega un paso y
  después la otra, sin haberlo visto, borra otro, **entonces** el cambio de la segunda no se
  guarda, ve quién cambió el borrador y lo ve como quedó.
- **E28** **Dado** un paso que dice `<script>alert(1)</script>`, **cuando** se lo mira en la
  pantalla, en la imagen y en el PDF, **entonces** se ve como texto y no se ejecuta nada.
- **E44** **Dado** un dibujo con pasos de «Quien atiende» y de «El dueño», cada rol con su color,
  **cuando** se mueve un paso de «El dueño» antes de uno de «Quien atiende», **entonces** cada rol
  sigue con el mismo color.
- **E49** **Dado** un dibujo con pasos de cinco roles distintos, **cuando** se lo mira, **entonces**
  cada rol tiene uno de los cinco colores (rojo, amarillo, verde, celeste y negro), sin repetirse.
- **E50** **Dado** el editor en la computadora con un paso elegido y «Atajos de teclado», **cuando** se toca Alt + P,
  **entonces** se agrega un paso después de él; Alt + D agrega una decisión, Alt + B lo borra y
  Alt + U publica el borrador.
- **E45** **Dado** los pasos A, B y C seguidos, **cuando** se mueve B «después», **entonces** B y C
  cambian de lugar y las flechas quedan como estaban; **cuando** se elige una decisión, **entonces**
  no se ofrece moverla.
- **E46** **Dado** la decisión «¿Hay conexión?», con las salidas «Sí» y «No», **cuando** se agrega
  un paso después de ella, **entonces** se pregunta «¿Después de qué respuesta?»; al elegir «No», el
  paso queda en esa salida.

### El borrador y la versión vigente

- **E29** **Dado** un proceso publicado y sin borrador, **cuando** quien dibuja abre el editor,
  **entonces** el borrador arranca igual a la vigente.
- **E30** **Dado** un proceso publicado con un borrador distinto, **cuando** lo abre quien solo
  tiene «Ver procesos», **entonces** ve la vigente, sin ninguna señal del borrador.
- **E31** **Dado** un borrador completo, **cuando** se toca «Publicar» y se confirma, **entonces**
  pasa a ser la vigente para todos en el momento, el proceso queda sin borrador y en Quién hizo
  qué quedan el dibujo anterior y el nuevo.
- **E32** **Dado** un borrador sin pasos, con una decisión de una sola salida, con un paso sin
  texto o con un paso al que no se llega, **cuando** se toca «Publicar», **entonces** no se publica
  y se dice qué falta, llevando a cada cosa.
- **E33** **Dado** un proceso publicado con un borrador, **cuando** se toca «Descartar el borrador»
  y se confirma, **entonces** el borrador se borra y la vigente sigue igual.
- **E34** **Dado** un proceso que nunca se publicó, **cuando** se mira su editor, **entonces** no
  ofrece «Descartar el borrador»: ofrece borrar el proceso.
- **E35** **Dado** un borrador con cambios, **cuando** se pide ver la vigente desde el editor,
  **entonces** se ve la vigente sin salir y sin perder nada del borrador.
- **E36** **Dado** quien tiene «Ver procesos», **cuando** baja un proceso como PDF y como imagen,
  **entonces** recibe la vigente, con su nombre, quién hace cada paso y la fecha en que se
  publicó.
- **E37** **Dado** quien tiene «Dibujar procesos», **cuando** baja el borrador, **entonces** sale
  marcado «Borrador».
- **E38** **Dado** el borrador de un proceso, **cuando** se le hacen diez cambios sin publicar,
  **entonces** en Quién hizo qué no hay ninguna acción nueva.

- **E55** **Dado** un dibujo que no entra en la pantalla de la computadora, sin «Atajos de teclado»,
  **cuando** se toca «−» o se gira la rueda del mouse, **entonces** el dibujo se achica; **y cuando**
  se toca «+», se agranda. En el celular, lo mismo pellizcando.

### Los procesos del sistema

- **E39** **Dado** una instalación con los procesos del sistema cargados, **cuando** quien tiene
  «Ver procesos» abre Más → Procesos, **entonces** ve vender, cobrar, cerrar la caja, recibir
  mercadería y contar (si tiene «Conteos»), cada uno con «Viene con la aplicación».
- **E40** **Dado** E39, **cuando** quien dibuja cambia «Vender» y lo publica, **entonces** deja de
  decir «Viene con la aplicación».
- **E56** **Dado** E39, **cuando** quien dibuja le cambia solo el nombre a «Cobrar», sin tocar el
  dibujo, **entonces** deja de decir «Viene con la aplicación», y una versión nueva con otro dibujo de
  «Cobrar» no lo pisa (R6.2).
- **E54** **Dado** una persona con «Ver procesos» y sin «Conteos», **cuando** abre Más → Procesos,
  **entonces** ve vender, cobrar, cerrar la caja y recibir mercadería, y no ve contar (R6.5).
- **E41** **Dado** E40 y una versión nueva de la aplicación con otros dibujos de «Vender» y de
  «Cobrar», **cuando** llega, **entonces** «Cobrar», que nadie tocó, queda con el dibujo nuevo, y
  «Vender» queda como lo dejó la ferretería, con «Ver el que trae la aplicación».
- **E42** **Dado** una instalación sin ningún proceso, **cuando** se abre Más → Procesos,
  **entonces** dice que todavía no hay procesos dibujados y, con «Dibujar procesos», ofrece crear el
  primero.

### Administración

- **E43** **Dado** quien tiene «Cambiar los ajustes», **cuando** baja el tope de pasos a 40 habiendo
  un dibujo con 55, **entonces** el dibujo queda como está y no deja agregarle más.
