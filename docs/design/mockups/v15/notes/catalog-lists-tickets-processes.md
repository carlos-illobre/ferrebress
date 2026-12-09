# Versión 1.5 · Catálogo, Listas, Mejoras y errores, Procesos

Bloque B de la 1.5: los capítulos 07 (menos `products`, que es del piloto), 08, 12 y 17, en la
computadora y en el celular. Cada pantalla parte de la de la versión 1, con la piel del kit, y sigue
las decisiones del piloto (`../design-notes.md`, «Lo que decidió Carlos sobre el piloto»).

## Lo que se repite en todas

- **La fila de teclas al pie se fue.** Las teclas se ven con Alt (00 · R2) y lo demás va en un «?»
  al lado del buscador o del título. Es lo mismo que hizo el piloto en Catálogo.
- **Los números que filtran son pastillas chicas** (`.pl-stat` en Listas y Ver qué cambia, `.tk-stat`
  en Todos), en una fila al lado de la búsqueda, y no tarjetas grandes. El que vale cero no se
  muestra, salvo que sea el filtro puesto.
- **Un solo turquesa por pantalla.** Si había dos acciones turquesas, la segunda pasó a contorno
  violeta («Cargar una oferta», «Cambiar el estado»).
- **Lo que se usa poco va al «…» de la pantalla** («Otras cosas», que el teclado de cada capítulo
  ya nombra): «Descartar» y el archivo en Ver qué cambia, «Dar de baja» en el proveedor, «Igual al…»,
  «Bajar» y «Escribir» en el aviso, «Borrar» en el proceso, «Bajar» y «Descartar el borrador» en el
  editor.
- **«opcional» en los campos se fue**: solo el nombre del proveedor es obligatorio y su error lo dice.

## Por pantalla

### `duplicates` · Catálogo → Duplicados (07 · 3 y 4)

- **La tarea:** decidir si los dos productos son el mismo.
- **A la vista:** la comparación lado a lado, lo distinto en amarillo, y «Es el mismo» (o «Después»
  en una «Claude: puede ser»).
- **Se achicó:** el número de pendientes y el filtro van en una línea; el filtro por motivo es un
  desplegable con su cantidad, en vez de cinco chips en tres renglones.
- **Se guardó en «?»:** la leyenda «Distinto / Igual, en gris», la explicación de «Misma
  descripción», el «ante la duda, dejala para después» (queda «Ante la duda, después», chico) y ↑ ↓.
- **Celular:** el filtro también es desplegable (los chips obligaban a correr la fila al costado).
- `merge.js` y `merge.css` (Unir) quedan como estaban: los usa la ficha del piloto.

### `price-lists` · Catálogo → Listas (08 · 1 y 2)

- **La tarea:** encontrar un proveedor y ver qué tiene pendiente; subir una lista.
- **A la vista:** el buscador, «Subir una lista» (turquesa) y, por proveedor, su última lista y lo
  pendiente.
- **Se achicó:** el contacto, en una línea (vendedor · teléfono); el correo y la nota, en otra más
  apagada y cortada. El motivo de «No se pudo leer», en una línea cortada con el texto entero al
  pasar el mouse. «Proveedor nuevo» es un botón llano. «8 proveedores y la lista propia» es una línea
  chica.
- **Se guardó en «?»:** «ya no cuenta para el más barato», soltar el archivo, ↑ ↓ y Enter.
- **Subir una lista:** el texto del arrastre es «Excel, CSV o PDF con texto · hasta 30 MB» con un
  «?»; los archivos de ejemplo de la maqueta van en un desplegable; «Completa / Solo cambios» lleva
  una aclaración de cinco palabras.
- **Celular:** «Dados de baja» vive en el «…» (ya estaba ahí) y su chip aparece solo con el filtro
  puesto.

### `price-list-review` · Ver qué cambia y aplicar (08 · 3 y 6)

- **La tarea:** revisar lo que cambia y aplicar.
- **A la vista:** de quién y de cuándo es, si es completa, «Lector nuevo: revisala», los números que
  filtran, el detalle con «Para revisar» primero y «Aplicar: 4 nuevos, 31 costos, 2 bajas», el único
  botón de la cabecera.
- **Se achicó:** el archivo, quién la subió y el lector, una línea apagada debajo. Los números
  perdieron sus subtítulos salvo el promedio. Los títulos de grupo, cortos.
- **Se guardó:** «Descartar» y «Bajar el archivo original» en el «…»; en «?», qué es «Para
  revisar», que el promedio no los cuenta, que los nuevos entran sin precio y las teclas.
- **Celular:** los números son pastillas en dos renglones con su «?».

### `supplier` · El proveedor (08 · 4 y 7)

- **La tarea:** ver y cambiar los datos del proveedor y cómo cobra.
- **A la vista:** las partes (Datos, Cómo cobra, Listas, Productos, Ofertas) y el formulario.
- **Se achicó:** «Se guarda solo, con «Deshacer»» y «Solo lectura…» son una línea apagada.
  «Terminadas y anuladas», en un desplegable.
- **Se guardó:** «Dar de baja» en el «…» (era un bloque fijo al pie); en «?», el plazo de pago, los
  descuentos encadenados, el IVA de arranque, qué pasa al reactivar y cómo funciona una oferta. «Los
  datos los ve cualquiera con sesión» se sacó: no le sirve a quien mira.

### `own-list` · La lista propia (08 · 8)

- **La tarea:** cargar los productos propios y los servicios.
- **A la vista:** «Bajar la planilla modelo» y «Subir una lista», arriba; lo que tiene.
- **Se achicó:** el párrafo de qué es, a una línea; las columnas de la planilla, en pastillas.
- **Se guardó en «?»:** qué no tiene la lista propia y cómo se llena «precio» y «Servicio». Los dos
  botones repetidos dentro de la tarjeta se sacaron (están en la cabecera).

### `tickets` · Más → Mejoras y errores → Mis avisos (12 · 1)

- **La tarea:** ver cómo van mis avisos y mandar uno nuevo.
- **A la vista:** «Nuevo aviso» y la lista, con lo que cambió marcado.
- **Se achicó:** el resumen («2 cambiaron · 6 mandados · 1 sin mandar»); «Abrir ›» es solo la flecha;
  la fecha, apagada.
- **Se guardó en «?»:** el texto de la lista vacía y el de sin conexión.

### `ticket` · El aviso (12 · 3)

- **La tarea:** leer qué pasó con el aviso y contestar.
- **A la vista:** el texto del aviso (18 px), su estado y la conversación con «Mandar».
- **Se achicó:** «Cambiar el estado» es el único botón de la cabecera (contorno violeta).
- **Se guardó:** los seis datos (quién, cuándo, versión, dispositivo, pantalla, número) en un
  desplegable «Datos» con su resumen; «Los últimos pasos», plegados; «Igual al…», «Separar»,
  «Bajar» y «Escribir» en el «…»; «Un mensaje mandado no se cambia ni se borra», en «?» en la
  computadora (en el celular queda visible, chico, debajo de la caja).

### `all-tickets` · Todos (12 · 4)

- **La tarea:** encontrar los avisos que hay que atender.
- **A la vista:** los tres números que filtran (pastillas), la lista con los que frenan primero.
- **Se achicó:** los filtros sin rótulos («Los dos tipos», «Sin terminar», «Todas las personas») y
  sin «· Alt T» escrito; «Me frena».
- **Se guardó en «?»:** el orden, cómo filtran los números y las teclas.

### `unreported-errors` · Errores sin aviso (12 · 5)

- **La tarea:** ver qué errores pasan más y pasarlos a aviso.
- **A la vista:** la tabla con la barra de cuántas veces.
- **Se achicó:** «Pasar a aviso», botón llano; el resumen, «5 errores · 40 veces».
- **Se guardó en «?»:** el aviso grande de qué es esta lista y los 90 días.

### `processes` · Más → Procesos (17 · 1)

- **La tarea:** encontrar un proceso y abrirlo.
- **A la vista:** el buscador y la lista. «Crear un proceso» para quien dibuja.
- **Se guardó en «?»:** el tope de procesos y las teclas.

### `process` · El proceso (17 · 2)

- **La tarea:** ver el dibujo.
- **A la vista:** el dibujo, «Dibujar» (turquesa) y «Bajar».
- **Se achicó:** el nombre y «para qué es» se ven como texto hasta tocarlos; la fecha de publicado,
  apagada; el aviso del borrador, una línea («Hay un borrador de Marcos Paz, ayer 18:20»). Se sacó
  «Seguir dibujando» del aviso: es el mismo «Dibujar» de la cabecera.
- **Se guardó:** «Borrar» en el «…»; en «?», que el borrador no vale hasta publicarse.

### `process-editor` · El editor (17 · 3)

- **La tarea:** dibujar y publicar.
- **A la vista:** el dibujo, las herramientas para agregar, la caja elegida y «Publicar».
- **Se achicó:** «Está completo: se puede publicar» pasó a «Listo para publicar», chico y verde.
- **Se guardó:** «Bajar» y «Descartar el borrador» en el «…»; en «?», qué va en «Quién lo hace», el
  largo de las respuestas y las teclas.

## Lo que en la documentación frena el minimalismo

1. **Listas muestra todo el contacto de cada proveedor (08 · 1, R1.3):** vendedor, teléfono, correo y
   nota en cada renglón.
   - **Lo que hice:** una línea (vendedor · teléfono) y otra apagada y cortada (correo · nota).
   - **Propuesta:** que la lista diga nombre y teléfono, y el resto quede en la ficha del proveedor.
2. **El motivo de «No se pudo leer», en la lista (08 · 1):** puede ser largo.
   - **Lo que hice:** una línea cortada, con el texto entero al pasar el mouse.
   - **Propuesta:** «un motivo corto» en la lista y el entero en el proveedor.
3. **Los números de arriba (08 · 1 y 3, 12 · 4):** la regla pide cuántos hay de cada cosa, también
   cuando es cero.
   - **Lo que hice:** pastillas chicas; las que valen cero no se muestran.
   - **Propuesta:** que la regla diga «los que tienen algo».
4. **Ver qué cambia: archivo, quién la subió y cuándo (08 · 3, R6.2), y «sin los Para revisar» en el
   promedio.**
   - **Lo que hice:** el archivo y quién, una línea apagada; lo del promedio, en «?».
5. **«Dar de baja» del proveedor:** la pantalla 4 no dice dónde va; la versión 1 lo tenía como un bloque
   fijo al pie de Datos.
   - **Lo que hice:** al «…», como dice el teclado («Otras cosas» de la ficha).
   - **Propuesta:** que `screens.md` diga «en Otras cosas» también para el celular y el mouse.
6. **Mis avisos vacía (12 · 1):** «dice que desde acá, o con «Avisar» desde cualquier pantalla, se
   cuenta lo que anda mal».
   - **Lo que hice:** una línea («Contá lo que anda mal o lo que querés mejorar») y lo de «Avisar», en «?».
   - **Propuesta:** que la vacía diga qué hacer en una línea, con el botón; el «desde dónde», en la ayuda.
7. **Los filtros por motivo de Duplicados (07 · 3, R11.8):** «un filtro por motivo, cada uno con su
   cantidad».
   - **Lo que hice:** un desplegable con la cantidad en cada opción, no cinco chips.
8. **La fila de teclas al pie de cada lista:** varias pantallas de la versión 1 la tenían; ningún
   `screens.md` la pide, pero el teclado de cada capítulo enumera las teclas.
   - **Lo que hice:** al «?» y a Alt.
   - **Propuesta:** que 00 · R2 diga que las teclas se descubren con Alt y en la ayuda, nunca en una fila fija.

## Piezas para pasar al kit

- **La pastilla con número que filtra** (`.pl-stat` en `phone/price-lists/lists.css` y
  `desktop/price-lists/lists.css`; `.tk-stat` en `desktop/tickets/tickets.css`): un botón chico con
  ícono, nombre y número, en el tono de lo que cuenta, que se marca con un anillo violeta.
- **La píldora de las pestañas se mide antes de que cargue Kanit** (`placeInk` en `frame.js`): queda
  más ancha o corrida, y también cuando una pantalla suma un número a una pestaña. Lo arreglé en mis
  pantallas volviendo a medirla con `document.fonts.ready` (`duplicates.js`, `price-lists.js`,
  `review.js`, `supplier.js` y `tickets-data.js`); conviene que lo haga el kit en `placeInk` y en
  `setCount`.
- **Acciones que van al «…»:** botones `hidden data-dots-item data-act="…"` en la cabecera, más
  `FB.refreshDots()` al redibujarla. Funciona con el kit tal como está; conviene documentarlo.
- **`block.css` e `icons-more.js`** de Administración: las pantallas 12 y 17 de la versión 1 los
  tomaban de `desktop/administration/`, que es de otro bloque. Para no depender de él, están copiados
  en `desktop/tickets/` y las ocho pantallas los toman de ahí. Cuando se haga Administración, que vivan
  en un solo lugar (el kit).
