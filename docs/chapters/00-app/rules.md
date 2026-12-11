# 00 · La aplicación: reglas

Lo que vale en toda la aplicación, sea cual sea el módulo: el marco y el menú, el ojo, el foco y
«Otras cosas», los textos, la conexión, la versión nueva, el manual, las esperas, los formatos, los
errores y lo privado de su captura, el ambiente de pruebas, el modo claro y el oscuro con las
paletas, los colores con significado, lo que ve cada rol, la marca y la lista de atajos.

**Estado:** aprobado.

## 1. El marco y el menú

- **R1.1** **El menú tiene seis partes, en este orden: Vender · Caja · Catálogo · Depósito · Negocio ·
  Más,** con Más siempre al final. Caja es una parte propia porque es la pantalla de números que más
  se usa y la única de quien no administra. En el celular el menú de abajo tiene cinco partes como
  mucho, como piden las guías de los teléfonos: Caja va como pestaña de Vender, fija al lado de la
  pestaña Vender (Vender · Caja · Ventas del día · Presupuestos · Pedidos de clientes), y Cierres está
  dentro de Caja. Caja no va nunca a «Más» (R1.11), aunque no entren las demás pestañas: es la que más
  se usa después de vender. Quien puede abrir Caja y no Vender ve en el celular Caja como parte del
  menú de abajo, en el lugar de Vender: así no pasa de cinco partes y no pierde la pantalla que más
  usa.
  En la computadora va a la izquierda; en el celular, abajo. Dónde va el menú es la elección de la
  maqueta final (la 1.5).
- **R1.2** **Cada parte tiene sus pestañas** (el submenú): las vistas entre las que se pasa dentro de
  la parte. «Pestaña» nombra la vista, no su forma: el paso de una a otra puede ser una tira de
  pestañas, cajones u objetos, como lo elija el diseño. Lo fijo es que cada vista se ve con su nombre
  y su número de lo que hay para mirar (R1.9), en el orden de esta regla, y se elige de un toque (con
  «Atajos de teclado», también con ← y →: 21 · R2.2). Dos opciones no se llaman igual: si hace
  falta, llevan el nombre entero. Las pestañas de cada parte, en este orden:
  - Vender: Vender · Ventas del día · Presupuestos · Pedidos de clientes (10 · R1.1).
  - Catálogo: Productos · Listas · Duplicados · Ítems libres (07 · R11.1, 08 · R1.1, 10 · R2.9).
  - Depósito: Stock · Fallados · Para comprar · Pedidos a proveedores · Recibir · Conteos
    (09 · R1.1, 11 · R1.1, 16 · R1.1). Las dos opciones de pedidos llevan el nombre entero, «Pedidos
    de clientes» y «Pedidos a proveedores», para que no haya dos opciones que se llamen igual.
  - Caja: Caja · Cierres (14 · R1.1).
  - Negocio: Resumen · Ventas · Compras · Inventario · Gastos · Para el contador · Clientes ·
    Proveedores · Lo que no se vendió (14 · R1.1, R9.1; 13 · R1.1; 11 · R1.1; 10 · R19.4). Negocio es
    para los números del negocio y para las cuentas con clientes y proveedores.
  - Más: Procesos · Mejoras y errores · Usuarios · Configuración · Administración · Manual. Las
    anomalías no son una opción de Más: están dentro de Administración (Zócalo 06 · R9.2). Usuarios
    tiene sus pestañas: Usuarios · Roles · Quién hizo qué (la auditoría registra lo que hacen las
    personas; administrarlas y ver lo que hicieron no es parte del negocio). En el celular, Más es una
    sola lista, sin grupos, en este mismo orden. La tienda de extensiones (18) queda fuera de esta
    etapa, y con ella su opción en Más.

  Cada parte, pestaña u opción que pide un permiso la ve solo quien lo tiene (R1.8, R12.1).
- **R1.11** **En el celular y en la computadora, las pestañas que no entran en el ancho van a un «Más»
  al final de la tira** (la fila de las vistas, tenga la forma que tenga, R1.2): se ven las que entran
  enteras, en el orden de R1.2, y la última posición es «Más», que abre la lista de las que faltan, en
  el mismo orden. Si la pestaña abierta es una de las de «Más», la tira lo dice en «Más»: su nombre y,
  si las escondidas tienen algo que mirar, su número, separado por una raya fina. Si entran todas, no
  hay «Más». No cambia qué pestañas hay ni su orden: solo dónde se ven. La pestaña fija de una parte
  (Caja, en Vender, R1.1) siempre está en la tira: a «Más» van las otras.
- **R1.9** **Un número al lado de una parte o de una opción** dice cuánto hay ahí para mirar, y lo
  define el capítulo de esa opción:
  - las sugerencias pendientes en Duplicados (07 · R11.1);
  - los productos con stock bajo en Depósito (09 · R8.3);
  - las facturas vencidas en Negocio y en Proveedores (11 · R8.9);
  - las anomalías abiertas en Más, en Administración y en su opción Anomalías (Zócalo 06 · R9.5);
  - lo nuevo en Mejoras y errores (Zócalo 09 · R7);
  - lo que pide una IA conectada, que lleva a «Lo que pide la IA» (Zócalo 11 · R6.3).

  Lo ve solo quien puede abrir esa opción; sin nada, no hay número. **El número de Más cuenta solo lo
  que pide hacer algo:** las anomalías abiertas. Mejoras y errores tiene su propio número, en su
  opción dentro de Más, y no se suma al de Más. Llega con los pedidos que la aplicación ya hace, sin
  consultas propias (R4.3).
- **R1.10** **El menú de la persona** (en la computadora, siempre a la vista en el marco; en el
  celular, en Más) dice quién entró y con qué roles, y tiene «Avisar» (Zócalo 09 · R2.2) y «Salir».
  «Avisar» está en cualquier pantalla y no pide ningún permiso.
- **R1.7** El nombre de cada parte, opción y pestaña tiene que tener sentido para lo que abre. Dos
  pantallas van dentro de una misma parte u opción solo si tienen algo en común, y el nombre de esa
  parte u opción dice qué es eso en común.
- **R1.3** Lo que todavía no existe aparece con la marca «Pronto» y no se puede abrir, en el ambiente
  de pruebas y en producción: en el menú, en Más y dentro de las pantallas.
- **R1.8** Lo que la persona no puede usar por sus permisos no aparece en el menú, en Más ni en las
  pestañas (Zócalo 02 · R7.7).
- **R1.4** Al abrir la aplicación se abre siempre la primera opción del menú que exista y que la
  persona pueda usar (el manual no cuenta: se abre encima de lo demás). No se recuerda la última
  parte usada ni cómo quedó el menú.
- **R1.6** En la computadora, un botón minimiza el menú a solo sus íconos y lo vuelve a agrandar.
  Minimizado, cada ícono dice su nombre al pasar el mouse o al llegar con Tab (o con la marca,
  21 · R2.4). Cada vez que se abre la aplicación, el menú arranca agrandado (R1.4).
- **R1.5** La aplicación es una sola para la computadora y el celular: la misma funcionalidad, con
  otra disposición. Se adapta a cualquier tamaño de pantalla, o al menos a los más comunes.
- **R1.12** **Una sola acción principal por pantalla, la que más se destaca**, para que se vea de un
  vistazo qué se hace ahí. En una lista con una acción por renglón, se destaca solo la del primer
  renglón; las de los demás renglones, como cualquier otra acción. Por ejemplo, Para comprar en el
  celular (11). Lo que se abre encima (una hoja, un aviso) es otra pantalla y tiene la suya.
- **R1.13** **El ojo que oculta los importes,** como en las aplicaciones de los bancos: uno solo, en la
  barra de arriba, en la computadora y en el celular, que vale para todas las pantallas. Al tocarlo,
  los importes sensibles se ven como «$ ••••»; al tocarlo de nuevo, vuelven. Su nombre dice qué hace
  («Ocultar los importes» o «Mostrar los importes»), al pasar el mouse o al llegar con Tab.
  **Los importes sensibles** son: los costos y los márgenes (07, 08, 10), la ganancia (14), la caja y
  sus cierres (14), las ventas del día (10), la deuda con proveedores (11), las cuentas corrientes,
  con los saldos de los clientes (13), y todo «Cómo va el negocio» (14). **Se ven siempre,** con el ojo
  cerrado, los precios de venta y el total de la venta en curso, con su cobro, porque son lo que el
  cliente va a pagar, y todo importe que no está en esta lista. Cada capítulo cita esta regla; Vender
  no tiene un ojo propio (10 · R2.3).
- **R1.14** **Queda como lo dejó la persona, en ese dispositivo,** también al salir y al volver a
  entrar: no se vuelve a ocultar solo. Otro dispositivo, o otra persona en el mismo, tiene el suyo.
- **R1.15** **El ojo está siempre para quien entró,** con cualquier permiso: no depende de que la
  persona pueda ver algún importe sensible. El ojo no es un permiso: lo que un permiso no deja ver
  sigue sin verse, con el ojo abierto o cerrado.
  **Oculta solo la pantalla:** lo que se manda o se imprime (un PDF, un WhatsApp, «Bajar planilla»)
  sale completo, porque se manda a propósito.
- **R1.16** **Con «Atajos de teclado»,** el ojo tiene su tecla de arranque (21 · R3.5).

## 2. El foco y «Otras cosas»

Sin «Atajos de teclado», todo se hace con el mouse o con el dedo, y el teclado hace solo lo que hace
el navegador por defecto (R2.16). Con ese permiso, además, la navegación con las flechas, las letras
con Alt y las teclas de cada pantalla, que cada persona puede cambiar (capítulo 21).

- **R2.2** Al abrir una pantalla en la computadora, el cursor está en su caja de texto principal, si
  tiene una.
- **R2.12** En el celular el cursor nunca arranca en una caja de texto, para que no se abra el
  teclado solo.
- **R2.14** **«Otras cosas»** es el menú de las acciones de uso menos frecuente, que no están a la
  vista. Las de un renglón están en «Otras cosas» de ese renglón, al final de él. Las de una ficha o
  un panel que no es un renglón (la ficha de una persona, la de un producto), en «Otras cosas» de la
  ficha. Las que no son de un renglón ni de una ficha (un filtro, «Actualizar», dar de alta), en
  «Otras cosas» de la pantalla. Se abre tocándolo; con el teclado, como dice 21 · R2.8. Un menú
  «Otras cosas» con muchas acciones las ordena en grupos, cada uno con su título.
  **Una acción principal puede estar además a la vista:** una de las acciones principales de la
  pantalla o de la ficha que está en «Otras cosas» (dar de alta en una lista, ver el historial, bajar
  una planilla) puede verse además como botón, y los dos hacen lo mismo. Se ve menos que la acción
  principal (R1.12). El capítulo dice cuáles.
  **Un filtro puede estar además a la vista:** si es algo que se toca de una vez (un interruptor que se
  prende y se apaga, una marca con su nombre que se toca para elegirla), puede verse en la pantalla,
  además de en «Otras cosas», y los dos hacen lo mismo. Vale para todo filtro que un capítulo pone en
  «Otras cosas» de la pantalla.
  **«Otras cosas» de una ficha puede ser su dorso:** la ficha se da vuelta tocando «Otras cosas» y
  muestra atrás sus acciones, con las mismas reglas de R2.15; tocar afuera la vuelve al frente.
- **R2.15** **Adentro de «Otras cosas».** Se abre al lado de lo que lo abrió, y tocar afuera lo cierra
  sin hacer nada. Elegir una opción cierra «Otras cosas» y hace lo mismo que su botón, con sus mismas
  reglas: su permiso, si se apaga sin conexión y si pide confirmar. Las opciones van siempre en el
  mismo orden, las más usadas arriba.
- **R2.16** **Sin «Atajos de teclado», el teclado hace solo lo del navegador:** Tab y Mayús + Tab pasan
  de una cosa que se puede tocar a la otra, Enter y Espacio tocan el botón que tiene el cursor, Enter
  manda la búsqueda en la que se escribió (la búsqueda es un formulario) y Esc cierra lo que el
  navegador cierra solo. La aplicación no escucha ninguna otra tecla, y todo se puede hacer con el
  mouse o con el dedo. Así anda también el lector de códigos de mostrador, que escribe el código y
  aprieta Enter (Zócalo 03 · R9.9).

## 3. Los textos

- **R3.1** Cada texto de una pantalla tiene dos formas: la **corta**, que solo identifica, para quien
  ya sabe usarla, y la **larga**, que explica cómo funciona. La larga puede faltar donde alcanza con
  la corta (R3.4).
- **R3.2** **Los textos de las pantallas son cortos, en la computadora y en el celular:** a la vista va
  la corta, y cada pantalla destaca su tarea. Los textos que explican (las líneas que dicen para qué
  es un campo o por qué algo está ahí) van en una ayuda «?» o en un desplegable, al lado de lo que
  explican, y dicen lo mismo en los dos dispositivos. La «?» no lleva letra fija (21 · R3.1).
  La excepción es la entrada, que vende la aplicación (01 · R7.1).
- **R3.4** Lo que se explica solo no lleva ayuda.
- **R3.5** **Lo que una regla obliga a mostrar siempre se ve sin tocar nada,** corto: un aviso, un
  error, un estado, un bloqueo y su motivo. Si tiene más detalle, el detalle va en su ayuda.
- **R3.6** **Una lista vacía muestra su título y la acción** que la llena, si la tiene; por qué está
  vacía o cómo se llena va en su «?». Un capítulo puede pedir además una línea corta, como Mis avisos
  (Zócalo 09).
- **R3.7** **Los números que filtran** (las pastillas, cada una con su cantidad) **muestran solo los
  que tienen algo:** un filtro en 0 no se ve. El que está elegido se sigue viendo aunque quede en 0,
  hasta que se lo suelte. No vale para un selector, que muestra todas sus opciones, también las que
  están en 0 («Vencido 0»).
- **R3.3** Todo en castellano, con las palabras del negocio (el glosario) y el rol, no la persona.

## 4. La conexión

- **R4.1** Una luz de conexión dice uno de tres estados: «En línea · todo enviado», «Sin conexión · N
  por enviar» o «Enviando…». Se pone en rojo cuando algo lleva sin mandarse más horas que las que
  fija Administración, y dice que hay que buscar internet (Zócalo 08 · R10.3). En la computadora, en
  el menú se ve solo la luz, con el color de su estado; la tarjeta con el detalle (el estado en
  palabras, el indicador del vínculo con el celular, Zócalo 03 · R4.1, y lo que gasta la aplicación,
  Zócalo 03 · R4.5) aparece al tocarla, y sola mientras hay algo pendiente: sin conexión, algo por
  enviar, enviando, la luz en rojo o el vínculo con el celular caído después de haberse usado en la
  sesión (Zócalo 03 · R4.6). Cuando ya no queda nada de eso (todo enviado y el vínculo de vuelta), la
  tarjeta se vuelve a cerrar sola. Si alguien la cierra a mano mientras sigue algo pendiente o el
  vínculo sigue caído, queda cerrada hasta que cambie el estado (el de la luz o el del vínculo); con
  el estado nuevo, se abre sola si también es pendiente. «Desconectar» tocado a propósito en la
  computadora no la abre (Zócalo 03 · R4.6).
  En el celular va en la cabecera de cada pantalla (sin el logotipo ni la persona: la persona y
  «Salir» están en Más), al lado del indicador del vínculo, y **solo cuando no está todo en línea**:
  con todo enviado, ahí se ve solo el indicador del vínculo. Sin nada del vínculo que mostrar, la luz
  está sola, en su lugar.
- **R4.2** Al tocarla, muestra el detalle de lo que está por enviar: qué es, de cuándo y quién lo
  hizo (Zócalo 08 · R10.1). Cada persona ve solo lo suyo: lo que otra dejó sin mandar en ese
  dispositivo no se ve ni se manda con otra sesión (Zócalo 08 · R7.8).
- **R4.3** La luz no consulta nada por su cuenta: dice lo que muestran las respuestas del servidor y
  los avisos del navegador. Ningún temporizador consulta la red.
- **R4.4** Sin conexión, lo que no puede andar se pone gris y dice «Sin conexión»: se puede leer lo
  que ya estaba en pantalla, pero no tocar nada. Se pone gris solo lo que no anda: lo que una pantalla
  puede hacer sin conexión (por ejemplo, mandar un aviso en Mis avisos, Zócalo 09 · R1.6) sigue igual,
  sin gris. Solo quedan disponibles salir de la aplicación y avisar un error o pedir una mejora, que
  se guarda, ya tapado y cifrado, también en un dispositivo sin «Trabajar sin conexión», y sale al
  volver la conexión (Zócalo 09 · R4.1; Zócalo 09 · R4.5).
- **R4.5** Si el dispositivo tiene habilitado trabajar sin conexión, lo que la aplicación deja hacer
  sin conexión sigue andando (Zócalo 08 · R4.1); lo demás se pone gris. Qué anda sin conexión está en
  [qué necesita internet](../what-needs-internet.md).
- **R4.6** Cuando vuelve la conexión, lo gris vuelve a andar solo, sin recargar.

## 5. La versión nueva

- **R5.1** La aplicación se entera de una versión nueva por las respuestas del servidor, sin
  consultas propias.
- **R5.2** Si se acaba de abrir, se actualiza sola, antes de que se use. Lo mismo si se acaba de
  entrar y no hay nada a medio hacer (después de una sesión vencida, la misma persona puede volver a
  lo que tenía, y entonces avisa como en R5.3).
- **R5.3** Si se está usando, no se recarga sola: muestra «Hay una versión nueva» con «Actualizar» y
  una forma de cerrarlo sin actualizar.
- **R5.4** Cerrado el aviso, no vuelve a aparecer hasta la próxima vez que se abra la aplicación, que
  se actualiza sola.
- **R5.6** Si la aplicación pasa a segundo plano (otra pestaña, otra aplicación, la pantalla apagada)
  con una versión nueva esperando y nada a medio hacer, se actualiza sola, sin gastar datos de más y
  sin interrumpir a nadie.
- **R5.5** Si el servidor ya no entiende la versión que tiene el dispositivo, la aplicación se
  bloquea con «Hay que actualizar para seguir» y un solo botón: «Actualizar».

## 6. El manual

- **R6.1** Se abre desde la entrada («Ver el manual», 01 · R7.2) y desde Más → Manual, en la
  computadora y en el celular.
- **R6.2** Se abre sin haber entrado: no muestra datos del negocio.
- **R6.3** Arriba se elige el dispositivo: Computadora o Celular. Arranca en el que se está usando.
  Todo el manual (índice, capítulos, capturas) muestra solo lo del dispositivo elegido, salvo el paso
  de una tarea que se hace en el otro dispositivo (por ejemplo, entrar a la computadora con el
  celular): ese paso se muestra igual, con la captura del otro dispositivo y una aclaración de dónde
  se hace, para que la tarea no quede cortada.
- **R6.4** Tiene un capítulo por módulo, en el orden que se elija, que puede cambiar cuando se quiera;
  de arranque, el del menú, y después los módulos que no están en el menú, en el orden en que se
  programan. Los que todavía no están escritos dicen «pronto» y no se abren, también en producción.
  Entrar sin conexión se explica en «Entrar», donde lo busca quien no puede entrar; «Trabajar sin
  conexión» lleva ahí.
- **R6.5** Cada capítulo tiene texto simple, para quien usa la aplicación sin saber de informática,
  pasos y capturas de la aplicación de verdad: cada paso con su captura, porque la pantalla es lo que
  le da contexto a quien lee (un ícono solo no le dice nada). Cada tarea se titula con la pregunta que
  contesta, para orientar a quien lee: «¿Cómo se autoriza a un usuario?». Las capturas y los clips se
  sacan sin la cinta ni el cartel del ambiente de pruebas, y con datos de una cuenta de demostración.
  Lo que el manual señala en una captura se marca con un aro (en un botón o una opción de un menú con
  ícono, sobre el ícono; un interruptor, sobre él), y su nombre va al costado, unido al aro por una
  línea; el aro, la línea y el nombre van en un color propio del manual, fijo en las cuatro paletas,
  que no se confunda con los colores con significado ni con la acción de ninguna paleta (R11.10), para
  que no se confundan con la pantalla; se lee entero aunque salga de la captura. Un clip solo donde la
  funcionalidad es lo bastante grande para verla en video; es un video de la aplicación programada,
  arranca cuando se lo pide, sin sonido.
- **R6.6** Tiene un buscador: muestra lo encontrado del dispositivo elegido, con su capítulo, y lleva
  a esa parte.
- **R6.7** «Volver» lleva a donde se estaba (la entrada o la aplicación) y nombra esa pantalla
  («Volver a la entrada», «Volver a Usuarios»).
- **R6.8** Necesita internet y no se guarda en el dispositivo.
- **R6.9** En la lista de la izquierda, cada capítulo se abre y se cierra tocando su título, para que
  la lista no abrume; se pueden tener varios abiertos. Arranca abierto el de la tarea que se está
  leyendo (o el primero), y se abre solo el de una tarea que se abre desde el buscador. Los próximos
  capítulos, con «pronto», arrancan cerrados.
  Las tareas de la lista no llevan flecha: la única flecha es la de plegar el capítulo.
- **R6.10** El botón del último paso de una tarea lleva a la que sigue en el manual (la próxima del
  capítulo o, al terminarlo, la primera del que viene) y la nombra: «Siguiente: …». Dice «Terminado»
  solo en la última tarea del manual; en el celular, cierra la hoja. En la computadora, la lista de la
  izquierda acompaña: la tarea que se lee siempre se ve.

## 7. Las esperas y las búsquedas

- **R7.1** Lo que responde en menos de 300 ms no muestra ninguna espera.
- **R7.2** Pasados 300 ms, lo que se tocó muestra una marca de espera y no se puede volver a tocar.
- **R7.3** Pasado 1 segundo, se ve qué está haciendo y su avance, en toda la aplicación y en todo lo
  que venga. Lo que se puede medir (subir o leer un archivo) dice cuánto lleva y cuánto falta; lo que
  no (esperar al servidor), muestra que sigue trabajando. No tiene que ser una barra: la forma es la
  de la maqueta. Al terminar dice «Listo» un instante, salvo la espera de entrar: al llegar al marco
  no aparece nada.
- **R7.4** Toda búsqueda espera 150 ms sin que se tipee antes de buscar, y deja sin efecto la
  búsqueda anterior si todavía no había terminado.

## 8. Los números y los formatos

- **R8.1** Todo número calculado deja ver cómo se calculó, con los números de origen, desde la misma
  pantalla donde se muestra («Así se calcula»). La forma es la de la maqueta.
- **R8.2** **Los números** van con punto de miles y coma decimal, y los importes, con «$» delante:
  «$ 45.500». Cada clase de importe lleva sus decimales, igual en todas las pantallas:
  - Los precios, con los decimales del paso de redondeo de Administración (06 · R3.6).
  - Los costos, los importes de un comprobante de compra (11 · R6.3) y la cuenta de un número («Así
    se calcula», R8.1) llevan siempre centavos. Un costo de un producto nunca se redondea en
    pantalla.
  - Las deudas y los totales van en pesos enteros cuando el paso de redondeo es de $ 1 o más, y con
    los decimales del paso cuando es menor.
  - Dos se muestran siempre exactos, con los centavos que tengan: el total que se cobra (10) y la
    deuda con proveedores (11), que sale de comprobantes con centavos.
  - La excepción son las tablas de totales (los números del negocio, 14, y «Para el contador»): en
    pantalla van en pesos enteros, para que entren, y la planilla que se baja lleva los centavos.

  Un precio o una deuda que tiene más decimales de los que se muestran se redondea, la mitad para
  arriba, igual que las tablas de totales: nunca se cortan los decimales («$ 45.500,70» con pesos
  enteros se ve «$ 45.501»).
- **R8.3** Las cantidades van siempre con su unidad, abreviada igual en todas partes: «3 un.»,
  «1,5 kg», «2 m», «0,5 L».
- **R8.4** Las fechas y horas las pone el servidor y se muestran en la zona horaria del negocio, que se
  fija al instalar el sistema y es la misma para todos (Zócalo 06 · R5). **El día del negocio** sale de
  esa zona: es «hoy» para las ventas, el cierre de caja y todo lo que la aplicación cuenta por día.
- **R8.5** Cada persona elige en Configuración solo el formato de la hora (24 horas o a. m./p. m.);
  por omisión, 24 horas (Zócalo 04 · R3). La fecha no se elige. En las listas va corta, para que se lea
  de un vistazo: «hoy», «ayer» y, antes, el día y el mes con dos cifras («07/12»); si no es del año
  actual, también el año con dos cifras («28/11/25»). En las fichas, en las planillas que se bajan y en
  lo que se imprime va entera, dd/mm/aaaa, con dos cifras para el día y el mes y cuatro para el año
  («09/12/2026»).

## 9. Si algo falla, y lo privado

- **R9.1** Si algo de la aplicación falla sin que la persona pueda hacer nada, se muestra «Algo salió
  mal», con qué hacer para seguir y un botón para avisarlo.
- **R9.5** «Algo salió mal» tiene dos botones: «Avisar y seguir», que guarda el aviso y vuelve a lo
  que se estaba haciendo, y «Seguir sin avisar». Muestra un código del error y la hora, para nombrarlo
  si alguien pregunta.
- **R9.4** **El aviso lleva una captura de la pantalla y los últimos pasos** que se hicieron (qué se
  tocó y en qué pantalla), sin lo que se escribió y sin la sesión de la persona. **La captura de «Algo
  salió mal» y de un aviso** (Zócalo 09 · R3.1) tapa lo privado, siempre, y lo que se guarda y se manda
  es la captura ya tapada (Zócalo 09 · R3). Tapa todos los datos personales de la lista de 13 · R12.3,
  de clientes y de proveedores (la razón social incluida), sin dejar pasar ninguno, y además todo lo
  que pide un permiso para verse, tenga o no ese permiso quien manda la captura:
  - lo de «Ver costos»: los importes (costos, y los precios que dejan sacarlos, como los de los
    márgenes rápidos), los márgenes y los proveedores;
  - la ganancia («Ver la ganancia»);
  - la deuda con proveedores («Ver la deuda con proveedores»);
  - los cierres de caja («Ver los cierres de caja»);
  - los datos de clientes, con su saldo («Ver clientes»).

  El aviso se guarda cifrado en el dispositivo hasta que se manda, también en uno sin «Trabajar sin
  conexión» (Zócalo 09 · R4). Si antes se toca «Salir» o vence la sesión, no se borra: queda guardado
  y sale cuando esa persona vuelve a entrar en ese dispositivo; otra persona que entre ahí no lo ve ni
  lo manda (Zócalo 09 · R4.3).
- **R9.2** El aviso va a Mejoras y errores (Zócalo 09): «Avisar y seguir» entra como un aviso «Algo
  anda mal» de quien lo tocó, con el código del error, y es el único que no pide texto
  (Zócalo 09 · R2.9); «Seguir sin avisar» manda solo el código, la hora, la pantalla y la versión, sin
  decir quién fue (Zócalo 09 · R5.1). Un error en la entrada, sin sesión, queda guardado y sale cuando
  alguien entra en ese dispositivo (Zócalo 09 · R4.4).
- **R9.3** Lo que se estaba haciendo no se pierde por el error: lo que se estaba cargando, por
  ejemplo, sigue ahí al volver.

## 10. El ambiente de pruebas

- **R10.1** En el ambiente de pruebas, toda pantalla tiene fija una cinta de obra amarilla y negra y
  el cartel «Ambiente de prueba · nada de esto es real». Producción no tiene nada de eso.
- **R10.2** La cinta y el cartel no siguen el lenguaje visual: son iguales sea cual sea el diseño de
  las pantallas.

## 11. El modo claro y el modo oscuro, las paletas y los colores con significado

- **R11.1** **La aplicación tiene un modo claro y un modo oscuro,** en la computadora y en el celular,
  con la misma funcionalidad, la misma disposición y los mismos textos: cambia solo el color. **Cada
  paleta de colores** (Zócalo 04 · R11) **tiene su modo claro y su modo oscuro.**
- **R11.2** **Se cambia con un botón de sol y luna, siempre a la vista:** en la computadora, en el menú
  lateral, también con el menú minimizado (R1.6); en el celular, en la cabecera de cada pantalla; en
  la entrada (01 · R7.3), en un rincón. Un toque pasa al otro modo. Su nombre dice a qué modo lleva, al
  pasar el mouse o al llegar con Tab. Con «Atajos de teclado», en la computadora lo cambia también
  Alt O desde cualquier pantalla, menos la entrada (21 · R3.5, R1.5).
- **R11.3** **Arranca como esté el dispositivo:** con el sistema en oscuro, oscuro; en claro, claro.
  Mientras nadie tocó el botón en ese dispositivo, sigue lo que diga el sistema.
- **R11.4** **Una vez que se lo toca, el dispositivo recuerda la elección,** y lo que diga el sistema
  ya no la cambia. Es del dispositivo, no de la persona: vale para cualquiera que entre en él y
  también en la entrada, antes de saber quién es, y no cambia otro dispositivo de la misma persona. Se
  guarda en el dispositivo: no pasa por el servidor, no va a Quién hizo qué y no se espeja al
  dispositivo vinculado (Zócalo 03 · R6), igual que la paleta (Zócalo 04 · R11.3). No se elige en
  Configuración: se cambia a cada rato, y por eso va con el sol y la luna, siempre a la vista. Si el
  dispositivo no puede guardarla (una ventana privada, los datos bloqueados), vale mientras la
  aplicación esté abierta, sin error.
- **R11.5** **Cambiar de modo es una transición suave:** la pantalla pasa de un modo al otro con un
  fundido, sin recargar y sin perder lo que se estaba haciendo. Con las animaciones apagadas o el
  sistema pidiendo no animar, cambia en el acto (Zócalo 04 · R2.2; Zócalo 04 · R2.3).
- **R11.6** **Todo lo que tiene color tiene su versión oscura, con el mismo significado:** los colores
  con significado (R11.10), las señales (lo urgente, el error, lo que salió bien, la luz de conexión,
  el indicador del vínculo) y la acción principal (R1.12) se reconocen igual en los dos modos y se
  distinguen entre sí, y todo texto se lee igual de bien. La cinta y el cartel del ambiente de pruebas
  son iguales en los dos modos (R10.2).
- **R11.7** **Para volver a como está el dispositivo** después de haber tocado el sol y la luna, en
  Configuración (Zócalo 04 · R1.11) «Volver a como viene» también deja el modo siguiendo al sistema
  (R11.3). Es la única forma: el botón solo pasa de un modo al otro.
- **R11.8** **Lo impreso sale siempre en claro y con colores neutros:** todo lo que se imprime o se
  baja para imprimir, esté como esté la pantalla y sea cual sea la paleta. Sale igual con todas: no
  lleva los colores de la paleta elegida.
- **R11.9** **El modo y la paleta se eligen por separado:** el sol y la luna cambian el modo y dejan la
  paleta; «Colores», en Configuración (Zócalo 04 · R11), cambia la paleta y deja el modo. Cualquier
  paleta va con cualquier modo, y los dos se recuerdan en el dispositivo cada uno por su lado.
- **R11.10** **Los colores con significado se reconocen en todas las paletas,** en los dos modos:
  - **Cada medio de pago tiene siempre su color** (efectivo, transferencia, tarjeta y cuenta
    corriente). El tono puede variar de una paleta a otra, pero un medio de pago nunca se confunde
    con otro ni con la acción principal (R1.12).
  - **Las señales de bien, aviso y mal se leen como tales** en cualquier paleta, y no se confunden
    con la acción principal ni entre sí.
- **R11.11** **El texto se lee igual de bien en todas las paletas, en los dos modos:** todo texto,
  salvo el de un botón apagado, tiene un contraste de 4,5:1 o más contra lo que tiene detrás (el
  fondo, la tarjeta, la acción, una señal o su fondo suave).
- **R11.12** **Dos colores con significado no se confunden por un número:** cada medio de pago y cada
  señal están a una distancia de color (ΔE de 1976) de 20 o más entre sí y de la acción principal, en
  las cuatro paletas y los dos modos.
- **R11.13** **El color de error deja leer la letra blanca encima:** en las cuatro paletas y los dos
  modos, el botón de borrar y todo lo que lleva letra blanca sobre el color de error llega a 4,5:1 de
  contraste; por eso ese color es más oscuro que el de la maqueta de origen. Lo mismo vale para el
  número de la pestaña elegida, que va sin fondo propio para leerse sobre la píldora.

## 12. Lo que ve cada rol

- **R12.1** **Este capítulo lo tiene cualquiera,** entero: el marco, el menú, el ojo, el foco y «Otras
  cosas», los textos, la conexión, la versión nueva, el manual, las esperas, los formatos y «Algo
  salió mal». Las partes, las pestañas y las opciones de R1.2 que da uno de los permisos de 02 · R9.2
  las ve solo quien lo tiene; para quien no, no aparecen, en el menú, en Más, en las pestañas ni dentro
  de las pantallas: sin hueco y sin «Pronto», y las demás conservan su orden. «Pronto» (R1.3) queda
  solo para lo que todavía no existe.
- **R12.2** **Quien no tiene «Atajos de teclado»** (02 · R9.2) hace todo con el mouse o con el dedo, y
  el teclado hace solo lo del navegador (R2.16): no hay marca, ni letras con Alt, ni teclas propias de
  las pantallas. Todo lo del teclado está en el
  [capítulo 21](../21-keyboard-shortcuts/rules.md), y cada capítulo dice los atajos de arranque de sus
  pantallas (21 · R4.1), que valen para quien tiene el permiso.
- **R12.5** **Quien no tiene «Trabajar sin conexión»** (02 · R9.2) no guarda nada del negocio en el
  dispositivo: al cortarse internet, lo que necesita conexión se pone gris con «Sin conexión» (R4.4) y
  lo que se estaba armando (un formulario a medio llenar) sigue en la pantalla, sin guardarse en el
  dispositivo, hasta que vuelve la conexión o se cierra la aplicación. Su luz de conexión no tiene lo
  pendiente (R4.1). Avisar un error o pedir una mejora se guarda igual (R4.4).

## 13. La marca

- **R13.1** **El nombre es «Ferrebress».** Es el de la aplicación instalada y el que dicen los textos
  que nombran a la aplicación (Zócalo 04 · R4.5).
- **R13.2** **El logo oficial es la F de cintas,** con sus versiones para fondo claro y oscuro, la F
  sola y la de una tinta, en `docs/design/common/brand/`. Va a color en todas partes, y sus colores son
  fijos: no cambian con la paleta ni con el modo.
- **R13.3** **En el ambiente de pruebas,** la aplicación instalada se llama «Ferrebress pruebas»
  (Zócalo 04 · R4.7).
- **R13.4** **Las paletas son las cuatro de «Colores»** (Zócalo 04 · R11): la marca no suma paletas
  propias.

## 14. Los atajos de teclado

- **R14.1** **La lista de Configuración → Atajos de teclado agrupa cada acción por dónde está:** las que
  valen en toda la aplicación, en «En toda la aplicación»; las de una pantalla del menú, con el título
  «Parte · Pantalla»; las de una pestaña de Más, con «Más · <pestaña>»; y las de una pantalla que no
  está en el menú (un aviso del marco, una hoja suelta), al final, en «Otras pantallas».
- **R14.2** **Esc mientras la lista espera la tecla nueva** deja la acción como estaba y avisa «Esa
  tecla es para moverse», como cualquier otra tecla de moverse.
- **R14.3** **Una acción sin tecla dice «Sin tecla»,** en la lista y en las ayudas que nombran su
  tecla. Sin teclado (sin «Atajos de teclado» o en el celular), la marca de la tecla en una ayuda no
  dice nada.

## Escenarios

### El marco y el menú

- **E01** **Dado** que la aplicación se abre, **cuando** carga, **entonces** muestra el menú de R1.1:
  Vender · Caja · Catálogo · Depósito · Negocio · Más en la computadora, y en el celular las cinco
  partes de abajo, con Caja como pestaña de Vender, y abre la primera opción que exista.

- **E01b** **Dado** una persona que puede usar todo, **cuando** abre cada parte, **entonces** ve sus
  pestañas en el orden de R1.2: en Vender, Vender · Ventas del día · Presupuestos · Pedidos de
  clientes; en Depósito, Stock · Fallados · Para comprar · Pedidos a proveedores · Recibir · Conteos;
  y en Más, Procesos · Mejoras y errores · Usuarios · Configuración · Administración · Manual.

- **E01c** **Dado** tres sugerencias de duplicados pendientes y ningún producto con stock bajo,
  **cuando** mira el menú quien puede abrir Duplicados, **entonces** «Duplicados» lleva un 3 y
  Depósito no lleva número; quien no puede abrir Duplicados no ve la opción ni el número.

- **E01d** **Dado** cualquier pantalla, **cuando** se abre el menú de la persona, **entonces** están
  «Avisar» y «Salir», tenga los permisos que tenga.
- **E02** **Dado** el menú, **cuando** se mira una opción que todavía no existe, **entonces** dice
  «Pronto» y al tocarla no pasa nada.
- **E02b** **Dado** el menú en producción, **cuando** se lo mira, **entonces** está igual que en el
  ambiente de pruebas: también lo que todavía no existe, con «Pronto».
- **E03** **Dado** que se usó la aplicación en otra parte y se la cerró, **cuando** se la vuelve a
  abrir, **entonces** abre la primera opción del menú, no la última usada.
- **E03b** **Dado** el menú agrandado en la computadora, **cuando** se toca el botón de minimizar,
  **entonces** el menú queda con solo sus íconos, cada uno dice su nombre al pasar el mouse, y al
  tocar el botón otra vez vuelve a agrandarse; al volver a abrir la aplicación, arranca agrandado.

- **E57** **Dado** Negocio en un celular de 390 px, donde no entran sus nueve pestañas, **cuando** se
  abre, **entonces** la tira muestra las primeras que entran enteras y al final «Más»; al tocar «Más»
  se ven las que faltan, en el orden de R1.2, y al elegir una se abre y «Más» queda marcado.

- **E58** **Dado** una parte cuyas pestañas entran todas en el ancho, **cuando** se la abre en el
  celular, **entonces** no hay «Más» en la tira.

- **E59** **Dado** quien puede revisar las anomalías y atender mejoras y errores, con 2 anomalías
  abiertas y 3 avisos nuevos, **cuando** mira el menú, **entonces** Más lleva un 2; al abrir Más,
  Administración lleva un 2 y Mejoras y errores, un 3.

- **E60** **Dado** Para comprar en el celular, con una acción en cada renglón, **cuando** se la mira,
  **entonces** se destaca solo la del primer renglón, y ninguna otra acción de la pantalla se destaca
  como ella.

- **E61** **Dado** Vender en un celular de 390 px, donde no entran todas sus pestañas, **cuando** se
  abre, **entonces** la tira muestra Vender y Caja, una al lado de la otra, y lo que no entra de las
  demás va a «Más»; Caja no está nunca en «Más».

- **E04** **Dado** una pantalla de 1366 px, una de 1920 px, una de 390 px y una de 768 px de ancho,
  **cuando** se abre la aplicación en cada una, **entonces** todo se ve entero, sin desplazarse hacia
  el costado.

- **E63** **Dado** un diseño en el que las vistas de una parte son cajones en lugar de pestañas,
  **cuando** se abre Negocio, **entonces** cada cajón muestra su nombre y su número de lo que hay para
  mirar, en el orden de R1.2, y se pasa de uno a otro tocándolo; con «Atajos de teclado», también con
  ← y →, como entre pestañas.

- **E133** **Dado** una persona que puede abrir Caja y no Vender, **cuando** abre la aplicación en el
  celular, **entonces** el menú de abajo empieza con Caja, en el lugar de Vender, con sus pestañas, y
  no tiene Vender.

### El ojo

- **E99** **Dado** una persona que puede ver importes sensibles, **cuando** toca el ojo de la barra de
  arriba, **entonces** en todas las pantallas esos importes se ven como «$ ••••» y los demás siguen a
  la vista; **cuando** lo toca de nuevo, vuelven.
- **E100** **Dado** los importes ocultos, **cuando** la persona sale y vuelve a entrar en ese
  dispositivo, **entonces** siguen ocultos; **y dado** que los dejó a la vista, siguen a la vista.
- **E101** **Dado** los importes ocultos en la computadora, **cuando** la misma persona entra en su
  celular, **entonces** ahí se ven como los dejó en el celular.
- **E102** **Dado** una persona con sesión y con cualquier permiso, **cuando** mira la barra de
  arriba, **entonces** está el ojo (R1.15).
- **E103** **Dado** el ojo abierto y una persona sin el permiso de ver un importe, **cuando** abre la
  pantalla que lo tiene, **entonces** ese importe sigue sin verse.
- **E104** **Dado** los importes ocultos, **cuando** la persona baja una planilla o manda un PDF con
  importes sensibles, **entonces** salen completos, sin «$ ••••».
- **E128** **Dado** una persona con «Ver costos» y «Ver la ganancia» y el ojo cerrado, **cuando** mira
  la ficha de un producto, **entonces** el costo y el margen se ven como «$ ••••» y el precio de venta
  se ve; **y cuando** abre Negocio → Resumen, la ganancia y las ventas también se ven como «$ ••••».
- **E129** **Dado** el ojo cerrado y una venta en curso de $ 45.500, **cuando** se cobra, **entonces**
  los precios de los renglones, el total y el cobro se ven; el costo y el margen de cada renglón, no.
- **E130** **Dado** el ojo cerrado, **cuando** se abre la caja, la ficha de un cliente o Negocio →
  Proveedores, **entonces** lo esperado, los cierres, el saldo del cliente y la deuda con los
  proveedores se ven como «$ ••••».
- **E131** **Dado** una persona con solo el rol Vendedor, que ve las ventas del día (02 · R8.2),
  **cuando** mira la barra de arriba, **entonces** está el ojo.

### El foco y «Otras cosas»

- **E05** **Dado** una pantalla con una caja principal en la computadora, **cuando** se abre,
  **entonces** el cursor está en esa caja.
- **E17** **Dado** el celular, **cuando** se abre cualquier pantalla, **entonces** ninguna caja tiene
  el cursor y el teclado del celular no se abre solo.
- **E12g** **Dado** un renglón con «Otras cosas», **cuando** se lo toca, **entonces** se abre al lado
  del renglón; **cuando** se toca afuera, se cierra sin hacer nada; **y cuando** se elige una opción,
  se hace lo mismo que con su botón y se cierra.
- **E64** **Dado** una pantalla con un filtro en «Otras cosas» que además está a la vista como un
  interruptor, **cuando** se lo prende con un toque, **entonces** la lista se filtra igual que al
  elegirlo en «Otras cosas», y «Otras cosas» lo muestra prendido.
- **E65** **Dado** una ficha cuyo «Otras cosas» es su dorso, **cuando** se toca «Otras cosas»,
  **entonces** la ficha se da vuelta y muestra sus acciones; **cuando** se toca afuera, vuelve a
  mostrar el frente.
- **E89** **Dado** una pantalla con una acción principal de «Otras cosas» que su capítulo pone a la
  vista (como «Nuevo rol» en Roles), **cuando** se la mira, **entonces** se ve como botón, menos
  destacado que la acción principal; **y cuando** se la toca o se la elige en «Otras cosas», hace lo
  mismo.
- **E98** **Dado** una persona sin «Atajos de teclado», **cuando** usa cualquier pantalla de la
  computadora solo con el mouse, **entonces** puede hacer todo lo que la pantalla ofrece; **y cuando**
  aprieta las flechas o Alt con una letra, **entonces** la aplicación no hace nada.

### Los textos

- **E18** **Dado** un mismo campo que no se explica solo, **cuando** se lo ve en la computadora y en el
  celular, **entonces** en los dos se ve el texto corto y, al lado, su ayuda «?», sin letra fija; al
  abrirla, dice el texto largo, igual en los dos.
- **E62** **Dado** una pantalla cuyo contenido se explica solo, **cuando** se la mira, **entonces** no
  lleva ayuda ni texto que explique.
- **E19** **Dado** la computadora con la ventana angosta, **cuando** el ancho baja del corte de la
  disposición, **entonces** a la vista siguen los textos cortos y las ayudas dicen lo mismo que con la
  ventana ancha.
- **E67** **Dado** algo que una regla obliga a mostrar siempre (un aviso, un error, un bloqueo con su
  motivo), **cuando** se mira la pantalla, **entonces** se ve sin tocar nada, en pocas palabras, y el
  detalle, si lo tiene, está en su ayuda.
- **E78** **Dado** una lista vacía, **cuando** se la mira, **entonces** se ven su título y la acción que
  la llena, y la explicación está en su «?», no a la vista.
- **E79** **Dado** una pantalla con filtros con número («Atrasados 2», «Esperan mercadería 0»),
  **cuando** se la mira, **entonces** se ve solo «Atrasados 2»; **y dado** «Atrasados» elegido,
  **cuando** queda en 0, **entonces** se sigue viendo hasta que se lo suelte.

### La conexión

- **E20** **Dado** que el servidor contesta, **cuando** no hay nada por enviar, **entonces** en el menú
  de la computadora se ve solo la luz, sin la tarjeta; al tocarla, la tarjeta dice «En línea · todo
  enviado», con el indicador del vínculo; en el celular la luz no se ve, y en su lugar está el
  indicador del vínculo.
- **E68** **Dado** la computadora con la tarjeta de la conexión cerrada, **cuando** se corta la red y
  queda algo por enviar, **entonces** la tarjeta aparece sola en el menú con «Sin conexión · N por
  enviar»; **cuando** vuelve la conexión y se envía todo, **entonces** se cierra y queda solo la luz.
- **E80** **Dado** la tarjeta abierta sola con «Sin conexión · 2 por enviar», **cuando** se la cierra a
  mano, **entonces** queda cerrada mientras siga sin conexión, aunque se sume algo por enviar;
  **cuando** vuelve la conexión y pasa a «Enviando…», **entonces** se abre sola de nuevo.
- **E21** **Dado** que el navegador avisa que se cortó la red, **cuando** se mira la luz, **entonces**
  dice «Sin conexión» y cuántas cosas hay por enviar.
- **E22** **Dado** cosas por enviar, **cuando** se toca la luz, **entonces** muestra cada una: qué es,
  de cuándo y quién la hizo.
- **E22b** **Dado** algo sin mandar desde hace más horas que las que fija Administración, **cuando** se
  mira la luz, **entonces** está en rojo y dice que hay que buscar internet; se puede seguir trabajando
  (Zócalo 08 · R10.3).
- **E23** **Dado** la aplicación abierta sin usarse, **cuando** pasa cualquier tiempo, **entonces** no
  hace ningún pedido al servidor. Las excepciones, con lo que gasta cada una de los datos del celular,
  están anotadas aparte (las mantiene el diseño técnico); hoy, la entrada a la vista, que renueva lo
  que necesita para entrar con Google (01 · R2.1), y la computadora, que espera su código.
- **E24** **Dado** un dispositivo sin trabajo sin conexión, **cuando** se corta la conexión,
  **entonces** la pantalla se pone gris, dice «Sin conexión», lo que ya estaba se sigue leyendo y solo
  deja salir y mandar un aviso, que queda guardado hasta que vuelve la conexión.
- **E25** **Dado** un dispositivo con trabajo sin conexión, **cuando** se corta la conexión,
  **entonces** lo que la aplicación deja hacer sin conexión sigue andando y lo demás se pone gris.
- **E26** **Dado** la pantalla gris por falta de conexión, **cuando** vuelve la conexión, **entonces**
  vuelve a andar sola, sin recargar y sin perder lo que había.

### La versión nueva

- **E27** **Dado** una versión nueva publicada, **cuando** la aplicación se abre y el servidor lo dice,
  **entonces** se actualiza sola antes de que se use.
- **E28** **Dado** la aplicación en uso, **cuando** el servidor dice que hay una versión nueva,
  **entonces** aparece «Hay una versión nueva» con «Actualizar» y una forma de cerrarlo, y la
  aplicación no se recarga sola.
- **E29** **Dado** el aviso de versión nueva, **cuando** se lo cierra, **entonces** desaparece y no
  vuelve hasta la próxima vez que se abra la aplicación.
- **E30** **Dado** el aviso, **cuando** se toca «Actualizar», **entonces** la aplicación se actualiza y
  vuelve a la misma parte.
- **E30b** **Dado** una versión nueva esperando y nada a medio hacer, **cuando** la aplicación pasa a
  segundo plano, **entonces** se actualiza sola y, al volver, ya está en la versión nueva, en la misma
  parte.
- **E30c** **Dado** una versión nueva esperando y un formulario a medio llenar, **cuando** la
  aplicación pasa a segundo plano, **entonces** no se actualiza.
- **E31** **Dado** una versión que el servidor ya no entiende, **cuando** la aplicación le hace un
  pedido, **entonces** se bloquea con «Hay que actualizar para seguir» y solo deja tocar «Actualizar».

### El manual

- **E32** **Dado** la entrada, en la computadora o en el celular, **cuando** se toca «Ver el manual»,
  **entonces** se abre el manual sin haber entrado.
- **E33** **Dado** la aplicación, **cuando** se elige Más → Manual, **entonces** se abre el manual.
- **E34** **Dado** el manual abierto en el celular, **cuando** se mira el selector, **entonces** está
  elegido Celular, y todo lo que se ve es del celular; al elegir Computadora, todo cambia a lo de la
  computadora.
- **E35** **Dado** el índice, en el ambiente de pruebas o en producción, **cuando** se lo mira,
  **entonces** están todos los capítulos en el orden elegido; los que no están escritos dicen «pronto»
  y no se abren.
- **E36** **Dado** el buscador, **cuando** se escribe «huella», **entonces** muestra lo encontrado del
  dispositivo elegido, con su capítulo, y al elegir un resultado lleva a esa parte.
- **E37** **Dado** el manual abierto desde la aplicación, **cuando** se toca «Volver», **entonces**
  vuelve a la aplicación, donde estaba; abierto desde la entrada, vuelve a la entrada.
- **E38** **Dado** un clip en un capítulo, **cuando** se abre el capítulo, **entonces** el clip está
  quieto y sin sonido hasta que se lo pide.
- **E39** **Dado** un dispositivo con trabajo sin conexión, **cuando** se mira qué guardó, **entonces**
  nada del manual ocupa lugar.

### Las esperas y las búsquedas

- **E40** **Dado** algo que responde en 100 ms, **cuando** se lo toca, **entonces** no aparece ninguna
  espera.
- **E41** **Dado** algo que tarda 1 segundo, **cuando** se lo toca, **entonces** pasados 300 ms aparece
  la marca de espera y no se lo puede tocar de nuevo hasta que termina.
- **E42** **Dado** algo que tarda 5 segundos, **cuando** se lo toca, **entonces** pasado 1 segundo se
  ve qué está haciendo y su avance.
- **E56** **Dado** una entrada con la huella que tardó más de 1 segundo, **cuando** se llega al marco,
  **entonces** no aparece el avance ni «Listo».
- **E43** **Dado** una búsqueda, **cuando** se tipea «mapa» de corrido, **entonces** se busca una sola
  vez, 150 ms después de la última letra.
- **E44** **Dado** una búsqueda en curso, **cuando** se sigue tipeando, **entonces** la búsqueda
  anterior se deja sin efecto y se muestra solo el resultado de la última.

### Los formatos

- **E45** **Dado** un importe de 45500, **cuando** se lo muestra, **entonces** dice «$ 45.500»; con el
  paso de redondeo «sin redondeo», un precio de 45500 dice «$ 45.500,00».

- **E46** **Dado** una cantidad de 1,5 kg, **cuando** se la muestra, **entonces** dice «1,5 kg», igual
  en todas las pantallas, y 3 unidades dicen «3 un.».

- **E47** **Dado** dos personas, una con formato de 24 horas y otra con a. m./p. m., **cuando** miran
  la misma acción en Quién hizo qué, **entonces** las dos ven la misma hora del negocio, cada una en
  su formato, y «hoy» es el mismo día para las dos.
- **E48** **Dado** un número calculado, **cuando** se lo mira, **entonces** se puede ver cómo se
  calculó desde la misma pantalla.
- **E66** **Dado** un dato del 9 de diciembre de 2026, **cuando** se lo mira en su ficha, en la
  planilla que se baja o impreso, **entonces** la fecha dice «09/12/2026», sea cual sea el formato de
  la hora que eligió la persona.
- **E87** **Dado** hoy 9 de diciembre de 2026 y una lista con renglones de hoy, de ayer y del 7 de
  diciembre, **cuando** se la mira, **entonces** las fechas dicen «hoy», «ayer» y «07/12»; una del 28
  de noviembre de 2025 dice «28/11/25».

- **E88** **Dado** un comprobante de compra con un neto de $ 12.345,60, **cuando** se lo mira,
  **entonces** el neto dice «$ 12.345,60», sea cual sea el paso de redondeo; la deuda con ese
  proveedor dice «$ 12.345,60».

- **E90** **Dado** el paso de redondeo de $ 1.000 y un cliente que debe 45500, **cuando** se mira su
  deuda, **entonces** dice «$ 45.500»; **dado** el paso de $ 0,05 y una deuda de 1201,35, dice
  «$ 1.201,35»; **y dado** un total a cobrar de 1201,37 con cualquier paso, dice «$ 1.201,37».

- **E132** **Dado** el paso de redondeo de $ 1.000 y un cliente que debe 45500,70 (un pago parcial con
  centavos), **cuando** se mira su deuda, **entonces** dice «$ 45.501»; **y dado** el paso de $ 0,10 y
  un precio de 1201,45, dice «$ 1.201,5» (R8.2).

### Si algo falla

- **E49** **Dado** un error que la persona no puede resolver, **cuando** pasa, **entonces** se muestra
  «Algo salió mal», con qué hacer para seguir y un botón para avisarlo.
- **E50** **Dado** «Algo salió mal», **cuando** se toca «Avisar y seguir», **entonces** el aviso queda
  en Mejoras y errores como «Algo anda mal», de quien lo tocó, con el código, la captura tapada y los
  últimos pasos, sin haber escrito nada (Zócalo 09 · R2.9), y la persona vuelve a lo que estaba
  haciendo.
- **E50b** **Dado** un aviso de «Algo salió mal» guardado sin mandar, **cuando** se toca «Salir» y
  después entra otra persona en ese dispositivo, **entonces** el aviso sigue guardado, la otra persona
  no lo ve ni lo manda, y sale cuando vuelve a entrar quien lo hizo.

### Lo privado en la captura de un aviso

- **E121** **Dado** una persona con «Ver costos» mirando la ficha de un producto con su costo y su
  margen, **cuando** toca «Avisar», **entonces** la captura que ve tiene tapados el costo, el margen,
  el proveedor y los precios que dejan sacarlos.
- **E122** **Dado** una pantalla con el nombre, el teléfono, el CUIT, el DNI, la razón social, el
  domicilio, el correo, la nota y el saldo de un cliente, **cuando** se toca «Avisar», **entonces** la
  captura que se ve los tiene tapados a todos.
- **E123** **Dado** quien tiene «Ver la ganancia» mirando Negocio → Resumen, con la ganancia y la
  deuda con proveedores, **cuando** toca «Avisar», **entonces** la captura las tiene tapadas.
- **E124** **Dado** quien tiene «Ver los cierres de caja» mirando un cierre, **cuando** algo sale mal y
  se ve «Algo salió mal», **entonces** la captura tiene tapados los importes del cierre.

### El ambiente de pruebas

- **E51** **Dado** el ambiente de pruebas, **cuando** se abre cualquier pantalla, **entonces** se ven
  la cinta de obra amarilla y negra fija y el cartel «Ambiente de prueba · nada de esto es real».
- **E52** **Dado** producción, **cuando** se abre cualquier pantalla, **entonces** no hay cinta ni
  cartel.

### El modo claro y el modo oscuro, las paletas y los colores con significado

- **E69** **Dado** un dispositivo con el sistema en oscuro y en el que nunca se tocó el sol y la luna,
  **cuando** se abre la aplicación, en la entrada o ya adentro, **entonces** está en modo oscuro; con
  el sistema en claro, en modo claro.
- **E70** **Dado** la computadora en modo claro, con un formulario a medio llenar, **cuando** se toca el
  sol y la luna del menú lateral, **entonces** la pantalla pasa al modo oscuro con un fundido, sin
  recargar, el formulario sigue igual y no se pide nada al servidor.
- **E71** **Dado** cualquier pantalla, **cuando** se la mira, **entonces** el sol y la luna está a la
  vista: en la computadora, en el menú lateral, también minimizado; en el celular, en la cabecera; en
  la entrada, en un rincón.
- **E72** **Dado** un dispositivo con el sistema en oscuro en el que se eligió el modo claro,
  **cuando** se cierra la aplicación y se la vuelve a abrir, **entonces** arranca en claro; **y
  cuando** la persona sale y entra otra en ese dispositivo, sigue en claro, también en la entrada.
- **E73** **Dado** la computadora y el celular vinculados, en espejo y los dos en claro, **cuando** se
  pasa la computadora a oscuro, **entonces** el celular sigue en claro.
- **E74** **Dado** las animaciones apagadas, o el sistema pidiendo no animar, **cuando** se toca el sol
  y la luna, **entonces** el modo cambia en el acto, sin fundido.
- **E75** **Dado** Cobrar con los cuatro medios de pago, un aviso urgente, un error y la acción
  principal, **cuando** se pasa al modo oscuro, **entonces** cada medio de pago, cada señal y la acción
  principal se reconocen como en claro y se distinguen entre sí, y todos los textos se leen.
- **E76** **Dado** el ambiente de pruebas en modo oscuro, **cuando** se abre cualquier pantalla,
  **entonces** la cinta de obra y el cartel son iguales que en claro.
- **E77** **Dado** una ventana privada, **cuando** se toca el sol y la luna, **entonces** el modo cambia
  y vale mientras la aplicación siga abierta, sin ningún error.
- **E82** **Dado** un dispositivo con el sistema en oscuro en el que se eligió el modo claro,
  **cuando** se toca «Volver a como viene» en Configuración, **entonces** pasa a oscuro y desde ahí
  sigue lo que diga el sistema.
- **E83** **Dado** la aplicación en modo oscuro, **cuando** se imprime algo, **entonces** sale en
  claro.
- **E84** **Dado** Acero en modo claro, **cuando** se toca el sol y la luna, **entonces** pasa a Acero
  en oscuro; **y cuando** se elige Bosque en Configuración, **entonces** sigue en oscuro, ahora en
  Bosque; **y cuando** se cierra la aplicación y se la vuelve a abrir, sigue en Bosque oscuro.
- **E85** **Dado** Cobrar con los cuatro medios de pago, un aviso urgente, un error, algo que salió
  bien y la acción principal, **cuando** se lo mira con cada una de las cuatro paletas, en claro y en
  oscuro, **entonces** cada medio de pago tiene su color y no se confunde con otro ni con la acción,
  cada señal se lee como tal y todo texto tiene un contraste de 4,5:1 o más.
- **E86** **Dado** una paleta que no es la de arranque, en modo oscuro, **cuando** se imprime algo,
  **entonces** sale en claro y con los mismos colores neutros que con la de arranque.

### Lo que ve cada rol

- **E91** **Dado** una persona sin «Conteos», **cuando** abre Depósito, **entonces** las pestañas son
  Stock · Fallados · Para comprar · Pedidos a proveedores · Recibir, sin Conteos y sin «Pronto».

- **E92** **Dado** una persona con «Ver la ganancia» y sin «Cómo va el negocio completo», **cuando**
  abre Negocio, **entonces** ve Resumen · Gastos · Clientes · Proveedores, en ese orden.

- **E95** **Dado** una persona sin «Trabajar sin conexión» con un formulario a medio llenar en la
  computadora, **cuando** se corta internet, **entonces** se ve gris con «Sin conexión», el formulario
  sigue en la pantalla y no se guarda nada en el dispositivo; al volver la conexión se sigue con el
  mismo formulario.

### La marca

- **E125** **Dado** el celular en producción, **cuando** se instala la aplicación, **entonces** su
  ícono es la F de cintas y se llama «Ferrebress».
- **E126** **Dado** el ambiente de pruebas, **cuando** se instala la aplicación, **entonces** se llama
  «Ferrebress pruebas».
- **E127** **Dado** el modo oscuro y la paleta Bosque, **cuando** se mira el logo del menú, **entonces**
  es la versión para fondo oscuro, con sus colores de marca, sin cambiar con la paleta.

### Seguridad

- **E53** **Dado** el manual abierto sin haber entrado, **cuando** se lo recorre entero, **entonces** no
  muestra ningún dato del negocio.
- **E54** **Dado** el aviso de «Algo salió mal», **cuando** se lo manda, **entonces** lleva la captura y
  los últimos pasos, y no lleva la sesión de la persona ni nada de lo privado (R9.4): en la captura
  está tapado.
- **E55** **Dado** cualquier pantalla, **cuando** la aplicación pide algo al servidor, **entonces** lo
  hace por HTTPS, a la misma dirección de la que se bajó la aplicación.
