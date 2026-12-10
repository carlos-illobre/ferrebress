# 16 · Conteos: pantallas

Qué muestra cada pantalla y qué se puede hacer en ella, por su funcionalidad. No dice cómo se ve:
la vista se puede cambiar sin tocar la lógica (constitución, «Cómo se trabaja»). Las reglas están
en [rules.md](rules.md); acá se nombran por su número.

Valen para todas, salvo que se diga otra cosa:

- **En el celular y en la computadora,** con las mismas reglas y los mismos textos, cortos en los
  dos: lo que explica va en una ayuda «?» o en un desplegable (Zócalo 00 · R3.2). En la computadora todo se hace con el mouse y, con el permiso «Atajos de teclado» (Zócalo 13; 02 · R9.2), también con el teclado. En el
  celular, con una mano, el pulgar y sin desplazarse al costado: se cuenta parado frente al estante,
  con la otra mano en la mercadería.
- **Los estados de siempre:** cargando (Zócalo 00 · R7), sin conexión (gris con lo último que se vio y
  «Reintentar», R8.2; contar es la excepción, R8.1), sin permiso (Zócalo 02 · R7.7) y vacía (su título y la acción; la
  explicación en «?», Zócalo 00 · R3.6).
- **Se espejan** con el celular y la computadora vinculados (R1.5).
- **Lo que no se puede usar no se ve:** cada acción aparece solo para quien tiene su permiso
  (R1.2).
- **Mientras se cuenta no se ve el stock de ningún producto** (R4.2): solo en «Revisar y cerrar» y
  en el historial.

**Maqueta:** la de la versión 1.5, para todas las pantallas de este capítulo; dónde vive cada una, en el [inventario de la versión 1.5](../../design/mockups/v15/screens.md).

## 1. Depósito → Conteos: «Para contar»

Lo primero que se ve: qué conviene contar hoy (R7).

**Muestra:**

- Los conteos abiertos, arriba, cada uno con su sector, quién lo empezó, cuándo y cuántos productos
  lleva contados de cuántos; el que lleva más días que el tope, marcado (R5.5).
- Los sectores con productos de conteo vencido, de más a menos, cada uno con cuántos vencidos
  tiene, cuántos son A, B y C, y cuándo se contó por última vez (R7.5).
- Aparte, cuántos productos con el conteo vencido no tienen sector, con el acceso a la lista de
  stock filtrada por «Sin sector» (R7.6).

**Se puede:**

- Retomar un conteo abierto (pantalla 4).
- Empezar el conteo de un sector, con «Contar stock» (pantalla 4).
- Ir a los sectores (pantalla 2) y al historial (pantalla 6).

**Vacía:** si no hay sectores, dice que el primer paso es crear uno y ponerle productos. Si no hay
nada vencido, «Está todo al día», con cuándo vence lo próximo.

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren los sectores, Enter abre el conteo del elegido. Ir a los
sectores y al historial, en «Otras cosas» de la pantalla y, además, a la vista sin letra: «Los
sectores» e «Historial» (Zócalo 00 · R2.14).

## 2. Los sectores

La lista de los sectores, en el orden en que se recorre el local (R2).

**Muestra:** cada sector con su nombre, cuántos productos tiene, cuándo se cerró su último conteo y
quién lo cerró, o «Nunca se contó», y si tiene un conteo abierto (R2.3). Al final, «Sin sector», con
cuántos productos no tienen.

**Se puede,** con «Contar stock»:

- Crear un sector, con solo su nombre; el repetido o el vacío se rechazan en el lugar (R2.1).
- Renombrarlo y cambiarlo de lugar en la lista: en la computadora, arrastrándolo; en el celular, con
  «Subir» y «Bajar», sin arrastrar. Se guarda al hacerlo, con «Deshacer» (R1.6, R2.2).
- Borrarlo: si tiene productos, antes dice cuántos quedan «Sin sector»; con un conteo abierto, no se
  puede y dice por qué (R2.6).
- Abrir un sector (pantalla 3).

**Vacía:** dice para qué sirve un sector y ofrece crear el primero.

**Atajos de arranque (computadora, con «Atajos de teclado»):** una letra fija para crear; ↑ ↓ recorren (el orden se cambia con «Subir» y «Bajar», como en Listas);
Enter abre el elegido. En «Otras cosas» de cada sector, renombrarlo y borrarlo.

## 3. El sector

Un sector y sus productos. Se llega desde la pantalla 1 o la 2.

**Muestra:**

- Su nombre, cuántos productos tiene, su último conteo y, si hay uno abierto, quién lo empezó,
  cuándo y cuánto lleva.
- Sus productos, en orden alfabético, con su código, su descripción, su letra (A, B o C) y cuándo
  se contó cada uno por última vez, con los vencidos marcados. Sin cantidades.
- Sus conteos cerrados (pantalla 6).

**Se puede:**

- «Contar»: empieza el conteo o retoma el abierto, con «Contar stock» (pantalla 4).
- Bajar el PDF para contar en papel (R4.7).
- Sacar productos del sector o pasarlos a otro, eligiendo varios, con «Contar stock» (R3.1).
- Renombrarlo o borrarlo, como en la pantalla 2.

**Vacía:** sin productos, dice que se le ponen desde la ficha, desde la lista de stock o contándolos
acá.

## 4. El conteo

Contar un sector (R4). Es la pantalla que más se usa con el celular.

**Muestra:**

- El sector, cuántos productos lleva contados de cuántos y quiénes están contando.
- Arriba, y siempre al alcance del pulgar en el celular: «Escanear», «Contar escaneando» y el
  buscador. En el celular son dos controles, el buscador y «Escanear»: «Contar escaneando» es una
  forma de «Escanear», que se elige al abrir la cámara (R4.4).
- La lista del sector: primero lo que falta contar, después lo contado, con la cantidad contada,
  quién lo contó y, si todavía no se mandó, que está pendiente (R4.3, R8.3).
- Lo encontrado sin producto, aparte, con su descripción y su cantidad.

**El recorrido de un renglón:**

1. Se elige el producto: escaneando, buscando o tocándolo en la lista (R4.3).
2. Si no es de este sector: si estaba en otro, avisa en cuál, con «Pasarlo acá» y «Cancelar»
   (R3.2); si además ya estaba contado en el conteo abierto de ese otro sector, lo dice sin decir
   con cuánto, porque se cuenta a ciegas, y que va a quedar solo en este (R4.12).
3. Se escribe la cantidad, con el teclado de números en el celular y el cursor ya en la caja en la
   computadora. Una que no vale se dice en el lugar.
4. Si ya estaba contado, por esta persona o por otra: «Ya contaste 8» o «Ana ya contó 8», con
   «Sumar» y «Reemplazar» (R4.5, R4.9).
5. Se confirma y queda listo para el siguiente, sin pasos de más: el cursor vuelve al buscador y,
   si se venía escaneando, el lector queda a un toque.

**Se puede,** con «Contar stock»:

- «Contar escaneando»: la cámara queda abierta y lee de corrido; cada lectura suma 1 al producto
  leído y se ve cuánto lleva; con cada una, el contador muestra un «clic» visible y, en el celular,
  vibra, una vez que la persona tocó la pantalla (R4.4).
- Corregir o quitar un renglón (R4.10).
- Anotar algo «Encontrado sin producto», con descripción y cantidad (R4.8): se ofrece cuando se lee
  un código que no es de ningún producto (R4.6) y también en «Otras cosas» del conteo, para lo que no
  tiene código.
- Descartar el conteo, confirmando con cuántos renglones se pierden (R5.4).
- Ir a «Revisar y cerrar», con «Ajustar stock» (pantalla 5). En el celular es un botón siempre
  a la vista; con todo contado, pasa a ser la acción principal (R6.1).
- Salir: el conteo queda abierto y se retoma después, desde cualquier dispositivo (R5.1).

**Sin conexión:** con trabajar sin conexión habilitado, se sigue contando en el conteo que ya
estaba abierto; cada renglón dice que está pendiente hasta que se manda. «Revisar y cerrar» y
«Descartar» están apagados, y dicen que necesitan conexión (R8). Si al volver la conexión el conteo
ya se había cerrado o descartado, un aviso dice cuántos renglones contados sin conexión se perdieron
y por qué (R8.5).

**Vacía:** un sector sin productos dice que se empieza escaneando o buscando lo que hay en el
estante: lo que se cuenta queda en este sector.

**Atajos de arranque (computadora, con «Atajos de teclado»):** el cursor arranca en el buscador; ↑ ↓ recorren la lista sin sacarlo de
ahí; Enter elige el producto y, en la cantidad, confirma; Esc vuelve al buscador. Letras fijas para
escanear con el celular (Alt + E), «Contar escaneando» y «Revisar y cerrar». «Encontrado sin
producto» tiene letra solo mientras se ofrece, después de leer un código que no es de ningún producto. En «Otras cosas» de cada renglón, corregirlo y quitarlo; «Descartar» el conteo, en «Otras cosas» de la
pantalla.

## 5. Revisar y cerrar

Lo contado contra lo esperado, antes de cerrar (R6). Solo con «Ajustar stock».

**Muestra:**

- El sector, quiénes contaron y cuántos productos se contaron.
- Las diferencias, de la más grande a la más chica: el producto, lo contado, lo esperado y la
  diferencia; las que pasan el tope del ajuste grande, marcadas «Recontar» (R6.2, R6.3). Con «Ver
  costos», cada diferencia en pesos y el total.
- Los contados que coinciden, después, plegados, con cuántos son.
- Los que estaban «sin contar» y ahora tienen su primer número, aparte (R6.7).
- Lo del sector que no se contó, cada uno con «No se contó» (de arranque) o «No hay ninguno», y
  las dos opciones para todos juntos (R6.4).
- Lo encontrado sin producto, que va a las anomalías (R4.8).

**Se puede:**

- Volver al conteo a recontar un producto, desde su renglón (R6.3).
- Elegir qué pasa con cada no contado, o con todos.
- Cerrar, con un botón que dice lo que va a pasar («Cerrar: 12 diferencias, 3 pasan a 0»). Mientras
  se aplica se ve el avance; al terminar, cuántos stocks cambiaron y cuántas anomalías se sumaron.
  Si falla, dice por qué y el conteo sigue abierto, con «Reintentar» (R6.5, R6.6).

**Atajos de arranque (computadora, con «Atajos de teclado»):** ↑ ↓ recorren los renglones; Enter en una diferencia vuelve a contar ese
producto; ← → eligen «No se contó» o «No hay ninguno»; una letra fija para cerrar. Elegir lo mismo
para todos los no contados, en «Otras cosas» de la pantalla.

## 6. El historial y un conteo cerrado

Los conteos cerrados (R6.10).

**Muestra:** la lista, del más nuevo al más viejo, con el sector, cuándo se cerró, quiénes contaron,
quién cerró, cuántos productos se contaron y cuántos tuvieron diferencia. Se filtra por sector. Al
abrir uno: cada renglón con lo contado, lo esperado, la diferencia, quién lo contó y cuándo; lo que
se eligió para lo no contado; lo encontrado sin producto; y, con «Ver costos», las diferencias en
pesos.

**Se puede:** solo mirar; un conteo cerrado no se anula ni se vuelve a abrir (R6.9). Desde un
renglón se va a la ficha del producto.

**Vacía:** «Todavía no se cerró ningún conteo».

## 7. Lo que se suma a otras pantallas

- **En la ficha del producto** ([Catálogo](../07-catalog/screens.md)): su sector o «Sin sector», que
  cambia quien tiene «Contar stock» (R3.1); y su letra, A, B o C, con qué quiere decir y cada cuánto
  se cuenta (R7.7).
- **En Depósito → Stock** ([Stock](../09-stock/screens.md)): el filtro por sector y «Sin sector», y
  elegir varios productos para ponerles un sector (R3.1, R3.4).
- **Al vender** (10): el sector del producto, en el renglón (09 · R3.5).
- **Al recibir mercadería** (11): «Sin sector» en el renglón del producto que no tiene, con la
  elección de uno a un toque, para quien tiene «Recibir mercadería» (R3.3).

## Lo que se agrega a Administración

Las pantallas de Administración están en el [capítulo 06](../06-administration/screens.md): los
siete ajustes de los conteos (R7.8) y las anomalías «Diferencia grande en un conteo», «Conteo
abierto hace mucho» y «Encontrado sin producto» (R9.3), cada una con el enlace a su conteo.
