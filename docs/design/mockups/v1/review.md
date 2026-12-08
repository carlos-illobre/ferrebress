# Versión 1 · Para revisar

## Cómo recorrerla

1. Abrí el visor (`docs/design/index.html`, el mismo que se publica en GitHub Pages).
2. A la izquierda, los grupos que empiezan con **«Versión 1 · …»** son esta versión, uno por
   capítulo. Son 58 pantallas, en la computadora y en el celular (ver «El celular», más abajo).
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

## El celular

**Carlos aceptó todas las propuestas de esta sección (la opción «a» de cada una), ya están en las
reglas y la maqueta del celular ya las muestra.** Lo que sigue queda como registro de lo que se
propuso. Dónde verlas: Recibir arranca en la foto (`receive-goods`); Pedido a proveedor, en cajas
(`purchase-order?po=0139`); Vender, con cliente, buscador, escanear y cobrar a la vista; las
pestañas que no entran, en «Más» al final de la tira; Quién hizo qué, con «Actualizar solo» en el
«…» y la cinta de seis personas más «Otras N»; Anomalías, con la hoja de «Marcar revisada»;
Duplicados, con las «Claude: puede ser» al final; Lo que no se vendió y Avisos → Todos, con los
filtros en el «…»; la ficha del cliente, con lo secundario en el «…»; Negocio, con una comparación
a la vista; «Para el contador», un bloque por comprobante; el cierre, con cinco billetes y «Más
billetes y monedas»; Gastos, con la franja de los de todos los meses y la lista con búsqueda de las
categorías (estado `?cats=9`); el conteo, con «Contar escaneando» dentro de «Escanear» y «Revisar y
cerrar» en el «…» mientras falta contar (estado `?sector=done`, con todo contado).

### Cómo recorrerlo

1. En el visor (`docs/design/index.html`), elegí cualquier pantalla de un grupo **«Versión 1 · …»**
   y, arriba, **Celular**. Las 58 están en los dos tamaños; el celular se ve en 390 × 844, dentro
   del marco de un teléfono. La dirección guarda lo elegido (por ejemplo `#v1-sale/phone/1`).
2. Empezá por **Vender**. Abajo está el menú de cinco partes: Vender · Catálogo · Depósito · Negocio
   · Más. Arriba, las pestañas de cada parte (en Vender, también Caja y Cierres), que se corren de
   costado si no entran. **Más** es una hoja con el resto, «Avisar» y «Salir».
3. Se usa con el dedo, como en un teléfono: lo principal está abajo, a mano del pulgar (el buscador,
   «Escanear», «Cobrar»). Lo secundario está en el **«…»** del renglón, de la ficha o de la pantalla.
   Las hojas se cierran con la X o arrastrándolas hacia abajo. «‹ Atrás», arriba a la izquierda,
   vuelve a donde estabas.
4. La lengüeta **«Estados»**, a la derecha, cambia lo mismo que en la computadora: quién entró (el
   Administrador o el Vendedor), la conexión (sin conexión, en rojo, servidor caído), el vínculo con
   la computadora, la cámara y los casos de cada pantalla. Lo elegido sigue al navegar.
5. En el lector de códigos, la lectura se simula tocando el recuadro. «Abrir sola» la abre en una
   pestaña, centrada y con el ancho de un teléfono; también se puede abrir en un celular de verdad.

Las pantallas sin carpeta propia se abren desde la que las tiene, igual que en la computadora: la
ficha del producto, desde Productos; Cobrar, desde Vender; el cierre de caja, desde Vender → Caja.
Dónde está cada una, en la columna «Celular» de `screens.md`.

### Choques entre reglas

- **11 · R5.13 contra 11 · `screens.md`, pantalla 5 (el orden de «Recibir» en el celular).** La regla
  dice primero la foto; la pantalla pone antes «De quién es». Quedó el proveedor como paso 1, con
  «Sacá la foto primero» arriba. *Propuesta:* que el primer paso sea la foto, y el proveedor salga
  de ella o se elija solo si no hay foto.
- **11 · R5.11 («el botón dice lo que va a pasar») contra 00 · R3.2 (los textos del celular,
  resumidos).** «Recibir y sumar $ 257.662 a la deuda» no entra en el ancho. Quedó «Recibir y sumar
  $ 257.662», con «Suma a la deuda» en el resumen de arriba. *Propuesta:* que R5.11 admita el texto
  corto del celular.

### Opiniones de diseño

#### 00 · La aplicación

- **Vender tiene demasiadas acciones para un teléfono.** *Propuesta:* que el análisis diga cuáles
  van a la vista en el celular (cliente, buscar, escanear, cobrar) y el resto vaya al «…».
- **Las tiras de pestañas de Negocio (seis más Clientes, Proveedores y «Lo que no se vendió») y de
  Depósito (seis) no entran:** las del final no se ven. *Propuesta:* Negocio con sus seis y el resto
  en un «Más» de la tira; en Depósito, juntar Para comprar, Pedidos y Recibir en una «Compras».
- **«Hay N / Sacar N» y el WhatsApp comparten el código con la computadora y traen sus textos
  largos.** *Propuesta:* que esos módulos tengan los dos juegos de textos (00 · R3.2).

#### 02 · Personas

- **El cursor en el correo al abrir «Autorizar a alguien»:** en el celular sube el teclado y tapa la
  hoja. *Propuesta:* que la regla diga «en la computadora».

#### 05 · Quién hizo qué

- **R4.6 y R4.12, «Actualizar solo» con los KB por minuto en el título:** compite con el título y
  con el vínculo. *Propuesta:* en el «…» de la pantalla, y los KB solo con la opción prendida.
- **R4.11, una columna por persona en la cinta:** con diez personas quedan columnas de 30 px.
  *Propuesta:* las seis con más acciones y una columna «Otras N» que se abre.

#### 06 · Administración

- **Pantalla 1, todos los ajustes en una pantalla:** en el celular son más de 50 campos seguidos.
  *Propuesta:* una página por grupo, como en los Ajustes del teléfono (así quedó).
- **R1.8, una letra por grupo:** en el celular no hay teclado. *Propuesta:* que diga «en la
  computadora».
- **Pantalla 2, la nota antes de «Marcar revisada»:** el teclado separa la nota del botón.
  *Propuesta:* que «Marcar revisada» abra una hoja corta con la nota y «Listo».

#### 07 · Catálogo

- **Duplicados, «Claude: puede ser»:** comparar en el celular dos productos sin foto es fácil de
  errar. *Propuesta:* al final de la cola, con «Después» como botón principal, o solo en la
  computadora.

#### 08 · Listas de precios

- **R6, aplicar una lista desde el celular:** cambia cientos de precios y el detalle se ve de a poco.
  *Propuesta:* aplicar desde el celular solo las listas sin «Para revisar» ni bajas masivas.
- **R2.4, dar de baja un proveedor no se deshace:** en el celular un toque de más pesa más.
  *Propuesta:* pedir que se escriba su nombre, o dejarlo para la computadora.

#### 10 · Vender

- **R14, corregir una venta:** cantidades y cobro de la diferencia, con el cliente esperando.
  *Propuesta:* en el celular, anular y volver a vender; corregir, en la computadora.
- **R19.4, «Lo que no se vendió» con cuatro períodos y cinco motivos:** los motivos se corren de
  costado y el rango pide fechas a mano. *Propuesta:* Hoy, Semana y Mes; el rango, en la computadora.

#### 11 · Compras

- **R4.3, redondear a la caja:** con − y + el paso es una caja y una cantidad suelta se redondea
  igual. *Propuesta:* que el campo diga «cajas» cuando el producto viene de a N.
- **Se puede confirmar una recepción con todo en 0** («Recibiste 0 productos»). *Propuesta:* que
  «Confirmar» pida al menos una cantidad o un renglón sin producto.

#### 12 · Avisos

- **R6.2, los filtros de «Todos» además de los tres números:** cuatro filtros para una lista corta.
  *Propuesta:* en el celular, los tres números y el estado.

#### 13 · Clientes

- **Pantalla 2, la ficha tiene demasiado para un teléfono.** *Propuesta:* la configuración de la
  cuenta corriente, Unir, Dar de baja y Borrar, solo en la computadora.
- **R1.8, Datos se guarda al salir del campo:** en el celular se sale sin querer (al cerrar el
  teclado, al correr la pantalla). *Propuesta:* editar los datos en una hoja con «Guardar».

#### 14 · Negocio y caja

- **Dos comparaciones por número:** en las tarjetas chicas quedan apretadas. *Propuesta:* a la vista,
  la del período anterior; la del año, en la explicación al tocar.
- **Las tablas de «Para el contador» no entran a lo ancho.** Quedó un bloque por comprobante.
  *Propuesta:* que el detalle completo vaya solo en la planilla.
- **Contar los billetes son 14 renglones.** *Propuesta:* los billetes más usados y el resto en «Más
  billetes y monedas».
- **Los gastos para confirmar, arriba de todo, empujan los totales.** *Propuesta:* una franja «3
  gastos para confirmar» que se abre al tocarla.
- **El mensaje de WhatsApp del cierre es largo y se corta en la hoja.** *Propuesta:* el contado, la
  diferencia y el enlace; el resto, en el PDF.
- **Las categorías de gasto en botones entran hasta unas ocho.** *Propuesta:* con más, una lista con
  búsqueda.

#### 16 · Conteos

- **Pantalla 4, cuatro controles grandes abajo** (el buscador, «Escanear», «Contar escaneando» y
  «Revisar y cerrar»): la lista se achica. *Propuesta:* «Contar escaneando» como forma de
  «Escanear», y «Revisar y cerrar» en el «…» mientras falta mucho.

#### 17 · Procesos

- **R4.5, el editor entero en el celular:** dibujar varias ramas en 390 px es lento. *Propuesta:*
  en el celular, corregir (texto, quién, borrar, mover); agregar decisiones y cambiar flechas, en la
  computadora.
