# 12 · Mejoras y errores: reglas

Avisar desde la aplicación que algo anda mal o pedir una mejora, y seguir qué pasa con el aviso.
Avisar tiene que costar menos que contarlo de palabra: dos toques y una frase.

**Estado:** reglas y pantallas aprobadas (etapa 1).

**Lo que no está acá, y por qué:**

- **Nadie recibe un correo ni un mensaje:** lo nuevo se ve como un número junto a Mejoras y errores
  (R7). La aplicación no pide nada sola para enterarse (constitución, III).
- **No usa IA:** el tipo lo elige quien avisa, y los repetidos y las notas los pone quien atiende. Son
  pocos avisos y los lee una persona.
- **No se conecta con el lugar donde trabaja quien programa:** le llegan en un archivo que baja
  quien atiende (R8). Así no hay claves de otro servicio que cuidar.
- **No hay prioridades ni fechas prometidas:** solo la marca «Me frena el trabajo», que pone quien
  avisa. Qué se hace primero lo decide el dueño, fuera de la aplicación.
- **No se avisa sin sesión:** un error en la entrada queda guardado en el dispositivo y sale cuando
  alguien entra (R4.4).
- **Un ambiente no ve los avisos del otro:** lo que se avisa en pruebas queda en pruebas (R1.7).
- **«Algo salió mal»,** el aviso que aparece cuando la aplicación falla, está en el capítulo 00 (00 ·
  R9); acá está a dónde va lo que ese aviso manda.

## 1. La pantalla y los permisos

- **R1.1** **Más → Mejoras y errores,** en el celular y en la computadora, con las mismas reglas.
  Tiene «Mis avisos» y «Nuevo aviso» para cualquiera con sesión; y «Todos» y «Errores sin aviso»
  para quien tiene el permiso (R1.3).
- **R1.2** **Avisar y ver los avisos propios no pide permiso:** lo hace cualquiera con sesión.
- **R1.3** **Un solo permiso:** «Atender mejoras y errores», en el grupo «Mejoras y errores». Deja
  ver los avisos de todos, contestar, cambiar estados, unir repetidos, ver «Errores sin aviso» y
  bajar avisos en un archivo. Como todo permiso nuevo, se le suma solo al rol Administrador (02 ·
  R7.4).
- **R1.4** **Cada persona ve los suyos:** los que mandó, y los de otros que quedaron unidos a uno
  suyo (R6.6), de esos solo el estado y los mensajes de quien atiende. Sin el permiso no se ve
  ningún otro, ni en la pantalla ni pidiéndolo por fuera.
- **R1.5** **El servidor controla cada pedido:** sin el permiso lo rechaza sin cambiar nada, diciendo
  qué permiso hace falta (02 · R7.6), y queda como intento rechazado en Quién hizo qué (05 · R1.2).
- **R1.6** **Ver los avisos y atenderlos necesita conexión:** están en el servidor. Sin conexión, la
  pantalla se ve gris con lo último que se vio, con «Reintentar»; lo único que anda es mandar un
  aviso (R4.1).
- **R1.7** **Cada ambiente tiene su lista:** los avisos de pruebas y los de producción no se
  mezclan.
- **R1.8** **Con el celular y la computadora vinculados,** la pantalla se espeja como cualquiera
  (03 · R6), también el aviso a medio escribir.

## 2. Mandar un aviso

- **R2.1** **Dos tipos:** «Algo anda mal» y «Quiero una mejora». Se elige al empezar el aviso.
- **R2.2** **Se avisa desde dos lugares:**
  - **«Nuevo aviso»,** en Más → Mejoras y errores: no lleva captura, porque la pantalla que se ve
    es la de los avisos.
  - **«Avisar»,** en el menú de la persona (00 · R1.10), desde cualquier pantalla: lleva la captura de la
    pantalla que se estaba viendo, con lo que tenía abierto encima.
- **R2.3** **Un aviso lleva:**
  - **el texto,** obligatorio: qué pasó o qué se quiere;
  - **la captura de la pantalla,** si se avisó con «Avisar» (R3.1);
  - **fotos,** si se quiere, hasta la cantidad que fija un Administrador (R9.2; de arranque, 3)
    (R3.3);
  - **los últimos pasos,** solo con «Algo anda mal» (R3.4);
  - y, sin que nadie los escriba: quién lo manda, la versión de la aplicación, el dispositivo
    (celular o computadora, y su nombre si tiene), la pantalla desde la que se avisó y la hora.
- **R2.4** **«Me frena el trabajo»:** quien manda lo puede marcar, en cualquiera de los dos tipos.
  Esos avisos van primero en la lista de quien atiende (R6.2).
- **R2.5** **Sin texto no se manda:** se dice en el lugar que falta contar qué pasó. No hay ningún
  otro dato obligatorio.
- **R2.6** **Al mandarlo,** el aviso queda «Nuevo», con su número (R6.1), y se ve en «Mis avisos».
  Se confirma con un aviso corto que dice el número y no interrumpe: la persona sigue en lo que
  estaba, sin perder nada de lo que tenía a medio hacer.
- **R2.7** **Lo escrito no se pierde:** un aviso a medio escribir sigue ahí si se cierra sin mandar
  y se vuelve a abrir en esa sesión. Con «Descartar» se borra.
- **R2.8** **Repetir el envío no duplica el aviso:** si se manda dos veces lo mismo (un toque doble,
  un reintento al volver la conexión), queda uno solo.
- **R2.9** **El aviso de «Algo salió mal»** (00 · R9.5, «Avisar y seguir») entra como un aviso
  «Algo anda mal» de quien lo tocó, con el código del error, la captura y los últimos pasos. Es el
  único que no pide texto: el código dice qué pasó.

## 3. La captura, las fotos y los pasos

- **R3.1** **La captura tapa** todo lo que pide «Ver costos» (los costos, los márgenes, los
  proveedores y los precios que dejan sacarlos, 00 · R9.4) y los datos de clientes (nombre,
  razón social, teléfono, DNI o CUIT, domicilio, correo, nota y saldo: los datos personales de
  13 · R12.1, más el saldo). Se tapa siempre, también si quien avisa tiene «Ver costos»: la captura la
  va a ver quien atiende y quien programa.
- **R3.2** **La persona ve la captura ya tapada antes de mandar,** y la puede quitar. Lo que se
  manda es lo que vio: la captura sin tapar no sale del dispositivo. Vale también para la captura
  de «Algo salió mal» (00 · R9).
- **R3.3** **Las fotos** se eligen de la galería, se sacan con la cámara o, en la computadora, se le
  piden al celular vinculado (03 · R10). Se aceptan JPEG, PNG y WebP, y se achican en el
  dispositivo antes de mandarlas. Cada una se ve antes de mandar y se puede quitar. Las fotos no
  se tapan: la persona elige qué saca.
- **R3.4** **Los últimos pasos** son los de «Algo salió mal» (00 · R9.4): qué se tocó y en qué
  pantalla, sin lo que se escribió, sin datos de clientes y sin la sesión. La persona puede ver
  cuáles van antes de mandar.
- **R3.5** **Lo que llega de afuera se muestra como texto y como imagen, nunca se ejecuta:** un
  texto con código se ve como texto; un archivo que dice ser una foto y no lo es se rechaza.

## 4. Sin conexión y sin sesión

- **R4.1** **Sin conexión se puede avisar igual,** en cualquier dispositivo, tenga o no prendido
  «Trabajar sin conexión» (15 · R4.5): el aviso se guarda en el dispositivo, con su captura y sus
  fotos, y sale solo apenas vuelve la conexión, con la hora en que se escribió (15 · R7.6). Mientras tanto se ve en «Mis avisos» con la marca «Sin mandar» y cuenta en la luz de
  conexión (00 · R4.1).
- **R4.2** **Un aviso sin mandar se puede cambiar o descartar** hasta que sale. Una vez mandado, su
  autor no lo cambia ni lo borra: lo que quiera agregar va en un mensaje (R6.5).
- **R4.3** **Si se toca «Salir» con avisos sin mandar,** o la sesión vence, quedan guardados en el
  dispositivo y salen cuando esa persona vuelve a entrar ahí (15 · R7.8). No los ve ni los manda
  otra persona que entre en ese dispositivo.
- **R4.4** **Un error en la entrada, sin sesión,** queda guardado en el dispositivo y sale la
  primera vez que alguien entra en él. Llega como un error sin aviso (R5), con la marca «En la
  entrada»: no es de quien entró. Sin sesión no se manda nada al servidor.
- **R4.5** **Lo guardado sin mandar ya está tapado** (R3.1): en el dispositivo no queda la captura
  original. **Y va cifrado:** en un dispositivo con «Trabajar sin conexión», como todo lo que ese
  dispositivo guarda (15 · R6.7); en uno sin la opción, celular o computadora, con una clave que
  el servidor le da a esa persona cuando entra, así que sin entrar como ella no se puede leer. El
  error de la entrada (R4.4) no lleva datos de nadie y se guarda sin esa clave.

## 5. Los errores que nadie avisa

- **R5.1** **Un error que la persona no avisa** («Seguir sin avisar», 00 · R9.5) manda solo el
  código del error, la hora, la pantalla y la versión. Sin captura, sin pasos, sin texto y sin
  decir quién fue.
- **R5.2** **«Errores sin aviso»** los lista para quien tiene el permiso, juntando los iguales (el
  mismo código en la misma pantalla y la misma versión): cada renglón dice cuántas veces pasó, la
  primera y la última vez. Los que más pasaron van primero.
- **R5.3** **De un error sin aviso se puede armar un aviso,** con «Pasar a aviso»: queda como un
  aviso «Algo anda mal» de quien lo armó, con el código y cuántas veces pasó, y sigue como
  cualquiera. El renglón deja de estar en la lista; si el error vuelve a pasar, se cuenta en ese
  aviso.
- **R5.4** **No tienen estados ni mensajes:** solo se miran o se pasan a aviso.

## 6. Atender los avisos

- **R6.1** **Cada aviso tiene un número,** correlativo dentro de su ambiente, que no cambia ni se
  vuelve a usar. Es como se lo nombra: «el 47».
- **R6.2** **«Todos»,** para quien tiene el permiso, muestra los avisos de todas las personas:
  primero los que tienen «Me frena el trabajo» y no están terminados, y después del más nuevo al
  más viejo. Se filtra por tipo, por estado, por persona y por «Me frena el trabajo», y los
  filtros se combinan. De arranque no muestra los «Resuelto», los «No se hace» ni los unidos a
  otro. En el celular, los filtros van en «Otras cosas» de la pantalla (00 · R2.14) y a la vista quedan los
  tres números de arriba (los «Nuevo», los que frenan el trabajo y los que tienen un mensaje sin
  abrir), que filtran al tocarlos, como en la computadora.
- **R6.3** **Los estados:**

  | Estado | Cuándo | Qué pide |
  |---|---|---|
  | Nuevo | Al mandarlo | Nada |
  | Visto | Quien atiende lo abre por primera vez, sin tocar nada | Nada |
  | En el plan | Se va a hacer; también al bajarlo en un archivo (R8.2) | Nada |
  | Resuelto | Ya está hecho | En qué versión |
  | No se hace | No se va a hacer | El motivo, obligatorio |

  Quien atiende pasa un aviso a cualquier estado, salvo de vuelta a «Nuevo». «Resuelto» propone la
  versión que está en uso y deja escribir otra.
- **R6.4** **Reabrir:** un aviso «Resuelto» o «No se hace» se puede reabrir. Lo reabre quien
  atiende, o quien lo mandó, que tiene que escribir un mensaje diciendo por qué. Vuelve a «Visto»,
  y la versión o el motivo que tenía quedan en sus mensajes.
- **R6.5** **Cada aviso tiene mensajes** entre quien lo mandó y quien atiende, de texto, en orden,
  cada uno con quién lo escribió y cuándo. Escribe quien lo mandó y cualquiera con el permiso. Un
  mensaje mandado no se cambia ni se borra, y lo dice el «?» de los mensajes, igual en la
  computadora y en el celular (00 · R3.2). Cada cambio de estado se ve entre los mensajes, con
  quién lo hizo. En el celular, la conversación (los mensajes y los cambios de estado) queda
  guardada debajo de lo del aviso y se abre con «Cómo sigue»; en la computadora se ve
  abierta.
- **R6.6** **Un repetido se une a otro:** quien atiende lo marca «Igual al 47» y queda unido a ese.
  Desde ahí el repetido no tiene estado propio: muestra el del 47, también en «Mis avisos» de su
  autor, que ve cómo sigue el 47 (el estado y los mensajes de quien atiende). El 47 muestra cuántos avisos tiene unidos y de
  quién son. No se puede unir un aviso a sí mismo, ni a uno que ya está unido a otro: se une al
  principal.
- **R6.7** **Unir se puede deshacer,** con «Separar»: el aviso vuelve al estado que tenía.
- **R6.8** **Si dos personas atienden el mismo aviso a la vez,** el segundo cambio de estado no se
  guarda: ve el estado nuevo y decide de nuevo (06 · R2). Los mensajes de los dos quedan.
- **R6.9** **Quien atiende no cambia lo que mandó la persona:** ni el texto, ni el tipo, ni la
  marca «Me frena el trabajo», ni la captura.

## 7. Lo que se ve sin que llegue nada

- **R7.1** **Nadie recibe nada solo:** ni correos ni mensajes. Lo nuevo se ve como un número en
  cada pestaña y junto a Mejoras y errores, en Más. Ese número no se suma al de Más (00 · R1.9).
- **R7.2** **«Mis avisos» muestra** cuántos avisos suyos cambiaron de estado o tienen un mensaje
  nuevo de quien atiende que todavía no abrió. Al abrir el aviso, deja de contar.
- **R7.3** **«Todos», para quien atiende, muestra** cuántos avisos hay «Nuevo» más cuántos tienen un
  mensaje de su autor que nadie con el permiso abrió. La opción Mejoras y errores, en Más, muestra
  la suma de los números de «Mis avisos» y de «Todos».
- **R7.4** **El número llega con los pedidos que la aplicación ya hace,** sin aviso en vivo y sin
  consultar sola (constitución, III). Sin nada nuevo, no hay número.

## 8. El archivo para quien programa

- **R8.1** **Quien atiende baja uno o varios avisos en un archivo,** para pasárselos a quien
  programa: de cada uno, el número, el tipo, el texto, la captura, las fotos, los pasos, la
  versión, el dispositivo, la pantalla, «Me frena el trabajo» y los mensajes. Va quién lo mandó
  por su nombre, sin su correo.
- **R8.2** **Al bajarlo, cada aviso queda «En el plan»,** salvo los que ya estaban «Resuelto» o «No
  se hace», que no cambian.
- **R8.3** **Si a un aviso ya se le borraron la captura y las fotos** (R9.1), el archivo lo dice y
  lleva lo demás.

## 9. Cuánto se guarda

- **R9.1** **Las capturas y las fotos de un aviso se borran solas** a los días que fija un
  Administrador (R9.2; de arranque, 90) de que quedó «Resuelto» o «No se hace». Si se lo reabre
  antes, la cuenta empieza de nuevo cuando se vuelva a terminar. El texto, los pasos y los
  mensajes quedan. El aviso dice «Ya no se guardan la captura ni las fotos».
- **R9.2** **Los números de este capítulo** se suman a Administración (06), en el grupo «Mejoras y
  errores», con las reglas de cualquier ajuste para todos (06 · R2):
  - cuántas fotos puede llevar un aviso: de arranque, 3;
  - a los cuántos días de terminado un aviso se borran su captura y sus fotos: de arranque, 90.

  El rango de cada uno está en Administración (06 · R22.1, R22.2).

  Valen desde el próximo aviso y desde la próxima vez que se borra.
- **R9.3** **Los errores sin aviso** (R5) se guardan esos mismos días desde la última vez que
  pasaron.

## 10. Quién hizo qué y las anomalías

- **R10.1** **A Quién hizo qué** (05 · R1.1) va, con quién y cuándo: mandar un aviso (el número, el
  tipo y si frena el trabajo, sin el texto); cambiar de estado, con el anterior y el nuevo, la
  versión o el motivo; unir y separar; cada mensaje (que se escribió, sin su texto); pasar un error
  a aviso; y bajar avisos en un archivo, con sus números. Lo hecho sin conexión lleva su marca
  (15 · R12).
- **R10.2** **Un error sin aviso no va a Quién hizo qué:** no dice quién fue (R5.1).
- **R10.3** **Este capítulo no suma anomalías** (06 · R9): lo que alguien tiene que mirar ya está en
  su lista.

## 11. El núcleo y las extensiones

- **R11.1** **Este capítulo es la extensión «Mejoras y errores»:** entera. Sin ella no está Más → Mejoras y errores ni «Avisar», y «Algo salió mal» manda el error como un error sin aviso (00 · R12.4).
- **R11.2** **Al desinstalarla:** los avisos se conservan y vuelven al instalarla de nuevo (18 · R4.5); los errores sin aviso se siguen guardando.

## Escenarios

### La pantalla y los permisos

- **E01** **Dado** una persona con sesión y sin el permiso, **cuando** abre Más → Mejoras y errores,
  **entonces** ve «Mis avisos» y «Nuevo aviso», y no ve «Todos» ni «Errores sin aviso».
- **E02** **Dado** una persona con «Atender mejoras y errores», **cuando** abre la pantalla,
  **entonces** ve además «Todos» y «Errores sin aviso».
- **E72** **Dado** una persona sin ningún aviso, **cuando** abre «Mis avisos», **entonces** ve el título,
  «Nuevo aviso» y una sola línea que dice que se avisa desde acá o con «Avisar», en cualquier
  pantalla; lo demás está en su «?».
- **E03** **Dado** una persona sin el permiso, **cuando** pide por fuera de la pantalla el aviso de
  otra persona o la lista de todos, **entonces** el servidor no se los da, dice qué permiso falta y
  queda el intento rechazado en Quién hizo qué.
- **E04** **Dado** una persona sin el permiso, **cuando** intenta por fuera de la pantalla cambiar el
  estado de un aviso suyo, **entonces** el servidor lo rechaza y el aviso no cambia.
- **E05** **Dado** alguien sin sesión, **cuando** pide o manda cualquier cosa de este capítulo,
  **entonces** no recibe nada y no se guarda nada.
- **E06** **Dado** un dispositivo sin conexión, **cuando** se abre Mejoras y errores, **entonces** se
  ve gris lo último que se vio, con «Reintentar», y «Nuevo aviso» sigue andando.
- **E07** **Dado** un aviso mandado en el ambiente de pruebas, **cuando** se abre «Todos» en
  producción, **entonces** no está.
- **E08** **Dado** el celular y la computadora vinculados, **cuando** en la computadora se escribe
  un aviso, **entonces** el celular ve lo mismo, con lo escrito.

### Mandar un aviso

- **E09** **Dado** una persona en Vender con una venta a medio hacer, **cuando** toca «Avisar» en el
  menú de la persona, **entonces** se abre el aviso con la captura de esa pantalla, y al mandarlo o
  cerrarlo la venta sigue como estaba.
- **E10** **Dado** «Nuevo aviso» abierto desde Mejoras y errores, **cuando** se lo mira,
  **entonces** no lleva captura.
- **E11** **Dado** un aviso con el texto vacío, **cuando** se toca mandar, **entonces** no se manda
  y se dice en el lugar que falta contar qué pasó.
- **E12** **Dado** un aviso «Algo anda mal» con texto, **cuando** se manda, **entonces** queda
  «Nuevo» con su número, en «Mis avisos», con la versión, el dispositivo, la pantalla y los últimos
  pasos, y se confirma diciendo el número.
- **E13** **Dado** un aviso «Quiero una mejora», **cuando** se manda, **entonces** no lleva los
  últimos pasos.
- **E14** **Dado** un aviso con «Me frena el trabajo», **cuando** quien atiende abre «Todos»,
  **entonces** está antes que los que no lo tienen, aunque sean más nuevos.
- **E15** **Dado** el tope de fotos en 3 y un aviso con 3 fotos, **cuando** se quiere agregar otra,
  **entonces** no se puede y se dice que van hasta 3.
- **E16** **Dado** un aviso a medio escribir, **cuando** se lo cierra sin mandar y se vuelve a tocar
  «Avisar» en esa sesión, **entonces** lo escrito sigue ahí; con «Descartar», se borra.
- **E17** **Dado** un aviso recién mandado, **cuando** el mismo envío llega otra vez al servidor,
  **entonces** queda un solo aviso, con un solo número.
- **E18** **Dado** «Algo salió mal» en pantalla, **cuando** se toca «Avisar y seguir», **entonces**
  queda un aviso «Algo anda mal» de esa persona con el código del error, la captura y los pasos,
  sin pedirle texto.
- **E19** **Dado** la computadora con el celular vinculado, **cuando** en un aviso se le pide una
  foto al celular, **entonces** el celular la saca y queda agregada al aviso (03 · R10).
- **E20** **Dado** la computadora sin celular vinculado, **cuando** se quiere agregar una foto,
  **entonces** se puede elegir un archivo, y pedirla al celular ofrece vincularlo.

### La captura, las fotos y los pasos

- **E21** **Dado** una persona con «Ver costos» mirando la ficha de un producto con su costo y su
  margen, **cuando** toca «Avisar», **entonces** la captura que ve tiene tapados el costo, el
  margen, el proveedor y los precios que dejan sacarlos.
- **E22** **Dado** una pantalla con el nombre, el teléfono, el CUIT, el DNI, el domicilio, el
  correo, la nota y el saldo de un cliente, **cuando** se toca «Avisar», **entonces** la captura
  que se ve los tiene tapados a todos.
- **E23** **Dado** un aviso con captura, **cuando** se la quita y se manda, **entonces** el aviso
  llega sin captura.
- **E24** **Dado** un aviso mandado con captura, **cuando** se mira lo que recibió el servidor,
  **entonces** es la captura tapada: la original no salió del dispositivo.
- **E25** **Dado** un archivo `.pdf`, o uno con nombre de foto que no es una imagen, **cuando** se
  lo agrega como foto, **entonces** se rechaza diciendo qué formatos se aceptan.
- **E26** **Dado** un aviso cuyo texto dice `<script>alert(1)</script>`, **cuando** quien atiende lo
  abre, **entonces** lo ve como texto y no se ejecuta nada.
- **E27** **Dado** un aviso «Algo anda mal» antes de mandar, **cuando** se abren los pasos,
  **entonces** se ve qué se tocó y en qué pantalla, sin lo que se escribió en cada caja.

### Sin conexión y sin sesión

- **E28** **Dado** un dispositivo sin conexión, **cuando** se manda un aviso, **entonces** queda en
  «Mis avisos» con «Sin mandar» y la luz de conexión suma uno por enviar.
- **E29** **Dado** E28, **cuando** vuelve la conexión, **entonces** el aviso sale solo, queda
  «Nuevo» con su número y con la hora en que se escribió, y pierde la marca.
- **E30** **Dado** E28, **cuando** antes de que vuelva la conexión se le cambia el texto,
  **entonces** sale con el texto nuevo; si se lo descarta, no sale.
- **E31** **Dado** E28, **cuando** la persona toca «Salir» y después entra otra en ese dispositivo
  con conexión, **entonces** el aviso no sale ni se ve; **cuando** vuelve a entrar la primera, sale.
- **E32** **Dado** la entrada con «Algo salió mal», sin sesión, **cuando** alguien entra después en
  ese dispositivo, **entonces** el error sale en ese momento y aparece en «Errores sin aviso» con
  «En la entrada», sin decir quién entró.
- **E33** **Dado** la entrada con «Algo salió mal», sin sesión, **cuando** se mira lo que el
  dispositivo le mandó al servidor antes de que alguien entre, **entonces** no mandó nada.

### Los errores que nadie avisa

- **E34** **Dado** «Algo salió mal», **cuando** se toca «Seguir sin avisar», **entonces** al
  servidor llegan solo el código, la hora, la pantalla y la versión.
- **E35** **Dado** el mismo error tres veces en la misma pantalla y la misma versión, **cuando**
  quien atiende abre «Errores sin aviso», **entonces** hay un renglón que dice 3 veces, con la
  primera y la última.
- **E36** **Dado** E35, **cuando** toca «Pasar a aviso», **entonces** hay un aviso «Algo anda mal»
  a su nombre con el código y «pasó 3 veces», y el renglón ya no está.
- **E37** **Dado** E36, **cuando** el error pasa otra vez, **entonces** el aviso dice 4 veces y no
  aparece un renglón nuevo.

### Atender los avisos

- **E38** **Dado** un aviso «Nuevo», **cuando** quien atiende lo abre, **entonces** queda «Visto» y
  su autor ve un número junto a Mejoras y errores.
- **E39** **Dado** un aviso «Nuevo», **cuando** lo abre su autor, **entonces** sigue «Nuevo».
- **E40** **Dado** un aviso, **cuando** quien atiende lo pasa a «Resuelto», **entonces** se le
  propone la versión en uso, y queda «Resuelto en la versión …».
- **E41** **Dado** un aviso, **cuando** quien atiende lo pasa a «No se hace» sin motivo,
  **entonces** no se guarda y se dice que el motivo es obligatorio.
- **E42** **Dado** un aviso «No se hace», **cuando** su autor lo reabre con un mensaje,
  **entonces** queda «Visto», el motivo anterior se ve entre los mensajes y quien atiende ve un
  número; sin mensaje, no se reabre.
- **E43** **Dado** un aviso, **cuando** quien atiende escribe un mensaje, **entonces** el autor ve
  un número junto a Mejoras y errores, que se va al abrir el aviso.
- **E44** **Dado** un aviso, **cuando** su autor escribe un mensaje, **entonces** quien atiende ve
  un número, y el aviso no cambia de estado.
- **E45** **Dado** un mensaje mandado, **cuando** se lo quiere cambiar o borrar, **entonces** no se
  puede.
- **E71** **Dado** un aviso con tres mensajes y un cambio de estado, **cuando** se lo abre en el
  celular, **entonces** la conversación está guardada y «Cómo sigue» la abre, con los tres mensajes
  y el cambio en orden; en la computadora se ve abierta desde el principio.
- **E73** **Dado** un aviso con mensajes, en la computadora o en el celular, **cuando** se abre el «?»
  de los mensajes, **entonces** dice que un mensaje mandado no se cambia ni se borra, igual en los
  dos, y ningún mensaje ofrece cambiarlo ni borrarlo.
- **E46** **Dado** los avisos 47 y 52 de personas distintas, **cuando** quien atiende marca el 52
  «Igual al 47», **entonces** el 52 muestra el estado del 47, el 47 dice que tiene uno unido y de
  quién, y el 52 deja de verse en «Todos» sin filtro.
- **E47** **Dado** E46, **cuando** el 47 pasa a «Resuelto», **entonces** los dos autores ven un
  número y, al abrir, «Resuelto» con su versión.
- **E48** **Dado** E46, **cuando** el autor del 52 abre su aviso, **entonces** ve el estado del 47 y
  los mensajes de quien atiende, y no el texto ni la captura del 47.
- **E49** **Dado** E46, **cuando** se quiere unir el 47 al 52, o un tercero al 52, **entonces** no
  se puede: se dice que se une al 47.
- **E50** **Dado** E46, **cuando** quien atiende toca «Separar» en el 52, **entonces** el 52 vuelve
  al estado que tenía antes de unirlo.
- **E51** **Dado** dos personas con el mismo aviso abierto, **cuando** una lo pasa a «En el plan» y
  la otra, sin haberlo visto, a «No se hace», **entonces** el segundo cambio no se guarda y esa
  persona ve «En el plan».
- **E52** **Dado** «Todos», **cuando** se filtra por «Algo anda mal», «Visto» y una persona,
  **entonces** quedan solo los avisos que cumplen las tres cosas.
- **E68** **Dado** «Todos» en el celular, **cuando** se abre, **entonces** se ven los tres números de
  arriba y no los filtros; **cuando** se abre «Otras cosas» de la pantalla y se filtra por «Visto»,
  **entonces** quedan solo esos, y los números siguen a la vista.
- **E53** **Dado** quien atiende, **cuando** intenta por fuera de la pantalla cambiar el texto de un
  aviso ajeno, **entonces** el servidor lo rechaza.

### Lo que se ve sin que llegue nada

- **E54** **Dado** dos avisos «Nuevo» y uno con un mensaje del autor sin abrir, **cuando** quien
  atiende mira Más, **entonces** junto a Mejoras y errores dice 3.
- **E69** **Dado** quien atiende, con 3 en «Todos» y un aviso suyo con una respuesta sin abrir,
  **cuando** abre Mejoras y errores, **entonces** «Mis avisos» dice 1, «Todos» dice 3 y la opción,
  en Más, dice 4; el número del menú junto a Más no cuenta esos 4.
- **E70** **Dado** un aviso propio unido al 47, que está «En el plan», **cuando** su autor mira «Mis
  avisos», **entonces** el aviso se ve «En el plan», con «Igual al 47».
- **E55** **Dado** ningún aviso nuevo ni cambiado, **cuando** se mira Más, **entonces** no hay
  número.
- **E56** **Dado** la aplicación abierta y sin usarse, **cuando** alguien contesta un aviso de esa
  persona, **entonces** la aplicación no le pide nada al servidor: el número aparece con su próximo
  pedido.

### El archivo y cuánto se guarda

- **E57** **Dado** tres avisos elegidos en «Todos», uno de ellos «Resuelto», **cuando** quien
  atiende los baja en un archivo, **entonces** el archivo trae los tres con su texto, capturas,
  fotos, pasos, versión y mensajes; dos quedan «En el plan» y el resuelto no cambia.
- **E58** **Dado** una persona sin el permiso, **cuando** pide el archivo por fuera de la pantalla,
  **entonces** el servidor no se lo da.
- **E59** **Dado** los días en 90 y un aviso «Resuelto» hace 91 días, **cuando** se lo abre,
  **entonces** tiene su texto, sus pasos y sus mensajes, y dice «Ya no se guardan la captura ni las
  fotos».
- **E60** **Dado** un aviso «Resuelto» hace 80 días, **cuando** se lo reabre y se lo vuelve a
  resolver 20 días después, **entonces** su captura se guarda 90 días más desde ahí.
- **E61** **Dado** quien tiene «Cambiar los ajustes», **cuando** pone el tope de fotos en 5,
  **entonces** el próximo aviso acepta hasta 5; con 11, no se guarda y se dice que va de 0 a 10.

### Quién hizo qué

- **E62** **Dado** un aviso mandado, pasado a «Visto», contestado y resuelto, **cuando** se mira
  Quién hizo qué, **entonces** figura cada acción con quién la hizo, sin el texto del aviso ni el
  de los mensajes.
- **E63** **Dado** un aviso escrito sin conexión, **cuando** sale y se mira Quién hizo qué,
  **entonces** figura con la marca de hecho sin conexión, la hora en que se escribió y la de llegada
  (15 · R12.1).
- **E64** **Dado** un error que nadie avisó, **cuando** se mira Quién hizo qué, **entonces** no
  figura.

### Sin la opción, y después de mandar

- **E65** **Dado** un dispositivo sin «Trabajar sin conexión» prendido y sin conexión, **cuando** se
  manda un aviso, **entonces** queda guardado en ese dispositivo con «Sin mandar» y sale solo al
  volver la conexión.
- **E66** **Dado** un aviso ya mandado, **cuando** su autor intenta por fuera de la pantalla
  cambiarle el texto o borrarlo, **entonces** el servidor lo rechaza y el aviso no cambia.
- **E67** **Dado** un aviso sin mandar guardado en un dispositivo sin «Trabajar sin conexión»,
  **cuando** alguien lee lo guardado sin entrar como quien lo escribió, **entonces** no puede leer
  el texto, la captura ni las fotos.

### El núcleo y las extensiones

- **E74** **Dado** «Mejoras y errores» con 4 avisos, **cuando** se desinstala y se vuelve a instalar, **entonces** están los 4 avisos, con sus estados y sus mensajes.
- **E75** **Dado** «Mejoras y errores» sin instalar, **cuando** se abre Más, **entonces** no está «Mejoras y errores».
