# 05 · Quién hizo qué: reglas

El registro de lo que hace cada persona en el sistema, y cómo se consulta. Lo anotan todos los
capítulos; este dice qué se guarda de cada acción, quién lo ve y cómo.

**Estado:** reglas aprobadas.

**La idea:** la base guarda el presente y este registro, la historia (constitución, principio V).
Solo recibe acciones nuevas: nada de lo anotado se cambia ni se borra desde la aplicación.

**La historia de un producto** (todo lo que le pasó a su precio, a su stock y a sus datos) se ve en
su ficha, en «Historia» (07 · R14), que la lee de este registro, hasta donde este guarda; por eso
este capítulo guarda, de cada acción, la cosa que tocó. El registro se guarda entero 5 años; lo más
viejo se archiva fuera de la base, y «Historia» llega hasta esos 5 años.

## 1. Qué se anota

- **R1.1** Se anota **cada acción que cambia algo**, en cualquier capítulo: cada uno dice en sus
  reglas qué anota (por ejemplo, Zócalo 01 · E44, Zócalo 02 · R6.1, Zócalo 08 · R3.3). Un capítulo
  nuevo suma sus acciones sin cambiar este.
- **R1.2** Se anotan también **los intentos rechazados**: un correo que no está autorizado, una
  huella que no se conoce, un código vencido, un pedido sin el permiso que hace falta, un límite de
  intentos alcanzado. Es lo que más interesa si alguien quiere entrar o hacer lo que no puede.
- **R1.3** **Mirar no se anota:** abrir una pantalla, buscar o ver un dato no deja nada; anotarlo
  multiplicaría el registro y diría poco. **La excepción es Quién hizo qué:** la primera vez que una
  sesión lo abre en el día queda «Abrió Quién hizo qué», con quién y desde dónde. Así, si alguien
  usa la sesión de otro para mirar el registro, queda el rastro. Las demás veces de ese día, no. La
  otra excepción es lo que hace una IA conectada (R7.3).
- **R1.4** Las acciones se anotan **cuando el cambio quedó guardado**: una acción que no se guardó
  no figura como hecha (sí, si corresponde, como intento rechazado).

## 2. Qué se guarda de cada acción

- **R2.1** **Qué pasó:** el tipo de acción, con un texto que se entiende sin saber de sistemas
  («Le dio el rol Vendedor a Marcos»), escrito por el capítulo que la conoce, y su grupo (la parte
  de la aplicación): Entrar, Usuarios, Roles, Sin conexión, Rechazos, Administración, Catálogo,
  Vender, Depósito, Compras, Clientes, Caja, Negocio, Mejoras y errores y Procesos. Qué acciones
  anota cada capítulo, y en qué grupo, lo dice ese capítulo: en «Catálogo», por ejemplo, van los
  cambios de un producto, las listas, unir y separar productos, «Son distintos», cada sugerencia de
  Claude, «Buscar duplicados», elegir el proveedor en uso y buscar con una foto (07 · R5.1, R16.3;
  08 · R9.1, R16.1).
- **R2.2** **Cuándo:** la fecha y la hora del servidor (constitución, principio VI). **Lo hecho sin
  conexión** lleva la marca «Hecho sin conexión» y dos horas: **cuándo se hizo** y **cuándo llegó**
  al servidor (Zócalo 08 · R12.1). La hora en que se hizo es la del servidor en el último contacto de
  ese dispositivo más el tiempo que pasó desde entonces, medido en el dispositivo sin usar el reloj
  que la persona puede cambiar (Zócalo 08 · R7.6). Si esa hora no se puede saber, la acción lleva la
  del reloj del dispositivo, con la marca «hora no confirmada»: es solo una marca, no una anomalía.
  Si además esa hora es imposible (anterior al último contacto del dispositivo o posterior a la
  llegada), la acción lleva la hora de llegada, con la misma marca, y suma la anomalía «Hora
  imposible» (06 · R9.8; Zócalo 08 · R7.6). La entrada sin conexión lleva su hora igual que todo lo
  hecho sin conexión: con el tiempo medido, y no con el reloj del celular (Zócalo 08 · R2.3, Zócalo 08 · R3.3).
- **R2.3** **Quién:** la persona que la hizo, con el nombre que tenía en ese momento. Si después le
  cambiaron el nombre, se muestra el de entonces y, al lado, «(hoy: <nombre de hoy>)».
  - Lo que hace el sistema solo figura como «El sistema».
  - Un intento de alguien que no entró figura con el correo que usó, si lo hay, o como «Alguien sin
    entrar».
- **R2.4** **A quién o a qué:** la persona, el rol o la cosa que la acción tocó, también con el
  nombre que tenía en ese momento. Una acción puede tocar más de una.
- **R2.5** **Qué cambió:** de cada cambio, solo lo que cambió, con lo que había antes y lo que
  quedó («Nombre: Marcos → Marcos Pérez»). No se guarda la cosa entera. **De los datos personales
  de alguien de afuera se guarda qué dato cambió, sin sus valores:** son los de la lista de
  13 · R12.3, de clientes y de proveedores, y no deja pasar ninguno; lo que no está en esa lista se
  guarda con su valor. Como el registro no se cambia ni se borra, es la forma de que borrar los
  datos de un cliente a pedido (13 · R10.6) sirva.
- **R2.6** **Desde dónde:** el tipo de dispositivo (celular o computadora), su nombre (02 · R9.5),
  con el de ese momento, el navegador y la dirección de internet desde la que llegó el pedido.

## 3. Quién lo ve

- **R3.5** Lo ve quien tiene el permiso de este capítulo (Zócalo 02 · R7.1), en su grupo «Usuarios»:

  | Permiso | Qué deja hacer |
  |---|---|
  | Ver quién hizo qué | Abrir Quién hizo qué y ver todas las acciones de todos, con su detalle |

  Incluye «Ver las personas» (Zócalo 02 · R7.1): Quién hizo qué es una pestaña de Usuarios, y quien
  ve todas las acciones ya ve a todas las personas. No incluye «Ver costos» ni los permisos que
  muestran importes (R3.1, R3.2).

  Al empezar lo tiene el rol Administrador, como todo permiso (Zócalo 02 · R7.4; 02 · R9.4).
- **R3.6** Quien tiene el permiso ve **todo**, también los datos de capítulos que no puede usar.
  Por eso se da solo a quien puede verlo todo. No se esconde parte de una acción: un registro con
  huecos no sirve para saber qué pasó. Lo único que se tapa son los costos y los importes, sin el
  permiso que los muestra (R3.1, R3.2): la acción se ve igual, entera, con esos números tapados.
- **R3.1** **«Ver quién hizo qué» no incluye «Ver costos»** (08 · R1.2): en las acciones de las listas
  y del catálogo, los costos, los márgenes y los precios de compra se ven solo con «Ver costos»; sin él,
  la acción se ve igual, con esos números tapados por «$ •••», porque con ellos se saca el costo
  (07 · R4.1).
- **R3.2** **Los importes de las otras pantallas** (la caja, los cobros y los pagos, la cuenta corriente
  de un cliente, lo que se les debe a los proveedores y las ventas de otros días) se ven en una acción,
  como los costos (R3.1), solo si la persona tiene el permiso que los muestra en la pantalla de donde viene la acción. Sin él,
  la acción se ve igual, con el importe tapado por «$ •••». «Ver quién hizo qué» no incluye esos
  permisos.
- **R3.3** Sin el permiso, la pestaña no aparece y el servidor rechaza el pedido (Zócalo 02 · R7.6,
  Zócalo 02 · R7.7). Nadie ve lo suyo sin el permiso: no hay una vista propia.
- **R3.4** Los datos personales que guarda (el correo de un intento, la dirección de internet) los
  ve solo quien tiene el permiso, en el detalle de la acción (R4.7).

## 4. La pestaña

- **R4.1** **Dónde:** Más → Usuarios → Quién hizo qué (Zócalo 00 · R1.2, Zócalo 02 · R2.1), en la
  computadora y en el celular, con las mismas reglas (Zócalo 00 · R1.5).
- **R4.2** **Al abrir** muestra todas las acciones, de la más nueva a la más vieja, sin filtros.
- **R4.3** **De a cuántas:** de a 20 en la computadora y de a 10 en el celular, siempre con el
  total que coincide con los filtros y la página en la que se está («página 3 de 8»), con
  anterior y siguiente.
- **R4.4** **Cada acción, en la lista:** a la izquierda, el ícono de su tipo (R4.10); la hora (y la
  fecha, si no es de hoy), quién, el texto de qué pasó, a quién o a qué y el tipo de dispositivo.
  Lleva un color según lo que es:
  - **Rojo:** lo que borra o saca: dar de baja, borrar una persona o un rol, cortar un celular
    perdido, quitar un celular con huella, cerrar las sesiones de otro y una venta anulada. Un
    capítulo nuevo suma los suyos.
  - **Ámbar:** los intentos rechazados (R1.2) y la entrada sin conexión que el servidor no pudo
    confirmar (Zócalo 08 · R3.2).
  - **Sin color:** todo lo demás.
- **R4.5** **Los filtros**, que se combinan entre sí:
  - **Hecho por:** una persona, o «El sistema», o «Alguien sin entrar».
  - **Hecho a:** una persona, para ver todo lo que le hicieron (sus roles, sus sesiones, su baja).
  - **Fecha:** desde y hasta, con los atajos «Hoy», «Ayer», «Esta semana» (de lunes a hoy) y
    «Este mes». Los días son los del negocio, no los del dispositivo.
  - **Tipo:** por grupo (R2.1) y, dentro de cada grupo, por tipo de acción.
  - **Vía IA:** un botón aparte (R7.4).

  Las listas de personas de los filtros incluyen a las dadas de baja y a las borradas, con el
  nombre que tenían; las borradas, con «(borrada)» y sin su correo, que desaparece con ellas
  (Zócalo 02 · R3.7). Cambiar un filtro vuelve a la página 1. Si nada coincide, lo dice y ofrece
  sacar los filtros.
- **R4.6** **«Actualizar solo»:** un selector, prendido o apagado, en el lugar donde iba «Actualizar».
  Para que ocupe poco, muestra solo el ícono de actualizar (dos flechas en círculo) y la llave; el
  nombre «Actualizar solo» aparece al pasar el mouse y es el que leen los lectores de pantalla.
  Se ve solo cuando lo que muestran las fechas incluye hoy (con otro día, lo nuevo no entraría).
  Al abrir la pestaña está prendido en la computadora y apagado en el celular, por los datos; no se
  recuerda de una vez a la otra y no viaja por el espejo (Zócalo 03 · R6): cada dispositivo paga sus
  datos. **En el celular** no compite con el título ni con el vínculo: va en «Otras cosas» de la
  pantalla (Zócalo 00 · R2.14), como una opción que se prende y se apaga y dice si está prendida.
  - **Prendido**, mientras la pestaña está a la vista, el servidor avisa que hay acciones nuevas, por
    el mecanismo común (Zócalo 03 · R7). El aviso no lleva ningún dato de las acciones: la lista se
    pide con sus filtros, como siempre. Como mucho una vez cada 5 segundos, aunque lleguen muchas
    juntas.
    - **Arriba de todo**, en la página 1 y sin haber bajado: la lista, el resumen (R4.9) y la tira
      del día se ponen al día; lo que entra se marca un momento, para que se note.
    - **Más abajo, o en otra página:** no se mueve nada. Arriba aparece «3 nuevas» (las que cumplen
      los filtros); al tocarlo, sube a la página 1 y las muestra.
    - **Con la cinta abierta** (R4.11), no cambia: está mostrando el día.
    - Lo que hace uno mismo también aparece (por ejemplo, «Abrió Quién hizo qué», R1).
    - Prenderlo pone la lista al día en el momento.
  - **Apagado**, la aplicación no le pide nada al servidor sin que la toquen (constitución,
    principio III): la lista se pone al día al tocar la pestaña, al cambiar un filtro o de página,
    al tocar un número del resumen o al prender el selector.
  - **Oculta o sin conexión**, no hay canal abierto. Al volver a la vista, o al volver la conexión,
    si está prendido se pone al día una vez sola.
  - Si mientras mira le sacan el permiso, el canal se corta y ve «Ya no tenés permiso»
    (Zócalo 02 · R7.8).
- **R4.7** **El detalle:** en la computadora está siempre abierto al lado de la lista y muestra la
  acción elegida, que cambia al tocar otra (con «Atajos de teclado», también al recorrer la lista con
  las flechas); al abrir, la primera. En el celular se abre al tocar una acción. Se ve todo lo que
  se guardó de ella (R2): qué pasó, cuándo, quién, a quién o a qué, lo que había antes y lo que
  quedó, el dispositivo, el navegador y la dirección de internet, con los costos y los importes
  tapados según R3.1 y R3.2. Los nombres de las personas son solo texto: tocarlos, una o dos veces,
  es tocar la acción y no filtra. Para ver lo de una persona están «Hecho por» y «Hecho a».
- **R4.8** En la computadora todo se hace con el mouse; con el permiso «Atajos de teclado», también
  con el teclado: recorrer la lista, abrir el detalle, cambiar de página y llegar a los filtros
  (21 · R2).
- **R4.9** **Arriba de la lista, un resumen** del período que muestran los filtros de fecha (al
  abrir, de hoy):
  - tres números: cuántas acciones hubo, cuántos intentos rechazados y cuántas acciones borraron o
    sacaron algo (las rojas de R4.4). Tocar los rechazos o lo que borró o sacó filtra la lista por
    eso, en el período del resumen (pone ese período como fecha y saca el filtro por tipo); tocarlo
    de nuevo saca ese filtro; tocar el total saca los dos;
  - en la computadora, el día en una tira: una raya por acción, en su hora y con su color, en el
    tramo de horas que tiene acciones (con más de 2.000 acciones en el día, que no entran en ese
    ancho, una raya por minuto, la más nueva de ese minuto); tocar la tira en cualquier punto abre
    la cinta en la acción más cercana a ese punto, sin tener que acertarle a una raya (R4.11). Con
    «Atajos de teclado», el teclado la abre en la más nueva.
- **R4.10** **Cada tipo de acción tiene su ícono,** que no se repite entre tipos y es el mismo en
  todas partes. Lo elige el capítulo que anota la acción, junto con su texto (R2.1). Un intento
  rechazado tiene su propio tipo y, por lo tanto, su propio ícono.
- **R4.11** **La cinta: el día como una grabación.** Se abre en la computadora tocando la tira,
  posada en la acción más cercana a donde se tocó, o con el teclado (con «Atajos de teclado»),
  posada en la acción más nueva (R4.9); y en el celular con «Ver el día», al lado del resumen. Ocupa
  toda la pantalla, sin el menú; la × (con «Atajos de teclado», también Esc; en el celular, también
  atrás) vuelven a la lista como estaba.
  - Muestra un día entero, sin los filtros de la lista: el de la tira tocada o, con «Ver el día», el
    del resumen (si el período es de varios días, hoy). Arriba, los 7 días de la semana del día que
    se muestra, cada uno con su cantidad y sus colores; tocar uno cambia de día.
  - Una fila por persona que hizo o recibió algo ese día, más «Alguien sin entrar» y «El sistema»
    si tuvieron acciones; un punto por acción, en su hora y con su color, y una línea que une a quien
    la hizo con quien la recibió. En el celular, el tiempo va de arriba hacia abajo y la cinta se
    pasa con el pulgar.
  - **En el celular, como mucho seis columnas de personas:** las seis con más acciones ese día, de
    la que más a la que menos, y una columna «Otras N» que junta al resto, con sus puntos y sus
    líneas. Tocar «Otras N» la abre: muestra una columna por cada una de esas personas, y tocarla de
    nuevo la vuelve a juntar. Con seis o menos, no hay «Otras». Aislar a alguien (abajo) vale
    también para una persona de «Otras».
  - **El cabezal** está siempre en una acción: se arrastra (y se pega a la más cercana) o, con
    «Atajos de teclado», se pasa de a una con ← → (en el celular, de a una con los botones o
    deslizando). La acción del cabezal se lee entera abajo, como un subtítulo, con lo mismo que el
    detalle (R4.7).
  - **«Reproducir el día»** pasa el cabezal solo por todas las acciones, en orden (en la computadora,
    el día entero en unos 14 segundos; en el celular, una acción por segundo), y se detiene al tocar
    cualquier cosa o al llegar a la última. Con «reducir movimiento» en el dispositivo, salta de una a
    otra sin deslizarse.
  - **Aislar a alguien:** tocar la fila de una persona deja en primer plano lo que hizo y lo que
    recibió, y el resto se apaga; «Reproducir» (y ← →) recorren solo eso. Tocarla de nuevo (o, con
    «Atajos de teclado», Esc) la suelta.
  - Si el día tiene más de 2.000 acciones, la cinta no se abre y dice que hay demasiadas para verlas
    así, y que conviene usar la lista con filtros.
- **R4.12** **Lo que gasta esta pantalla**, debajo de «Actualizar solo», en letra chica: los KB por
  minuto que manda ahora el servidor por su cuenta para Quién hizo qué: lo que llega por el canal (sus
  avisos y el latido que lo mantiene abierto). No cuenta ningún pedido: ni lo que se pide al tocar algo
  ni la lista que se pide sola al llegar un aviso. Medidos sobre el último minuto, como el medidor de
  la aplicación (Zócalo 03 · R4.5). No es un acumulado. Apagado, dice 0. Lo que gasta la aplicación
  entera no va acá: está en el vínculo (Zócalo 03 · R4.5). **En el celular** se ve solo con
  «Actualizar solo» prendido, arriba de la lista, en letra chica; apagado, no se ve.

## 5. La conexión

- **R5.1** Quién hizo qué necesita conexión: sin conexión, se ve gris con «Sin conexión», como el
  resto de Usuarios (Zócalo 02 · R2.2), y vuelve sola al volver la conexión (Zócalo 00 · R4.4): sale
  del gris sin pedir nada, y la lista queda como estaba hasta que se toque algo.

## 6. Lo que no se hace, y por qué

- **Exportar o imprimir** a una planilla o un PDF: nadie lo necesita hoy.
- **Buscar por texto** en las acciones: los filtros alcanzan; se suma si hace falta.
- **Que cada persona vea lo suyo sin permiso:** nadie lo pidió y sería una pantalla más para todos.
- **Esconder parte de una acción** a quien no puede usar ese capítulo: R3.6. Solo se tapan los
  costos y los importes (R3.1, R3.2).

## 7. Lo que ve cada rol y la IA conectada

- **R7.1** **Este capítulo lo tiene entero quien tiene «Ver quién hizo qué»** (R3.5): anotar cada
  acción vale siempre, para todos, y la pantalla la ve quien tiene el permiso.
- **R7.2** **Sacarle un permiso a un rol no borra nada de acá** (02 · R9.6): lo anotado con él se
  sigue viendo, con su grupo.
- **R7.3** **Lo que hace una IA conectada (19):** se anota como de la persona que la conectó,
  marcado «vía IA», con el nombre de la IA. Es la única excepción a «mirar no se anota» (R1.3) además
  de abrir Quién hizo qué: también se anota lo que la IA solo leyó, con qué consultó y no lo que le
  contestó la aplicación (Zócalo 11 · R8).
- **R7.4** **El filtro «Vía IA»,** para ver solo lo que hicieron las IA conectadas, lo ve todo el
  que ve Quién hizo qué, sin otro permiso, pero recién cuando existe la parte de conectar una IA
  (19); sin ella no aparece. Es un botón aparte, al lado de «Tipo», que se prende y se apaga y se
  combina con los demás filtros.
- **R7.5** **Quien no tiene «Atajos de teclado»** (21; 02 · R9.2) hace todo lo de este
  capítulo con el mouse o con el dedo, y el teclado hace solo lo del navegador (Zócalo 00 · R2.16).
  Las teclas que nombra son sus atajos de arranque, que cada persona puede cambiar (21 · R5).

## Escenarios

### Qué se anota

- **E01** **Dado** una persona con permiso, **cuando** hace una acción que cambia algo en cualquier
  capítulo y se guarda, **entonces** queda anotada con quién, cuándo, qué pasó, a quién o a qué, lo
  que cambió y desde dónde.
- **E02** **Dado** una acción que no se pudo guardar, **cuando** se mira Quién hizo qué, **entonces**
  no figura como hecha.
- **E03** **Dado** alguien que intenta entrar con un correo no autorizado, **cuando** se rechaza,
  **entonces** queda anotado en ámbar, con el correo que usó y «Alguien sin entrar» como quién.
- **E04** **Dado** una persona sin un permiso, **cuando** su pedido se rechaza por eso, **entonces**
  queda anotado en ámbar, con quién fue y qué permiso le faltó.
- **E05** **Dado** una persona que abre pantallas y busca, **cuando** se mira el registro,
  **entonces** nada de eso figura.
- **E05b** **Dado** una sesión que abre Quién hizo qué tres veces en el día, **cuando** se mira el
  registro, **entonces** figura una sola vez «Abrió Quién hizo qué», con quién y desde dónde; al día
  siguiente, la primera vez que lo abre, figura de nuevo.
- **E06** **Dado** un cambio de nombre de una persona, **cuando** se mira su detalle, **entonces**
  dice solo lo que cambió, con lo que había antes y lo que quedó.
- **E70** **Dado** una persona que abre una ficha en la aplicación, **cuando** se mira Quién hizo
  qué, **entonces** no hay nada de eso: mirar sin IA no se anota.

### Quién y cuándo

- **E07** **Dado** acciones de Marcos, **cuando** después le cambian el nombre a «Marcos Pérez»,
  **entonces** sus acciones anteriores dicen «Marcos (hoy: Marcos Pérez)», como quién y como a quién.
- **E08** **Dado** una acción del sistema, **cuando** se mira la lista, **entonces** dice «El
  sistema» como quién.
- **E09** **Dado** una entrada sin conexión que el servidor no pudo confirmar, **cuando** se mira la
  lista, **entonces** va en ámbar, con la hora sacada del tiempo medido en el celular (R2.2) y por
  qué no se confirmó.
- **E10** **Dado** cualquier acción con conexión, **cuando** se anota, **entonces** lleva la hora del
  servidor, aunque el reloj del dispositivo esté atrasado.
- **E57** **Dado** una venta hecha sin conexión a las 10:15 que llegó al servidor a las 12:40,
  **cuando** se mira su acción, **entonces** lleva la marca «Hecho sin conexión» y las dos horas:
  hecha a las 10:15 y llegada a las 12:40.
- **E58** **Dado** un dispositivo con el reloj atrasado dos horas, sin conexión, cuyo último
  contacto con el servidor fue a las 9:00, **cuando** hace un cambio 75 minutos después y llega al
  servidor, **entonces** la acción dice que se hizo a las 10:15, y no la hora de su reloj.
- **E59** **Dado** algo hecho sin conexión cuya hora no se puede saber, **cuando** se mira su
  acción, **entonces** lleva la hora del reloj del dispositivo con la marca «hora no confirmada».
- **E60** **Dado** un cliente al que le cambian el teléfono y el domicilio, **cuando** se mira el
  detalle de la acción, **entonces** dice que cambiaron el teléfono y el domicilio, sin el valor de
  antes ni el de después.
- **E68** **Dado** un proveedor al que le cambian el CUIT, la razón social y el teléfono del vendedor,
  **cuando** se mira el cambio, **entonces** dice qué datos cambiaron, quién y cuándo, sin los valores
  de antes ni los nuevos (13 · R12.3).
- **E61** **Dado** dos productos unidos y una venta cobrada, **cuando** se filtra por tipo,
  **entonces** la unión está en el grupo «Catálogo» y la venta, en «Vender».

### Quién lo ve

- **E11** **Dado** una persona con «Ver quién hizo qué», **cuando** abre Más → Usuarios, **entonces**
  ve la pestaña Quién hizo qué y todas las acciones de todos.
- **E12** **Dado** una persona sin el permiso, **cuando** abre Más → Usuarios, **entonces** no ve la
  pestaña.
- **E13** **Dado** una persona sin el permiso, **cuando** abre Quién hizo qué por la dirección,
  **entonces** ve «No tenés permiso para Quién hizo qué: hace falta «Ver quién hizo qué»»
  (Zócalo 02 · R7.7).
- **E14** **Dado** una persona sin el permiso, **cuando** le pide las acciones al servidor sin pasar
  por la aplicación, **entonces** el servidor lo rechaza sin dar ningún dato, y queda anotado como
  pedido sin permiso.
- **E15** **Dado** una instalación nueva, **cuando** se miran los permisos del rol Administrador,
  **entonces** tiene «Ver quién hizo qué».
- **E16** **Dado** alguien con el permiso que no puede usar otro capítulo, **cuando** abre el
  detalle de una acción de ese capítulo, **entonces** la ve entera, con los costos y los importes
  tapados si no tiene el permiso que los muestra (R3.1, R3.2).

### La lista

- **E17** **Dado** 45 acciones, **cuando** se abre Quién hizo qué en la computadora, **entonces**
  muestra las 20 más nuevas, de la más nueva a la más vieja, con «45 acciones» y «página 1 de 3».
- **E18** **Dado** 45 acciones, **cuando** se abre en el celular, **entonces** muestra las 10 más
  nuevas, con «45 acciones» y «página 1 de 5».
- **E19** **Dado** la página 1, **cuando** se va a la siguiente, **entonces** muestra las 20 que
  siguen; en la primera página «anterior» está apagado, y en la última, «siguiente».
- **E20** **Dado** ninguna acción, **cuando** se abre, **entonces** dice que todavía no hay nada
  anotado.
- **E21** **Dado** una baja, el borrado de un rol, un celular cortado y una venta anulada,
  **cuando** se miran en la lista, **entonces** van en rojo; un rol dado, sin color.
- **E22** **Dado** una acción de ayer, **cuando** se mira en la lista, **entonces** muestra la fecha
  además de la hora; una de hoy, solo la hora.

### Los filtros

- **E23** **Dado** acciones de Marcos y de Lucía, **cuando** se filtra «Hecho por: Marcos»,
  **entonces** se ven solo las de Marcos, con su total, desde la página 1.
- **E24** **Dado** que a Marcos le dieron un rol, le cerraron una sesión y él cambió el nombre de
  Lucía, **cuando** se filtra «Hecho a: Marcos», **entonces** se ven el rol y la sesión, y no el
  cambio de Lucía.
- **E25** **Dado** acciones de ayer y de hoy, **cuando** se elige «Hoy», **entonces** se ven solo las
  de hoy según el día del negocio; con «Ayer», solo las de ayer.
- **E26** **Dado** un desde y un hasta, **cuando** se aplican, **entonces** se ven las acciones de
  esos días, los dos incluidos.
- **E27** **Dado** el tipo «Rechazos», **cuando** se elige, **entonces** se ven solo los intentos
  rechazados; con un tipo de acción dentro del grupo, solo esa acción.
- **E28** **Dado** «Hecho por: Marcos», «Esta semana» y el grupo «Roles», **cuando** se combinan,
  **entonces** se ve solo lo que cumple los tres.
- **E29** **Dado** filtros que no coinciden con nada, **cuando** se aplican, **entonces** dice que no
  hay acciones con esos filtros y ofrece sacarlos.
- **E30** **Dado** una persona dada de baja o borrada, **cuando** se abre el filtro de personas,
  **entonces** figura, con el nombre que tenía, y sus acciones se pueden filtrar; la borrada, con
  «(borrada)» y sin su correo.
- **E31** **Dado** la página 3, **cuando** se cambia un filtro, **entonces** vuelve a la página 1.

### El detalle y la actualización

- **E32** **Dado** un cambio de los permisos de un rol, **cuando** se abre su detalle, **entonces**
  muestra qué pasó, cuándo, quién, el rol, los permisos que había y los que quedaron, el
  dispositivo, el navegador y la dirección de internet.
- **E33** **Dado** una acción en la lista, **cuando** se toca, una o dos veces, el nombre de la
  persona que la hizo o la recibió, **entonces** se elige esa acción y la lista no se filtra.
- **E34** **Dado** Quién hizo qué abierto con «Actualizar solo» apagado, **cuando** otra persona hace
  una acción, **entonces** la lista no cambia sola ni le pide nada al servidor; aparece al cambiar un
  filtro o de página, al tocar la pestaña o al prender el selector.
- **E35b** **Dado** dos acciones de tipos distintos, **cuando** se miran en la lista, **entonces**
  cada una tiene a la izquierda el ícono de su tipo, y los dos íconos son distintos; dos acciones del
  mismo tipo tienen el mismo ícono.
- **E35c** **Dado** el resumen con 4 rechazos, **cuando** se toca «Rechazos», **entonces** la lista
  muestra solo los rechazos del período del resumen, sin filtro por tipo; al tocarlo de nuevo, saca
  ese filtro.
- **E35d** **Dado** la computadora con «Atajos de teclado», **cuando** se abre Quién hizo qué y se
  baja por la lista con el teclado, **entonces** el detalle muestra la primera acción y después cada
  acción a la que se llega, sin tocar nada más.
- **E35** **Dado** la computadora con «Atajos de teclado», **cuando** se usa solo el teclado,
  **entonces** se recorre la lista, se abre el detalle, se cambia de página y se llega a cada filtro.
- **E49** **Dado** Quién hizo qué recién abierto, **cuando** se mira el selector, **entonces** en la
  computadora «Actualizar solo» está prendido y en el celular, apagado; y no está «Actualizar».
- **E50** **Dado** la computadora arriba de todo, con «Actualizar solo» prendido, **cuando** otra
  persona hace una acción que cumple los filtros, **entonces** aparece arriba sola, marcada un
  momento, y el resumen y la tira se ponen al día.
- **E51** **Dado** la computadora con la lista bajada, o en la página 2, **cuando** llegan tres
  acciones nuevas, **entonces** no se mueve nada y arriba aparece «3 nuevas»; **y cuando** se toca,
  va a la página 1 con las tres arriba.
- **E52** **Dado** «Actualizar solo» prendido, **cuando** alguien autoriza a diez personas seguidas,
  **entonces** la lista se pone al día como mucho una vez cada 5 segundos.
- **E53** **Dado** la fecha en otro día que no es hoy, **cuando** se mira, **entonces** no se ve el
  selector y no hay ningún canal abierto.
- **E54** **Dado** «Actualizar solo» prendido, **cuando** se oculta la pestaña, **entonces** se cierra
  el canal; **y cuando** vuelve a la vista, la lista se pone al día una vez.
- **E55** **Dado** el celular en Quién hizo qué, **cuando** se prende «Actualizar solo» desde «Otras
  cosas» de la pantalla, **entonces** la lista se pone al día en el momento y, arriba de la lista, se
  ven los KB por minuto que gasta esa pantalla.
- **E62** **Dado** el celular en Quién hizo qué recién abierto, **cuando** se mira, **entonces**
  «Actualizar solo» no está al lado del título sino en «Otras cosas» de la pantalla, apagado, y no se
  ven los KB por minuto.
- **E56** **Dado** «Actualizar solo» prendido en la computadora y el celular vinculados, **cuando** se
  apaga en uno, **entonces** en el otro sigue como estaba.

### La cinta

- **E40** **Dado** la tira de hoy en la computadora, **cuando** se toca la tira a la altura de las
  10:26, **entonces** se abre la cinta a pantalla completa, sin el menú, con el cabezal en esa acción
  y su texto abajo.
- **E41** **Dado** el celular, **cuando** se toca «Ver el día», **entonces** se abre la cinta vertical
  del día del resumen; con un período de varios días, la de hoy.
- **E42** **Dado** la cinta abierta, **cuando** se toca la ×, Esc (con «Atajos de teclado») o atrás,
  **entonces** se vuelve a la lista con los mismos filtros, la misma página y la misma acción elegida.
- **E43** **Dado** una acción de Graciela a Martín, **cuando** el cabezal está en ella, **entonces** una
  línea une la fila de Graciela con la de Martín y el subtítulo dice la acción entera.
- **E44** **Dado** la cinta en una acción, con «Atajos de teclado», **cuando** se pulsa →,
  **entonces** el cabezal pasa a la acción siguiente del día; en la última, no se mueve.
- **E45** **Dado** «Reproducir el día», **cuando** se toca, **entonces** el cabezal recorre las
  acciones en orden, cada una con su subtítulo, y se detiene en la última o al tocar cualquier cosa.
- **E46** **Dado** la fila de Martín, **cuando** se toca, **entonces** quedan en primer plano lo que
  hizo y lo que recibió, el resto se apaga, y «Reproducir» (y, con «Atajos de teclado», ← →) recorren
  solo eso; tocándola de nuevo se suelta.
- **E47** **Dado** los días de la semana arriba, **cuando** se toca «ayer», **entonces** la cinta muestra
  el día de ayer, con el cabezal en su primera acción.
- **E63** **Dado** un día con diez personas que hicieron algo, **cuando** se abre la cinta en el
  celular, **entonces** se ven las seis con más acciones y una columna «Otras 4»; **cuando** se toca
  «Otras 4», **entonces** se ven las cuatro por separado, y tocándola de nuevo se juntan.
- **E48** **Dado** un día con más de 2.000 acciones, **cuando** se quiere abrir la cinta, **entonces** no
  se abre y dice que conviene usar la lista con filtros.
- **E64** **Dado** la tira del día en la computadora, con «Atajos de teclado», **cuando** se abre la
  cinta con el teclado, **entonces** el cabezal está en la acción más nueva del día.

### La conexión y la seguridad

- **E36** **Dado** Quién hizo qué abierto, **cuando** se corta la conexión, **entonces** se ve gris
  con «Sin conexión», y al volver la conexión sale del gris sin pedirle nada al servidor.
- **E37** **Dado** una persona con el permiso, **cuando** intenta cambiar o borrar una acción
  anotada, **entonces** no hay forma de hacerlo, ni en la aplicación ni en el servidor.
- **E38** **Dado** un texto escrito por alguien (un nombre, un correo intentado) con algo que
  parece código de página, **cuando** se muestra en la lista o en el detalle, **entonces** se ve
  como texto, sin ejecutarse.
- **E39** **Dado** un pedido de acciones con un filtro o una página que no existe, **cuando** llega
  al servidor, **entonces** lo rechaza diciendo qué está mal, sin dar datos.

### Lo que ve cada rol y la IA conectada

- **E65** **Dado** conteos hechos y el permiso «Conteos» sacado de todos los roles, **cuando** se
  abre Quién hizo qué, **entonces** siguen los conteos anotados, con su grupo.
- **E66** **Dado** una IA conectada por una persona, **cuando** consulta las ventas de la semana,
  **entonces** queda anotado que esa persona, vía IA, consultó las ventas de la semana, sin los
  importes de la respuesta.
- **E67** **Dado** una IA conectada que arma un presupuesto que la persona confirma, **cuando** se
  mira Quién hizo qué, **entonces** está el presupuesto, de esa persona, marcado «vía IA» con el
  nombre de la IA.
- **E69** **Dado** una persona que ve Quién hizo qué y no tiene «Conectar una IA», **cuando** abre la
  pestaña sin la parte de conectar una IA, **entonces** no hay filtro «Vía IA»; **y cuando** esa parte
  existe, ve el botón «Vía IA» y, al prenderlo junto con «Tipo: Rechazos y sin confirmar», ve solo los
  rechazos y lo no confirmado que hicieron las IA conectadas.
