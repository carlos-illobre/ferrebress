# 12 · Mejoras y errores: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista se puede cambiar sin tocar la lógica (constitución, «Cómo se trabaja»). Las reglas están
en [rules.md](rules.md); acá se nombran por su número.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md): «Mis avisos» ([computadora](../../design/mockups/v15/desktop/tickets/), [celular](../../design/mockups/v15/phone/tickets/)), el aviso ([computadora](../../design/mockups/v15/desktop/ticket/), [celular](../../design/mockups/v15/phone/ticket/)), «Todos» ([computadora](../../design/mockups/v15/desktop/all-tickets/), [celular](../../design/mockups/v15/phone/all-tickets/)) y «Errores sin aviso» ([computadora](../../design/mockups/v15/desktop/unreported-errors/), [celular](../../design/mockups/v15/phone/unreported-errors/)).

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (21; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado.
- **Los estados de siempre:** cargando (00 · R7), sin conexión (gris con lo último que se vio y
  «Reintentar», R1.6), sin permiso (00 · R1.8, 02 · R7.7) y vacía (su título y la acción; la explicación en «?», 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.8).
- **Lo que no se puede usar no se ve:** «Todos», «Errores sin aviso» y las acciones de atender
  aparecen solo con «Atender mejoras y errores» (R1.3).

## 1. Más → Mejoras y errores: «Mis avisos»

A donde se llega. Para cualquiera con sesión.

**Muestra:**

- Los avisos propios, del más nuevo al más viejo; primero los que tienen algo sin ver (un cambio
  de estado o un mensaje, R7.2). De cada uno: su número, su tipo, el comienzo del texto, su estado
  (con la versión o el motivo, si los tiene), si frena el trabajo, cuándo se mandó y si está «Sin
  mandar» (R4.1) o unido a otro («Igual al 47», R6.6). Uno unido a otro muestra el estado del
  principal (R6.6).
- Cada vista con su número, sea pestaña, cajón u objeto (00 · R1.2): «Mis avisos», el de R7.2; con el permiso, el paso a «Todos» (R7.3) y a
  «Errores sin aviso», cada uno con su número de cosas nuevas.

**Se puede:**

- Empezar un aviso con «Nuevo aviso» (pantalla 2).
- Abrir un aviso (pantalla 3).
- Cambiar o descartar uno que está «Sin mandar» (R4.2).

**Vacía:** su título y «Nuevo aviso» a la vista, con una sola línea que dice desde dónde se avisa:
desde acá o con «Avisar», en cualquier pantalla. El resto (que sirve para contar lo que anda mal o
lo que se quiere mejorar), en su «?» (00 · R3.6).

**Sin conexión:** la lista se ve gris, con «Reintentar»; los avisos «Sin mandar» y «Nuevo aviso»
siguen andando.

**Atajos de arranque (computadora, con «Atajos de teclado»):** una letra fija para «Nuevo aviso»; ↑ ↓ recorren los avisos; Enter abre
el elegido. En «Otras cosas» de un aviso «Sin mandar», cambiarlo y descartarlo; en «Otras cosas» de la pantalla,
el paso a «Todos» y a «Errores sin aviso».

## 2. El aviso nuevo

Se abre encima de lo que se estaba viendo, sin salir de ahí, desde «Nuevo aviso» o desde «Avisar»
en el menú de la persona (en el celular, en Más), en cualquier pantalla. Al cerrarlo se vuelve a
lo que se tenía, tal como estaba (R2.6).

**El recorrido:**

1. Se elige el tipo: «Algo anda mal» o «Quiero una mejora» (R2.1).
2. Se escribe el texto, lo único obligatorio (R2.5). En la computadora el cursor arranca ahí; en el
   celular, no (00 · R2.12).
3. Si se abrió con «Avisar», se ve la captura ya tapada, con «Quitar» (R3.1, R3.2).
4. Si se quiere, se agregan fotos: de la galería, de la cámara o, en la computadora, pedidas al
   celular (R3.3). Cada una se ve y se puede quitar. Al llegar al tope, agregar se apaga y dice
   cuántas van.
5. Con «Algo anda mal», se puede abrir «Qué pasos van» para verlos (R3.4).
6. Si se quiere, se marca «Me frena el trabajo» (R2.4).
7. «Mandar». Se confirma con el número del aviso, sin frenar (R2.6); sin conexión, dice que quedó
   guardado y que sale solo al volver, también en un dispositivo sin «Trabajar sin conexión» (R4.1).

**Se puede:** cerrar sin mandar (lo escrito queda para la próxima vez en esa sesión) o «Descartar»
(R2.7).

**Errores, en el lugar:** falta el texto; una foto de un formato que no se acepta; el tope de fotos.

**Atajos de arranque (computadora, con «Atajos de teclado»):** una tecla abre «Avisar» desde cualquier pantalla, igual en toda la
aplicación, y no cuenta en el tope de cada pantalla (21 · R3.1); una letra fija manda; Esc cierra
sin perder lo escrito. En «Otras cosas» del aviso, agregar fotos, «Qué pasos van», «Me frena el trabajo»
y «Descartar».

## 3. El aviso

Todo lo de un aviso. Se llega desde «Mis avisos» o desde «Todos».

**Muestra:**

- El número, el tipo, «Me frena el trabajo», el estado (con la versión o el motivo), quién lo
  mandó y cuándo, la versión, el dispositivo y la pantalla desde la que se avisó.
- El texto, la captura, las fotos (cada una se agranda al tocarla) y, con «Algo anda mal», los
  pasos. Si ya se borraron, «Ya no se guardan la captura ni las fotos» (R9.1).
- Los mensajes y los cambios de estado, en orden, con quién y cuándo (R6.5). En el celular, la
  conversación queda guardada y se abre con «Cómo sigue».
- Si está unido a otro, «Igual al 47», con el estado y los mensajes de ese; si tiene avisos unidos,
  cuántos y de quién (R6.6). El autor de un aviso unido no ve el texto ni la captura del otro
  (R1.4).

**Puede quien lo mandó:**

- Escribir un mensaje. El «?» de los mensajes dice que un mensaje mandado no se cambia ni se borra,
  en los dos dispositivos (R6.5).
- Reabrirlo, si está «Resuelto» o «No se hace», con un mensaje obligatorio (R6.4).

**Puede quien atiende,** además:

- Cambiar el estado (R6.3): «Resuelto» pide la versión, con la que está en uso ya puesta; «No se
  hace» pide el motivo.
- Marcarlo «Igual al…», eligiendo el otro por su número o buscándolo por el texto; y «Separar»
  (R6.6, R6.7).
- Bajarlo en un archivo (R8).

**Si otro lo cambió mientras tanto:** el cambio de estado no se guarda y se ve el estado nuevo
(R6.8).

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para escribir un mensaje y para cambiar el estado; Esc
vuelve a la lista. En «Otras cosas» del aviso, reabrirlo, «Igual al…», «Separar» y bajarlo en un
archivo.

## 4. «Todos»

Los avisos de todas las personas. Con «Atender mejoras y errores».

**Muestra:**

- Arriba, cuántos hay «Nuevo», cuántos frenan el trabajo y cuántos tienen un mensaje sin abrir;
  cada número filtra al tocarlo, y tocarlo de nuevo saca el filtro.
- Los filtros, que se combinan: tipo, estado, persona y «Me frena el trabajo» (R6.2). De arranque
  no se ven los terminados ni los unidos a otro.
- Los avisos, primero los que frenan el trabajo y después del más nuevo al más viejo: número,
  tipo, quién, el comienzo del texto, estado, cuándo y cuántos tiene unidos. Se baja de a partes.

**Se puede:**

- Abrir un aviso (pantalla 3); al abrir uno «Nuevo», queda «Visto» (R6.3).
- Elegir varios y bajarlos en un archivo; se avisa que quedan «En el plan» (R8.2).

**Vacía:** «No hay avisos sin atender»; con filtros, «Ningún aviso con estos filtros», con «Sacar
los filtros».

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren; Espacio elige uno para bajar; Enter lo abre. Los filtros
(tipo, estado, persona y «Me frena el trabajo») y bajar los elegidos, en «Otras cosas» de la pantalla.

**Celular:** a la vista, los tres números de arriba; los filtros, en «Otras cosas» de la pantalla (R6.2).

## 5. «Errores sin aviso»

Los errores que nadie avisó (R5). Con «Atender mejoras y errores».

**Muestra:** un renglón por error (el mismo código en la misma pantalla y versión): el código, la
pantalla, la versión, cuántas veces pasó, la primera y la última vez, y «En la entrada» si pasó sin
sesión (R4.4). Los que más pasaron, primero. No dice quién.

**Se puede:** «Pasar a aviso» (R5.3), que abre el aviso armado (pantalla 3).

**Vacía:** «No hubo errores sin avisar».

## 6. Lo que se agrega a otras pantallas

- **El menú de la persona** (en la computadora, su tarjeta; en el celular, en Más): «Avisar»
  (R2.2).
- **Más:** el número junto a Mejoras y errores, la suma de los de «Mis avisos» y «Todos», que no se
  suma al de Más (R7.3; 00 · R1.9).
- **«Algo salió mal»** (00 · R9): su captura se muestra ya tapada (R3.2) y lo que manda llega acá
  (R2.9, R5.1).
- **La luz de conexión** (00 · R4.2): los avisos sin mandar figuran en lo que está por enviar.
- **Administración** ([capítulo 06](../06-administration/screens.md)): los dos ajustes de este
  capítulo (R9.2).
