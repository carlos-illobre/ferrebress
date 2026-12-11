# 21 · Atajos de teclado: reglas

Todo lo del teclado que no es lo que el navegador hace solo: la navegación con las flechas, las
letras con Alt y sus marcas, las teclas de cada pantalla, el mapa de atajos y cambiar la tecla de cada
acción. El resumen está en [summary.md](summary.md); las pantallas, en [screens.md](screens.md).

Las teclas de arranque de las acciones de cada pantalla las dice el capítulo de esa pantalla, con las
reglas de este (R4.1).

**Estado:** reglas aprobadas; la navegación (R2) la va ajustando Carlos al usar la aplicación. Maqueta
1.5 hecha.

## 1. Qué es

- **R1.1** **Es el permiso «Atajos de teclado»** (02 · R9.2), del grupo Configuración: quien lo
  tiene en alguno de sus roles lo tiene prendido en todas las computadoras donde entra (02 · R9.5). No
  trae otros permisos ni toca lo de los demás.
- **R1.2** **Vale solo en la computadora:** en el celular no aparece nada de él, ni sus teclas, ni sus
  marcas, ni su lugar en Configuración.
- **R1.3** **Sin el permiso, todo se hace con el mouse o con el dedo,** y con el teclado solo lo que
  el navegador hace por defecto (00 · R2.16): Tab y Mayús + Tab pasan de una cosa que se puede tocar a
  la otra, Enter y Espacio tocan el botón que tiene el cursor, Enter manda la búsqueda en la que se
  escribió (la búsqueda es un formulario) y Esc cierra lo que el navegador cierra solo (una lista
  desplegable, una ventana del propio navegador). La aplicación no escucha ninguna otra tecla.
  **El lector de códigos de mostrador anda igual,** con el permiso o sin él: escribe el código en la
  búsqueda y aprieta Enter, que la manda (03 · R9.9).
- **R1.4** **Una tecla hace siempre lo mismo que su botón,** con sus mismas reglas: su permiso, si se
  apaga sin conexión y si pide confirmar. Nada se hace solo con el teclado: todo lo que tiene una
  tecla se puede hacer también con el mouse.
- **R1.5** **En la entrada (01), antes de saber quién es, no hay atajos:** se usa como sin el
  permiso. Los atajos valen desde que la persona entró.

## 2. La navegación

Tiene las mismas reglas en toda la aplicación, y Carlos las va ajustando al usarla. Cómo se mueven
las flechas no se cambia (R5.2).

- **R2.1** **Hay dos focos:** el **cursor**, que se mueve con Tab o con el mouse, y la **marca**, que
  se mueve con las flechas. Las flechas nunca mueven el cursor a otro lugar.
- **R2.2** **← y → recorren las pestañas de la parte** (00 · R1.2) y, desde la primera, llegan al
  menú. Con el cursor en una caja con texto, ← sale hacia las pestañas solo si el cursor está al
  principio del texto, y → solo si está al final; si no, mueven el cursor dentro del texto. Con la
  caja vacía, salen siempre. Si el diseño muestra las vistas como cajones u objetos, ← y → pasan de
  uno a otro igual.
- **R2.3** **↑ y ↓ recorren el menú,** y los renglones de las listas y las filas de las grillas y las
  tablas de la pantalla. Con la marca en una fila de una grilla o una tabla, ← y → salen de la grilla
  al menú del costado.
- **R2.4** **La marca se ve igual en todas las pantallas.** Aparece al tocar una flecha y se esconde
  al usar el mouse.
- **R2.5** **Enter abre o activa lo marcado.** Con el cursor en la caja principal (00 · R2.2) y nada
  marcado, hace la acción principal de la pantalla (00 · R1.12).
- **R2.6** **Esc cierra lo que está encima** (una hoja, un menú, un aviso). Si no hay nada encima,
  saca la marca.
- **R2.7** **Alt 0 lleva la marca al menú,** a la parte abierta. Con la marca en el menú o en lo que se
  abre desde él (Más, tu sesión, lo pendiente), cada opción se elige con su letra sola, sin Alt, y
  las letras se ven sobre cada opción mientras la marca está ahí. Con Alt, las letras son todas de la
  pantalla que se ve: las del menú no las pisan.
- **R2.8** **«Otras cosas» con el teclado** (00 · R2.14): **Alt + .** lo abre, con la misma tecla en
  toda la aplicación: el del renglón marcado; sin renglón marcado, o si el renglón no tiene «Otras
  cosas», el de la ficha que se ve; sin ficha, el de la pantalla. Si la ficha muestra el renglón
  marcado (la lista con la ficha al lado), los dos son uno solo: el de la ficha. Abre aunque el cursor
  esté en una caja de texto, sin escribir nada en ella, así se usa sin soltar el buscador. Una ficha
  cuyo «Otras cosas» es su dorso se da vuelta con Alt + ., y Esc la vuelve a dar vuelta.
- **R2.9** **Adentro de «Otras cosas»:** se abre con la primera opción marcada; ↑ y ↓ recorren las
  opciones, Enter elige la marcada y Esc lo cierra sin hacer nada, con la marca de vuelta donde
  estaba. Cada opción tiene además su letra sola, sin Alt, como el menú (R2.7): de preferencia, una
  letra de su nombre, distinta de las demás del mismo menú; las letras se ven sobre cada opción
  mientras está abierto. Mientras está abierto valen solo sus letras, las flechas, Enter y Esc.

## 3. Las letras con Alt

- **R3.1** **Pocas letras fijas por pantalla.** Cada pantalla trae de arranque **como mucho 8 letras
  fijas**: Alt más una tecla, solo para sus acciones principales, las que se hacen muchas veces por
  día (buscar, escanear, agregar, la cantidad, guardar). Todo lo demás está en un menú «Otras cosas»
  (00 · R2.14): el del renglón, el de la ficha o el de la pantalla.
  - **Por qué 8:** las letras fijas sirven si se aprenden usándolas, sin tabla ni manual, y de una
    pantalla se retienen de memoria unas siete u ocho teclas, no veinte ni treinta. Con Alt
    apretado, ocho letras se leen de un vistazo; treinta tapan la pantalla. Y lo que se repite en
    cualquier pantalla de uso diario entra en ocho: lo que queda afuera se usa poco por día, y para
    eso alcanza con buscarlo en «Otras cosas».
  - **Qué cuenta:** toda tecla propia de la pantalla, con Alt o sola (como «/» para buscar), salvo
    la navegación (R2), las que valen igual en toda la aplicación (R3.5), las letras de adentro de un
    menú «Otras cosas» (R2.9) y las de editar texto. Una fila de teclas que hacen lo mismo con
    distinto número, como Alt + 1 a 5, cuenta como una sola. Lo que se ve junto, como la lista con la
    ficha al lado, es una sola pantalla y suma junto. Una hoja o un aviso que se abre encima es otra
    pantalla, con su propio tope. Tampoco cuentan las letras solas, sin Alt, de una lista a la que
    lleva una letra fija, como los grupos de Administración (06 · pantalla 1): se eligen como en el
    menú (R2.7).
  - **Qué tecla:** de preferencia, una letra de su nombre; si no hay una libre, un número. Sin
    teclas de función. La misma acción lleva, de preferencia, la misma letra en todas las pantallas
    que la tienen, como Alt + E para escanear (R3.5). Una letra que vale en toda la aplicación
    (Alt O) no la usa ninguna pantalla para otra cosa.
  - **Las ayudas «?» no llevan letra fija** (00 · R3.2): se alcanzan con Tab, como cualquier botón.
  - Un botón sin letra fija se alcanza igual con Tab y se activa con Enter. El botón de Google de la
    entrada no tiene letra porque lo dibuja Google en su propio marco (01 · R2.1).
  - El tope es de los atajos de arranque: lo que cada persona cambia después (R5) no lo mueve.
- **R3.2** **Las letras fijas se ven de dos formas:** sobre sus botones, en una esquina, solo mientras
  Alt está apretado (al soltarlo, desaparecen), y en el mapa de atajos (R6) y las ayudas. No hay una
  fila fija de teclas al pie de la pantalla. Mientras Alt está apretado, el «Otras cosas» que abriría
  Alt + . muestra el punto, y una acción que está a la vista sin letra (00 · R2.14) no muestra
  ninguna.
- **R3.3** **Una letra fija vale solo en la pantalla que se ve** (y en lo que está encima, si hay algo
  abierto); las de un menú «Otras cosas», solo mientras está abierto. Dos pantallas pueden usar la
  misma letra para cosas distintas.
- **R3.4** **Las letras fijas y Alt + . no pisan** los atajos del navegador que una página no puede
  cambiar, ni los de editar texto (Ctrl + C, Ctrl + V, Ctrl + X, Ctrl + Z, Ctrl + A).
- **R3.5** **Las que valen en toda la aplicación,** de arranque:

  | Tecla | Qué hace |
  |---|---|
  | Alt 0 | Lleva la marca al menú (R2.7) |
  | Alt + . | Abre «Otras cosas» (R2.8) |
  | Alt O | Cambia el modo, como el sol y la luna (00 · R11.2) |
  | Alt + Mayús + O | Oculta o muestra los importes sensibles, como el ojo (00 · R1.13) |
  | Alt + Mayús + A | Abre «Avisar» (12 · pantalla 2) |
  | Alt + E | Abre «Escanear» donde la pantalla lo ofrece (03 · R9.5); Esc lo cierra |

## 4. Las teclas de cada pantalla

- **R4.1** **Cada capítulo dice los atajos de arranque de sus pantallas:** las letras con Alt, una
  tecla sola que use una pantalla (como «/» para ir a la búsqueda o + y − para agrandar y achicar un
  dibujo), Enter para la acción de una hoja (como confirmar) y una tecla de función, si alguna pantalla
  la usa. Todos siguen R3 y se cambian como dice R5.
- **R4.2** **Una tecla sola, sin Alt ni Ctrl,** vale solo cuando el cursor no está en una caja de
  texto, para no escribir en ella; con el cursor en una caja, la tecla escribe.

## 5. Cambiar los atajos

- **R5.1** **En Configuración → Atajos de teclado** (04), en la computadora, con el permiso, haya o no
  «Configuración completa»: la lista de las acciones con su tecla, primero las que valen en toda la
  aplicación y después las de cada pantalla, agrupadas como dice 00 · R14.1. **Se toca una, se aprieta
  la tecla nueva y queda,** sin «Guardar». Mientras espera la tecla, el renglón dice «Apretá la tecla
  nueva» y Esc lo deja como estaba (00 · R14.2). Tiene un buscador por el nombre de la acción o por la
  tecla.
- **R5.2** **Qué se cambia:** la tecla de cada acción que tiene un atajo de arranque (R3, R4),
  también las que valen en toda la aplicación (R3.5). **No se cambia la navegación:** las flechas,
  Enter, Esc y Tab, ni cómo se mueven las flechas dentro de una lista, una grilla o un dibujo (R2).
- **R5.3** **Qué tecla se puede elegir:** una combinación con Alt, con Ctrl, con Alt y Mayús o con
  Ctrl y Mayús; una tecla de función (F1 a F12); o una tecla sola, que vale como dice R4.2.
- **R5.4** **Si la tecla ya la usa otra acción** de la misma pantalla, o una de las que valen en toda
  la aplicación, dice cuál («Alt + B ya es “Buscar”») y ofrece **«Cambiarlas de lugar»**, que le da a
  la otra acción la tecla que tenía esta, o **«Cancelar»**, que deja las dos como estaban. Una tecla
  usada en otra pantalla no choca (R3.3).
- **R5.5** **Las teclas que toma el navegador o el sistema no se pueden elegir:** Ctrl + W, Ctrl + T,
  Ctrl + N, Ctrl + L, Ctrl + R, Ctrl + Tab, Ctrl + Mayús + T, Ctrl + Mayús + N, Alt + F4, F5, F11, F12
  y las demás que una página no puede usar, y las de editar texto (R3.4). Al apretarla, el renglón
  dice «Esa tecla la usa el navegador; elegí otra» y la acción sigue con la que tenía. Tampoco se
  eligen las de la navegación (R5.2): dice «Esa tecla es para moverse».
- **R5.6** **«Volver a como viene»:** en cada atajo cambiado, que le devuelve su tecla de arranque, y
  uno para todos juntos, arriba de la lista, con «Deshacer» durante 5 segundos (06 · R2.1). Si la
  tecla de arranque ya la usa otra acción porque la persona se la dio, pasa como en R5.4. Con todo
  como viene, «Volver a como viene» no aparece.
- **R5.7** **Son de la persona, no del dispositivo:** valen en todas las computadoras donde entra, con
  cualquier sesión, y otra persona en la misma computadora tiene los suyos. Un cambio vale en el
  momento, en esa computadora, y en las demás con su próximo pedido al servidor, sin recargar.
- **R5.8** **Sin conexión, los atajos andan** con lo último que bajó la computadora; cambiarlos
  necesita conexión, y sin ella la lista se ve gris con «Sin conexión» (00 · R4.4).
- **R5.9** **Los atajos de arranque vienen con la aplicación:** el Administrador no los cambia y no
  hay un ajuste para eso. Una versión nueva que cambia un atajo de arranque se lo cambia a quien no lo
  había tocado; quien lo había cambiado sigue con el suyo. Si la tecla de arranque nueva choca con una
  que eligió la persona, gana la de la persona, y la otra acción queda «Sin tecla» en la lista hasta
  que la persona le elige una (00 · R14.3).
- **R5.10** **Cambiar un atajo no va a Quién hizo qué:** es comodidad de la persona, como las
  preferencias de Configuración (04 · R1.7).

## 6. El mapa de atajos

- **R6.1** **El mapa de atajos es la lista de R5.1,** en Configuración → Atajos de teclado: todas las
  teclas de la persona, las que eligió y las de arranque, por pantalla. Se puede imprimir, en claro
  (00 · R11.8).
- **R6.2** **El manual y las ayudas muestran las teclas de la persona:** las que eligió o, si no
  tocó nada, las de arranque. Abierto sin haber entrado (00 · R6.2), el manual muestra las de
  arranque. Sin el permiso, el manual y las ayudas no muestran teclas, salvo en el capítulo que
  explica los atajos; con el manual en «Celular», tampoco.

## 7. Dar y sacar el permiso, y el espejo

- **R7.2** **Al darle el permiso a un rol de la persona,** los atajos valen en todas sus computadoras
  con su próximo pedido al servidor, sin recargar (00 · R12.6).
- **R7.3** **Al sacárselo,** cada computadora de la persona vuelve a lo de R1.3 con su próximo
  pedido; lo que había elegido queda guardado y vuelve cuando se lo dan de nuevo (02 · R9.5).
- **R7.4** **Con «Espejo»** (03 · R6), cada dispositivo usa sus teclas: el celular no tiene, y lo que
  hace una tecla en la computadora se espeja como si se hubiera tocado su botón.

## Escenarios

### Sin el permiso

- **E01** **Dado** una persona sin «Atajos de teclado», **cuando** mantiene apretado Alt en cualquier
  pantalla de la computadora, **entonces** no se ve ninguna letra y Alt + cualquier letra no hace nada
  de la aplicación.
- **E02** **Dado** una persona sin «Atajos de teclado», **cuando** recorre una pantalla con Tab y
  aprieta Enter o Espacio sobre un botón, **entonces** se hace lo de ese botón.
- **E03** **Dado** una persona sin «Atajos de teclado» y un lector de códigos de mostrador, **cuando**
  se lee un código con el cursor en la búsqueda, **entonces** el lector lo escribe, aprieta Enter y la
  búsqueda se manda, como con el permiso.
- **E04** **Dado** una persona sin «Atajos de teclado», **cuando** aprieta las flechas en una lista,
  **entonces** no aparece la marca, y cada renglón se abre tocándolo con el mouse.

### La navegación

- **E05** **Dado** una pantalla con una caja principal en la computadora, **cuando** se abre,
  **entonces** el cursor está en esa caja (00 · R2.2), y con el permiso ↑ y ↓ ya mueven la marca.
- **E06** **Dado** el cursor en la caja principal, **cuando** se tocan ↑ o ↓, **entonces** la marca
  recorre los renglones de la lista y el cursor sigue en la caja.
- **E07** **Dado** el cursor en la caja principal con «mapa» escrito y el cursor al final, **cuando**
  se toca ←, **entonces** el cursor se mueve dentro del texto y la marca no se mueve.
- **E08** **Dado** el cursor al principio del texto o la caja vacía, **cuando** se toca ←, **entonces**
  la marca pasa a las pestañas; tocando ← otra vez desde la primera pestaña, pasa al menú.
- **E09** **Dado** la marca en el menú, **cuando** se tocan ↑ o ↓, **entonces** recorre las partes;
  Enter abre la marcada.
- **E10** **Dado** la marca en una fila de una grilla o una tabla, **cuando** se toca ← o →,
  **entonces** la marca sale de la grilla y pasa al menú del costado.
- **E11** **Dado** un renglón marcado, **cuando** se toca Enter, **entonces** se abre o se activa ese
  renglón. Sin nada marcado, Enter en la caja principal hace la acción principal de la pantalla.
- **E12** **Dado** una hoja abierta encima de la pantalla, **cuando** se toca Esc, **entonces** se
  cierra y la pantalla queda como estaba.
- **E13** **Dado** la marca visible, **cuando** se mueve el mouse, **entonces** la marca se esconde;
  al tocar una flecha, vuelve.
- **E14** **Dado** cualquier pantalla en la computadora, **cuando** se toca Alt 0, **entonces** la
  marca va a la parte abierta del menú y se ven las letras de sus opciones; **cuando** se toca la
  letra de una opción, sin Alt, **entonces** se abre como si se la tocara.
- **E15** **Dado** una pantalla que usa Alt M para un botón suyo, **cuando** se toca Alt M,
  **entonces** se hace lo de ese botón y no se abre Más.
- **E16** **Dado** un diseño en el que las vistas de una parte son cajones en lugar de pestañas,
  **cuando** se toca → con la marca en uno, **entonces** pasa al siguiente, como entre pestañas.

### «Otras cosas»

- **E17** **Dado** un renglón marcado que tiene «Otras cosas», **cuando** se toca Alt + .,
  **entonces** se abre su menú «Otras cosas» con la primera opción marcada y la letra de cada opción a
  la vista; ↑ y ↓ recorren las opciones, y Enter hace la marcada y cierra «Otras cosas».
- **E18** **Dado** un menú «Otras cosas» abierto, **cuando** se toca la letra de una opción, sin Alt,
  **entonces** se hace esa opción; **y cuando** se toca Esc, se cierra sin hacer nada y la marca
  vuelve a donde estaba.
- **E19** **Dado** el cursor en el buscador con «mapa» escrito y un renglón marcado, **cuando** se
  toca Alt + ., **entonces** se abre «Otras cosas» de ese renglón y el buscador sigue diciendo «mapa».
- **E20** **Dado** una pantalla con una ficha y ningún renglón marcado, **cuando** se toca Alt + .,
  **entonces** se abre «Otras cosas» de la ficha; **dado** una sin ficha, se abre el de la pantalla.
- **E21** **Dado** una ficha cuyo «Otras cosas» es su dorso, **cuando** se toca Alt + ., **entonces**
  la ficha se da vuelta y muestra sus acciones con la primera marcada; **cuando** se toca Esc, vuelve
  a mostrar el frente y la marca queda donde estaba.

### Las letras con Alt

- **E22** **Dado** cualquier pantalla, **cuando** se mantiene apretado Alt, **entonces** se ven las
  letras fijas en una esquina de sus botones y el punto sobre el «Otras cosas» que abriría Alt + .;
  al soltar Alt, desaparecen.
- **E23** **Dado** Alt apretado, **cuando** se toca una letra fija, **entonces** se hace lo mismo que
  al tocar su botón, con su permiso y su confirmación.
- **E24** **Dado** cualquier pantalla de la aplicación, **cuando** se cuentan sus teclas propias de
  arranque (R3.1), sumando la ficha que se ve al lado, **entonces** no pasan de ocho.
- **E25** **Dado** dos pantallas que usan la misma tecla, **cuando** se la usa en una, **entonces**
  hace solo lo de esa pantalla.
- **E26** **Dado** el cursor en una caja con texto, **cuando** se usan Ctrl + C, Ctrl + V, Ctrl + X,
  Ctrl + Z o Ctrl + A, **entonces** hacen lo de siempre: ningún atajo los pisa.
- **E27** **Dado** cualquier pantalla de la computadora, **cuando** se toca Alt O, **entonces** cambia
  el modo, como al tocar el sol y la luna; **y cuando** se mantiene apretado Alt, **entonces** el sol
  y la luna muestra la O, las ayudas «?» no muestran ninguna letra y no hay ninguna fila de teclas al
  pie de la pantalla.
- **E28** **Dado** una pantalla con una acción principal sin letra a la vista (00 · R2.14), **cuando**
  se mantiene apretado Alt, **entonces** no muestra ninguna letra.
- **E29** **Dado** el cursor en el buscador, **cuando** se toca «/», **entonces** se escribe «/» en
  el buscador; con el cursor fuera de toda caja, «/» lleva al buscador.

### Cambiar los atajos

- **E30** **Dado** Configuración → Atajos de teclado, **cuando** se toca «Guardar» y se aprieta
  Alt + Y, **entonces** «Guardar» queda con Alt + Y, sin otro botón, y desde ese momento Alt + Y guarda
  y Alt + G ya no.
- **E31** **Dado** «Guardar» con Alt + G y «Buscar» con Alt + B en la misma pantalla, **cuando** se
  le elige Alt + B a «Guardar», **entonces** dice «Alt + B ya es “Buscar”» con «Cambiarlas de lugar»
  y «Cancelar»; **cuando** se toca «Cambiarlas de lugar», **entonces** «Guardar» queda con Alt + B y
  «Buscar» con Alt + G.
- **E32** **Dado** E31, **cuando** se toca «Cancelar», **entonces** las dos siguen como estaban.
- **E33** **Dado** una acción de una pantalla, **cuando** se le elige una tecla que usa una acción de
  otra pantalla, **entonces** queda sin preguntar.
- **E34** **Dado** Configuración → Atajos de teclado, **cuando** se le quiere dar a una acción Ctrl + W,
  Ctrl + T, Ctrl + L o F5, **entonces** dice «Esa tecla la usa el navegador; elegí otra» y la acción
  sigue con la que tenía.
- **E35** **Dado** Configuración → Atajos de teclado, **cuando** se le quiere dar a una acción ↓, Enter
  o Esc, **entonces** dice «Esa tecla es para moverse» y la acción sigue con la que tenía.
- **E36** **Dado** «Guardar» cambiado a Alt + Y, **cuando** se toca «Volver a como viene» en su
  renglón, **entonces** vuelve a Alt + G.
- **E37** **Dado** tres atajos cambiados, **cuando** se toca «Volver a como viene» para todos,
  **entonces** los tres vuelven a los de arranque, con «Deshacer» 5 segundos; **cuando** se toca
  «Deshacer», **entonces** los tres quedan como los había elegido.
- **E38** **Dado** «Buscar» cambiado a Alt + G y «Guardar» cambiado a Alt + Y, **cuando** se toca
  «Volver a como viene» en «Guardar», **entonces** dice «Alt + G ya es “Buscar”» con «Cambiarlas de
  lugar» y «Cancelar».
- **E39** **Dado** una persona que cambió «Guardar» a Alt + Y en una computadora, **cuando** entra en
  otra computadora, **entonces** Alt + Y guarda también ahí; **y cuando** otra persona entra en la
  primera, **entonces** para ella guarda Alt + G.
- **E40** **Dado** una computadora sin conexión, **cuando** se usa Alt + Y, cambiado antes,
  **entonces** guarda; **y cuando** se abre Configuración → Atajos de teclado, **entonces** se ve la lista
  en gris con «Sin conexión».
- **E41** **Dado** una versión nueva que cambia el atajo de arranque de «Buscar» de Alt + B a
  Alt + N, **cuando** entra quien nunca lo tocó, **entonces** «Buscar» es Alt + N; **y cuando** entra
  quien lo había cambiado a Alt + K, **entonces** sigue con Alt + K.
- **E42** **Dado** una persona que le dio Alt + N a «Nota», **cuando** llega una versión nueva cuyo
  atajo de arranque para «Buscar» es Alt + N, **entonces** Alt + N sigue siendo «Nota» y «Buscar»
  dice «Sin tecla» en la lista.
- **E43** **Dado** una persona que cambia un atajo, **cuando** se mira Quién hizo qué, **entonces** no
  está.

### El mapa de atajos y el manual

- **E44** **Dado** una persona que cambió «Guardar» a Alt + Y, **cuando** abre la ayuda o el manual de
  esa pantalla, **entonces** dice Alt + Y.
- **E45** **Dado** el manual abierto desde la entrada, sin haber entrado, **cuando** se lee una tarea
  con teclas, **entonces** muestra las de arranque.
- **E46** **Dado** una persona con «Atajos de teclado» en el celular, **cuando** abre Configuración,
  **entonces** no está «Atajos de teclado»; y en la computadora, sí.

### Dar y sacar el permiso

- **E47** **Dado** una persona sin «Atajos de teclado», **cuando** se lo dan a uno de sus roles,
  **entonces** con el próximo pedido de cada computadora donde tiene sesión, sin recargar, valen las
  letras con Alt y la navegación con las flechas; las demás personas siguen como estaban.
- **E48** **Dado** tres atajos cambiados, **cuando** a la persona le sacan el permiso y se lo vuelven
  a dar, **entonces** los tres están como los había dejado.
- **E49** **Dado** la entrada abierta en una computadora, **cuando** se aprieta Alt O, **entonces** no
  pasa nada; el sol y la luna se toca con el mouse o se alcanza con Tab.

### Seguridad

- **E50** **Dado** una persona sin el permiso de una acción, **cuando** aprieta la tecla de esa acción,
  **entonces** no se hace nada, como con el botón, que no ve.
- **E51** **Dado** una persona, **cuando** manda al servidor atajos de otra persona, **entonces** el
  servidor lo rechaza: cada una cambia solo los suyos.
