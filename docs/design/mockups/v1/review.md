# Versión 1 · Para revisar

## Cómo recorrerla

1. Abrí el visor (`docs/design/index.html`, el mismo que se publica en GitHub Pages).
2. A la izquierda, los grupos que empiezan con **«Versión 1 · …»** son esta versión, uno por
   capítulo. Son 58 pantallas y solo hay versión para la computadora.
3. Elegí cualquiera, por ejemplo **Versión 1 · 10 · Vender → Vender**. Desde ahí se navega como en
   la aplicación: el menú de la izquierda, las pestañas y **Más**. No hace falta volver al visor.
   «Abrir sola» la abre en una pestaña entera, que se ve mejor.
4. Todo se usa con el teclado. Apretá **Alt** para ver las letras fijas de la pantalla (ocho como
   mucho); lo demás está en el **«…»** del renglón, de la ficha o de la pantalla, que abre
   **Alt + .**. **Alt 0** pasa al menú.
5. Abajo a la derecha, **«Estados»** cambia lo que muestra la pantalla:
   - **Quién entró:** el Administrador o el Vendedor. Con el Vendedor se ve qué esconde cada permiso.
   - La conexión, el vínculo con el celular y el ambiente de prueba.
   - Los casos de cada pantalla: vacía, con error, otra persona cambió algo…
6. **Más → Configuración** cambia la hora a 12 horas o apaga las animaciones para toda la
   aplicación.

Las pantallas que no tienen carpeta propia se abren desde la pantalla que las tiene. Por ejemplo, la
ficha del producto está en Productos; el cierre de caja, en Caja → Cierres; «Hay N», en Stock. Dónde
está cada una figura en `screens.md`.

## Choques entre reglas

Dos reglas pedían cosas que no podían ir juntas. Carlos aceptó las ocho propuestas: las reglas ya las dicen y la maqueta de la versión 1 ya las muestra.

- **00 · R2.8 (sin teclas de función) contra F1 en 07 y F2 en el lenguaje visual.** Se usó Alt A
  para «Así se calcula» y Alt C para cobrar, y en la ficha quedó también la marca «F1».
  *Propuesta:* sacar F1 y F2 y quedarse con R2.8.
- **Alt E: minimizar el menú (lenguaje visual) contra escanear en Vender (10).** Minimizar quedó en
  la I del menú. *Propuesta:* que el lenguaje visual diga I.
- **06 · R1.8, una tecla por ajuste, contra unos 60 ajustes.** No alcanzan las letras. Hay una tecla
  por grupo y ↑ ↓ adentro. *Propuesta:* que la regla diga «una tecla por grupo».
- **08 · pantalla 2, «al terminar de leer se pasa a ver qué cambia», contra R4.10, «subir varias y
  seguir trabajando».** El salto saca a la persona de lo que estaba haciendo. *Propuesta:* no
  saltar; avisar con «Ver qué cambia».
- **12 · R1.6 contra el gris del marco sin conexión.** El marco apaga la pantalla entera, pero
  «Mis avisos» tiene que seguir andando. Se resolvió en la pantalla. *Propuesta:* que 00 diga que
  una pantalla que anda sin conexión no se pone gris.
- **16 · R4.2 (contar a ciegas) contra R4.12 (mostrar lo contado en otro sector).** Se ve un número
  mientras se cuenta. *Propuesta:* en R4.12 decir solo «ya se contó en Pasillo 1», sin el número.
- **14 · R4.1 (sin conexión no se cierra la caja) contra R7.5 («no se cerró»).** Sin internet a las
  20, la caja aparece como no cerrada aunque se haya contado. *Propuesta:* contar sin conexión y
  mandar el cierre cuando vuelve.
- **07 · R12.11 (al unir, abrir la ficha del unido) contra revisar la cola de Duplicados.** Cada
  unión saca a la persona de la cola. *Propuesta:* quedarse en la cola, con «Ver la ficha» en la
  tostada.

## Opiniones de diseño

Carlos aceptó todas: las reglas ya las dicen y la maqueta de la versión 1 ya las muestra. La única
que no va es la del recargo, en Vender: la anulé, porque Carlos ya había decidido que el total con
recargo se redondea al paso (10 · R5.5), y eso resuelve lo mismo.

### 00 · La aplicación

- **Vender tiene más de veinte atajos, la ficha del producto unos 30 y la del cliente doce.** Nadie
  los va a aprender. *Propuesta:* pocas letras fijas y el resto en el menú «…» del renglón.
- **Los centavos (00 · R8.2) en Para el contador y en los costos** hacen tablas anchas.
  *Propuesta:* pesos enteros en pantalla y los centavos en la planilla.

### 02 · Personas

- **«Solo el primer grupo desplegado» en el rol** obliga a abrir grupo por grupo. *Propuesta:*
  abrir los grupos que tienen algún permiso marcado.
- **Al único Superadministrador se le pueden cortar las sesiones o dar de baja (R7.11):** nadie más
  podría cargar la clave de la IA ni el certificado. *Propuesta:* impedirlo, no solo avisar.
- **Borrar a alguien que nunca entró no tiene «Deshacer» ni confirmación.** *Propuesta:* agregar
  «Deshacer».
- **Cambiarle el nombre a alguien con más permisos** se puede. *Propuesta:* pedir lo mismo que
  para cambiarle los roles.
- **La descripción del rol es opcional,** y «Sin descripción» se ve mal en la lista.
  *Propuesta:* pedirla siempre.

### 05 · Quién hizo qué

- **La tira de días de la cinta** muestra 7; la regla no dice cuántos. *Propuesta:* fijar 7.

### 06 · Administración

- **El tipo de anomalía tiene más de 30 opciones.** Se agruparon por capítulo, y aun así es una
  lista larga. *Propuesta:* elegir primero el capítulo.
- **Las teclas de «Hecho sin conexión» (A aceptar, R rechazar)** son una elección del diseñador, en
  la decisión más delicada de la pantalla. *Propuesta:* que Carlos las confirme.

### 07 · Catálogo

- **«Dar de baja con sus 12 productos» (R2.4)** cuenta los que se dan de baja, pero los que pierden
  el costo son más. *Propuesta:* el botón dice los dos números.
- **El nombre del botón de Unir** («Unir: queda Tarugo S8, con 34 un.») se rompe con descripciones
  largas. *Propuesta:* «Unir en este» y el detalle arriba.

### 08 · Listas de precios

- **Los descuentos «en orden» (R3.2):** los porcentajes encadenados dan lo mismo en cualquier orden.
  *Propuesta:* sacar el orden, o dejarlo solo si hay descuentos en pesos.
- **El promedio de cambio de costo (R6.2)** cuenta lo que está «Para revisar»: un error de lectura
  lo infla. *Propuesta:* calcularlo sin esos.
- **La lista propia tiene «Cómo cobra» y «Ofertas»** porque la regla no las saca. *Propuesta:*
  sacarlas.
- **R11.5 no dice qué modelo de IA usa cada tarea.** *Propuesta:* fijarlo en la regla.

### 09 · Stock y 16 · Conteos

- **16 · R6.4, «No se contó» de arranque:** con renglones sin contar, es fácil cerrar sin mirarlos.
  *Propuesta:* que «Cerrar» avise si quedan sin elegir.

### 10 · Vender

- ~~**El recargo por medio se aplica antes del redondeo (R5.5 y R3.8),** así que el total deja de ser
  redondo al elegir Débito. *Propuesta:* redondear el recargo aparte.~~ *Anulada:* Carlos ya decidió
  redondear el total con recargo al paso.
- **Corregir una venta solo con la caja abierta (R14.2)** deja a la persona sin el botón apenas
  cierra la caja. *Propuesta:* permitirlo hasta el día siguiente con «Anular ventas». *Decisión de
  Carlos:* queda como está, porque la caja cerrada no se toca y lo que falte se arregla con una
  devolución.
- **Pasar un presupuesto o un pedido a venta lleva a Vender** y saca a la persona de la lista.
  *Propuesta:* cobrar en el lugar, con el diálogo de Cobrar.
- **Lo que no se vendió agrupa solo por el texto:** «tarugo nylon 12» y «tarugo de nylon 12 mm» son
  dos grupos distintos. *Propuesta:* poder juntarlos a mano.
- **Cobrar una cuenta (13 · 4) y Cobrar (10 · 2) son casi la misma pantalla.** Acá es un solo
  diálogo. *Propuesta:* que el análisis lo diga así.
- **La insignia de Vender con la cantidad de renglones** (lenguaje visual) no está en R1.9, así que
  no se puso. *Propuesta:* sacarla del lenguaje visual.

### 11 · Compras

- **R5.13, «todo a la vista» en la recepción:** en 1366 × 768 no entra y hay que bajar.
  *Propuesta:* «en una sola pantalla, con el resumen siempre a la vista».
- **R2.3 y R2.7 ponen hasta tres precios en un renglón.** *Propuesta:* el precio con el descuento
  repartido va solo en el detalle del total.
- **Para comprar redondea a la caja sin avisar** (escribís 12 y quedan 20). *Propuesta:* que la regla
  pida el aviso.

### 13 · Clientes

- **El día prometido de un pedido puede quedar vacío (R18),** y entonces nunca vence.
  *Propuesta:* proponer una semana de arranque.
- **Un cliente dado de baja que debe sigue en «Deben todos».** Es correcto, pero sorprende.
  *Propuesta:* dejarlo, con la aclaración que ya tiene.

### 14 · Negocio y caja

- **Comparar «hoy» con «ayer completo» (R9):** a media mañana siempre da una caída enorme.
  *Propuesta:* comparar con ayer hasta la misma hora.
- **En «Este año», el período anterior y el mismo del año pasado son iguales.** *Propuesta:* que la
  regla diga que va una sola comparación.
- **Negocio tiene diez pestañas** y entran justas. *Propuesta:* que Caja sea su propia parte del
  menú, porque es la que más se usa y la única de quien no administra.
- **Con solo «Cargar gastos» no se ve ningún total.** *Propuesta:* ver al menos el total de lo
  propio en el mes.
- **El fondo de arranque es $ 0 (R5.1)** y el primer cierre propone sacar todo. *Propuesta:* que
  Administración lo pida al empezar.
- **El mes que muestra Para el contador** no está en la regla. Se puso el mes anterior.
  *Propuesta:* fijarlo así.

### 17 · Procesos

- **R5.7, comparar la versión vigente «al lado o en su lugar»:** dos dibujos lado a lado no se leen
  en 1366. *Propuesta:* «en su lugar».
- **R4.2, borrar una decisión:** se van los pasos de sus salidas hasta donde se vuelven a juntar.
  *Propuesta:* confirmar que es lo que se quiere.
- **R3.4, los colores de los roles:** hay cinco colores libres. *Propuesta:* un tope de cinco roles
  por dibujo.

## Lo que se corrigió en el kit, sin cambiar reglas

El kit había resuelto estos casos distinto de lo que dicen las reglas. Ahora siguen la regla y no
hace falta decidir nada:

- **El menú esconde por pestaña, no por parte.** El Vendedor ve Productos, Listas, Stock,
  Fallados, Clientes, Proveedores (sin la deuda), Mis avisos, Configuración y Administración, como
  dicen 07, 08, 09 · R1.2 y R6.3, 13 · R1.3, 12, 04 y 06 · R1.2.
- **Quién hizo qué** pide «Ver quién hizo qué» (05 · R3.1).
- **Los números del menú** coinciden con los de cada pantalla.
