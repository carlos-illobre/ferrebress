# 17 · Procesos: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista se puede cambiar sin tocar la lógica (constitución, «Cómo se trabaja»). Las reglas están
en [rules.md](rules.md); acá se nombran por su número.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; la lista ([computadora](../../design/mockups/v15/desktop/processes/), [celular](../../design/mockups/v15/phone/processes/)), el proceso ([computadora](../../design/mockups/v15/desktop/process/), [celular](../../design/mockups/v15/phone/process/)) y el editor ([computadora](../../design/mockups/v15/desktop/process-editor/), [celular](../../design/mockups/v15/phone/process-editor/)).

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (21; 02 · R9.2), también con el teclado; en el
  celular, con una mano y sin desplazarse al costado, salvo el dibujo, que se recorre para los
  cuatro lados (R4.6).
- **Los estados de siempre:** cargando (00 · R7), sin conexión (con la aplicación abierta, gris
  con lo último que se vio, la fecha en que se vio, «Reintentar» y bajarlo como imagen, R1.5: una
  excepción a la pantalla común; al recargar sin conexión, la pantalla común), sin permiso (00 · R1.8, 02 · R7.7) y vacía (su título y la acción; la explicación en «?», 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.6).
- **Lo que no se puede usar no se ve:** cada acción aparece solo para quien tiene su permiso
  (R1.2).

## 1. Más → Procesos

La lista de los procesos. Con «Ver procesos».

**Muestra:**

- Un buscador, que filtra mientras se escribe, sin distinguir acentos ni mayúsculas (R1.1).
- Los procesos, en orden alfabético, cada uno con su nombre, para qué es, cuándo se publicó y
  «Viene con la aplicación», si es del sistema y nadie lo cambió (R6.2).
- Con «Dibujar procesos», además: los que todavía no se publicaron nunca («Sin publicar») y los que
  tienen un borrador con cambios («Borrador con cambios») (R5.2).

**Se puede:**

- Abrir un proceso (pantalla 2).
- Crear uno con su nombre, con «Dibujar procesos» (R2.2): abre el editor (pantalla 3). El nombre
  repetido se rechaza en el lugar; al llegar al tope, se dice por qué no se puede (R2.5).

**Vacía:** dice que todavía no hay procesos dibujados; con «Dibujar procesos», ofrece crear el
primero (R6.4).

**Atajos de arranque (computadora, con «Atajos de teclado»):** letras fijas para crear un proceso y para ir al buscador; ↑ ↓ recorren
los procesos sin sacar el cursor del buscador; Enter abre el elegido.

## 2. El proceso

La versión vigente de un proceso, para leerla. Se llega desde la pantalla 1.

**Muestra:**

- El nombre, para qué es y cuándo se publicó.
- El dibujo: los pasos, las decisiones con sus respuestas y las flechas, con quién hace cada paso
  a simple vista, cada rol con su color fijo, y qué roles participan (R3.4). Se achica, se agranda y se recorre, con «+» y «−» a la vista, la rueda del mouse o pellizcando (R4.6).
- Con «Dibujar procesos», si hay un borrador con cambios.

**Se puede:**

- Bajarlo como imagen o como PDF (R5.8); sin conexión, lo último que se vio, solo como imagen, con
  «PDF» en gris (R1.5).
- Con «Dibujar procesos»: «Dibujar» (pantalla 3), cambiar el nombre y para qué es, que se guardan
  al cambiarlos con «Deshacer» (R2.3), y borrar el proceso, con confirmación (R2.4).

**Atajos de arranque (computadora, con «Atajos de teclado»):** las flechas recorren el dibujo siguiendo sus flechas; letras fijas para
bajar y para dibujar; + y − agrandan y achican.

**«Otras cosas» de la pantalla** (00 · R2.14): cambiar el nombre y para qué es, y borrar el proceso.

## 3. El editor

El borrador de un proceso. Con «Dibujar procesos». Se llega desde la pantalla 2 o al crear un
proceso.

**Muestra:**

- Que es el borrador, y cuándo se guardó por última vez (R4.3).
- El dibujo, con lo elegido marcado.
- Lo que le falta para poder publicarse, si le falta algo; cada cosa lleva a su lugar (R5.5).
- Cuántos pasos y decisiones tiene contra el tope (R3.5).

**Se puede, sobre lo elegido** (R4.1):

- Agregar un paso o una decisión después, o al final. Después de una decisión, se pregunta
  «¿Después de qué respuesta?» (R4.1).
- Cambiar lo que dice y quién lo hace; al escribir quién lo hace, se ofrecen los que ya se usaron
  en ese dibujo.
- En una decisión: agregar, cambiar y quitar respuestas.
- Cambiar a dónde va una flecha, eligiendo el paso de destino.
- Mover antes o después: cambia de lugar con el de al lado, y las flechas quedan como estaban. Una
  decisión no se mueve (R4.1).
- Borrar; una decisión con pasos en sus salidas avisa cuántos se van y pide confirmar (R4.2).

**Y además:**

- «Deshacer» y «Rehacer» (R4.4).
- Ver la vigente, sin salir (R5.7).
- «Publicar», con confirmación (R5.4); apagado mientras falte algo, diciendo qué.
- «Descartar el borrador», con confirmación; en un proceso que nunca se publicó, en su lugar está
  borrar el proceso (R5.6).
- Bajar el borrador como imagen o PDF, marcado «Borrador» (R5.8).
- Con un proceso del sistema que la ferretería adaptó: «Ver el que trae la aplicación» y tomarlo
  como borrador (R6.3).

**Errores, en el lugar:** un texto más largo que el tope; el tope de pasos; no se pudo guardar,
con «Reintentar» (R4.3); otra persona cambió el borrador, con quién y el borrador como quedó
(R4.7).

**En el celular:** se toca una caja y se elige qué hacer con ella; nada pide arrastrar (R4.5).

**Atajos de arranque (computadora, con «Atajos de teclado»):** las flechas recorren el dibujo siguiendo sus flechas; Enter cambia lo
elegido; letras fijas Alt + P para agregar un paso, Alt + D para agregar una decisión, Alt + B para
borrar y Alt + U para publicar (R4.5);
↑ ↓ con Alt mueven lo elegido; los de siempre para deshacer y rehacer.

**«Otras cosas»** (00 · R2.14): en la de lo elegido, cambiar quién lo hace, las respuestas de una decisión (agregar, cambiar y quitar) y a dónde va una
flecha; en «Otras cosas» de la pantalla, ver la vigente, «Descartar el borrador» (o borrar el proceso),
bajar el borrador y, en un proceso del sistema adaptado, «Ver el que trae la aplicación». «Ver la
vigente» y «Ver el que trae la aplicación» están además a la vista, sin letra (00 · R2.14).

## 4. Lo que se agrega a otras pantallas

- **Administración** ([capítulo 06](../06-administration/screens.md)): los dos topes de este
  capítulo (R7.3).
