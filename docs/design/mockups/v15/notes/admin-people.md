# Versión 1.5 · Personas, configuración, quién hizo qué y administración

Bloque A: capítulos 00 (lo de muestra del marco), 02, 03, 04, 05 y 06. Las pantallas parten de la
versión 1 (copiadas y rehechas) y usan el kit de `common/` sin cambiarlo. Todas en la computadora
y en el celular.

## Lo que vale para todo el bloque

- **La acción principal es la única turquesa** («Autorizar a alguien», «Nuevo rol», «Guardar rol»,
  «Reproducir el día», «Abrir el envío»). Lo demás va liso o suave.
- **Lo que explica va al «?»** al lado de lo que explica: la línea de cada ajuste, el porqué de un
  aviso, cómo se calcula un tope. A la vista quedan el nombre, el valor, el rango (corto: «7 a 730
  días») y los estados.
- **Un aviso que tiene que verse dice el estado en una línea** («Todavía no entró · avisale por
  fuera», «La IA está apagada») y deja el detalle en su «?».
- **Sin el pie de los atajos** en las listas (Archivos de listas, Lectores, IA), como en Catálogo:
  las teclas siguen a la vista con Alt.
- **Los estados vacíos dicen solo el título**, sin el párrafo de abajo.
- **El resumen de arriba, en segundo plano**: tarjetas blancas, el color queda en el ícono y el
  número (Quién hizo qué); los accesos de Administración, chicos y sin sombra.

## Por pantalla

### Usuarios (`users`)

**La tarea:** ver a una persona y manejar su acceso.

- **A la vista:** la lista con el buscador; la tarjeta con nombre, estado, roles, sesiones y celulares
  con huella; «Autorizar a alguien» en turquesa.
- **Se achicó:** «Se perdió un celular» es un botón liso en la computadora y una fila roja suave más
  baja en el celular (sin su subtítulo); el correo de cada fila, en lila apagado; «Sin nombre: se ve
  el correo hasta que entre» quedó «Sin nombre».
- **Se guardó en «?»:** el porqué de cada aviso de la tarjeta (permisos que no tenés, único
  Superadministrador, dada de baja, todavía no entró) y qué pasa al quitar un celular.
- **Arreglo de regla (02 · R5.1):** la tarjeta propia ya no repite sus sesiones ni sus celulares
  (la versión 1 los repetía); en su lugar, «Tus sesiones y celulares · En Configuración», que lleva a
  `device-settings`.
- **Sin permiso:** el marco muestra «Sin permiso» y la pantalla quita «Autorizar» y «Se perdió un
  celular» de la cabecera (ver «Piezas para el kit»).

### Roles (`roles`)

**La tarea:** armar un rol tildando permisos y guardarlo.

- **A la vista:** la lista con su buscador y «Nuevo rol»; en el rol, los tres pasos y «Guardar rol»
  en turquesa; la vista previa a la derecha.
- **Se achicó:** la explicación de cada permiso y el detalle de cada grupo, en lila más claro y más
  chicos (la regla los pide a la vista); el pie de la vista previa quedó «Salir sin guardar lo
  descarta».
- **Se guardó en «?»:** para qué es la descripción, el «Solo lectura» del rol que da permisos que no
  tenés, quiénes pueden recibir el rol.
- **Se sumó (02 · R7.3):** la versión corta de la descripción, que la versión 1 no tenía.

### Configuración (`device-settings`, con `my-devices` e `install-prompt`)

**La tarea:** cambiar cómo anda este dispositivo y cortar lo propio en otros.

- **A la vista:** «Así la tenés»; cada ajuste con su nombre y su control; lo tuyo en otros
  dispositivos, con «Se me perdió», «Cerrar» y «Quitar».
- **Se guardó en «?»:** la línea que explicaba cada ajuste (nombre, animaciones, hora, instalar,
  trabajar sin conexión); a quién vale «Así la tenés»; que la sesión de esta computadora se cierra
  con «Salir».
- **Queda a la vista, corto:** lo que es un estado («El dispositivo pide no animar», «Tiene la huella
  de otra persona», «Vinculada el…», «La copia tiene más de 3 días», «No entra: faltan 120 MB»).
- El aviso para instalar sigue en el celular (`?prompt=install`).

### Quién hizo qué (`audit-log`)

**La tarea:** encontrar qué pasó, quién lo hizo y cuándo.

- **A la vista:** los filtros, la lista y el detalle de la elegida.
- **Se achicó:** las tres cuentas de arriba, en tarjetas blancas; la tira del día dice solo «Hoy · de
  8 a 12 h» y «Ver el día».
- **Se guardó en «?»:** qué es «hora no confirmada» y por qué no se guardan los datos personales de
  un cliente.

### La cinta (`audit-tape`)

**La tarea:** ver el día como una grabación.

- Aprobada «tal cual»: solo cambió la piel. «Reproducir el día» pasó a turquesa.

### Administración (`administration`)

**La tarea:** ver y cambiar un ajuste de todos.

- **A la vista:** los grupos a la izquierda; cada ajuste con su nombre, su rango corto y su valor.
- **Se achicó:** la franja «vale para todos» quedó una línea chica con su «?»; los accesos (Anomalías,
  IA, Archivos, Lectores), chicos y sin sombra, con subtítulos de dos o tres palabras.
- **Se guardó en «?»:** la línea que explica qué cambia cada ajuste, el certificado de ARCA, la zona
  horaria, las categorías y los datos del negocio.
- **Celular:** la lista de grupos con accesos compactos; en cada grupo, el ajuste con solo su rango y
  su «?» (06 · R1.9). «Falta cargarla» sigue a la vista.

### Anomalías (`anomalies`, con `offline-review`)

**La tarea:** revisar una anomalía y resolverla.

- **A la vista:** estado, lista, detalle y la acción de la elegida («Abrir el envío», «Marcar
  revisada»).
- **Se achicó:** los filtros de capítulo y tipo, sin rótulo (dicen «Capítulo» y «Tipo» adentro) y en
  la misma línea que los estados, que en la versión 1 se rompían en tres renglones.
- **Se guardó en «?»:** cómo se cierra «Hecho sin conexión» y qué hacen aceptar y rechazar (queda a
  la vista «Una decisión no se deshace»).

### Archivos de listas (`list-files`)

**La tarea:** ver cuánto ocupan y bajar o borrar uno.

- **A la vista:** «80 MB de 100 MB» con su barra; la lista con su estado, su fecha, cuánto ocupa y
  sus botones.
- **Se guardó en «?»:** cómo se borran solos y dónde se fija el tope.
- **Arreglo de regla (06 · R10.1):** la lista va del más nuevo al más viejo (la versión 1 la
  ordenaba al revés).

### IA (`ai-settings`)

**La tarea:** prender o apagar la IA y ver cuánto gasta.

- **A la vista:** «Usar la IA» con lo gastado en grande; cada funcionalidad con su interruptor, su
  estado («Prendida», «Apagada»), lo del mes y su modelo; la clave; el tope y los intentos.
- **Se guardó en «?»:** qué hace cada funcionalidad y qué pasa sin ella; cómo se cuenta el mes; la
  clave; el tope; los intentos; el detalle de cada aviso (apagada, falta la clave, rechazada, tope,
  80 %), que a la vista dice solo su titular.

### Lectores (`readers`)

**La tarea:** ver los lectores de cada proveedor y activar o desactivar uno.

- **A la vista:** la tabla por proveedor con su interruptor; en el detalle, proveedor, estado
  (pastilla), última lista y «Desactivar» / «Activar».
- **Se guardó:** lo conversado con la IA, en un desplegable con su resumen («2 de 3 intentos · US$
  0,42»); el estado y «un lector no se edita», en «?».

### 00 · Lo de muestra del marco

Avisos (versión nueva, «Hay que actualizar», algo sin conexión que no pasó), Sin permiso, el
detalle de lo pendiente, Algo salió mal y Más viven en el kit (`common/frame.js` y
`common/phone-frame.js`) y se ven desde el panel «Estados» de cualquier pantalla. No tienen carpeta
en la versión 1, así que no se hicieron aparte; se recorrieron sobre las pantallas del bloque, sin
errores. Lo que les sobra, para quien toque el kit:

- **Algo salió mal:** la línea «Si avisás, va la captura…» puede ir a un «?» al lado de «Avisar y
  seguir».
- **Hay que actualizar:** «Esta versión ya no la entiende el servidor…» puede ir a un «?»; a la vista,
  el título y «Actualizar».
- **Sin permiso:** «Lo tienen», «Te lo puede dar» y «Tus roles» pueden ir en un desplegable cerrado
  con su resumen («Te lo da Lucía Ferreyra»); a la vista, qué falta, «Ir a Vender» y «Copiar el
  pedido».

## Piezas para el kit

- **La cabecera sin permiso.** Con la pantalla negada el marco no lanza `fb:ready`, pero copia igual
  los botones de `#header-actions`: «Autorizar a alguien» se veía sobre el aviso de «Sin permiso».
  Lo arreglé en `desktop/users/users.js` (al cargar, si `FB.denied`, quita los botones con
  `data-need`). Propuesta: que `buildFrame` no copie `#header-actions` cuando la pantalla está
  negada.
- **Una fila de ajuste con «?»** (nombre + «?» + rango corto + control): la armé en
  `administration`, `ai-settings` y `device-settings`. Conviene pasarla al kit como `.setting` con
  `data-help`.
- **El enlace grande a otra pantalla** (`.me-link`, en `users`): una fila con ícono, título, una
  línea chica y chevrón.
- **Ojo, archivos compartidos:** `desktop/administration/block.css` y `icons-more.js` los cargan
  pantallas de otros bloques (Mejoras y errores, Procesos, Quién hizo qué). No los toqué: los
  cambios de Administración están en `administration.css`.

## Lo que en la documentación frena el minimalismo

1. **«En la computadora, cada ajuste con la línea que explica qué cambia y su rango» (06 ·
   pantalla 1).**
   - **Lo que hice:** la línea va al «?» al lado del nombre; el rango queda a la vista, corto.
   - **Propuesta:** que la regla pida «el nombre, el valor y el rango; lo que explica, a mano».
2. **«Cada permiso con su explicación» (02 · pantalla 2, R7.1).** Con 50 permisos, la pantalla del
   rol es un muro de texto.
   - **Lo que hice:** la dejé a la vista, más chica y más clara.
   - **Propuesta:** la explicación en un «?» por permiso, o visible solo en el grupo abierto.
3. **«Se perdió un celular», resaltado en rojo con borde en el celular (02 · pantalla 1).**
   - **Lo que hice:** sigue rojo suave con borde, pero de una línea y sin subtítulo.
   - **Propuesta:** que la regla pida «que se distinga de las personas», sin el color.
4. **Los avisos de la tarjeta de la persona y de la IA (02 · R3, R5; 06 · R13).** Las reglas dicen
   qué explicar y no separan el estado del porqué.
   - **Propuesta:** como en las notas del piloto, distinguir lo que tiene que verse (el estado) de lo
     que explica (va en «?»).
5. **Las claves y el porqué en Anomalías (06 · R9.9): «Una decisión no se deshace» y qué hacen
   aceptar y rechazar.**
   - **Lo que hice:** a la vista, solo «Una decisión no se deshace»; el resto, en «?». Al rechazar se
     sigue pidiendo confirmación, que lo explica entero.
6. **La versión corta de la descripción del rol (02 · R7.3)** faltaba en la versión 1.
   - **Lo que hice:** la sumé, porque la regla la pide: en la computadora, «Versión corta» debajo de
     la descripción, con su cuenta de 40; en el celular, «Descripción corta» a la vista y la larga en
     un desplegable. Las listas de roles del celular (Roles y los roles de una persona) muestran la
     corta. Es obligatoria al guardar.
