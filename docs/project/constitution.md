# Constitución de Ferrebress

Lo que no se negocia. Todo capítulo, diseño, tarea y línea de código se revisa contra este
documento; si algo lo contradice, se cambia ese algo o se cambia la constitución con la
aprobación de Carlos.

**Ferrebress es un monolito** (ADR-025): todas sus reglas están en sus capítulos y todo su código,
en este repositorio. En esta etapa no hay extensiones ni tienda: lo que ve y usa cada rol lo deciden
los roles y los permisos que habilita el Administrador, y donde un capítulo dice «la extensión X»,
vale «el permiso X» (02 · R9).

## Principios

### I. La documentación manda y no depende del código

Lo fijo son las reglas de negocio; el código puede rehacerse en cualquier momento. La
documentación tiene que alcanzar para que alguien que nunca vio el código construya de nuevo
un sistema que cumpla todas las reglas, funcionales y no funcionales.

- **El orden de autoridad.** Ante una diferencia, manda lo de más arriba y se corrige lo de abajo:
  1. Las reglas (`docs/chapters/`).
  2. Las maquetas aprobadas, en cómo se ve y cómo se usa.
  3. El diseño técnico (`docs/technical/`).
  4. Las pruebas, que se escriben desde los escenarios y antes que el código.
  5. El código, que se escribe para pasar las pruebas ya armadas.

  Una prueba nunca se cambia para que pase el código; si una prueba está mal, se corrige contra
  la regla.
- **La documentación principal está en `docs/`, fuera de `src/`.** Si se borra `src/`, no se
  pierde nada del negocio ni del diseño técnico. Dentro de `src/` puede haber documentación que
  ayude a entender el código, nunca una regla que no esté también en `docs/`.
- **Los capítulos (`docs/chapters/`) dicen qué tiene que pasar y nunca cómo está hecho:** no
  nombran archivos, tablas, rutas ni componentes, y no dicen si algo está construido. El diseño
  técnico de cada módulo vive en `docs/technical/modules/`.
- **No se escribe código de un módulo sin sus reglas, sus pantallas y su diseño técnico
  aprobados por Carlos.**
- **Ningún cambio queda solo en el código.** Si otro agente reconstruyera el sistema leyendo solo
  `docs/`, le tiene que salir igual.
- **El estado no se escribe a mano:** sale de las pruebas, que nombran el escenario que cubren.

### II. La vara es el cuaderno y la calculadora

Una pantalla más lenta que anotar en el cuaderno está mal, aunque sea más completa.

- El orden de la pantalla es el orden del mostrador: buscar, precio, cantidad, cobro.
- Nada obligatorio que el cuaderno no tenga: producto, cantidad, precio.
- Se aprende sin manual: cada pantalla se explica sola y su estado vacío dice qué hacer.
- Todo se hace con el mouse (o el dedo); con el permiso «Atajos de teclado» (02 · R9.2), también con
  el teclado. Sin él, el teclado hace solo lo del navegador (Tab, Enter, Espacio y Esc en lo nativo).
- Sin ventanas de confirmación, salvo para lo que no se puede recuperar.
- Los errores van en el lugar, en castellano, y dicen qué hacer.
- Buscar y cambiar un margen responden en menos de 100 ms; lo que tarda muestra su avance.

### III. Una sola aplicación para el celular y la computadora

La funcionalidad es exactamente la misma en los dos; cambia solo la disposición. Hay una sola
versión de cada pantalla, en HTML semántico, y el CSS la acomoda a cada ancho. La estética es lo
que más va a cambiar: se cambia tocando CSS, sin tocar la lógica (ADR-002). En el celular se usa
con una mano y sin desplazarse al costado; en la computadora, con el mouse (y, con «Atajos de
teclado», con el teclado) y aprovechando todo el ancho.

El celular usa datos móviles, que se pagan. La aplicación abierta y sin usarse no le pide nada al
servidor, y oculta no pide nada nunca. Todo pedido que la aplicación haga sola (por un
temporizador, al abrir, al volver la conexión o a la vista) se anota antes en
[mobile-data.md](../technical/mobile-data.md), con lo que pesa, también lo que baje de afuera, y
lo aprueba Carlos.

### IV. El mostrador no para

Para quien tiene el permiso «Trabajar sin conexión» (02 · R9.2), atender clientes y proveedores
(vender, buscar precios, cobrar, corregir y anular ventas, recibir mercadería) sigue andando sin
internet en el dispositivo donde lo habilitó. Lo hecho sin conexión vive en el dispositivo hasta que
el servidor lo confirma, y repetirlo no lo duplica. La administración y los procesos necesitan
conexión. Un dispositivo que no habilitó el trabajo sin conexión, o de quien no tiene el permiso, no
guarda nada (ADR-007). Todo lo que atiende clientes y proveedores se programa para trabajar sin
conexión.

### V. La base guarda el presente; la auditoría, la historia

- **PostgreSQL tiene solo el estado actual**, lo más chico posible, para que sea rápido y sus
  copias sean livianas. Lo que deja de valer se borra.
- **Toda acción queda en la auditoría** con quién la hizo, cuándo y qué cambió. La auditoría
  solo recibe filas y no se modifica (ADR-004).
- **Todo número calculado dice de dónde sale**, con los números de origen; la historia de un
  número (precio, stock) se lee de la auditoría.

### VI. La hora es la del servidor

Las fechas y horas las pone siempre el servidor. El reloj de un dispositivo puede estar atrasado
o sin pila: solo se usa como cronómetro. Lo hecho sin conexión toma la hora del servidor más lo
que midió el cronómetro; si eso no se puede saber, lleva la hora del dispositivo con una marca de
«hora no confirmada» (ADR-007).

### VII. Primero la prueba, y «hecho» solo con evidencia

- Cada escenario de un capítulo tiene una prueba que lo nombra (`sales-E05`), escrita antes que
  el código.
- **Las pruebas usan el módulo como lo usa el resto del sistema:** el servidor por su API y su
  fachada, la aplicación por lo que ve y toca la persona. No prueban cómo está hecho por dentro,
  así un refactor no rompe ninguna prueba.
- **Pruebas unitarias rápidas:** todas juntas en menos de 30 segundos, sin Docker.
- **Cobertura del 100 % de líneas y ramas.** Una línea que ninguna prueba necesita, sobra. La
  única excepción es lo que solo habla con el hardware del navegador, en una lista corta que se
  prueba de punta a punta (ADR-005).
- **El código de las pruebas y el de producción es el mismo.** Lo que cambia entre ambientes sale
  del `.env`.
- Las pruebas de punta a punta son pocas, porque tardan: solo los caminos principales y lo que una
  unitaria no puede probar (el navegador de verdad con el servidor y Caddy, varios dispositivos, el
  hardware). Cada camino corre en el ancho donde pasa (el celular, la computadora o los dos), y
  todas juntas tienen que tardar lo mínimo posible.
- **Lo que una unitaria no puede probar, se prueba en un navegador de verdad**, siempre con el
  menor tiempo posible: en las pruebas de captura, que ya tienen la pantalla armada, o en una de
  punta a punta si hace falta el servidor. La unitaria corre en un navegador simulado que no dibuja
  la página: un toque llega al botón aunque algo lo tape. Por eso toda pieza que se muestra encima
  de otra o en su lugar (un aviso sobre un marco, «Reintentar» en el lugar del botón de Google) se
  prueba además tocándola en el navegador de verdad, que comprueba que el toque le llegue.

### VIII. Seguro por defecto

Ni datos de proveedores ni secretos entran en el repositorio. El `.env` lleva solo lo que cambia
entre ambientes, sin valores por omisión. Sin contraseñas: Google en la computadora y la huella
en el celular (ADR-006). Las sesiones se cierran a distancia. Siempre HTTPS. En el servidor la
aplicación corre sin privilegios y no publica más puertos que el de la web. El diseño técnico de
cada módulo tiene su sección «Seguridad».

### IX. Disponibilidad antes que escala, sin cerrarle la puerta a la escala

Hoy son tres personas y unas 200 ventas por día: importa que esté disponible. A futuro puede
ser una ferretería de hasta 100 personas, con su propia instalación. La arquitectura atiende eso
sin cambios de fondo, y lo que no escalaría a varias copias del servidor (sesiones en memoria,
avisos en tiempo real, el archivo de auditoría) queda detrás de una interfaz que se puede cambiar
sin tocar el negocio. La infraestructura no cuesta nada hasta que el sistema esté en producción.

### X. Cada idioma en su lugar, con las palabras del mostrador

- **Código en inglés:** nombres de variables, funciones, tipos, archivos, carpetas, tablas,
  columnas, rutas de la API y sus parámetros. También los nombres de archivos y carpetas de la
  documentación.
- **Castellano en todo lo demás:** el contenido de la documentación, los comentarios, los
  commits, los mensajes de error y los textos de la aplicación.
- **Las palabras del mostrador:** se dice «cuenta corriente» y no «fiado», «lista» y no
  «importación», «costo» y no «precio de compra neto». Cada palabra del negocio tiene una sola
  traducción, la del [glosario](glossary.md); una palabra nueva se agrega ahí antes de usarla.
- En pantallas e historias se nombra el rol, no la persona.

### XI. La documentación describe el presente

- **Lo que decide Carlos se escribe donde corresponde,** como estado actual: una regla, en el
  capítulo que toca; cómo se trabaja, en esta constitución; una decisión técnica, en su ADR. Si
  cambia, se reescribe el texto: no se agregan enmiendas ni se guardan versiones viejas.
- **Sin fechas ni historia.** Cuándo y por qué cambió algo está en los commits, y cada commit
  explica el porqué.
- **El porqué que sigue valiendo sí se escribe:** un ADR dice las opciones descartadas y por qué;
  un capítulo puede decir qué no se hace y por qué, para que nadie lo vuelva a proponer.

### XII. Cómo se escribe el código

En este orden, y ante un empate se mira la siguiente:

1. **Simple:** los nombres de carpetas, archivos, tipos, funciones y variables funcionan como el
   índice de un libro: leyéndolos se sabe dónde está cada cosa. Baja complejidad, funciones
   cortas, un archivo por responsabilidad. Los comentarios dicen el porqué, no el qué.
2. **Rápido, sobre todo en disco y red:** nada de consultas dentro de un bucle (todo en lote),
   una cantidad fija de consultas por pedido, índices para cada búsqueda frecuente, nada que
   consulte la red con un temporizador, y cada módulo de la aplicación se baja recién cuando se
   abre.
3. **Sin repetir:** lo mismo dos veces por la misma razón se junta; solo se repite si eso hace
   más simple o más rápido el código. Es una regla del código, no de las pantallas: una misma
   función puede estar en dos menús si a quien la usa le sirve encontrarla en los dos. Lo que no se
   repite es la lógica: está una sola vez y cada lugar la usa. Cómo se ve puede ser distinto en cada
   lugar. Lo que usan el servidor y la aplicación (el cálculo de
   precios, la forma de la API) está una sola vez en `src/shared/`.
4. **Menos líneas y declarativo:** entre dos soluciones iguales en lo anterior, la de menos
   líneas. Nunca a costa de que se entienda.

Además:

- **Organizado por funcionalidad, no por capa técnica.** Un módulo tiene el mismo nombre en el
  capítulo, en el servidor y en la aplicación.
- **Lo transversal, en capas enchufables** (ADR-020): el teclado, trabajar sin conexión, el
  vínculo entre el celular y la computadora, «Algo salió mal», el medidor de datos y la anotación
  de la auditoría viven en sus propias carpetas, se enganchan en puntos con nombre del centro del código y
  el centro del código no las conoce. Todo lo tecnológico se diseña como un aspecto, sin nada del negocio, para
  usarlo en otros proyectos agregándole sus capas; se programa como capa, no con programación
  orientada a aspectos.
- **Carpetas chicas, agrupadas por concepto.** Siempre que varios archivos comparten un concepto,
  van juntos en una subcarpeta con ese nombre, aunque la carpeta no esté cerca del tope: el tope
  es un límite, no la señal para agrupar. Como mucho 20 archivos por carpeta, sin contar las
  pruebas. Vale para el código, no para la documentación.
- **Cada archivo se explica solo.** Empieza con un comentario que dice de qué se encarga y por qué
  existe, sin repetir lo que ya dice su nombre. Quien cambia el código, cambia ese comentario si
  deja de ser cierto. Las pruebas no lo llevan: su primer `describe` dice qué prueban.
- **Los tiempos y los topes, con nombre y en un solo lugar:** cada módulo tiene los suyos en su
  `settings.ts`, en el servidor y en la aplicación, y la plataforma y las piezas de la interfaz, en
  el suyo. Cada uno dice, en su comentario, de qué regla sale. Nadie escribe un número de
  milisegundos, minutos o reintentos en otro archivo; las pruebas los cambian ahí.
- **La regla de negocio nunca está en el mismo archivo que la tecnología.** El archivo de reglas
  no importa el framework web, la base ni el navegador.
- **Patrones solo donde sacan acoplamiento real**, de esta lista: fachada por módulo, estrategia
  donde hay variantes, comando para lo que se manda y se puede repetir, máquina de estados para
  cada proceso con pasos, y eventos dentro del proceso para que un módulo reaccione a otro sin
  conocerlo. Un patrón fuera de la lista necesita un ADR.
- **Lo genérico no conoce a la ferretería:** el código de los módulos que sirven para cualquier
  negocio (los de los capítulos 00 a 06, 12, 15, 17 y 19, y la plataforma) no importa nada de los
  módulos propios de la ferretería, así uno se puede llevar a otro proyecto sin rehacerlo (ADR-025).
- **La batería del celular se cuida:** nada consulta la red con un temporizador (lo que cambia
  llega por el tiempo real); con la aplicación oculta no corre nada; la cámara, el lector y el
  tiempo real se apagan al salir de la pantalla que los usa; las animaciones son solo de transformar
  y de transparencia, nunca cuadro por cuadro con código; el trabajo pesado va en un proceso aparte
  y una vez, no repetido en cada cambio.
- **Viajan los menos datos posibles:** cada respuesta trae solo lo que muestra la pantalla, en
  páginas y comprimida; lo que ya se bajó no se vuelve a bajar si no cambió; las imágenes viajan
  achicadas al tamaño en que se ven. Todo pedido que la aplicación hace sola está anotado en [los datos
  del celular](../technical/mobile-data.md).
- **Los límites se controlan con herramientas** en `pnpm check`, no con la buena voluntad.

### XIII. Los números del negocio los fija el Administrador

Ningún número del negocio queda fijo en el código: umbrales, topes, tamaños, porcentajes, plazos,
márgenes. Cada uno tiene un valor de arranque y lo cambia un Administrador en Administración
(capítulo 06), con las reglas de cualquier ajuste para todos. Los que se cambian seguido (el
redondeo, los márgenes rápidos) están en la versión simplificada de Administración; los demás los ve
y los cambia quien tiene el permiso «Administración completa» (02 · R9.2), y valen para todos con el
valor que tengan, el de arranque si nadie lo cambió (06 · R23). Vale para toda la aplicación y para
todo lo que venga: el capítulo que trae un número del negocio lo suma a Administración. Los tiempos
técnicos (cuánto dura «Deshacer», cuánto se espera una respuesta, los reintentos) quedan fijos en el
código, con nombre y en un solo lugar (XII).

### XIV. La IA se usa donde se justifica, con el gasto topeado

Una funcionalidad puede usar Claude, con una clave de API, cuando lo necesita o cuando mejora de
verdad gracias a él. El analista lo propone al analizar cada capítulo, con qué gana el mostrador y
cuánto costaría; decide Carlos. El gasto total tiene un tope por mes, en dólares, que fija
Administración: al llegar al 80 % avisa; alcanzado el tope, lo que usa IA deja de usarla y avisa,
hasta el mes siguiente.

**La aplicación funciona entera sin IA:** la IA es una facilidad de uso, nunca el único camino. Todo
lo que hace con IA se puede hacer también a mano, y nada del mostrador depende de ella para vender o
cobrar (principio IV). Toda la IA es del permiso «IA» (06 · R13; 02 · R9.2): quien no lo tiene no usa nada con IA. Administración tiene un interruptor general, que prende o apaga toda la IA, y
uno por cada funcionalidad que la usa; cada uno muestra cuánto lleva gastado y deja elegir con qué
modelo trabaja. Apagada, la funcionalidad sigue andando por su camino sin IA. La única excepción: una lista
de precios en un formato que ningún lector lee espera, sin IA, un lector de una versión nueva.

### XV. Cada pantalla destaca su tarea (el criterio de la 1.5)

La maqueta final es la versión 1.5, y su criterio vale para toda pantalla nueva o que cambie: el de la
skill `pancake-mockup` (`.claude/skills/pancake-mockup/`), minimalista, al estilo de PancakeSwap. **Cada
pantalla destaca su tarea principal** (en Vender, la lista y «Cobrar»; en Catálogo, la búsqueda y el
producto encontrado). **La explicación y el resto de los datos van detrás de un desplegable o de un botón de
ayuda «?»**, o más chicos y en un color secundario; los textos son mínimos, en la computadora y en el
celular. Lo que una regla pide mostrar se muestra igual, con este criterio: plegado, en un desplegable o en
la ayuda. La única excepción es la entrada (01), la puerta que vende la aplicación.

**No se usa el director de arte** (la skill `art-director`), que suma información a la pantalla: va en
contra de este criterio. Una maqueta nueva o un cambio de pantalla se arma con `pancake-mockup` sobre el kit
de la 1.5, y lo elige Carlos.

**El código sigue la maqueta final de manera exacta.** Cada pantalla programada es igual a su maqueta, en
la computadora y en el celular: las mismas piezas, en el mismo orden y lugar, con los mismos textos, la
misma letra, el mismo tamaño, peso y color, los mismos íconos, espacios y bordes, y los mismos estados. Solo
cambian los datos de demostración. Lo que una regla pide y la maqueta no dibuja se suma con el criterio de
arriba, sin mover lo que la maqueta dibuja. Si una regla, una prueba o el diseño técnico choca con la
maqueta, se frena y se le pregunta a Carlos; nunca se aparta en silencio.

**La 1.5 se arma con componentes tomados de la maqueta** (ADR-034). La maqueta no se modifica: su HTML y su
CSS se copian una sola vez a la aplicación, y esa copia es el código. En este orden: primero un análisis de
todas las pantallas de la maqueta encuentra lo que tienen en común; después cada pieza común es un componente
de Preact que dibuja el HTML de la maqueta, con la misma estructura y las mismas clases, con las reglas de CSS
de la copia; recién entonces cada pantalla se arma con esos componentes, siguiendo su maqueta, y se conecta al
servidor. Limpiar la copia, partirla y pasarla a componentes no cambia cómo se ve. Si Carlos cambia la
maqueta, el cambio se pasa a mano a la copia. Lo que una regla pide y la maqueta no dibuja va en una hoja
propia y chica que usa los tokens y las clases de la maqueta y nunca pisa lo tomado de ella. Así la pantalla
es igual a su maqueta por construcción, y no hace falta una prueba que las compare.

**Las pruebas de una pantalla miran lo que pide la regla, no la forma de una vista.** Las pruebas que
miran la forma de la vista básica (sus pestañas, clases, letras por ajuste o lugares) corren solo con la
vista básica. La 1.5 sigue su maqueta de manera exacta y tiene sus propias pruebas, con su conductor. Lo
que una regla pide y la maqueta de la 1.5 no dibuja se suma plegado o detrás de «?».

## Restricciones técnicas

- **Cada tecnología elegida tiene su ADR**, con las opciones, sus pros y contras, y el porqué.
  Sumar una tecnología nueva (lenguaje, base, biblioteca de peso, servicio) necesita su ADR antes
  de usarla.
- **Un solo servidor y una sola aplicación, todo en TypeScript**, partidos en los mismos módulos
  (ADR-001, ADR-002). Otro lenguaje solo con un ADR que muestre una ventaja que TypeScript no
  da.
- **Una sola base PostgreSQL** con un esquema por módulo; **la auditoría en SQLite**, aparte
  (ADR-004). El esquema cambia con una migración nueva; nunca se edita una aplicada.
  Después de cada migración, `pnpm db:types` vuelve a generar los tipos de las tablas (ADR-018).
- **Equipo del local:** una notebook vieja con internet intermitente, con o sin Bluetooth, y un
  celular Android. El único lector de códigos es la cámara del celular.

## Cómo se trabaja

**Todo se sube directo a `main`**, sin ramas ni pull requests.

### Los capítulos

Cada módulo del negocio es un capítulo en `docs/chapters/`, con un número fijo (el
[índice](../chapters/README.md) dice cuál es cuál). Una regla se escribe una sola vez, en el capítulo
de su tema, y los demás la nombran por su número («02 · R7.4») en vez de repetirla:

| Archivo | Qué tiene |
|---|---|
| `summary.md` | Una página para entrar rápido: cada regla en una línea, lo que más pesa y lo que falta decidir. Es lo primero que se lee |
| `rules.md` | Las reglas vigentes, con sus escenarios numerados (`E01`, `E02`…) en forma *dado / cuando / entonces*, incluidos los de error, de borde y de seguridad |
| `screens.md` | Las pantallas del capítulo: qué muestra cada una, qué puede hacer cada rol, en qué orden, sus atajos de arranque (con «Atajos de teclado») y en el celular. Describe la funcionalidad, no el aspecto; si hay una maqueta aprobada, dice cuál |

`rules.md` tiene siempre lo vigente: cada cambio lo actualiza en el mismo commit. No hay otro
documento de requerimientos (ni `spec.md` ni plantillas de Spec Kit): una regla está en un solo
lugar.

### Las etapas del proyecto

**El proyecto se hace en cascada para las decisiones y por entregas para la construcción.** Primero
se decide todo (qué hace la aplicación, cómo se ve y cómo se construye) y recién después se
programa, así lo que se programa no se rehace. Cada etapa termina con la aprobación de Carlos, y la
siguiente empieza recién entonces. Carlos es el dueño del producto y el arquitecto en jefe: cada rol
de abajo lo hace un subagente, con el contexto limpio y su rol en el encargo, salvo que se diga otra
cosa.

**Antes de la etapa 1, el alcance.** El agente le lista a Carlos todo lo que falta analizar (los
módulos y las etapas de módulos sin reglas aprobadas, en el [plan](roadmap.md)), para que decida qué
entra.

| Etapa | Rol | Qué hace | Deja | Aprueba Carlos |
|---|---|---|---|---|
| 1. Análisis | Analista de negocio | Escribe las reglas y las pantallas por su funcionalidad de **todos** los capítulos que faltan, como dice «Los capítulos». Le pregunta a Carlos **todo** lo que haga falta para cubrir la funcionalidad completa: cada caso, cada borde, cada error, cada permiso, y lo que cruza capítulos (una venta toca el stock, la caja y la cuenta del cliente). Toda regla o decisión que define Carlos la cuestiona: le ofrece las alternativas mejores que encuentre y las desventajas de aplicarla tal cual. Las preguntas van todas juntas, en tandas, hasta que no quede nada sin respuesta | `rules.md`, `screens.md` y `summary.md` de cada capítulo, con sus escenarios | Sí, cada capítulo |
| 1b | Revisor del análisis, con el contexto limpio | Lee el análisis entero buscando lo que no cierra entre capítulos: reglas que se contradicen, datos que un capítulo usa y ninguno define, pantallas que faltan, permisos sin dueño. Lo que encuentra vuelve al analista, y lo que es una decisión, a Carlos | Sus hallazgos, resueltos en los capítulos | Sí: cierra la etapa |
| 2. Diseño gráfico | Un diseñador por versión, cada uno un subagente | La maqueta de **todas** las pantallas de la aplicación, en tres versiones, de a una versión: primero la versión 1, entera, y Carlos la revisa; si no le gusta, la versión 2; si tampoco, la 3. Cada versión se hace en la computadora y en el celular a la vez. En el visor, cada versión tiene su sección, separada de las maquetas anteriores. Cada versión cuida la paleta, la letra y, muy especialmente, las animaciones de las transiciones. Las pantallas que ya existen, también la entrada (01), se rehacen como las demás. Cada diseñador recibe su encargo con **rol, contexto, objetivo y entregables**; el objetivo de los tres es una aplicación fácil de usar para quien atiende una ferretería. **Versión 1:** un diseñador de interfaces de aplicaciones empresariales (Microsoft, iOS, SAP y los estándares del rubro): clásica, usable y muy cuidada, siguiendo al pie de la letra el análisis. **Versión 2:** un experto en interfaces de aplicaciones empresariales, al estilo de Microsoft: profesional, con una paleta y una letra cuidadas, que dé ganas de usarla. Rehace todas las pantallas menos la entrada, libre de cualquier regla estética del proyecto (también de esta constitución y del lenguaje visual), pero cumpliendo todos los requerimientos funcionales. En la computadora es autoexplicativa: aprovecha el espacio para explicar, pensando en quien está aprendiendo. En el celular es minimalista en los textos, pensando en quien ya es experto. Lo que en la documentación frene ese objetivo se le avisa a Carlos para cambiarlo. **Versión 3:** un artista que rompe con lo convencional y explora nuevas formas de hablar con la aplicación: cada pantalla y cada acción se representa con una analogía o un símbolo del mundo físico, para que alguien que nunca usó una computadora la use sin instructivo. Poca información a la vez y lo que se toca parece algo que se toca. Rehace todas las pantallas menos la entrada, libre de cualquier regla estética y de disposición, cumpliendo todos los requerimientos funcionales; lo que cambie una forma de hacer algo que dicen las reglas se le propone a Carlos. **Versión 1.5:** un rediseño minimalista de la versión 1, al estilo de PancakeSwap: mantiene su menú lateral, sus grillas, sus pestañas y sus tarjetas y botones redondeados, pero cada pantalla destaca solo su tarea (en Vender, la lista y «Cobrar»; en Catálogo, la búsqueda y el producto encontrado) y lo complementario va más chico, en un color secundario o detrás de un botón de ayuda o un desplegable. Los textos son mínimos en la computadora y en el celular. Cumple todos los requerimientos funcionales; lo que en la documentación frene el minimalismo se le propone a Carlos | `docs/design/mockups/v1/`, `v15/`, `v2/` y `v3/`, cada una con `desktop/` y `phone/` | Sí: cada versión en cada dispositivo; elige una y lo que quiera de las otras |
| 2b | Maquetador (agente `mockup-builder`) | La versión elegida es la maqueta final, en su carpeta y sin copia: el maquetador la revisa pantalla por pantalla contra las reglas y corrige ahí mismo cada diferencia. Le suma lo que Carlos tomó de las otras versiones y sus comentarios. Si Carlos aceptó una regla rota de la versión 2 o una idea de la 3, la regla se cambia en el capítulo (etapa 1, solo en eso). Hoy la maqueta final es la versión 1.5 | La versión elegida corregida (`docs/design/mockups/v15/`), con lo que se corrigió y por qué en su `changes.md`, y los capítulos con lo que cambió | Sí |
| 3. Diseño técnico | Arquitecto | El diseño técnico de toda la aplicación: entidades, API, eventos, permisos, conexiones, la lógica de cada pantalla separada de su vista, la sección «Seguridad» y las tareas con sus dependencias, con patrones de diseño, SOLID, KISS y DRY: nada repetido, todo lo que se pueda reutilizar en código común, y la menor complejidad ciclomática posible. Un ADR por cada decisión técnica. Las entregas de la etapa 4, en el orden que fije Carlos | `docs/technical/architecture.md`, los ADR y `docs/technical/modules/<module>.md` | — |
| 3b | Revisor de performance | Busca cómo bajar al mínimo los datos que viajan y el tiempo de respuesta: consultas por pedido, bytes, milisegundos. Fija las **metas de performance** de cada pantalla | `docs/technical/performance-review.md` | — |
| 3c | Revisor del diseño (agente `design-reviewer`) y revisor de seguridad (agente `security-reviewer`) | El primero busca puntos débiles y mejoras al diseño, contra esta constitución. El segundo lo mira como un atacante: entrar sin permiso, ver o cambiar lo ajeno, lo que entra de afuera, datos personales, abuso, despliegue y dependencias | `docs/technical/design-review.md` y `security-review.md` | — |
| 3d | Arquitecto | Corrige el diseño con lo que encontraron los revisores y se lo presenta a Carlos | El diseño final | Sí |
| 3e. Plan de trabajo | Jefe de proyecto | Parte cada entrega en paquetes que un agente hace en una sesión, con sus dependencias, las olas de lo que va a la vez, los hitos y, por paquete, el índice de lo que se lee, lo que entrega y cuándo está terminado | [`docs/project/work-plan/`](work-plan/README.md) | Sí |
| 4. Construcción, por entregas | Desarrollador | Cada entrega, en el orden que fijó Carlos, de a un paquete del plan de trabajo por sesión, como dice el plan (quien coordina puede darle a un agente varios de la misma ola que leen los mismos documentos, uno tras otro, con un commit por paquete), siempre con Opus y con el esfuerzo que dice el paquete (`medio` o `alto`). Ferrebress se construye entero como un monolito, sin extensiones: cada una es un permiso de rol (02 · R9; ADR-025). Primero las pruebas: una por escenario y las que miden las metas de performance, todas fallando; después el código que las hace pasar, con cobertura total y sin diferencias entre desarrollo, pruebas y producción: lo que cambia de un ambiente a otro va en el `.env`. En cada paquete, las pruebas de lo que se tocó, los tipos y el lint en verde; `pnpm check` en verde al final de cada ola, lo corre quien coordina antes de la revisión de la ola. Una entrega no cambia reglas: si hace falta, vuelve a la etapa 1 solo en eso | Pruebas y código | — |
| 4b | Revisor del código (agente `code-reviewer`) y revisor de seguridad (agente `security-reviewer`) | Al final de cada entrega, siempre con Opus y esfuerzo `alto`. El primero compara el código con las reglas, la maqueta final (la versión 1.5) y el diseño, y mira que la vista no tenga lógica. El segundo busca cómo atacarlo y que cada riesgo cubierto tenga una prueba que lo intente. Lo que encuentran lo arregla el desarrollador; lo que es una mejora y no un error ni un riesgo, va al plan como tarea | `docs/technical/reviews/<entrega>-code-review.md` y `-security-review.md` | — |
| 4c | Carlos | Prueba la entrega en el ambiente de pruebas; lo que no anda vuelve al desarrollador | — | Sí: cierra la entrega |
| 5. Manual y despliegue | Redactor | El manual para quien atiende la ferretería sin saber de informática, con capturas y, solo si la funcionalidad es lo bastante grande, un clip; los procesos del negocio dibujados (capítulo 17); y las instrucciones de despliegue | `docs/manual/` y `docs/operations/` | Sí |

**Lo que ya está hecho** (los módulos cerrados del plan) no vuelve a la etapa 1: sus reglas
aprobadas valen. Sí pasa por la etapa 2, porque se rehace su interfaz, y por la 4, para ponérsela.
Como la vista está separada de la lógica, eso no toca sus reglas ni el servidor.

**La vista es intercambiable.** Toda la lógica y el estado de una pantalla (qué datos muestra, qué
acciones tiene, qué tecla hace qué, qué es privado) están fuera de los componentes gráficos, en una
capa que no dibuja nada. Los componentes gráficos solo muestran lo que esa capa les da y le avisan lo
que toca la persona, en sus propios archivos. Cómo se hace, en la arquitectura y su ADR.

La sección «Seguridad» del diseño contesta siempre: qué datos toca, quién puede hacer cada cosa,
qué entra de afuera y cómo se valida, qué secretos usa y qué queda en la auditoría.

### Qué tamaño tiene un pedido

Un pedido que llega fuera de las etapas (un error, un cambio de Carlos sobre algo ya hecho) no las
recorre todas. Antes de tocar nada se decide el tamaño y se le dice a Carlos en una línea:

| Tamaño | Cuándo | Qué hace falta antes del código |
|---|---|---|
| Arreglo | El código no cumple lo que la documentación ya dice | Nada más que anotar la tarea |
| Ajuste | Un color, un texto, el orden de un menú | El documento actualizado; el pedido vale como aprobación |
| Cambio de regla | Una regla nueva o distinta en un capítulo que existe | Etapa 1 y 3, solo en lo que cambia |
| Cambio de interfaz | Una pantalla que cambia de un modo que Carlos tiene que ver | Etapa 2b, solo esa pantalla: se cambia en la maqueta final (la versión 1.5), con el criterio del principio XV y la skill `pancake-mockup`, y se anota en su `changes.md` |
| Funcionalidad nueva | Algo que no existe, que toca más de un capítulo o lleva más de un día | Las etapas 1 a 4, solo para eso |

Ante la duda, vale el más grande.

### Trabajo en paralelo

Varias sesiones pueden trabajar a la vez en módulos distintos. Para que no hagan lo
mismo ni se pisen:

- **Se toma la tarea antes de empezar.** La sesión cambia el estado del módulo en el
  [plan](roadmap.md) a «En curso: paso N» (en la construcción, el del paquete en el [plan de
  trabajo](work-plan/README.md) a «En curso»), hace commit y sube, **antes de tocar nada
  más**. Si al subir otra sesión ya lo había tomado, el push falla: se trae `main` y se elige otro.
  Al cerrar el módulo, el estado pasa a «Cerrado».
- **Solo se toma un módulo libre cuyos módulos previos estén cerrados** (columna «Depende de» del
  plan). Dos módulos donde uno depende del otro no van a la vez.
- **El código común tiene un dueño por vez, por subcarpeta o archivo.** Cambiar algo de `src/shared/`,
  `src/server/platform/`, `src/app/platform/` o las piezas y los estilos de la vista es una tarea propia del
  plan, que se toma igual que un módulo y dice qué subcarpetas o archivos toma: mientras dure, nadie más
  los toca, y el resto de esas carpetas queda libre para otros. Quien necesita algo tomado lo anota y
  espera, o trabaja en otra parte.
- **Los documentos del proyecto** (esta constitución, la arquitectura, los ADR, el plan salvo la
  columna de estado) se tocan como el código común: con la tarea «Documentos del proyecto»
  tomada.
- **En los archivos compartidos cada módulo toca solo lo suyo:** en el
  [glosario](glossary.md), su sección; en [qué necesita internet](../chapters/what-needs-internet.md),
  sus filas. No se editan las líneas de otro módulo.
- **Antes de subir,** siempre: traer `main` (`git pull --rebase`), volver a correr los controles
  que le tocan al cambio («Antes de subir», abajo) y recién entonces subir.
- **Carlos atiende una cosa por vez:** cada sesión le dice en qué módulo y en qué paso está, al
  principio de cada mensaje.

### Antes de subir

`pnpm check` corre los tipos, los límites de tamaño y complejidad, qué puede importar a qué,
las pruebas unitarias con su cobertura, las dependencias con fallas conocidas, que los enlaces de
la documentación funcionen (ADR-016) y que el plan de trabajo de la construcción sea coherente (`pnpm
plan`). No se sube nada que no pase los controles que le tocan:

| Qué cambia | Qué se corre |
|---|---|
| Solo archivos `.md`, ninguno del plan de trabajo | `pnpm links && pnpm secrets` |
| Solo archivos `.md`, con alguno del [plan de trabajo](work-plan/README.md) | `pnpm links && pnpm secrets && pnpm plan` |
| Cualquier otro archivo (código, configuración, `package.json`, `.github/`, imágenes) | `pnpm check` entero |

En la construcción, el agente que ejecuta un paquete corre solo las pruebas de lo que tocó, los tipos y
el lint, con salida mínima; el `pnpm check` entero lo corre quien coordina, una vez al final de cada
ola ([plan de trabajo](work-plan/README.md), «Cómo se ejecuta un paquete»).

El manual es de la etapa 5: hasta entonces `pnpm check` no lo arma ni compara sus capturas (`pnpm
manual`, `pnpm manual:check`), y ningún agente saca capturas del manual hasta que Carlos lo pida.
Fuera de los enlaces y del plan de trabajo, `pnpm check` no lee la documentación. GitHub corre `pnpm
check` entero en cada subida igual. Las pruebas de punta a punta corren antes de cerrar un módulo.

## Cómo se cambia

Se cambia con la aprobación de Carlos, en el mismo commit que explica por qué.
