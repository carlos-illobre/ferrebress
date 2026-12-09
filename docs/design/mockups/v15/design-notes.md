# Versión 1.5 · Notas de diseño

La 1.5 es la versión 1 con otra piel: la misma estructura (menú al costado, grillas, pestañas,
tarjetas y botones redondeados) y las mismas reglas, con la paleta y la letra del estilo de
PancakeSwap, menos texto a la vista y una ayuda «?» para lo que antes se explicaba en pantalla.

## El sistema

### Paleta (`common/palette.css`)

Los nombres de los tokens son los de la versión 1, así cada pantalla copiada toma la piel sola:
`--pine` ahora es violeta y `--action` es turquesa.

| Uso | Token | Valor | De dónde sale |
|---|---|---|---|
| Fondo | `--background` | `#F5F2FC` + lavado `#E5FDFF → #F3EFFF` | PancakeSwap usa `#FAF9FA` y ese degradé «bubblegum» |
| Tarjeta | `--surface` | `#FFFFFF`, borde `#E7E3EB` | `cardBorder` |
| Hundido (campos) | `--sunken` | `#EEEAF4` | `input` |
| Texto | `--ink` | `#280D5F` | `text` |
| Texto suave | `--text-2` | `#7A6EAA` | `textSubtle` |
| Marca, foco, pestaña activa | `--pine` | `#7645D9` | `secondary` |
| La acción principal (Cobrar, Guardar) | `--action` | `#1FC7D4`, hundido `#0098A1` | `primary`, `primaryDark` |
| Bien | `--success` | `#31D0AA` | `success` |
| Atención | `--urgent` | `#FFB237` | `warning` |
| Error | `--error` | `#ED4B9E` | `failure` |
| Medios de pago | — | efectivo `#1F9E78`, transferencia `#2F7FE0`, tarjeta `#9A5CF0`, cuenta `#C0762A` | Propios: un color fijo por medio, el mismo en todas partes |

Los textos de color sobre blanco usan una variante más oscura de cada señal (`--success-text`
`#0E8566`, `--urgent-text` `#9A5E00`, `--error-text` `#C0246F`, `--action-text` `#00828A`).

### Letra

- **Kanit** (500 y 600) en títulos, números, importes, botones, pestañas, menú y pastillas: es la
  de PancakeSwap y le da el carácter.
- **Manrope** en el texto corrido, los campos y las tablas: Kanit en párrafos largos se lee
  apretada.
- Las dos son locales (`common/fonts/`).

### Forma

- Radios: 12 en piezas chicas, 16 en botones y campos, 24 en tarjetas, 32 en hojas del celular.
- Sombra mínima de PancakeSwap.
- La acción principal lleva el relieve de PancakeSwap: un borde hundido abajo
  (`inset 0 -2px 0`).
- Los campos van hundidos, sin borde, con un anillo violeta al foco.

### Piezas nuevas (en `common/index.html` y `common/phone.html`)

- **La ayuda «?»:** un botón redondo chico, `class="help-q" data-help="texto o #idDePlantilla"`.
  - En la computadora abre un globo al lado y se cierra con otro clic o con Esc.
  - En el celular abre una hoja con «Entendido» y tiene 44 px de zona de toque.
  - Ahí va lo que la versión 1 escribía debajo de cada cosa: cómo se calcula, por qué, qué pasa si.
- **El desplegable:** `<details class="disclosure">`, con un resumen de una línea que dice lo que
  hay adentro (por ejemplo «un. · IVA 21 % · 7790…»). En la ficha recuerda si se dejó abierto.
- **`.quiet` y `.quieter`:** los dos niveles de texto secundario, para que lo de al lado
  (código, pasillo, marca) no compita con el nombre.
- **Pestañas:** un interruptor segmentado. La activa es una píldora lila llena con letra blanca,
  que se desliza a la elegida, así se nota que son botones.
- **«Próximamente»** (`desktop/soon/`, `phone/soon/`): toda pantalla que no está en `ready.js`
  lleva ahí, con el menú y la pestaña marcados en su lugar, para que el recorrido no se corte.

### Movimiento

- Solo `transform` y `opacity`: la píldora de las pestañas, el globo de ayuda, la hoja del
  celular, el chevrón y el cuerpo del desplegable.
- Entre 160 y 240 ms.
- Con `prefers-reduced-motion` no se mueve nada.

### El marco

Es el de la versión 1, con el menú de 232 px, la marca en violeta y la tarjeta del vínculo y la
conexión abajo. El panel «Estados» sigue a la derecha, para recorrer los estados de cada pantalla.

### Cómo se hace una pantalla nueva de la 1.5

1. Copiar la carpeta de la versión 1.
2. Pasar el texto explicativo a un «?».
3. Agrupar lo que se usa poco en un desplegable con resumen.
4. Dejar a la vista solo la tarea principal.
5. Sumar el id a los dos `ready.js`.

## Por pantalla

### Vender (`sale`)

**La tarea:** armar la lista de lo que lleva el cliente y cobrar.

- **A la vista:**
  - el buscador grande;
  - la lista «Lo que lleva»;
  - el total en 56 px;
  - «Cobrar», el único botón turquesa de la pantalla.
- **Se achicó:** «Ítem libre», «Descuento» y «Tomar un pedido» son botones lisos. «En espera»,
  «No llevó», «Presupuesto» y «Vaciar» van chicos debajo de «Cobrar».
- **Se escondió:**
  - el costo y el margen, detrás del ojo de la cabecera;
  - «Retomar la siguiente», en el «…» de la pantalla;
  - la explicación del buscador, del total y del cobro de una, en «?».
- **Celular:** igual, con «Ver costos» en el menú.

### Cobrar (`charge`)

**La tarea:** elegir cómo paga y cerrar.

- **A la vista:**
  - los medios, como baldosas con el color de cada uno;
  - lo que falta;
  - el total en 52 px;
  - «Cobrar».
- **Se achicó:** cada medio muestra su nombre y una etiqueta corta («+5 %», «Cuotas»). El medio
  que no se puede usar dice por qué en pocas palabras y va punteado.
- **Se escondió:** la explicación de cómo se reparte el pago, en «?».

### Catálogo (`products`)

**La tarea:** encontrar un producto y ver o cambiar su ficha.

- **A la vista:**
  - el buscador;
  - la lista con el encontrado marcado;
  - en la ficha, la foto, el nombre, el precio en 44 px, el stock y el proveedor que se usa.
- **Se achicó:** las acciones de la foto son tres botones lisos.
- **Se escondió:**
  - en desplegables, «N proveedores», «Datos» (unidad, IVA, código) y «Sector y mínimo»;
  - en «?», el texto de arrastrar la foto y las notas de «Mínimo» y «Viene de a»;
  - el pie de la lista, con sus atajos.
- **Celular:**
  - abre en la ficha del martillo; `?p=none` muestra la lista;
  - «Así se calcula» va desplegado, como pide la regla.

## Lo que en la documentación frena el minimalismo

Lo que sigue no se rompió en silencio: en cada caso está lo que se hizo y lo que se propone.

1. **El costo y el margen en Vender (10 · R2.3, «Ver costos»):** la regla los muestra con un
   botón «Ver costos».
   - **Lo que hice:** lo dejé como un ojo en la cabecera de la lista, apagado al entrar.
   - **Propuesta:** que la regla diga «ocultos hasta pedirlos» sin nombrar el botón.
2. **«Así se calcula» desplegado en el celular (07 · R2.6):** ocupa media pantalla de la ficha y
   empuja el stock fuera de la vista.
   - **Propuesta:** plegado también en el celular, con el precio final siempre visible.
3. **El porqué de un medio de pago que no se puede usar (R5.7):** tiene que verse sin tocar.
   - **Lo que hice:** lo dejé, pero en tres o cuatro palabras.
   - **Propuesta:** que la regla pida «una razón corta» y deje el detalle para el «?».
4. **Los textos que explican, en general:** varias reglas piden «una línea que diga…» debajo de
   un campo.
   - **Lo que hice:** los pasé a «?».
   - **Propuesta:** que la documentación distinga lo que tiene que verse siempre (un bloqueo, un
     error) de lo que explica (va en la ayuda).
5. **La tarjeta del vínculo y la conexión en el menú (00 · R1):** está siempre visible y ocupa
   lugar en todas las pantallas.
   - **Propuesta:** que sea solo la luz, y la tarjeta al tocarla, salvo cuando hay algo pendiente.
6. **El contraste del turquesa:** letra blanca sobre `#1FC7D4` da cerca de 2:1, por debajo de lo
   legible (4.5:1). La mantuve en «Cobrar» por fidelidad a PancakeSwap, con letra de 600 y 20 px.
   - **Propuesta:** el turquesa hundido `#0098A1` (3.4:1), o letra violeta oscura sobre turquesa
     (cerca de 8:1).

## Lo que decidió Carlos sobre el piloto

1. «Cobrar» y toda acción turquesa llevan la letra en violeta oscuro (`--on-action`), no en blanco.
2. Kanit en títulos y números; Manrope en el texto.
3. Los costos en Vender quedan ocultos detrás del ojo hasta que se piden.
4. «Así se calcula», en el celular, va plegado, con el precio final siempre a la vista.
5. Las pestañas son la píldora rellena de lila.
6. El medio de pago que no se puede usar dice el motivo en tres o cuatro palabras; el detalle va en «?».
7. «Retomar la siguiente» va dentro del «…» de Vender.
8. En el menú se ve solo la luz de conexión; la tarjeta aparece al tocarla o cuando hay algo pendiente.
9. En la maqueta, las pantallas abren con un caso armado (una búsqueda hecha, una ficha abierta), para que se vea el estilo.
