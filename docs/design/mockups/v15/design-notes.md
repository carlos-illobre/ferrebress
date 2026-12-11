# Versión 1.5 · Notas de diseño

La 1.5 es la versión 1 con otra piel: la misma estructura (menú al costado, grillas, pestañas,
tarjetas y botones redondeados) y las mismas reglas, con la paleta y la letra del estilo de
PancakeSwap, menos texto a la vista, una ayuda «?» para lo que antes se explicaba en pantalla y un
modo oscuro. Está hecha entera: las 58 pantallas de la versión 1 y la entrada, en la computadora
(1366 × 768) y en el celular (390 × 844), en claro y en oscuro. El inventario está en
`screens.md`.

Este documento tiene primero el sistema (lo que vale para todas las pantallas, con el modo oscuro)
y después cada capítulo: la tarea de cada pantalla en una línea, lo que se achicó o se guardó y lo
que en la documentación frena el minimalismo, con su propuesta.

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
| Texto suave | `--text-2` | `#6E629F` | `textSubtle` (`#7A6EAA`) un punto más oscuro: 4,8:1 sobre el fondo, 5,3:1 sobre la tarjeta, 4,5:1 sobre un campo |
| Texto apagado | `--text-3` | `#6E61A2` | Para pasar 4,5:1 también sobre un campo (00 · R11.11) quedó en el tono del secundario: lo separan el tamaño y el peso, no el color |
| Marca, foco, enlaces | `--pine` | `#7645D9` | `secondary` |
| La acción principal (Cobrar, Guardar) | `--action` | `#1FC7D4`, hundido `#0098A1` | `primary`, `primaryDark` |
| Bien | `--success` | `#31D0AA` | `success` |
| Atención | `--urgent` | `#FFB237` | `warning` |
| Error | `--error` | `#C94086` | `failure` (`#ED4B9E`) más oscuro: la letra blanca del botón de borrar pasa 4,5:1 |
| Medios de pago | — | efectivo `#1F9E78`, transferencia `#2F7FE0`, tarjeta `#9A5CF0`, cuenta `#C0762A` | Propios: un color fijo por medio, el mismo en todas partes |

Los textos de color sobre blanco usan una variante más oscura de cada señal (`--success-text`
`#0D795C`, `--urgent-text` `#975C00`, `--error-text` `#C0246F`, `--action-text` `#00767E`). En
Lavanda, el verde y el turquesa como texto se oscurecieron un punto para pasar 4,5:1 también sobre
su fondo suave y sobre el fondo lavanda (00 · R11.11; antes daban 4,2:1).

Los tokens que sumó el cierre del kit, para que ninguna pantalla escriba un color fijo y el modo
oscuro los cambie de una vez:

| Token | Claro | Oscuro | Para qué |
|---|---|---|---|
| `--selected` / `--on-selected` | `#6E629F` / blanco (5,3:1) | `#6B55B5` / blanco | Lo elegido en un interruptor: la pestaña, el segmento, el filtro, el margen rápido |
| `--on-pine` | blanco | `#1A1030` | La letra sobre el violeta lleno (una marca, un paso, un mensaje propio). En oscuro el violeta es claro y la letra va oscura |
| `--float` / `--on-float` | `#280D5F` / blanco | `#3A3349` / `#F4EEFF` | Lo que flota encima: la tostada y el globo del menú minimizado |
| `--rule` | `#F1EEF5` | `#322D3A` | La raya entre renglones de una lista o tabla |
| `--notice-urgent`, `--notice-error`, `--notice-success` | `#5E3D00`, `#7D1D15`, `#0B5434` | `#FFD58F`, `#FFB0D6`, `#9FEBD5` | La letra de un aviso sobre su fondo suave |
| `--on-soft` | blanco al 60 % | blanco al 10 % | El «?» o el ícono sobre una tarjeta de color suave |
| `--disabled-text` | `#BDB6D4` | `#7D7596` | La letra de un botón apagado |
| `--backdrop` | violeta al 32 % | negro al 60 % | Lo que tapa la pantalla detrás de una capa (diálogo, hoja, la entrada) |
| `--shadow-field` | `inset 0 2px 2px -1px`, gris violáceo al 10 % | — (en oscuro los campos no llevan sombra) | La sombra hundida de un campo |
| `--stage` | `#1E0A47` | negro | Lo de afuera del teléfono, si la ventana es más ancha que él |
| `--series-prev` | `#CEC8BA` | `#5A5368` | La serie «el año pasado» de los gráficos de Negocio |
| `--flow-edge` | `#9AA09A` | `#6E6880` | Las flechas de Procesos |
| `--qr-ink`, `--qr-accent`, `--qr-muted` | `#280D5F`, `#7645D9`, `#6E629F` | los mismos | El QR de la entrada y lo que se le encima: va siempre sobre blanco |

Los halos que salen de un color de la paleta se escriben con `color-mix()` sobre su variable (el
halo de lo marcado con el teclado, `--pine` al 14 % o 22 %; la pantalla bloqueada, `--background`
al 86 %; la tecla sobre la acción en oscuro, `--on-action` al 14 %): así siguen a cualquier paleta
sin sumar variables.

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

### El modo oscuro (00 · R11)

#### Cómo se elige: el sol y la luna

- **De entrada,** como el dispositivo (`prefers-color-scheme`). Si el dispositivo cambia y nadie
  tocó el botón, la página cambia con él.
- **El botón:** un círculo blanco (o tarjeta, en oscuro) con borde fino y el ícono en violeta. En
  claro muestra la luna y en oscuro el sol, o sea, el modo al que se pasa; su nombre dice lo mismo
  («Modo oscuro», «Modo claro»), en el globo, en `aria-label` y en `aria-pressed`.
  - **En la computadora,** de 40 px, en el menú lateral, arriba, entre el logo y el botón de
    minimizar el menú. Con el menú minimizado queda debajo del logo, encima del de minimizar.
    **Alt O lo toca desde cualquier lugar** de cualquier pantalla, también con el cursor en una
    caja de texto; solo se lo gana un diálogo abierto que use la O («Volver al calculado», «Es
    otro», en Vender). Las pantallas que usaban la O pasaron a otra letra: «Otro día» (Ventas del
    día) y «Foto» (la ficha del producto), H; la persona en Caja y en Cierres, P; «Cambiar el
    correo» (Usuarios), M. Con el marco del teclado también se llega con Alt 0 y la O del menú.
  - **En el celular,** en la cabecera de **todas** las pantallas, a la izquierda de los botones de
    la pantalla y del «…»: de 44 px en la cabecera grande y de 36 px en la chica que aparece al
    desplazarse y en la de las fichas que entran desde la derecha (`FB.page`: la ficha de un
    producto, la de stock y las demás). Lo pone el kit; ninguna pantalla lo agrega.
  - **En la entrada,** en un rincón, de 40 o 44 px. Se toca con el mouse o se alcanza con Tab: la
    entrada no tiene atajos, tampoco Alt O (Zócalo 13 · R1.5, E49), aunque esta maqueta lo responda
    (`desktop/sign-in/sign-in.js`); el código sigue a la regla.
  - En los muestrarios del kit (`common/index.html`, `common/phone.html`), al lado del título.
- **Al tocarlo,** pasa al otro modo y lo recuerda en `localStorage` «v15-theme» (`light` o
  `dark`), envuelto en `try/catch`: sin almacenamiento, vale mientras la página esté abierta. Es
  la misma clave en la entrada y en todas las pantallas, así la elección pasa de una a otra.
- **El panel «Estados»** tiene «Modo: como el dispositivo, claro u oscuro»; «como el dispositivo»
  borra lo guardado. `?theme=dark` o `?theme=light` en la dirección lo fuerzan para esa vista sin
  guardarlo (lo usan las capturas).
- **La transición:** un fundido de 260 ms entre la vista vieja y la nueva, con View Transitions,
  que es solo opacidad; los dos íconos se cruzan, girando y achicándose (`transform` y
  `opacity`). Con `prefers-reduced-motion`, con las animaciones apagadas en Configuración o en un
  navegador sin View Transitions, cambia en el acto.

#### Cómo está armado

- **`common/theme.js`** tiene la lógica (`window.FBTheme`: `get`, `source`, `toggle`, `set`, y
  el evento `themechange`). La entrada lo carga en el `<head>`, antes de las hojas, para no
  titilar.
- **Los dos marcos** (`frame.js` y `phone-frame.js`) traen la misma lógica adentro, al principio,
  si la página no cargó `theme.js`: así toda pantalla tiene el modo sin tocar su `index.html`. El
  marco corre antes de que se arme la pantalla, y `v15.css` y `phone.css` importan
  `theme-dark.css`, así que la pantalla se pinta ya en su modo.
- **`common/theme-dark.css`** tiene la paleta oscura, con las mismas variables que `palette.css`,
  bajo `html[data-theme="dark"]`.
- **Al final de `v15.css` y de `phone.css`** está lo que cada pieza del kit necesita en oscuro
  (el fondo de las capas, la tostada, las teclas sobre el turquesa, la luz del «?» sobre color,
  el mensaje de WhatsApp, las sombras).
- **Cada pantalla** usa solo variables. Lo que quedaba fijo (blancos, rayas `#F1EEF5`, lilas de lo
  elegido, letra blanca sobre violeta, fondos rosados de lo atrasado) se pasó a los tokens de
  arriba; lo propio de una pantalla que no es un token (las series de los gráficos de Negocio, los
  colores de los roles en Procesos, las franjas de la cinta) lleva su valor oscuro en su propio
  CSS, debajo de `html[data-theme="dark"]`.
- **Lo que no cambia con el modo, a propósito:**
  - la cinta y el cartel del ambiente de prueba (00 · R10.2);
  - el código QR de la entrada, siempre sobre blanco (algunas cámaras leen peor uno claro sobre
    oscuro);
  - la cámara, el visor de fotos y el lector, que ya eran oscuros;
  - el panel «Estados», que no es parte del diseño (en oscuro suma un borde);
  - el botón de Google, que es de Google: «outline» en claro y «filled_black» en oscuro.
- **El logo:** `logo-on-dark.svg` (la F y el nombre en crema, la punta naranja) en oscuro, en el menú y en la entrada; el isotipo, `isotype-dark.svg`.

#### La paleta oscura (`common/theme-dark.css`)

Los valores salen del tema oscuro de `@pancakeswap/uikit` (`darkColors`, 0.64.0, leído del
paquete de npm). El violeta del sitio de hoy, `#A881FC`, no está en ese paquete (trae `#9A6AFF`);
se usa el del sitio, que se lee mejor sobre la tarjeta.

| Variable | Oscuro | Por qué |
|---|---|---|
| `--background` | `#08060B` | `background` de PancakeSwap: casi negro, con un dejo violeta |
| `--wash` | `#0D1118 → #120D1B → #09070D` | El degradé «bubblegum» oscuro (`#313D5C → #3D2A54`) pero muy apagado: con su brillo original, las tarjetas quedarían más oscuras que el fondo y parecerían hundidas |
| `--surface` | `#27262C` | `backgroundAlt`: la tarjeta |
| `--surface-hover` / `--pressed` | `#2F2D36` / `#353240` | La tarjeta, uno y dos pasos más clara |
| `--sunken` / `--sunken-2` | `#372F47` / `#433A57` | `input`: los campos y los botones suaves, violeta hondo |
| `--border` / `--border-strong` | `#383241` / `#524B63` | `cardBorder` y `disabled` (el `inputSecondary` de PancakeSwap es más oscuro que la tarjeta y no se ve como borde) |
| `--ink` / `--text-2` / `--text-3` | `#F4EEFF` / `#B8ADD2` / `#9D97B1` | `text`, `textSubtle` y uno entre `textSubtle` y `textDisabled`: 13:1, 7:1 y 5,3:1 sobre la tarjeta; el apagado, 4,5:1 sobre un campo |
| `--pine` / `--pine-2` / `--pine-soft` / `--pine-text` | `#AB85FC` (el `#A881FC` del sitio, un punto más claro: 4,5:1 sobre un campo) / `#9A6AFF` / `#33294D` / `#C2A6FF` | El violeta claro (5,5:1 sobre la tarjeta), su hover, lo elegido y el violeta como texto |
| `--action` / `--action-strong` / `--action-soft` / `--action-text` | `#1FC7D4` / `#0098A1` / `#15363F` / `#53DEE9` | El mismo turquesa, la única acción fuerte; como texto, `primaryBright` |
| `--on-action` | `#191326` | `invertedContrast`: la letra sobre turquesa sigue oscura, como decidió Carlos en el piloto |
| `--success`, `--urgent`, `--error` | Los mismos (el error, `#C94086`, como en claro), con su fondo hondo (`#16352F`, `#3A2E1A`, `#3E1F34`) y su texto un paso más claro (`#5EE0BF`, `#FFC867`, `#FF7DBF`) | Se reconocen igual que en claro (00 · R11.6) |
| Medios de pago | efectivo `#2DBE93`, transferencia `#5A9CF0`, tarjeta `#B48AF7`, cuenta `#E0954A`, con sus fondos hondos | El mismo tono de cada medio, un paso más claro |
| Sombras | Negro al 35–85 % | Sobre lo oscuro la sombra violeta no se ve; la separación la dan el borde y la tarjeta más clara que el fondo |
| `--ring` | `#AB85FC` con halo al 35 % | El foco con el violeta claro |

La letra, los espacios, los radios y el movimiento no cambian.

#### Cómo se revisó

Un script (fuera del repositorio) abre las 118 páginas (59 por dispositivo, con
`sign-in` y `soon`) en claro y en oscuro, junta los errores de la consola y, en oscuro, busca dos
cosas en lo que se ve: fondos claros encendidos (luminancia sobre 0,55) y textos con contraste
menor que 3,2:1 contra su fondo. Lo que encontró se arregló con los tokens; quedan a propósito
los botones apagados («Anterior» en la primera página, «Se está leyendo»), el avatar de una persona
dada de baja y la barra de muestra de una captura dentro de un aviso. La consola, sin errores en
las 236 aperturas. Las capturas `screenshot-dark.png` muestran cada pantalla tal como abre.

### Las paletas: Lavanda, Arcilla, Acero y Bosque

A Carlos le gustan las formas, las sombras y la letra de la 1.5; pidió tres paletas nuevas para
elegir, «solo los colores», y después que la persona elija entre las cuatro en Configuración
(04 · R11). La de arranque se llama **Lavanda** (la de `palette.css`, sin archivo propio; su valor
interno es `lavender`). Cada una tiene modo claro y oscuro y está en
`common/palettes/<id>.css`. La hoja para compararlas, con la muestra de colores, el porqué y las
capturas de Vender y Catálogo (computadora) y de Vender y Stock (celular) en claro y en oscuro, es
`palettes/index.html` (capturas en `palettes/shots/`).

#### Cómo se elige

- **En Configuración, «Colores»** (ver «La muestra de colores», en Piezas): es como la elige la
  persona.
- `?palette=lavender`, `clay`, `steel` o `forest` en la dirección de cualquier pantalla (también la
  entrada y los muestrarios del kit) la elige y la recuerda en `localStorage` «v15-palette»,
  envuelto en `try/catch`. Sin elección, Lavanda. `current`, el nombre viejo de Lavanda, sigue
  valiendo como alias, en la dirección y guardado.
- El panel «Estados» tiene «Paleta: Lavanda, Arcilla, Acero, Bosque».
- **Cambia con el mismo fundido que el modo** (`startViewTransition`, que espera a que cargue el
  archivo de la paleta) y sin fundido con las animaciones apagadas o el sistema pidiendo no animar.
- La lógica (`window.FBPalette`: `list`, `get`, `name`, `set`, y el evento `palettechange`) está en
  `theme.js` y, igual que la del modo, repetida al principio de `frame.js` y `phone-frame.js`. Pone
  `html[data-palette="<id>"]` y agrega `<link id="fb-palette">` con el archivo de la paleta.
- Cada archivo redefine **solo variables de color**, con los mismos nombres que `palette.css` y
  `theme-dark.css` (y los pocos tokens de color de `v15.css` y `phone.css`: `--disabled-text`,
  `--on-soft`, `--glass-bg`, `--glass-surface`), bajo `html[data-palette="<id>"]` y
  `html[data-palette="<id>"][data-theme="dark"]`. Esa especificidad le gana a `:root` y al modo
  oscuro sin depender del orden de carga. Las sombras cambian solo de color (en claro, teñidas con
  la tinta de la paleta; en oscuro, negras como siempre); la letra, los radios, los espacios y las
  piezas no se tocan.

#### Las tres

| | Arcilla (`clay`) | Acero (`steel`) | Bosque (`forest`) |
|---|---|---|---|
| Idea | Cálida, de mostrador | Fresca, de chapa | De tierra |
| Fondo / tarjeta | Crema `#FBF5EE` / blanco | Gris azulado `#F0F3F7` / blanco | Salvia `#F1F4EC` / blanco |
| Texto / secundario | Café `#2E1B10` / `#83614C` | Azul marino `#13233A` / `#56667D` | Verde casi negro `#1B2B1F` / `#596B5C` |
| La acción (Cobrar, Guardar) | Naranja herramienta `#F47B20`, letra café | Amarillo de herramienta eléctrica `#FFC21A`, letra marino | Verde brote `#8BC53F`, letra verde oscuro |
| Lo elegido y los enlaces | Azul petróleo `#1D6F8C` | Azul cobalto `#2D5BD8` | Verde bosque `#2E6B4A` |
| La pestaña elegida | Café con leche `#83614C` | Gris pizarra `#56667D` | Verde gris `#596B5C` |
| Bien · aviso · mal | Menta `#2EBD8A` · amarillo `#F5B21E` · frambuesa `#D43C5A` | Menta `#22B07D` · **naranja** `#F2851E` · rojo `#D24246` | **Verde agua** `#1FAE95` · amarillo `#F2B01E` · rojo `#D2414D` |
| Medios de pago | efectivo `#1F9E6E`, transferencia `#2E78D2`, tarjeta `#8E58D6`, cuenta corriente **marrón** `#8F5428` | efectivo `#1F9E78`, transferencia **celeste** `#0F86C2`, tarjeta `#8B5CF6`, cuenta corriente `#B8692A` | efectivo `#18936F`, transferencia `#2F7FD0`, tarjeta `#8D5CD9`, cuenta corriente `#B8702E` |
| Oscuro | Fondo `#0C0907`, tarjeta `#2A2420`, naranja `#F7892F`, petróleo claro `#55B6D6` | Fondo `#07090D`, tarjeta `#1F242C`, el mismo amarillo, cobalto claro `#7A9CFF` | Fondo `#070A08`, tarjeta `#222823`, brote `#9AD14B`, bosque claro `#6CC497` |

Por qué cada ajuste:

- **Una sola acción fuerte** en cada una, y el secundario del lado opuesto del círculo de color
  (naranja y petróleo; amarillo y cobalto) o mucho más hondo (brote y bosque), para que lo
  elegido no compita con «Cobrar».
- **Las señales se mueven si chocan con la acción.** En Acero el aviso pasa a naranja, porque el
  amarillo es la acción; en Bosque lo bueno pasa a verde agua, para no confundirse con el verde
  brote. Siempre van con texto o ícono, como en Lavanda.
- **Los medios de pago conservan su color** (verde, azul, violeta, ocre) y solo cambian de tono:
  en Arcilla la cuenta corriente baja a marrón para no parecer el naranja de la acción; en Acero la
  transferencia va a celeste para no parecer el cobalto de lo elegido.
- **El texto apagado** (`--text-3`) pasa 4,5:1 en las cuatro, en los dos modos, contra el fondo, la
  tarjeta y un campo (00 · R11.11). Antes daba de 3,1 a 4,0:1. Como un campo es lo más oscuro (en
  claro) o lo más claro (en oscuro) que tiene detrás, quedó casi en el tono del secundario: la
  diferencia entre los dos niveles la hacen el tamaño (12 a 13 px contra 14) y el peso.

#### Contraste (WCAG)

Lo pedido (todo texto, salvo el de un botón apagado, 4,5:1 o más; 00 · R11.11) se cumple en las
cuatro, en los dos modos. «Sobre la acción apretada» es la letra sobre el color de la acción al pasar el mouse o
apretar.

| Paleta | Modo | Texto / tarjeta | Texto / fondo | Secundario / tarjeta | Secundario / fondo | Apagado (peor de fondo, tarjeta y campo) | Sobre la acción | Sobre la acción apretada | Pestaña elegida | Enlace |
|---|---|---|---|---|---|---|---|---|---|---|
| Arcilla | claro | 16,4 | 15,2 | 5,6 | 5,1 | 4,5 (`#7F6656`) | 6,0 | 4,8 | 5,6 | 6,9 |
| Arcilla | oscuro | 13,7 | 17,8 | 7,8 | 10,1 | 4,5 (`#A99687`) | 7,2 | 5,5 | 5,5 | 8,7 |
| Acero | claro | 15,8 | 14,2 | 5,8 | 5,2 | 4,5 (`#606C81`) | 9,8 | 6,5 | 5,8 | 6,9 |
| Acero | oscuro | 14,0 | 17,9 | 7,6 | 9,7 | 4,5 (`#8F9AAC`) | 9,8 | 6,5 | 6,6 | 8,0 |
| Bosque | claro | 14,9 | 13,4 | 5,7 | 5,1 | 4,5 (`#606E61`) | 7,2 | 5,2 | 5,7 | 7,1 |
| Bosque | oscuro | 13,6 | 17,9 | 7,6 | 10,1 | 4,5 (`#8F9E90`) | 9,1 | 5,8 | 5,9 | 9,1 |
| Lavanda | claro | 16,0 | 14,5 | 5,3 | 4,8 | 4,5 (`#6E61A2`) | 7,8 | 4,6 | 5,3 | 6,8 |
| Lavanda | oscuro | 13,2 | 17,8 | 7,1 | 9,6 | 4,5 (`#9D97B1`) | 8,8 | 5,2 | 5,8 | 7,3 |

Los textos de las señales sobre la tarjeta y sobre su fondo suave también pasan 4,5:1 en las tres.

**Lo que corrigió la medida en un navegador** (la regla manda sobre la maqueta; 00 · R11.13): el color de
error (`--error`) es más oscuro en las cuatro paletas y los dos modos, para que la letra blanca del botón
de borrar pase 4,5:1 (Lavanda `#C94086` en los dos modos; Arcilla `#D43C5A` y `#C64B61`; Acero `#D24246` y
`#C25156`; Bosque `#D2414D` y `#C84B55`, claro y oscuro); el `--urgent-text` de Lavanda claro es `#975C00`
(4,5:1 sobre lo hundido); y el número de la pestaña elegida va sin fondo propio, con un borde del color de
su letra, porque el blanco translúcido debajo lo dejaba por debajo de 4,5:1. El anillo del campo con error
(`--ring-error`) sigue con el tono de antes: es un borde, no un fondo de letra. Dos colores con significado
(cada medio de pago, cada señal y la acción) se distinguen cuando su distancia (ΔE de 1976) es de 20 o más
(00 · R11.12).
Lavanda va por defecto: su secundario (`--text-2`) pasó de `#7A6EAA` (4,1:1 sobre el fondo) a
`#6E629F` (4,8:1 sobre el fondo, 5,3:1 sobre la tarjeta, 4,5:1 sobre un campo; se había propuesto
`#6F63A0`, que sobre un campo da 4,46:1). Lo elegido en un interruptor (`--selected`) lo sigue:
letra blanca a 5,3:1. En oscuro ya pasaba (7,1:1 sobre la tarjeta, 9,6:1 sobre el fondo) y no
cambió. Queda por debajo, a propósito, la letra de un botón apagado (`--disabled-text`).

#### Lo que no seguía la paleta y cómo se arregló

Un script (fuera del repositorio) abre cada pantalla con Lavanda y con otra paleta, en claro y en
oscuro, y anota las propiedades de color que dan igual en las dos. Lo que encontró:

- **El halo de lo marcado con el teclado** (violeta fijo), **el fondo detrás de una capa** (violeta
  fijo) y **la pantalla bloqueada** (lavanda fija en la computadora; un gris verdoso de la versión
  1 en el celular): ahora `color-mix()` sobre `--pine` y `--background`, y `--backdrop`.
- **La sombra hundida de los campos** y **la sombra de la pestaña elegida**: `--shadow-field` y
  `--shadow-press`.
- **La tecla dentro de «Cobrar» en oscuro** (violeta casi negro): `--on-action` al 14 %.
- **Restos verdes de la versión 1** (el velo de «soltá el archivo» y la barra de carga de Listas,
  el halo del punto actual de la cinta, la tachadura de Unir): `--pine` y `--text-2` con
  `color-mix()`.
- **Los botones sobre la barra violeta** de Stock y de la tira de fotos, y las barras del día
  elegido en la cinta del celular, en oscuro: `--on-pine` con `color-mix()`.
- **La serie «año pasado» de Negocio y las flechas de Procesos**, con su valor en el CSS de la
  pantalla: pasaron al kit (`--series-prev`, `--flow-edge`) para que cada paleta las ajuste.
- **La entrada:** las dos luces del fondo (turquesa y violeta fijos), el anillo del QR, el brillo
  del botón de la huella, el marco y la línea de la cámara: ahora salen de `--action` y `--pine`.
  La tinta del QR y lo que se le encima, de `--qr-ink`, `--qr-accent` y `--qr-muted`. Lo de afuera
  del teléfono, de `--stage` (era un gris verdoso de la versión 1).

Quedan fijos a propósito: el botón y la ventana de Google, el WhatsApp, la cinta del ambiente de
prueba, la cámara y el visor, el logo, los colores de los roles en Procesos, las franjas de la
cinta, las series «ventas» (verde) y «ganancia» (ámbar) de Negocio, la captura de muestra dentro de
un aviso y el panel «Estados», que no es parte del diseño.

#### Cómo se revisó

Las 118 páginas (59 por dispositivo) con cada paleta y Lavanda, en claro y en oscuro (944
aperturas): la consola, sin errores; la paleta puesta en todas; ningún texto nuevo por debajo de
3,2:1 en oscuro. En claro, lo que quedaba por debajo era `--text-3`, y se oscureció; los avisos que
siguen en el celular son del script, que toma como fondo lo de afuera del teléfono. En Acero oscuro el
amarillo de la acción es lo único claro encendido de la pantalla: es la acción, a propósito.

Con los colores en Configuración, las 236 aperturas (118 páginas en claro y en oscuro, con Lavanda)
otra vez: la consola, sin errores, y el contraste medido contra 4,5:1. Lo que quedaba por debajo en
Lavanda (el violeta de una pestaña sin elegir sobre su píldora, en oscuro; el verde y el turquesa
como texto, en claro) se ajustó. Quedan por debajo, a propósito, la letra de los botones apagados y
el avatar de una persona dada de baja; y, por un pelo, el stock de un renglón abierto de Catálogo
(4,4:1) y el avatar de «Otros» en la cinta (4,0:1).

### El logo: la F de cintas

El logo oficial es **la F de cintas, en su versión Mejorada A** (`logo/brand-improved/`, copiada a
`../../common/brand/` y a `common/brand/`), del estilo que trajo Carlos
(`logo/reference/carlos-reference.webp`): una «F» hecha de dos cintas que giran como la espiral de
una mecha, con la punta naranja abajo y «errebress» pegado. Va **a color en todas partes:** en el menú
lateral (40 px de alto; minimizado, el isotipo de 34), en la entrada (96 px en la computadora, 80 en el
celular) y en la portada; el favicon es la F simplificada (`isotype-small.svg`) y el ícono de la
aplicación, el isotipo. Como es más alto y menos ancho que el anterior, cada lugar lo fija por su alto
y sus atributos `width` y `height` guardan su proporción (641 × 228). La hoja [`logo/`](logo/index.html)
lo muestra con la fiel y la B, que quedan como consulta, en claro y en oscuro, a 64, 32 y 16 px, en una
tinta y en el menú, la entrada, la pestaña, el ícono de 512 y el ticket.

**Qué lo hace distinto** de las propuestas anteriores, que eran ilustraciones (un taladro realista,
pixel art, línea fina) o geometría quieta:

- **Es una letra con gesto, no un dibujo.** La F son dos trazos gruesos que barren en diagonal (20°)
  y se enroscan a la izquierda como cintas: sugieren la espiral de una mecha sin dibujarla.
- **La punta naranja** con un corte en diagonal cierra la mecha; se lee primero como F.
- **Plano y con muy pocas formas:** cuatro piezas, sin degradados, contornos, relieve ni bloque de
  fondo.
- **Movimiento y asimetría:** las cintas terminan redondeadas y la de abajo es más corta.
- **La F se funde con el nombre,** en minúscula, geométrica y gruesa, metido bajo la cinta de abajo.

**Los colores**, sacados de la imagen: verde `#08322F`, naranja `#DC6417`, crema `#FBF8F2`. En
oscuro, la F y el nombre van en crema y el naranja no cambia. Las mejoradas usan el naranja
`#D85F10` (3,6:1 sobre crema, 4,0:1 sobre el fondo oscuro) y el fondo oscuro `#062B28`, para que la
punta pase 3:1 en los dos modos. El verde sobre crema da 13,1:1.

**Las tres versiones** (cada una con `logo-on-light.svg`, `logo-on-dark.svg`, `isotype.svg`,
`isotype-dark.svg` y `mono.svg`, de una tinta con `currentColor`; las mejoradas, también
`isotype-small.svg` y `isotype-small-dark.svg`):

- **Nuevo, fiel** (`logo/brand-new/`): redibujado en vector sobre la imagen, con las mismas formas,
  medidas y colores. El nombre es Poppins Black pasado a curvas, cada letra donde está en la imagen.
- **Mejorada A, geometría pareja** (`logo/brand-improved/`): las dos cintas son la misma, paralelas
  y a paso fijo (la de abajo, más corta), y se leen como una sola espiral; la punta naranja toma el
  ángulo de las cintas en su borde y en su corte, con la punta centrada; el nombre en Poppins 800
  con aire parejo entre letras; y una F simplificada para 16 a 24 px (cintas más finas con más
  aire, la punta de una pieza).
- **Mejorada B, cintas envueltas** (`logo/brand-improved-b/`): lo mismo, pero las cintas se curvan
  apenas, como si abrazaran la mecha, y la punta toma el ángulo de las cintas donde nacen; el nombre
  en Kanit 600, la letra de la aplicación.

**A 16 px** la fiel se lee como dos barras verdes y una mancha naranja, con el aire entre cintas al
límite; la simplificada de las mejoradas mantiene las dos barras separadas y la punta sólida. A
512 px las tres conservan las puntas finas de las cintas.

Las letras (Poppins y Kanit) tienen licencia libre (OFL) y van pasadas a curvas: el logo no depende
de una fuente instalada. Las capturas de la entrada con cada versión están en `logo/shots/`
(`new-`, `improved-` e `improved-b-sign-in-dark.png`).

**Anteriores.** El logo que estaba (la «F» clara calada en un bloque verde, con caña de tornillo y
barra naranja) queda como consulta en `logo/previous/` y, para las maquetas anteriores a la 1.5, en `../../common/brand-previous/`. Las propuestas descartadas siguen en `logo/` (los
`.svg` sueltos: taladro realista, pixel art, F taladro de línea y de bloques, tornillo con tilde,
etiqueta, F tornillo) y aparecen apagadas al pie de la hoja.

Lo que Carlos pidió de un logo:

- **El nombre no cambia:** Ferrebress.
- **Distinto de Facebook:** nada de una letra clara calada en un bloque de color redondeado, y sin
  azul.
- **Dice ferretería a primera vista:** acá, por la mecha que forma la F.
- **Colores fijos de marca, iguales en todas las paletas,** porque se va a registrar como marca:
  solo una variante clara y una oscura, más una de una tinta para el ticket. No toma la paleta.

### Piezas (en `common/index.html` y `common/phone.html`)

- **La ayuda «?»:** un botón redondo chico, `class="help-q" data-help="texto o #idDePlantilla"`.
  - En la computadora abre un globo al lado y se cierra con otro clic o con Esc. Un «?» dentro de
    un menú flotante abre su globo encima, sin cerrar el menú.
  - En el celular abre una hoja con «Entendido» y tiene 44 px de zona de toque.
  - Ahí va lo que la versión 1 escribía debajo de cada cosa: cómo se calcula, por qué, qué pasa si.
- **El desplegable:** `<details class="disclosure">`, con un resumen de una línea que dice lo que
  hay adentro. El valor que se ve con el desplegable cerrado va en `<span class="sum-val">`.
- **El desplegable dentro de una tarjeta:** `details.disclosure.in-card`, que abierto ocupa todo
  el ancho de la tarjeta, con una raya arriba (Ventas del día, Caja, la ficha de stock).
- **`.quiet` y `.quieter`:** los dos niveles de texto secundario, para que lo de al lado (código,
  pasillo, marca) no compita con el nombre.
- **Pestañas:** un interruptor segmentado. La activa es una píldora lila llena con letra blanca,
  que se desliza a la elegida, así se nota que son botones.
- **La pastilla con número que filtra:** `.stat-pills > button.stat-pill.urgent|error|success`,
  con ícono, nombre y `<b class="n">`. El número va en el tono de lo que cuenta; la elegida
  (`aria-pressed="true"` o `.is-selected`) lleva el anillo violeta; la que vale cero no se muestra,
  salvo que sea el filtro puesto.
- **El buscador grande con «Escanear»:** `.search-top`, con `label.search.lg` y
  `button.btn-soft.scan-btn` al lado.
- **La fila de un ajuste con «?»:** `.setting` (en `common/block.css` en la computadora y en
  `phone.css`): `.s-name` con su «?», `.s-range` corto y `.s-ctl` a la derecha.
- **La fila que lleva a otra pantalla:** `button.go-row`, con ícono, título, una línea chica
  (`small`) y chevrón.
- **El número grande de un resumen:** `.hero` con `.hero-label` (y su «?»), `.hero-n` (40 px, o
  `.sm`) y una línea `.quiet`.
- **El encabezado de un grupo:** `.group-head`, chico y en mayúsculas.
- **La acción mandada al «…»:** un botón `hidden data-dots-item data-act="…"` en
  `#header-actions`: no se ve en la cabecera y aparece en el «…» de la pantalla. Si la pantalla
  redibuja la cabecera, llama `FB.refreshDots()`.
- **El «…» de la pantalla** nombra cada campo por su etiqueta (`label`, `aria-label` o
  `data-dots-label`), nunca por lo que tiene escrito. Con más de un grupo y más de tres opciones, las
  separa con su título: «Filtros» (lo que filtra: selectores, pastillas, segmentos) y «Acciones»;
  una opción puede pedir otro con `data-dots-group` (00 · R2.14).
- **Lo que anda sin conexión:** sin conexión, el marco pone gris la pantalla y los botones de la
  cabecera; lo que lleva `data-offline="works"` (y lo que tiene adentro) queda como está. Así,
  «Bajar» en un proceso (17 · R1.5). Ninguna pantalla resuelve esto por su cuenta.
- **Las marcas de lo hecho sin conexión:** `FB.unsentPill()` («Sin mandar», con la nube tachada) y
  `FB.reviewPill()` («En revisión», urgente, con el reloj de arena: lo que llegó y espera que lo
  acepten, 15 · R10.5). Las usan Ventas del día, la ficha del cliente y el cierre de caja.
- **La letra con Alt sobre un botón de la pantalla** va en su esquina de arriba, encima, como en el
  menú: no cambia el ancho del botón, así una barra no se corta en dos renglones.
- **La pantalla dividida** (Productos, Stock): la lista a la izquierda y la ficha al costado, en una
  tarjeta de 420 a 468 px que se cambia al elegir otra fila; sin nada elegido, «Elegí un producto».
  Las demás pantallas abren la misma ficha en la hoja lateral.
- **Buscar con una foto en la computadora** (07 · R15.1; 10 · R2.16): la pantalla pone
  `<span data-photo-slot="#caja" data-photo-words="…">` al lado de su búsqueda y el marco pone la cámara.
  La foto la saca el celular vinculado, como los códigos del lector: «Sacale la foto con el celular»,
  después «Claude está mirando la foto…» en la caja (tipear lo cancela) y las palabras quedan escritas y
  buscadas. Sin celular vinculado, la cámara dice «Vinculá el celular» y ofrece vincularlo. Apagada,
  diciendo por qué, sin conexión, sin clave, con el tope o con la IA apagada. Sin «Duplicados e
  historia» o sin «IA», no está. Estados del panel: «Buscar con una foto» y «La foto, al mirarla Claude».
- **«Próximamente»** (`desktop/soon/`, `phone/soon/`): toda pantalla que no está en `ready.js`
  lleva ahí, con el menú y la pestaña marcados en su lugar. Hoy no queda ninguna, pero la página
  sigue en el kit.
- **`common/block.css` y `common/icons-more.js`:** las piezas y los íconos que suman Quién hizo qué,
  Administración, Mejoras y errores y Procesos (la lista de ajustes, la tabla con detalle, la
  captura tapada). Antes estaban copiados en `desktop/administration/` y `desktop/tickets/`; ahora
  viven una sola vez en el kit y las pantallas los toman de ahí.

Las pantallas hechas antes del cierre tienen sus propias versiones de algunas de estas piezas
(`.pl-stat` y `.tk-stat` en Listas y Mejoras, `.dp-top` y `.dp-hero-n` en Depósito, `.me-link` en
Usuarios, `.day-more` y `.media-card` en Ventas del día y Caja, `.stats.compact` en Clientes). Se
ven igual que las del kit; no se rehicieron para no tocar su marcado. Una pantalla nueva usa las
del kit.

- **La muestra de colores** (`.palette-pick` con un `button.pal-sw[role=radio][data-v]` por
  paleta, en `v15.css` y, más chica, en `phone.css`): una tarjetita por paleta que se ve sin leer.
  Adentro, el fondo de la paleta, una tarjeta con dos rayas (el texto y el secundario), lo elegido
  (una rayita) y la acción (la píldora con su relieve); abajo, el nombre. Muestra cada paleta en el
  modo que está puesto (en oscuro, su versión oscura), con sus colores escritos en la pieza
  (`--s-bg`, `--s-card`, `--s-border`, `--s-ink`, `--s-text`, `--s-pine`, `--s-act`), no con los de
  la paleta puesta. La elegida lleva un anillo violeta y un tilde; al apuntar sube 2 px. Es un grupo
  de opciones (`role="radiogroup"`): en la computadora, las flechas pasan de una a otra y Alt C
  pasa a la siguiente. La usa Configuración, en el renglón «Colores».

### El ojo y el teclado

- **El ojo** va en la barra de arriba, a la izquierda de los botones de la pantalla (en el celular, al lado del modo oscuro), como un botón redondo suave. Cerrado, se pinta violeta y los importes sensibles pasan a «$ ••••» en la misma letra, sin mover nada: el marco los busca en el texto de la pantalla (`FB.eye`) y una pantalla marca con `data-sens` lo que el texto no delata. No está para quien no puede ver ningún importe sensible.
- **El teclado es una extensión.** Sin «Atajos de teclado», la pantalla queda más limpia: sin letras en las esquinas ni teclas en los botones. Con ella, todo sigue como estaba, y Configuración → Atajos de teclado muestra cada acción con su tecla en una pastilla; la cambiada, violeta y con «Volver a como viene» al lado en chico; la que espera la tecla, latiendo suave.
- **Las ayudas que nombran teclas** las resuelve el kit: lo que habla del teclado va marcado con `.key-only` (en un `<template>` de ayuda o en la pantalla) o, en un `data-help` de texto, entre `{{…}}`; `{{con teclas||con el mouse}}` pone además lo que se dice sin la extensión (`.mouse-only`). Sin «Atajos de teclado», el marco esconde lo marcado y la ayuda explica solo con el mouse; con ella, se ve como antes. Ctrl + V para pegar es del navegador y queda siempre.
- **«Para vos» es de cada persona** (Zócalo 07 · R11): lo instalado «Para toda la ferretería» vive en `fb-v15-ext`, igual para todos; lo «Para vos» (Configuración completa, Espejo y Atajos de teclado), en `fb-v15-ext-me-<persona>`, y al cambiar «Quién entró» en el panel cada uno ve lo suyo. Los valores del panel «Extensiones instaladas» valen para las dos personas.

### Movimiento

- Solo `transform` y `opacity`: la píldora de las pestañas, el globo de ayuda, la hoja del
  celular, el chevrón y el cuerpo del desplegable, la tarjeta de la conexión al aparecer, los
  íconos del sol y la luna, y el fundido de un modo al otro.
- Entre 160 y 320 ms.
- Con `prefers-reduced-motion` o las animaciones apagadas no se mueve nada.

### El marco

#### En la computadora

- El menú de 232 px, la marca en violeta (en oscuro, el logo claro), el sol y la luna arriba.
- **Abajo, la persona y la luz de la conexión** (00 · R4.1): en el menú se ve solo la luz, un
  punto con el color de su estado, al lado de la persona. La tarjeta (el estado en palabras, el
  vínculo con el celular y lo que gasta) aparece encima:
  - al tocar la luz (o Alt 0 y L), y se cierra al tocarla otra vez o al tocar afuera;
  - **sola** mientras hay algo pendiente: sin conexión, algo por enviar, enviando, la luz en rojo,
    o el vínculo caído («Desconectado» o «Esperando al celular») después de haberse usado en la
    sesión (03 · R4.6);
  - y se vuelve a cerrar sola cuando ya no queda nada de eso.
  - Dentro de la tarjeta, la línea de la conexión abre lo pendiente (S) y la del vínculo, su
    detalle (E), como antes.
- **El indicador del vínculo es el teléfono de latas** (03 · R4.1): dos latas y el hilo, que dice
  el estado sin leer: tenso en Directo, con un nudo en Por el servidor, flojo en Esperando al
  celular y cortado en Desconectado y Sin internet. Lo dibuja `canPhone()`, un SVG chico con los
  colores del estado (urgente al esperar, error sin internet). Los KB por minuto van debajo, en
  chico, solo en Directo y Por el servidor. Si «Probar conexión directa» falla, la frase de «Por el
  servidor» se cambia por el aviso «No se pudo: la red sigue sin dejar la conexión directa.»
- **La luz y sus avisos** (15 · R10.3, R4.4): en rojo dice «Hace 4 horas que hay cosas sin mandar:
  buscá internet» y no pone nada gris: se sigue trabajando. Pasado el tope, el cartel rojo dice
  «Pasaron 24 horas sin conexión: para seguir hace falta internet» y ahí sí se pone gris lo que lo
  necesita. Las pantallas lo leen con `FB.limit()`.
- **El número de cada parte del menú** (00 · R1.9) es el de su primera opción con número: Depósito,
  el stock bajo; Catálogo, los duplicados; Más, las anomalías abiertas (no suma Mejoras y errores).
  «Mis avisos» sin avisos no lleva número.
- **La píldora de las pestañas** se mide al armar el marco y otra vez cuando termina de cargar
  Kanit, cuando una pestaña suma o cambia su número (`FB.setCount`) y cuando cambia el ancho de la
  tira (un `ResizeObserver`); `FB.placeInk()` la vuelve a medir a pedido (lo usan las pantallas
  que sacan una pestaña según los permisos de la maqueta). Se desliza desde la pestaña de antes
  solo con `translateX`; el ancho se pone sin animar.
- **Sin permiso** (02 · R7.7): con la pantalla negada, el marco no copia los botones de su
  cabecera ni de la barra del celular, y muestra el aviso del kit.
- **El menú minimizado** mide 72 px (`--sidebar-collapsed`). La maqueta anima el ancho de la grilla al
  minimizar; la aplicación no lo anima, porque solo se anima transformar y la transparencia (ver
  «Movimiento»).
- **El menú de la persona** muestra, en la maqueta, cómo y cuándo entró debajo del nombre («Entró con
  Google · hoy 8:10», `common/frame.js`). Es de muestra: ninguna regla lo pide y el modelo del marco no
  lo da, así que la aplicación pone solo el nombre y los roles. Sumarlo es un cambio del diseño del marco
  (frame.md) y de lo que manda la sesión.

#### En el celular

- La cabecera de cada pantalla: el título, el sol y la luna, los botones de la pantalla y el «…»;
  debajo, el indicador del vínculo (el mismo teléfono de latas) y, solo cuando no está todo en
  línea, la luz (00 · R4.1). Un título largo se corta con «…» y no empuja los botones fuera de la
  pantalla.
- Las pestañas segmentadas, la barra de la acción principal y el menú de abajo, como en la
  versión 1. En Vender, Caja va siempre al lado de Vender (00 · R1.1): «Vender · Caja · Ventas del
  día · Presupuestos · Pedidos de clientes»; lo que no entra pasa a «Más». Cierres no es una
  pestaña: se abre desde Caja («Cierres ›» y el «…»), con la vuelta a Caja.
- La luz en rojo no pone nada gris; el tope de 24 horas sí, como en la computadora.

#### Lo de muestra del marco (capítulo 00)

Se ve desde el panel «Estados» de cualquier pantalla («Avisos del marco», «Conexión»,
«El celular»). Con el criterio de la 1.5:

- **Sin permiso:** a la vista, «No tenés permiso para …», qué falta («Falta «Ver los cierres de
  caja».»), «Ir a Vender» y «Copiar el pedido». Quién lo tiene, quién lo da y tus roles, en un
  desplegable cerrado: «Te lo da Lucía Ferreyra».
- **Algo salió mal:** «Lo que estabas haciendo sigue como estaba: podés seguir», el código y la
  hora en chico, y «Seguir sin avisar» y «Avisar y seguir». Qué se manda al avisar va en un «?» al
  lado de los botones.
- **Hay que actualizar:** el título con su «?» (el porqué) y «Actualizar».
- **Hay una versión nueva:** la tostada de arriba, con «Actualizar» y la cruz, como estaba.
- **Lo pendiente:** el estado, lo que está por enviar (qué es, de cuándo, quién) y un «?» con el
  orden en que sale y que lo de otra persona no se ve. En rojo, «Hace 4 horas que hay cosas sin
  mandar: buscá internet» con su «?»; pasado el tope, «Pasaron 24 horas sin conexión: para seguir
  hace falta internet».
- **Algo sin conexión que no pasó:** qué fue, por qué y qué hizo el sistema, con «Entendido».
- **Más:** el menú flotante (computadora) o la hoja (celular), como estaba.

#### El panel «Estados»

La pestaña al borde derecho. No es parte del diseño: sirve para recorrer los estados sin
servidor. Lo del marco: quién entró (Administrador o Vendedor), la conexión (también «Pasaron 24
horas sin conexión (tope)»), el celular (el vínculo, también «Sin internet»), **al probar la conexión
directa** (sale bien o falla), **el vínculo en esta sesión** (ya se usó o no, para R4.6), los avisos del marco, el
ambiente, **el modo** y **la paleta** (Lavanda, Arcilla, Acero o Bosque; ver «Las paletas»).
Cada pantalla suma los suyos debajo.

### Cómo se hace una pantalla nueva de la 1.5

1. Copiar la carpeta de la versión 1 y cargar `common/v15.css` (o `phone.css`) y el marco.
2. Pasar el texto explicativo a un «?».
3. Agrupar lo que se usa poco en un desplegable con resumen o en el «…».
4. Dejar a la vista solo la tarea principal, con el único turquesa.
5. Usar solo variables de color: nada de `#fff`, de rayas fijas ni de letra blanca sobre violeta
   (para eso están `--surface`, `--rule`, `--on-pine`, `--selected`).
6. Mirarla en claro y en oscuro.
7. Sumar el id a los dos `ready.js`.

### Lo que decidió Carlos sobre el piloto

1. «Cobrar» y toda acción turquesa llevan la letra en violeta oscuro (`--on-action`), no en blanco.
2. Kanit en títulos y números; Manrope en el texto.
3. Los costos en Vender quedan ocultos detrás del ojo hasta que se piden.
4. «Así se calcula», en el celular, va plegado, con el precio final siempre a la vista.
5. Las pestañas son la píldora rellena de lila.
6. El medio de pago que no se puede usar dice el motivo en tres o cuatro palabras; el detalle va en «?».
7. «Retomar la siguiente» va dentro del «…» de Vender.
8. En el menú se ve solo la luz de conexión; la tarjeta aparece al tocarla o cuando hay algo pendiente.
9. En la maqueta, las pantallas abren con un caso armado (una búsqueda hecha, una ficha abierta), para que se vea el estilo.

### Lo que se repite en todas las pantallas

- **La fila de teclas al pie de las listas se fue.** Las teclas se ven con Alt (00 · R2) y lo demás
  va en un «?» al lado del buscador o del título.
- **El pie de cada lista** dice solo cuántas hay, chico y apagado.
- **Un solo turquesa por pantalla.** Si había dos acciones turquesas, la segunda pasó a contorno
  violeta o a lila suave (`btn-soft`); lo demás, a botón liso.
- **Los números de arriba que filtran son pastillas chicas,** no tarjetas grandes; el color va
  solo en el número.
- **Lo que se usa poco va al «…» de la pantalla** («Otras cosas», que el teclado de cada capítulo
  ya nombra).
- **Un aviso que tiene que verse dice el hecho en una línea** y deja el porqué en su «?».
- **Los estados vacíos dicen solo el título,** con el botón si lo hay.
- **«opcional» en los campos se fue:** el error de lo obligatorio lo dice.

### Lo que frena el minimalismo en toda la documentación

1. **Los textos que explican, en general:** varias reglas piden «una línea que diga…» debajo de un
   campo, y no separan el estado del porqué.
   - **Lo que hice:** lo que es un estado (un bloqueo, un error, un aviso) queda a la vista, corto;
     lo que explica pasó a «?».
   - **Propuesta:** que la documentación distinga lo que tiene que verse siempre de lo que explica
     (va en la ayuda).
2. **«Largos en la computadora, resumidos en el celular»** (el encabezado de cada `screens.md`).
   - **Propuesta:** «cortos en los dos; lo que explica, en la ayuda».
3. **Los vacíos** («Vacía: dice que…») piden una explicación en cada lista vacía.
   - **Propuesta:** que «dice» pueda ser el título más la ayuda.
4. **La fila de teclas al pie de cada lista:** ningún `screens.md` la pide, pero el teclado de cada
   capítulo enumera las teclas.
   - **Propuesta:** que 00 · R2 diga que las teclas se descubren con Alt y en la ayuda, nunca en
     una fila fija.
5. **00 · R2.8, cada botón con su letra:** los «?» no la tienen.
   - **Propuesta:** que la ayuda quede fuera de la regla, o una letra común (por ejemplo, F1 abre
     la ayuda de lo marcado).
6. **Los números de arriba (08 · 1 y 3, 12 · 4 y otras):** las reglas piden cuántos hay de cada
   cosa, también cuando es cero.
   - **Lo que hice:** pastillas chicas; las que valen cero no se muestran.
   - **Propuesta:** que la regla diga «los que tienen algo».
7. **El contraste del turquesa:** letra blanca sobre `#1FC7D4` da cerca de 2:1. Resuelto: Carlos
   eligió la letra violeta oscura (`--on-action`), 8:1, en claro y en oscuro.
8. **00 · R11.2, Alt O en toda la aplicación:** se cumple, y obligó a sacar la O a cinco
   pantallas (ver «El botón»). Las letras propias de una pantalla pierden una más.
   - **Propuesta:** ninguna; queda anotado para quien sume teclas.
9. **00 · R11.2, «en la cabecera de cada pantalla» del celular:** se cumple también en la cabecera
   chica y en las fichas, con un botón de 36 px que suma un ícono arriba de todo.
   - **Propuesta:** ninguna; si recarga, que alcance con la cabecera grande.

## Por capítulo

### 00 · El manual (`manual`)

`desktop/manual/` y `phone/manual/`. **El marco de referencia, sin contenido** (lo pidió Carlos): la
estructura, la navegación y los estados de 00 · R6; los títulos de las tareas son marcadores
(«¿Pregunta de la tarea 1?»), el texto son líneas grises y cada captura es un lugar neutro con la forma
de la pantalla. Los nombres de los capítulos son los de los módulos, en el orden de R6.4; en la maqueta
están «escritos» Entrar y Vender, para que se vea el paso de un capítulo al otro.

- **La tarea:** seguir una tarea paso a paso. Lo grande es la captura con su aro y «Siguiente», el
  único turquesa. En el celular, primero elegir la tarea (la lista a pantalla entera) y después la hoja.
- **De la maqueta aprobada (`../manual/final/`) se tomó el funcionamiento:** el dispositivo arriba
  (R6.3), las tareas a la izquierda con cada capítulo plegable y «Próximos capítulos» con «Pronto»
  cerrado (R6.4, R6.9), el buscador con lo encontrado bajo su capítulo y lo buscado resaltado (R6.6),
  el avance en segmentos, el paso del otro dispositivo con su aclaración, el aro con su rótulo al
  costado unido por una línea, en un magenta propio (`--marker`, R6.5: `#C21BB5` en claro y `#F06AE6` en oscuro, el mismo en las cuatro paletas), el clip quieto y mudo hasta que se
  pide (E38), «Todos los pasos» en el lugar del paso a paso (en el celular, otra hoja), «Siguiente: …» y
  «Terminado» (R6.10), y «Volver» con el nombre de la pantalla (R6.7).
- **Lo que cambió:** la piel de la 1.5 (tarjetas de radio 24, segmentado de píldora, Kanit, el sol y la
  luna arriba a la derecha, porque no hay menú); el texto del paso va a la derecha de la captura, chico,
  y la captura manda; la «Marca» es una pastilla chica; las teclas, el porqué de la conexión y que no se
  guarda van en el «?» del buscador; «Todos los pasos» es solo el botón de arriba del paso (se sacó el
  renglón al pie de las tareas); en el celular, el consejo solo en el último paso y la flecha de
  «Anterior» como ícono; el clip ya no tapa la captura con un botón de reproducir: lo pide «Ver el clip».
- **Estados** (panel o dirección): el caso (un paso, el paso del otro dispositivo, con clip, último
  paso, última tarea, todos los pasos, buscar «huella», buscar sin resultados), el dispositivo, desde
  dónde se abrió (la entrada, Vender, Más, la dirección escrita: «Ir a Ferrebress»), la conexión (se
  cortó con el manual abierto: la captura que no llegó y el capítulo que no se bajó dicen «Sin
  conexión»; sin conexión al abrir: «El manual necesita internet»), la versión vieja («Hay que
  actualizar»), el ambiente de prueba (la cinta y, en el buscador, los capítulos que faltan), el modo y
  la paleta. La conexión usa `?net=` y no `?conn=`, para no pisar el estado del kit.
- **Teclado (computadora):** Alt C, Alt L, Alt R (Volver), Alt V, Alt T, Alt A, Alt S; «/», ← →, ↑ ↓ y
  Enter, Esc. El cursor arranca en el buscador; en el celular, en ningún lado (R2.12).
- **Sin conectar (no se tocó lo de otros):** Más → Manual sigue con «Pronto» porque está fijo en el kit
  (`frame.js` y `phone-frame.js`, la opción `manual` con `soon: true`), y «Ver el manual» de
  `sign-in/` también (su `index.html` y `sign-in.js`). Para conectarlos: sacar `soon: true`, sumar
  `manual` a los dos `ready.js` y, en la entrada, llevar a `../manual/index.html?from=entrance`.

#### Lo que en la documentación frena el minimalismo

1. **00 · R2.8, ocho letras:** las del diseño técnico (C, L, R, V, T, A, S, Alt 1 a 9 y «/») son
   nueve. Se sacó Alt 1 a 9 (los segmentos se tocan y ← → pasan de paso). Propuesta: que el técnico
   lo diga así.
2. **R6.4 contra E35:** R6.4 dice que los capítulos sin escribir salen con «pronto» también en
   producción; E35 dice que en producción solo están los escritos. La maqueta sigue a R6.4 (como el
   diseño técnico). Propuesta: corregir E35.
3. **R6.5, el color del manual:** es un magenta, `#C21BB5` en claro (5,1:1 sobre blanco) y `#F06AE6`
   en oscuro (7,6:1 sobre el fondo), fijo en las cuatro paletas. Ninguna paleta lo usa: los medios de pago
   son verde, azul, violeta y ocre, y las acciones turquesa, naranja, amarillo y lima. El azul de antes
   quedaba cerca de la transferencia y del cobalto de Acero.

### 01 · Entrar (`sign-in`)

La entrada de la 1.5, en la computadora (`desktop/sign-in/`) y en el celular (`phone/sign-in/`). Fue la primera pantalla con modo oscuro; su sol y su luna son los mismos del marco.

> **Hoy la entrada es una portada** (ver «La entrada como portada», al final de este capítulo). La
> tarjeta de entrar, los estados, los avisos, las hojas, Entrando y el panel son los que se describen
> acá; lo que cambió es la puesta en escena alrededor: la promesa, la muestra viva y las secciones
> que venden. Lo de «Lo que se achicó o se guardó» vale para la tarjeta; la escena, la foto del
> celular y los puntos de lo que hace Ferrebress volvieron, rehechos, en la portada.

**La tarea:** entrar.

- **En la computadora:** el código QR, grande y arriba, y debajo «Continuar con Google».
- **En el celular:** «Continuar con Google» y, lado a lado, la huella (el único botón turquesa) y «Escanear código QR».

#### Lo que se achicó o se guardó

| Antes (la entrada aprobada) | En la 1.5 |
|---|---|
| La escena verde, la foto del celular, el lema grande y los tres puntos de lo que hace Ferrebress | Afuera de la vista. Queda «El sistema del mostrador» chico abajo, con su «?», que abre los puntos |
| «La forma más rápida», «Entra con tu usuario, sin contraseñas, usando tu huella.» | Se sacaron |
| Los dos pasos del QR al lado del código | En el «?» del título «Entrá con tu celular» |
| «Cambia en 1:00 y sirve una vez», con un anillo | Una barra turquesa que se acorta (`scaleX`) y una línea chica: «Cambia en 0:58 · sirve una vez» |
| «Solo entran las personas que un Administrador autorizó…» | «Solo cuentas autorizadas» chico, y el texto entero en su «?» |
| «Tus datos están protegidos», el logo al pie y los tres sellos debajo de la tarjeta | Se sacaron |
| «Ver el manual», una pastilla naranja grande | Un botón liso violeta, abajo, al lado de «El sistema del mostrador», con «Pronto» y Alt M |
| «Esta computadora» y «En línea» | Quedan, juntos, en una sola pastilla chica arriba a la derecha |
| Celular: la foto oscura, «Accedé a tu cuenta para gestionar…» y los dos «o» | Fondo lavanda (u oscuro). El subtítulo va en el «?» de «Iniciá sesión»; un solo «o» entre Google y los dos botones, y otro chico entre la huella y escanear |
| Los avisos con dos líneas (por ejemplo, «Cuando vuelva la conexión, los botones se prenden solos.») | La primera línea a la vista; la explicación, en el «?» del aviso |
| Las hojas del celular (código, huella) | Lo mismo, con un título y una línea; el botón que abre el lector es turquesa |
| Entrando: el título, la bajada larga, el camino y los dos pasos con sus explicaciones | El título, «Ahora Ferrebress abre tu sesión.», el camino y los dos pasos; solo el paso en curso lleva una línea chica |

#### Los estados

Se eligen en el panel «Estados» (la pestaña al borde derecho) o con `?estado=`, `?google=` y
`?theme=` en la dirección.

**Computadora:**

- **Normal.**
- **Cuenta no autorizada:** el mensaje de R1.3, con el correo.
- **Sin conexión:** el QR apagado con el ícono de wifi tachado, Google sin internet, el manual
  gris y «Sin conexión» arriba.
- **Demasiados intentos:** Google apagado y la cuenta regresiva.
- **Sesión vencida** y **sesión cerrada desde otro dispositivo:** el aviso arriba del QR.
- **Pasó mucho tiempo:** el aviso de Google vencido, de R2.1.
- **El celular leyó el QR:** «Leído · Esperando la huella» sobre el código.
- **Entrando con Google** y **Entrando con el celular.**
- **La ventana de Google:** una cuenta autorizada y otra no.
- **El botón de Google** (1c):
  - en vivo: llega, tarda o no carga;
  - fijo: cargando, «Conectando con Google…», «Google no responde · Reintentar» (Alt R) y el
    botón.
- **La computadora:** sin nombre («Esta computadora») o con nombre.
- **El ambiente de prueba.**

**Celular:**

- Los mismos avisos que la computadora.
- **Sin conexión, con la huella** y **No se pudo confirmar** (capítulo 15).
- **Las hojas:**
  - ¿la huella la próxima vez? (R2.2);
  - ¿Entrar en Chrome en Windows? (R2.5);
  - otra red (E13b);
  - el código ya no sirve;
  - leyó el QR sin huella vinculada (R2.7);
  - no vinculó la huella (E16c);
  - al aprobar, la cuenta no autorizada;
  - al aprobar, demasiados intentos, con la cuenta regresiva.
- **La cámara** leyendo, y **la cámara que no abre.**
- **Entrando con Google** y **Entrando con la huella.**

**Los caminos que andan:**

- **Google:**
  - en la computadora, la cuenta autorizada → Entrando → Vender;
  - en el celular, la cuenta autorizada → Entrando → la hoja de la huella → Vender;
  - la segunda cuenta muestra «no autorizada».
- **La huella:** Entrando → Vender.
- **Escanear:** la cámara → «¿Entrar en Chrome en Windows?» → la huella → Entrando → Vender.
- **En la computadora, «El celular lee el QR»** (en el panel): Leído → Entrando → Vender.

Desde el panel, Entrando se queda quieto para mirarlo; «Abrir la sesión» sigue a Vender. En la
computadora, Alt muestra las teclas, las flechas marcan las cuentas de Google y Esc cierra la
ayuda y la ventana.

#### Lo que en la documentación frena el minimalismo

1. **R7.1 y E38: la entrada se ve como `sign-in/adapted/` y `sign-in-phone-dark/final/`:**
   - esas maquetas tienen la escena verde y el naranja propio (`#D83F0E`) en la computadora, y en
     el celular la foto oscura, Google Sans y siempre oscura;
   - la 1.5 cambia todo eso: toma la piel de la aplicación y el modo del dispositivo.
   - **Propuesta:** que R7.1 diga qué tiene que haber (el QR, Google, la huella, escanear, los
     avisos) y apunte a la maqueta elegida para cómo se ve.
2. **R7.1, los textos del celular:**
   - la regla pide a la vista «Accedé a tu cuenta para gestionar precios, ventas y stock desde
     cualquier lugar.»;
   - lo pasé al «?» de «Iniciá sesión». El lema, las tres formas con su línea, los «o» y «¿No
     tenés cuenta?…» quedan.
   - **Propuesta:** que el subtítulo sea ayuda, no texto fijo.
3. **R7.2, «Ver el manual» debajo de lo que hace Ferrebress:**
   - lo que hace Ferrebress pasó al «?» de «El sistema del mostrador», y el manual quedó a su
     lado, abajo.
   - **Propuesta:** que la regla diga «a la vista en la entrada de la computadora», sin decir
     debajo de qué.
4. **R2.1, el botón de Google:**
   - la maqueta aprobada usa el tema azul relleno (`filled_blue`);
   - acá va «outline» (blanco) en claro y «filled_black» en oscuro, para que el único color fuerte
     siga siendo el turquesa y el botón acompañe el modo. Son temas de Google; el botón sigue
     siendo el suyo, en su marco y sin atajo.
   - **Propuesta:** que la regla diga que el tema sigue al modo.
5. **R2.11 dice «Entrar con la huella» y R7.1 dice «Ingresar con huella»:** viene de antes. Usé
   el de R7.1, que es el de la pantalla. Habría que unificarlo.
6. **R3.4, la entrada encima de lo que había:** cuando la sesión vence, la entrada aparece
   encima de la pantalla. La maqueta muestra la entrada sola, con el aviso, como la aprobada.
7. **Lo que agregué porque la regla lo pide y la maqueta aprobada no lo mostraba:**
   - el aviso de Google vencido (R2.1);
   - el código que ya no sirve (pantallas, fila 1);
   - leer el QR sin huella vinculada y no vincularla (R2.7, E16b y E16c);
   - las negativas al aprobar con la cuenta regresiva (R2.5);
   - la cámara que no abre (R2.5).

#### La entrada como portada (no elegida)

Esta versión quedó en `desktop/sign-in-landing/` y `phone/sign-in-landing/`, para comparar. Carlos eligió
«La entrada sobre la actual», porque la actual se destaca más que una portada toda clara.

Carlos pidió que la entrada tenga un carácter distinto al resto: es la puerta y la vidriera, «una
mini landing page» que haga que otras ferreterías quieran probarla, con la portada de PancakeSwap
como referencia (título enorme en Kanit con una parte en color, subtítulo corto, dos botones
grandes, una ilustración grande que flota, números de confianza, tarjetas de funciones con ícono,
secciones con aire). Se tomó ese lenguaje, sin su marca, su conejo ni sus ilustraciones.

**La tarea, en dos:** quien ya es cliente entra sin buscar; quien no lo es, se entusiasma y abre el
manual.

**Archivos:** la lógica de la entrada sigue en `sign-in.js` (solo se tocó para que haya más de un
«Ver el manual» y, en la computadora, para cerrar la ayuda al desplazar). La puesta en escena es
nueva y aparte: `landing.css` (pisa el armado de `sign-in.css`) y `landing.js` (los saltos dentro de
la página, las tarjetas que entran al aparecer, la barra que se asienta al desplazar y la muestra
viva). Las ilustraciones son SVG y CSS propios, dentro de la página, hechos con las variables del
kit: no hay imágenes nuevas. No se tocó el kit.

##### Cómo quedó, sección por sección

**Computadora (1366 × 768; se desplaza, el primer vistazo no):**

1. **La barra de arriba:** el logo, tres saltos dentro de la página («Qué resuelve», «Por qué es
   distinta», «El manual»), la pastilla «Esta computadora · En línea» y el sol y la luna. Queda fija
   y, al desplazar, se asienta con un fondo esmerilado.
2. **La promesa y la entrada (el primer vistazo):**
   - a la izquierda, la pastilla «El sistema del mostrador para ferreterías», el título «Vendé en
     segundos, con los precios *siempre al día.*» (62 px, la última parte en degradé del violeta al
     tono de la acción), una línea («Ventas, precios, stock y caja en el celular y en la compu. Y
     sigue andando aunque se corte internet.»), los dos botones grandes («Ver el manual», turquesa,
     con «Pronto» y Alt M, y «Qué resuelve», con borde violeta, que baja a la sección siguiente) y
     tres números de confianza: **24 h** vendiendo sin internet, **0** contraseñas, **3** formatos de
     lista;
   - a la derecha, la tarjeta de siempre (el QR, «Continuar con Google», «Solo cuentas autorizadas»),
     con un aro suave y la sombra más honda: es lo más alto de la pila;
   - entre las dos, **la muestra viva:** una tarjeta de Vender inclinada que flota (tres renglones,
     los medios de pago, el total y «Cobrar»); cada 3 s entra un renglón escaneado en el lugar
     punteado «Escaneá el próximo» y el total pasa de $ 36.500 a $ 40.250 (22.000 + 10.000 + 4.500
     + 3.750). Dos fichas flotan al lado: «Lista leída · 1.240 precios al día» y «Sin internet ·
     sigue vendiendo».
   - Abajo, una flecha que invita a bajar.
3. **Lo que resuelve en el mostrador:** tres tarjetas blancas de radio 32 con la ilustración
   arriba, en un degradé suave de la acción al violeta, el ícono en una pastilla violeta, el título
   en Kanit y una línea. Cada una tiene su «?» con el detalle.
4. **Por qué es distinta:** un panel grande en degradé violeta, con burbujas, y adentro las tres
   técnicas en tarjetas con su dibujo (la nube tachada con las ventas que esperan y salen; la compu y
   el celular unidos por una línea que corre, con el haz del lector; las planillas XLS, CSV y PDF que
   pasan por la chispa de la IA y salen ordenadas). Cada una con su «?».
5. **El manual:** «Conocela *antes de comprarla*», «El manual muestra cada pantalla, paso a paso.»,
   «Ver el manual» y «Ya la uso: entrar», que sube a la tarjeta de entrar y deja el foco en Google.
6. **Al pie:** el logo chico y «El sistema del mostrador».

**Celular (390 × 844; se desliza adentro del aparato):**

1. **Arriba, sin deslizar:** el logo chico, «Sin conexión» (si falta) y el sol y la luna; la
   pastilla, el título (34 px, en degradé la última parte) y la tarjeta «Iniciá sesión» con
   «Continuar con Google», «Ingresar con huella» (turquesa) y «Escanear código QR». Debajo, los tres
   números en una fila y «Deslizá y conocela».
2. **Deslizando:** la muestra viva de Vender con sus dos fichas, las tres funcionalidades (tarjetas
   apiladas), el panel violeta de las tres técnicas (cada una en una fila: dibujo a la izquierda,
   texto a la derecha), el manual («Ver el manual» y «Ya la uso: entrar») y «¿No tenés cuenta?
   Contactá a tu administrador.».
3. Los «?» abren la hoja de ayuda de siempre, con «Entendido».

**Lo que no cambió:** los estados y el panel «Estados» (los mismos de la lista de arriba), los
avisos dentro de la tarjeta, las hojas, la cámara, Entrando (en la computadora, la tarjeta cambia
de contenido; mientras tanto, la promesa y la muestra se apagan un poco), la ventana de Google, el
lugar de Google mientras carga (1c), el teclado de la computadora y el sol y la luna. Sin conexión,
los dos «Ver el manual» se ponen grises.

##### Las tres técnicas y las tres funcionalidades: por qué estas

Las eligió el coordinador, a pedido de Carlos; cada promesa se comprobó contra el `summary.md` de su
capítulo para no prometer nada que la aplicación no hace.

| | Texto en la portada | De dónde sale |
|---|---|---|
| Técnica 1 | **Sigue vendiendo sin internet.** Si se corta, el mostrador sigue atendiendo. Todo se manda solo cuando vuelve. | 15: sin conexión se vende, se cobra y se cierra la caja; lo hecho sale solo, en orden, al volver. Es lo que más le cuesta a un sistema en la nube y lo que más teme el mostrador. |
| Técnica 2 | **El celular y la compu, juntos.** El celular es el lector de códigos y la cámara de la compu. Para entrar, le apuntás al código: sin contraseñas. | 03 (el vínculo, el lector R9 y las fotos R10) y 01 (entrar con el QR y la huella). Nadie más lo hace así, y se ve en esta misma pantalla. |
| Técnica 3 | **La IA lee cualquier lista.** Subí la planilla del proveedor como venga: la aplicación la entiende sola. | 08, etapa b: si ningún lector reconoce la planilla, el lector automático la lee, se comprueba y queda guardado. Ataca el trabajo más pesado de una ferretería: pasar las listas a mano. |
| Funcionalidad 1 | **Vender en segundos.** Buscá o escaneá, cobrá con cualquier medio y la factura sale sola. | 10: buscar o escanear, efectivo, transferencia, tarjeta o cuenta corriente, y la factura de ARCA que se emite sola al cobrar. |
| Funcionalidad 2 | **Precios siempre al día.** Llega la lista del proveedor y tus precios se recalculan con tu margen. | 07 (precio = costo × margen × IVA, redondeado) y 08 (la lista nueva cambia el costo). |
| Funcionalidad 3 | **Saber cómo va el negocio.** El stock, qué hay que comprar, la caja y la ganancia del día. | 09 (stock y mínimo), 11 («Para comprar»), 14 (la caja y la ganancia bruta). |

Los números de confianza tampoco se inventan: **24 h** es el tope de horas sin conexión de arranque
(15, lo cambia Administración), **0** contraseñas es la regla de entrar (01) y **3** formatos son
Excel, CSV y PDF (08). No hay cifras de clientes ni de ventas: la aplicación todavía no las tiene.

##### Paleta, modo y movimiento

- **Sin colores fijos:** todo sale de las variables del kit, así funciona en las ocho combinaciones
  (cuatro paletas, claro y oscuro). El degradé del título va de `--pine` a `--action-text` (no a
  `--action`, que en Acero es amarillo y no se leería sobre fondo claro). El panel de las técnicas
  usa `--pine` con su letra `--on-pine`. Las únicas excepciones son las de siempre: el botón y la
  ventana de Google, y los colores de los medios de pago, que son variables propias del kit.
- **Movimiento:** lo del primer vistazo sube al abrir, escalonado (`.rise`); lo de abajo entra al
  aparecer (`.reveal`, con `IntersectionObserver`); la muestra, las fichas y el libro del manual
  flotan despacio (6 a 8 s, 8 a 10 px); las barras del negocio crecen; la cola de ventas sale, la
  línea entre la compu y el celular corre y el haz del lector sube y baja. Solo `transform` y
  `opacity`. Con `prefers-reduced-motion`, todo quieto y a la vista, y la muestra queda con sus
  cuatro renglones y el total de $ 40.250.
- **Capturas:** `screenshot.png` (claro, Lavanda), `screenshot-dark.png`, `screenshot-full.png` (la
  página entera de la computadora, achicada al 53 % para que pese menos de 150 KB) y
  `desktop/sign-in/palettes/clay.png`, `steel.png` y `forest.png`. `?all=1` muestra todas las
  tarjetas de una (para la captura de la página entera).

##### Lo que se propone y no se hizo (Carlos decide el alcance)

1. **«Pedir una prueba»:** un botón al lado de «Ver el manual» que deje el contacto de la ferretería
   interesada (nombre, teléfono, localidad) o abra un WhatsApp con un texto armado. Es lo que más
   convierte en una landing, pero es una función nueva: un dato que se guarda o un canal comercial.
2. **«Ver una demostración»:** entrar a un negocio de ejemplo, con datos inventados y sin cuenta
   de Google, para tocar Vender y el Catálogo. Necesita un ambiente aparte y reglas de qué se puede.
3. **Un video corto o un recorrido animado** de una venta, en lugar de la muestra viva.
4. **Precios y planes**, y **testimonios o cantidad de ferreterías** que la usan, cuando existan.
5. **El manual en el celular,** que hoy está solo en Más (ver abajo).

##### Lo que choca con las reglas de 01

1. **R7.1, «los textos son cortos» y lo que hace Ferrebress «va en ?»:** la portada pone a la
   vista la promesa, un subtítulo, tres números y seis tarjetas con su línea. Lo largo sigue en «?».
   - **Propuesta:** que R7.1 diga que la entrada es la excepción al minimalismo: arriba, la entrada
     y la promesa; debajo, deslizando, lo que vende (las tres técnicas y las tres funcionalidades,
     con una línea cada una), y el detalle en «?».
2. **R7.1, el subtítulo «Accedé a tu cuenta para gestionar precios, ventas y stock desde cualquier
   lugar.»:** en la portada lo reemplaza la promesa y su línea. Sigue en el «?» de «Iniciá sesión».
   - **Propuesta:** que la regla nombre la promesa («Vendé en segundos, con los precios siempre al
     día.») en lugar de ese subtítulo.
3. **R7.2, «Ver el manual» al pie, y en el celular solo desde Más:** en la computadora es el botón
   grande del título y se repite al final; en el celular aparece al final de la portada.
   - **Propuesta:** que R7.2 diga «Ver el manual» a la vista en la entrada de los dos, como
     invitación a conocerla, gris sin conexión.
4. **R7.1, el primer vistazo de la computadora «destaca el QR y Continuar con Google»:** siguen
   siendo lo único que hace entrar, pero ahora comparten el primer vistazo con la promesa y la
   muestra. El QR sigue grande (212 px) y la tarjeta es lo más alto de la pila.
   - **Propuesta:** ninguna, si Carlos lo ve bien; si no, achicar la muestra.
5. **00 · R3.2 (textos cortos) y screens.md, fila 1 («abrir las ayudas "?"»):** la portada suma seis
   «?» con el detalle de cada promesa.
   - **Propuesta:** que la fila 1 diga «ver lo que resuelve y por qué es distinta, con su "?"».

#### La entrada sobre la actual (la elegida)

`desktop/sign-in/` y `phone/sign-in/`, aprobada por Carlos: la entrada aprobada antes
(`../sign-in/adapted/` en la computadora y `../sign-in-phone-dark/final/` en el celular) vestida con
la piel de la 1.5. Mismo contenido que la portada (las tres técnicas,
las tres funcionalidades y «Ver el manual»), los mismos estados y el mismo `sign-in.js`.

##### Por qué se destaca más la actual

1. **El contraste de la escena:** la mitad izquierda es un bloque oscuro y hondo, con letra blanca,
   contra una mitad clara; el ojo va directo al corte. La portada es toda clara y pareja.
2. **Una foto de verdad:** la ferretería desenfocada (estantes y el mostrador de madera) asoma entre
   las dos formas; dice «esto es para tu local» antes de leer nada.
3. **El celular vendiendo, inclinado y montado sobre el corte:** une las dos mitades, tiene peso de
   objeto (marco negro, sombra) y muestra la aplicación en uso.
4. **Una jerarquía en tres bloques claros:** promesa grande a la izquierda, tarjeta blanca grande a la
   derecha (el QR, lo único que hay que hacer) y sellos chicos debajo; no hay nada que compita.
5. **Tamaño y quietud:** el título y el QR son grandes, el fondo no se mueve ni tiene luces difusas;
   en el celular, la foto oscura a pantalla completa con el logo blanco enorme y tres botones uno bajo
   el otro.

##### Qué se conservó y qué cambió

- **Se conservó la composición:** en la computadora, la forma honda a la izquierda con la marca, el
  lema en mayúsculas espaciadas, el título de tres renglones con la última parte resaltada, la
  bajada, tres renglones con ícono en un cuadrado y «Ver el manual» al pie; la foto entre las formas;
  el celular vendiendo inclinado en el medio; arriba a la derecha «Esta computadora · En línea»; la
  tarjeta con título, «La forma más rápida», el QR a la izquierda y los dos pasos a la derecha, «o»,
  Google y quién puede entrar; debajo, tres sellos con raya entre ellos. En el celular: la foto a
  pantalla completa con su velo, el logo grande, el lema, «Iniciá sesión» grande, la píldora de
  Google, «o», el círculo lleno de la huella, «o», el círculo con borde de escanear, y el pie.
- **La escena oscura toma el tono de la paleta** (violeta hondo en Lavanda, tierra en Arcilla, azul
  noche en Acero, verde en Bosque) y queda oscura en los dos modos de la computadora, porque es lo
  que la hace destacar; el resaltado del título y los íconos van en la acción de la paleta. En
  oscuro, la mitad clara pasa al fondo oscuro y la tarjeta a la superficie oscura.
- **En el celular, el velo sigue al modo:** en oscuro, el tono hondo de la paleta sobre la foto (como
  la actual); en claro, el fondo de la paleta con la ferretería que se adivina detrás.
- **La foto** es la del celular de la actual (`shop.webp`, la misma ferretería, sin las formas
  pintadas): las formas se dibujan en SVG para que tomen la paleta y el modo.
- **El celular vendiendo se rehízo con las piezas de la 1.5** (no es la imagen `phone-selling.webp`):
  la pestaña segmentada, la búsqueda, dos renglones, los medios de pago y «Cobrar» en la acción, en
  la paleta y el modo elegidos. Total $ 27.000 = $ 22.000 + $ 5.000.
- **Los contenidos:** las tres funcionalidades van donde la actual pone sus tres renglones; las tres
  técnicas, donde pone sus sellos; «Ver el manual», donde lo pone ella. Cada una con su «?». En el
  celular, que en la actual no tiene nada de eso, van deslizando, en dos tarjetas de vidrio, con el
  manual y el pie al final.
- **Se achicó:** la bajada de la tarjeta («Entra con tu usuario, sin contraseñas…»), el texto largo de
  los pasos y el de quién puede entrar pasan a «?»; el pie «Tus datos están protegidos» sale.
- **La piel:** Kanit en títulos, botones y números; Manrope en el texto; tarjeta de radio 24 con
  sombra suave; «Ver el manual» con el relieve abajo; ayudas «?» como en el kit; entrada escalonada
  (subir y aparecer) y el celular que flota apenas; nada se mueve con «reducir movimiento».
- **Choca con las reglas como la portada** (ver arriba, «La entrada como portada»): los seis «?», el
  subtítulo del celular (va la promesa en lugar de «Accedé a tu cuenta…», que queda en el «?») y «Ver
  el manual» en el celular.

### 02 a 06 · Personas, configuración, quién hizo qué y administración

#### Lo que vale para los cinco capítulos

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

#### Usuarios (`users`)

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
  celular» de la cabecera (el kit ya no los copia: ver «El marco»).

#### Roles (`roles`)

**La tarea:** armar un rol tildando permisos y guardarlo.

- **A la vista:** la lista con su buscador y «Nuevo rol»; en el rol, los tres pasos y «Guardar rol»
  en turquesa; la vista previa a la derecha.
- **Se achicó:** la explicación de cada permiso y el detalle de cada grupo, en lila más claro y más
  chicos (la regla los pide a la vista); el pie de la vista previa quedó «Salir sin guardar lo
  descarta».
- **Se guardó en «?»:** para qué es la descripción, el «Solo lectura» del rol que da permisos que no
  tenés, quiénes pueden recibir el rol.
- **Se sumó (02 · R7.3):** la versión corta de la descripción, que la versión 1 no tenía.

#### Configuración (`device-settings`, con `my-devices` e `install-prompt`)

**La tarea:** cambiar cómo anda este dispositivo y cortar lo propio en otros.

- **A la vista:** «Así la tenés»; cada ajuste con su nombre y su control; lo tuyo en otros
  dispositivos, con «Se me perdió», «Cerrar» y «Quitar».
- **Se guardó en «?»:** la línea que explicaba cada ajuste (nombre, animaciones, hora, instalar,
  trabajar sin conexión); a quién vale «Así la tenés»; que la sesión de esta computadora se cierra
  con «Salir».
- **Queda a la vista, corto:** lo que es un estado («El dispositivo pide no animar», «Tiene la huella
  de otra persona», «Vinculada el…», «La copia tiene más de 3 días», «No entra: faltan 120 MB»).
- El aviso para instalar sigue en el celular (`?prompt=install`).
- **«Colores» (04 · R11):** el primer renglón de «Esta computadora» / «Este celular», arriba de
  todo porque es lo más visual (no hay otro renglón de apariencia: el modo está en el sol y la luna).
  Cuatro muestras (Lavanda, Arcilla, Acero, Bosque); al tocar una, la aplicación cambia en el acto
  con el fundido del modo y queda guardada en el dispositivo (`localStorage` «v15-palette»). Lo que
  explica (que vale para todos en este dispositivo y que lo impreso no cambia) va en «?». En la
  computadora, Alt C y las flechas; «Cerrar todas» pasó a Alt X, como en el diseño técnico (Alt D es «Animaciones»).
- **«Así la tenés»** suma los colores después de la hora («Con movimiento · 14:30 · Lavanda · En el
  navegador», R1.10). **«Volver a como viene»** deja también Lavanda y el modo como el dispositivo
  (R1.11), y aparece si cualquiera de las dos cosas se cambió.

#### Quién hizo qué (`audit-log`)

**La tarea:** encontrar qué pasó, quién lo hizo y cuándo.

- **A la vista:** los filtros, la lista y el detalle de la elegida.
- **Se achicó:** las tres cuentas de arriba, en tarjetas blancas; la tira del día dice solo «Hoy · de
  8 a 12 h» y «Ver el día».
- **Se guardó en «?»:** qué es «hora no confirmada» y por qué no se guardan los datos personales de
  un cliente.

#### La cinta (`audit-tape`)

**La tarea:** ver el día como una grabación.

- Aprobada «tal cual»: solo cambió la piel. «Reproducir el día» pasó a turquesa.

#### Administración (`administration`)

**La tarea:** ver y cambiar un ajuste de todos.

- **A la vista:** los grupos a la izquierda; cada ajuste con su nombre, su rango corto y su valor.
- **Se achicó:** la franja «vale para todos» quedó una línea chica con su «?»; los accesos (Anomalías,
  IA, Archivos, Lectores), chicos y sin sombra, con subtítulos de dos o tres palabras.
- **Se guardó en «?»:** la línea que explica qué cambia cada ajuste, el certificado de ARCA, la zona
  horaria, las categorías y los datos del negocio.
- **Celular:** la lista de grupos con accesos compactos; en cada grupo, el ajuste con solo su rango y
  su «?» (06 · R1.9). «Falta cargarla» sigue a la vista.

#### Anomalías (`anomalies`, con `offline-review`)

**La tarea:** revisar una anomalía y resolverla.

- **A la vista:** estado, lista, detalle y la acción de la elegida («Abrir el envío», «Marcar
  revisada»).
- **Se achicó:** los filtros de capítulo y tipo, sin rótulo (dicen «Capítulo» y «Tipo» adentro) y en
  la misma línea que los estados, que en la versión 1 se rompían en tres renglones.
- **Se guardó en «?»:** cómo se cierra «Hecho sin conexión» y qué hacen aceptar y rechazar (queda a
  la vista «Una decisión no se deshace»).

#### Archivos de listas (`list-files`)

**La tarea:** ver cuánto ocupan y bajar o borrar uno.

- **A la vista:** «80 MB de 100 MB» con su barra; la lista con su estado, su fecha, cuánto ocupa y
  sus botones.
- **Se guardó en «?»:** cómo se borran solos y dónde se fija el tope.
- **Arreglo de regla (06 · R10.1):** la lista va del más nuevo al más viejo (la versión 1 la
  ordenaba al revés).

#### IA (`ai-settings`)

**La tarea:** prender o apagar la IA y ver cuánto gasta.

- **A la vista:** «Usar la IA» con lo gastado en grande; cada funcionalidad con su interruptor, su
  estado («Prendida», «Apagada»), lo del mes y su modelo; la clave; el tope y los intentos.
- **Se guardó en «?»:** qué hace cada funcionalidad y qué pasa sin ella; cómo se cuenta el mes; la
  clave; el tope; los intentos; el detalle de cada aviso (apagada, falta la clave, rechazada, tope,
  80 %), que a la vista dice solo su titular.

#### Lectores (`readers`)

**La tarea:** ver los lectores de cada proveedor y activar o desactivar uno.

- **A la vista:** la tabla por proveedor con su interruptor; en el detalle, proveedor, estado
  (pastilla), última lista y «Desactivar» / «Activar».
- **Se guardó:** lo conversado con la IA, en un desplegable con su resumen («2 de 3 intentos · US$
  0,42»); el estado y «un lector no se edita», en «?».

#### Lo que en la documentación frena el minimalismo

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

### 07 · Catálogo

#### `products` · Catálogo → Productos (piloto)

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
  - «Así se calcula» va plegado, con el precio final a la vista, como decidió Carlos en el piloto (07 · R2.6 lo pide desplegado: ver abajo).

#### `duplicates` · Catálogo → Duplicados (07 · 3 y 4)

- **La tarea:** decidir si los dos productos son el mismo.
- **A la vista:** la comparación lado a lado, lo distinto en amarillo, y «Es el mismo» (o «Después»
  en una «Claude: puede ser»).
- **Se achicó:** el número de pendientes y el filtro van en una línea; el filtro por motivo es un
  desplegable con su cantidad, en vez de cinco chips en tres renglones.
- **Se guardó en «?»:** la leyenda «Distinto / Igual, en gris», la explicación de «Misma
  descripción», el «ante la duda, dejala para después» (queda «Ante la duda, después», chico) y ↑ ↓.
- **Celular:** el filtro también es desplegable (los chips obligaban a correr la fila al costado).
- `merge.js` y `merge.css` (Unir) quedan como estaban: los usa la ficha del piloto.

#### Lo que en la documentación frena el minimalismo

1. **«Así se calcula» desplegado en el celular (07 · R2.6):** ocupa media pantalla de la ficha y
   empuja el stock fuera de la vista.
   - **Propuesta:** plegado también en el celular, con el precio final siempre visible. Carlos lo eligió en el piloto y así quedó; falta cambiar la regla.
2. **Los filtros por motivo de Duplicados (07 · 3, R11.8):** «un filtro por motivo, cada uno con su
   cantidad».
   - **Lo que hice:** un desplegable con la cantidad en cada opción, no cinco chips.

### 08 · Listas de precios

#### `price-lists` · Catálogo → Listas (08 · 1 y 2)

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

#### `price-list-review` · Ver qué cambia y aplicar (08 · 3 y 6)

- **La tarea:** revisar lo que cambia y aplicar.
- **A la vista:** de quién y de cuándo es, si es completa, «Lector nuevo: revisala», los números que
  filtran, el detalle con «Para revisar» primero y «Aplicar: 4 nuevos, 31 costos, 2 bajas», el único
  botón de la cabecera.
- **Se achicó:** el archivo, quién la subió y el lector, una línea apagada debajo. Los números
  perdieron sus subtítulos salvo el promedio. Los títulos de grupo, cortos.
- **Se guardó:** «Descartar» y «Bajar el archivo original» en el «…»; en «?», qué es «Para
  revisar», que el promedio no los cuenta, que los nuevos entran sin precio y las teclas.
- **Celular:** los números son pastillas en dos renglones con su «?».

#### `supplier` · El proveedor (08 · 4 y 7)

- **La tarea:** ver y cambiar los datos del proveedor y cómo cobra.
- **A la vista:** las partes (Datos, Cómo cobra, Listas, Productos, Ofertas) y el formulario.
- **Se achicó:** «Se guarda solo, con «Deshacer»» y «Solo lectura…» son una línea apagada.
  «Terminadas y anuladas», en un desplegable.
- **Se guardó:** «Dar de baja» en el «…» (era un bloque fijo al pie); en «?», el plazo de pago, los
  descuentos encadenados, el IVA de arranque, qué pasa al reactivar y cómo funciona una oferta. «Los
  datos los ve cualquiera con sesión» se sacó: no le sirve a quien mira.

#### `own-list` · La lista propia (08 · 8)

- **La tarea:** cargar los productos propios y los servicios.
- **A la vista:** «Bajar la planilla modelo» y «Subir una lista», arriba; lo que tiene.
- **Se achicó:** el párrafo de qué es, a una línea; las columnas de la planilla, en pastillas.
- **Se guardó en «?»:** qué no tiene la lista propia y cómo se llena «precio» y «Servicio». Los dos
  botones repetidos dentro de la tarjeta se sacaron (están en la cabecera).

#### Lo que en la documentación frena el minimalismo

1. **Listas muestra todo el contacto de cada proveedor (08 · 1, R1.3):** vendedor, teléfono, correo y
   nota en cada renglón.
   - **Lo que hice:** una línea (vendedor · teléfono) y otra apagada y cortada (correo · nota).
   - **Propuesta:** que la lista diga nombre y teléfono, y el resto quede en la ficha del proveedor.
2. **El motivo de «No se pudo leer», en la lista (08 · 1):** puede ser largo.
   - **Lo que hice:** una línea cortada, con el texto entero al pasar el mouse.
   - **Propuesta:** «un motivo corto» en la lista y el entero en el proveedor.
3. **Ver qué cambia: archivo, quién la subió y cuándo (08 · 3, R6.2), y «sin los Para revisar» en el
   promedio.**
   - **Lo que hice:** el archivo y quién, una línea apagada; lo del promedio, en «?».
4. **«Dar de baja» del proveedor:** la pantalla 4 no dice dónde va; la versión 1 lo tenía como un bloque
   fijo al pie de Datos.
   - **Lo que hice:** al «…», como dice el teclado («Otras cosas» de la ficha).
   - **Propuesta:** que `screens.md` diga «en Otras cosas» también para el celular y el mouse.

### 09 Stock, 11 Compras y 16 Conteos · el depósito

Lo común del bloque está en `desktop/stock/depot.js` y `depot.css` (computadora) y en `phone/stock/depot-data.js`, `depot-phone.js` y `depot-phone.css` (celular): los datos, la ficha de stock, la historia, el ajuste, el selector de sector y los estados de la maqueta. Las pantallas que viven dentro de otra (la ficha de stock, «Hay N», «Sacar N», la historia del stock, cerrar un fallado, anotar un pago, la nota de crédito, anular) están hechas dentro de la suya.

#### Las tareas y lo que se achicó o se guardó

| Id | La tarea | Lo que se achicó o se guardó |
|---|---|---|
| `stock` | **Buscar un producto y ver cuánto hay.** El buscador grande arriba y, en la ficha, el número grande con «Hay N» en turquesa | El escáner del encabezado pasó al lado del buscador. En la computadora, la ficha va al costado de la lista, que sigue a la vista, como en Productos. Las columnas Sector y Mínimo salieron de la grilla: los productos van agrupados por sector y el mínimo está en la ficha, en el desplegable «Sector y mínimo». Los textos de los avisos de la ficha (sin contar, no inventariado, sin conexión) quedaron en una línea con su «?». Marca, código y proveedor, en gris chico. Abre con la ficha del martillo |
| `faulty` | **Ver qué hay para reclamar a cada proveedor.** | El resumen es «N un. para reclamar» con «?». El motivo y quién lo anotó, en gris chico. Vacías sin explicación |
| `to-buy` | **Tildar lo que se pide y armar el borrador.** | El resumen es un número grande; proveedores y cuándo se calculó, en gris; la explicación de qué entra, en «?». «Actualizar» es un ícono. En la computadora, Mínimo y Ya pedido pasaron debajo de «Hay» |
| `purchase-orders` | **Encontrar un pedido y ver cuáles esperan.** | Las tres tarjetas de números son dos filtros chicos («Esperan mercadería», «Atrasados»), que filtran, como pide la pantalla, con «?» para el plazo de 7 días; «En borrador», que la pantalla no pide, salió (está en el filtro de estado). «Del más nuevo al más viejo» salió |
| `purchase-order` | **Mandarlo (borrador) o recibirlo (enviado).** Ese botón es el único turquesa | Quién lo armó y lo mandó, en el desplegable «Quién y cuándo». El atrasado es una línea con «?» (salió la pastilla repetida). «Se guarda solo» y el aviso de permisos, cortos con «?» |
| `receive` | **«Recibir mercadería».** | Las explicaciones de «A medio cargar» y «Pedidos que esperan», en «?» |
| `receive-goods` | **Cargar lo que llegó, paso por paso.** | La foto dice «Opcional» con «?». Los totales, en un desplegable con el total a la vista; «el total no da» queda afuera, corto, con el detalle en «?». Sin conexión, descuento, escanear y «se guarda solo», en una línea con «?» |
| `purchase` | **Ver la compra y, si falta, unirle la factura.** | Comprobante, fecha y pedido a la vista; plazo, vencimiento, quién la recibió y cuántos productos, en «Más datos» (el vencimiento y «vencida» se ven en su resumen). Corregir y anular, botones lisos |
| `suppliers-debt` | **Cuánto se debe y a quién primero.** | «Se debe» grande; «Vencido» es un filtro chico y «A favor» una línea gris. Sin «Ver la deuda con proveedores», la lista con los importes tapados |
| `supplier-account` | **Cuánto se le debe y «Anotar un pago».** | «Se le debe» grande arriba; el contacto, una tarjeta chica debajo. Las explicaciones (sin factura, saldo a favor), en «?» |
| `counts` | **Retomar un conteo o empezar el que toca.** | «Desde cualquier celular» y la regla A, B y C, en «?». El conteo atrasado dice «Más de 7 días · en anomalías» |
| `sectors` | **Ver y ordenar los sectores.** | «En el orden en que se recorre el local» pasó a «?» |
| `count` | **Contar: buscar o escanear y anotar.** | Sin «falta contar» en cada renglón (ya están bajo «Falta contar»). «Encontrado sin producto» se ofrece solo al leer un código que no es de nadie |
| `count-review` | **Revisar las diferencias y cerrar.** | La diferencia total, grande; las explicaciones de cada sección, en su «?» |
| `count-history` | **Encontrar un conteo cerrado.** | «N cerrados», sin el orden escrito |

#### Lo que se corrigió respecto de la 1 (para cumplir la documentación)

- **Stock agrupado por sector** (09 · R3.6), en el orden del local y «Sin sector» al final. La 1
  lo ordenaba alfabéticamente.
- **Proveedores sin «Ver la deuda con proveedores»** (11 · R1.3): se ven los proveedores con los
  importes tapados, «Vencido», «A favor» y los vencimientos. La 1 mostraba solo los contactos.
- **«Encontrado sin producto»** (16 · R4.6): se ofrece solo después de leer un código que no es de
  ningún producto. La 1 lo tenía siempre a mano (en la computadora un botón y Alt N; en el
  celular, en el «…»). El estado de la maqueta `?offer=1` lo muestra en la computadora.
- En `sectors`, el párrafo de ayuda usaba el atributo `data-help`, el mismo que abre la ayuda del
  kit: tocarlo abría una ayuda vacía. Se renombró.

#### Lo que en la documentación frena el minimalismo

1. **09 · la ficha de stock muestra sector y mínimo** a la vista. Los guardé en un desplegable
   «Sector y mínimo» con el valor en su resumen. Propuesta: que `screens.md` diga «a mano», no «a
   la vista».
2. **11 · R8.10, el saldo a favor «dice de dónde sale»**: obliga a un texto al lado del importe.
   Quedó corto («sobró del pago del 05/12») y el resto en «?».
3. **16 · R6.1**: en el celular «Revisar y cerrar» va en el «…» mientras falte contar. Queda
   escondido justo cuando el conteo está a medio hacer; se respetó. Alternativa: un botón liso
   abajo, siempre a la vista, con el turquesa recién al terminar.

### 10 · Vender

#### Vender (`sale`, piloto)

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

#### Cobrar (`charge`, piloto)

**La tarea:** elegir cómo paga y cerrar.

- **A la vista:**
  - los medios, como baldosas con el color de cada uno;
  - lo que falta;
  - el total en 52 px;
  - «Cobrar».
- **Se achicó:** cada medio muestra su nombre y una etiqueta corta («+5 %», «Cuotas»). El medio
  que no se puede usar dice por qué en pocas palabras y va punteado.
- **Se escondió:** la explicación de cómo se reparte el pago, en «?».

#### Ventas del día (`today-sales`, con Cambiar o devolver)

**Tarea:** encontrar una venta ya cobrada y hacer algo con ella.

- **A la vista:**
  - el total vendido, las ventas, el promedio y la ganancia, en una tarjeta baja;
  - el buscador y la lista;
  - la venta abierta, con su total en 30 px.
- **Se guardó:**
  - en el desplegable «Medios y aparte», lo cobrado con cada medio, lo devuelto, lo anulado y los
    cobros de cuenta corriente;
  - la historia de la venta, en «Lo que le pasó · N»; queda abierta si le pasó algo;
  - en «?», por qué no se corrige con la caja cerrada, el plazo de cambios y qué pasa con una
    factura pendiente, un reintegro o algo «Sin mandar».
- **Se achicó:**
  - «Mandar la factura» y «Cambiar o devolver» son lila suave; «Corregir» y «Anular» son lisos
    (Anular, en rosa);
  - el buscador dice «Buscá una venta», y con qué datos busca va en el «?».

#### Presupuestos (`quotes`)

**Tarea:** encontrar un presupuesto y cobrarlo.

- **A la vista:** el buscador, las pastillas de estado (las pide la regla) y la lista. En el
  presupuesto abierto, «Cobrar» en turquesa y grande.
- **Se guardó:** en «?», que no reserva stock, qué pasa al cobrar uno vencido o con un producto
  dado de baja, y que el convertido no se edita.
- **Se achicó:** «Llevar a Vender» y «Mandar» son lila suave; «PDF», «Editar» y «Borrar» son lisos.
  En el celular, cada renglón de la lista dice solo cuántos renglones tiene y hasta cuándo vale.

#### Pedidos de clientes (`customer-orders`)

**Tarea:** ver qué llegó y cobrarlo o avisar.

- **A la vista:**
  - Pendientes, Llegaron y Sin retirar, como píldoras que filtran;
  - el buscador y la lista;
  - en el pedido abierto, «Cobrar» en turquesa.
- **Se guardó:** en «?», qué significa «Sin retirar», que lo que llegó está apartado, que el
  atrasado está en «Para comprar», cómo se descuenta la seña, y el orden de la lista.
- **Se achicó:** los avisos, a una línea («Sin retirar desde el 05/11», «Llegó todo (…) · avisado»).

#### Lo que no se vendió (`not-sold`)

**Tarea:** ver qué se pidió y no había, y pasarlo a comprar.

- **A la vista:** el período, los motivos, la lista y, en el grupo abierto, «Pasar a para comprar».
- **Se guardó:** en «?», el orden de la lista. El texto de la vacía quedó en una línea.
- **En el celular** sumé la pastilla «Motivo», a la vista y al lado de la hora. En la versión 1
  estaba solo en «…», y 10 · pantalla 8 la pide a la vista. Sigue también en «…».

#### Ítems libres (`free-items`)

**Tarea:** decir a qué producto corresponde cada ítem libre.

- **A la vista:** «Por revisar / Revisados», la lista y, en el renglón elegido, «Es este producto…»
  en turquesa.
- **Se guardó:** la línea «Anotar el producto no cambia la venta…», en un «?», y los atajos del pie.

#### Lo que en la documentación frena el minimalismo

1. **El costo y el margen en Vender (10 · R2.3, «Ver costos»):** la regla los muestra con un
   botón «Ver costos».
   - **Lo que hice:** lo dejé como un ojo en la cabecera de la lista, apagado al entrar.
   - **Propuesta:** que la regla diga «ocultos hasta pedirlos» sin nombrar el botón. Carlos eligió el ojo en el piloto; falta cambiar la regla.
2. **El porqué de un medio de pago que no se puede usar (R5.7):** tiene que verse sin tocar.
   - **Lo que hice:** lo dejé, pero en tres o cuatro palabras.
   - **Propuesta:** que la regla pida «una razón corta» y deje el detalle para el «?». Carlos lo eligió en el piloto; falta cambiar la regla.
3. **Lo que va aparte en Ventas del día (10 · R12.2)** pide lo devuelto, lo anulado y los cobros de
   cuenta corriente arriba, con el total.
   - **Lo que hice:** van en el desplegable «Medios y aparte».
   - **Propuesta:** que la regla acepte «a un toque».
4. **Las pastillas de estado de Presupuestos, «a la vista en la computadora» (10 · R17.7).** Son
   cinco pastillas con número al lado del buscador.
   - **Propuesta:** un solo selector «Sin convertir ⌄».
5. **El filtro por motivo en el celular (10 · pantalla 8).** La regla lo pide a la vista y la
   versión 1 lo tenía en «…».
   - **Lo que hice:** sumé una pastilla «Motivo».
   - **Pregunta:** ¿alcanza con «…»?

### 12 · Mejoras y errores

#### `tickets` · Más → Mejoras y errores → Mis avisos (12 · 1)

- **La tarea:** ver cómo van mis avisos y mandar uno nuevo.
- **A la vista:** «Nuevo aviso» y la lista, con lo que cambió marcado.
- **Se achicó:** el resumen («2 cambiaron · 6 mandados · 1 sin mandar»); «Abrir ›» es solo la flecha;
  la fecha, apagada.
- **Se guardó en «?»:** el texto de la lista vacía y el de sin conexión.

#### `ticket` · El aviso (12 · 3)

- **La tarea:** leer qué pasó con el aviso y contestar.
- **A la vista:** el texto del aviso (18 px), su estado y la conversación con «Mandar».
- **Se achicó:** «Cambiar el estado» es el único botón de la cabecera (contorno violeta).
- **Se guardó:** los seis datos (quién, cuándo, versión, dispositivo, pantalla, número) en un
  desplegable «Datos» con su resumen; «Los últimos pasos», plegados; «Igual al…», «Separar»,
  «Bajar» y «Escribir» en el «…»; «Un mensaje mandado no se cambia ni se borra», en «?» en la
  computadora (en el celular queda visible, chico, debajo de la caja).

#### `all-tickets` · Todos (12 · 4)

- **La tarea:** encontrar los avisos que hay que atender.
- **A la vista:** los tres números que filtran (pastillas), la lista con los que frenan primero.
- **Se achicó:** los filtros sin rótulos («Los dos tipos», «Sin terminar», «Todas las personas») y
  sin «· Alt T» escrito; «Me frena».
- **Se guardó en «?»:** el orden, cómo filtran los números y las teclas.

#### `unreported-errors` · Errores sin aviso (12 · 5)

- **La tarea:** ver qué errores pasan más y pasarlos a aviso.
- **A la vista:** la tabla con la barra de cuántas veces.
- **Se achicó:** «Pasar a aviso», botón llano; el resumen, «5 errores · 40 veces».
- **Se guardó en «?»:** el aviso grande de qué es esta lista y los 90 días.

#### Lo que en la documentación frena el minimalismo

1. **Mis avisos vacía (12 · 1):** «dice que desde acá, o con «Avisar» desde cualquier pantalla, se
   cuenta lo que anda mal».
   - **Lo que hice:** una línea («Contá lo que anda mal o lo que querés mejorar») y lo de «Avisar», en «?».
   - **Propuesta:** que la vacía diga qué hacer en una línea, con el botón; el «desde dónde», en la ayuda.

### 13 · Clientes

#### Clientes (`customers`, con Dar de alta)

**Tarea:** encontrar un cliente.

- **A la vista:** el buscador grande, los filtros y la lista, con el saldo en color.
- **Se achicó:**
  - lo que deben todos y lo que tienen a favor, como píldoras que filtran;
  - «Cobrar» de cada renglón, en lila suave;
  - en el celular, «Para recordar» es una fila baja que dice solo cuántos atrasados hay.
- **Se sacó del renglón** «Cuenta corriente · sin límite», que la regla no pide en la lista y se ve
  en la ficha. El orden y que los dados de baja no se ven van en «?».

#### La ficha del cliente (`customer`, con Cobrar una cuenta, el resumen y Unir)

**Tarea:** ver cuánto debe y cobrarle.

- **A la vista:**
  - el saldo grande (34 px) con lo atrasado debajo;
  - «Cobrar», en turquesa: arriba a la derecha en la computadora y abajo, a todo lo ancho, en el
    celular;
  - las partes.
- **Se guardó:**
  - «Resumen» y «Recordar», en «…» de la ficha, como pide el teclado de 13 · pantalla 2. Antes
    eran botones al lado de «Cobrar».
  - En «?», qué es la cuenta habilitada, cómo se guardan los datos y para qué sirve el saldo a
    favor.
- **Se achicó:** el nombre no se repite en la tarjeta (ya es el título) y «cliente desde» va apagado.

#### Para recordar (`to-remember`)

**Tarea:** mandarle el recordatorio a cada atrasado.

- **A la vista:** lo atrasado y la lista, con «Recordar» en lila suave en cada uno.
- **Se guardó:** desde cuántos días se cuenta el atraso (de Administración), en un «?»; los atajos
  del pie, afuera.
- **Se achicó:** «Cobrar» de cada renglón es liso y la tarjeta del celular es más baja.

#### Lo que en la documentación frena el minimalismo

1. **El teclado de la ficha del cliente:** «Resumen» y «Recordar» van en «Otras cosas», según
   13 · pantalla 2. Lo seguí. Si Carlos los quiere a la vista, vuelven como botones lisos al lado
   de «Cobrar».

### 14 · Cómo va el negocio y la caja

#### Caja (`cash-register`, con Retiro, gasto e ingreso, y el ajuste)

**Tarea:** anotar lo que entra y sale, y cerrar la caja.

- **A la vista:** «Debería haber en efectivo» en 44 px, Retiro, Gasto e Ingreso, «Cerrar la caja»
  en turquesa y la lista de movimientos.
- **Se guardó:**
  - los medios electrónicos, en el desplegable «Medios electrónicos»;
  - «Se cuenta a ciegas», en dos palabras y con «?»;
  - el aviso de quien no ve los totales («El cajón está tapado») y los de «sin cerrar» y «Sin
    mandar», en una línea con «?».
- **Se achicó:** «Ajuste de caja» es un botón liso.

#### Cerrar la caja (`close-register`)

**Tarea:** tipear lo contado y seguir.

- **A la vista:** en cada paso, una frase corta y el número. En el paso 1, el total contado grande,
  en 36 px.
- **Se guardó:**
  - en la computadora, la ayuda por billete y moneda, plegada en «Contar por billete y moneda»;
    se abre sola si ya se usó;
  - la explicación de cada paso, el corte y lo de «a ciegas», en «?»;
  - los subtítulos de cada paso, en el costado.

#### Cierres (`register-closings`, con el cierre y el ajuste de caja)

**Tarea:** encontrar un cierre y abrirlo.

- **Cambió poco:** la lista ya era la tarea. Se acortaron la vacía y el encabezado del celular, y
  «Lo que se saca no es un retiro» pasó a un «?» en el cierre.
- **El cierre** sigue mostrando todo lo que pide 14 · R8.3 (ver abajo).

#### Resumen, Ventas, Compras, Inventario, Gastos y Para el contador (`overview`, `business-sales`, `business-purchases`, `inventory`, `expenses`, `accountant`)

**Tarea:** ver de un vistazo cómo va el negocio en el período.

- **A la vista:** los números grandes, en Kanit de 34 px, y la comparación con el período anterior.
- **Resumen:** el resumen en palabras muestra la primera frase; las demás, en «N más». Antes era un
  bloque violeta de cinco renglones.
- **Gastos:** «Nuevo gasto» es la acción turquesa.
- **Para el contador:** la aclaración de la cuenta aproximada queda a la vista, en una línea,
  porque la pide la regla. Que la liquidación la hace el contador va en «?».
- **Se guardó:** contra qué se compara, el subtítulo de cada tabla y el porqué de lo que va aparte.

#### Lo que en la documentación frena el minimalismo

1. **Las dos comparaciones de cada número (14 · R10.2).** En la computadora, cada número lleva la
   comparación con el período anterior y con el año pasado: son dos renglones con su pastilla,
   en cada tarjeta.
   - **Lo que hice:** dejé las dos y apagué la del año pasado.
   - **Propuesta:** que en la computadora sea como en el celular, la del año pasado al tocar el
     número.
2. **Los medios electrónicos de la caja abierta (14 · pantalla 1).** La regla los muestra junto a
   lo esperado.
   - **Lo que hice:** los guardé en un desplegable.
   - **Propuesta:** que la regla diga «a un toque» en vez de «a la vista».
3. **El cierre guardado (14 · R8.3)** pide doce cosas en la misma hoja: lo contado, los recuentos,
   el fondo, los movimientos, los medios, el posnet, los reintegros, lo que llegó después y los
   ajustes.
   - **Lo que hice:** las dejé todas.
   - **Propuesta:** arriba lo contado, lo esperado y la diferencia; el resto, en desplegables
     cerrados, salvo los que piden algo (reintegros sin hacer, posnet sin comparar).
4. **La aclaración de la cuenta aproximada (14 · R16.4)** tiene que verse siempre. La acorté a una
   línea.
   - **Propuesta:** que la regla pida «que diga que es aproximada», y lo que no cuenta, en la ayuda.

### 15 · Sin conexión

No tiene pantallas propias con marco. La luz, lo pendiente, el aviso al salir, lo que no pasó y el tope de horas son del kit (ver «El marco»); «Trabajar sin conexión» vive en Configuración; «Hecho sin conexión», en Anomalías; las marcas «Sin mandar» y «En revisión», en cada lista (Ventas del día, Clientes, Caja, Recibir, la compra, Mis avisos); la entrada del celular sin conexión, en `phone/sign-in/`.

### 17 · Procesos

#### `processes` · Más → Procesos (17 · 1)

- **La tarea:** encontrar un proceso y abrirlo.
- **A la vista:** el buscador y la lista. «Crear un proceso» para quien dibuja.
- **Se guardó en «?»:** el tope de procesos y las teclas.

#### `process` · El proceso (17 · 2)

- **La tarea:** ver el dibujo.
- **A la vista:** el dibujo, «Dibujar» (turquesa) y «Bajar».
- **Se achicó:** el nombre y «para qué es» se ven como texto hasta tocarlos; la fecha de publicado,
  apagada; el aviso del borrador, una línea («Hay un borrador de Marcos Paz, ayer 18:20»). Se sacó
  «Seguir dibujando» del aviso: es el mismo «Dibujar» de la cabecera.
- **Se guardó:** «Borrar» en el «…»; en «?», que el borrador no vale hasta publicarse.

#### `process-editor` · El editor (17 · 3)

- **La tarea:** dibujar y publicar.
- **A la vista:** el dibujo, las herramientas para agregar, la caja elegida y «Publicar».
- **Se achicó:** «Está completo: se puede publicar» pasó a «Listo para publicar», chico y verde.
- **Se guardó:** «Bajar» y «Descartar el borrador» en el «…»; en «?», qué va en «Quién lo hace», el
  largo de las respuestas y las teclas.

### 18 · Tienda de extensiones

**El sistema, en el kit.** Cada pantalla, pestaña y permiso que viene con una extensión está atado a
ella en los dos marcos (`SCREEN_EXT` y `PERM_EXT`); lo que no está instalado no aparece, y
`FB.can` devuelve que no. Lo instalado vive en la sesión del navegador y se cambia en la tienda o con
el estado «Extensiones instaladas» del panel (todas, ninguna, todas menos IA y Lectores, o como
quedaron en la tienda): así se ven las versiones del núcleo de Usuarios, Configuración,
Administración y Cómo va el negocio sin otra copia de esas pantallas. `FB.reconnecting(ms)` es la
franja «Reconectando…» de arriba, mientras se reinicia el servidor. La lógica de la tienda es una
sola para los dos dispositivos (`common/extension-store.js`, con los datos en
`common/extensions-data.js`); cada uno solo arma su disposición.

#### `extension-store` · Más → Extensiones (18 · 1 a 5)

- **La tarea:** elegir una extensión y el botón grande de su ficha (Instalar, Desinstalar o
  Pedírsela al administrador).
- **A la vista:** la lista con su nombre, para qué es y si está instalada; la ficha con el botón, la
  descripción, qué agrega y qué necesita; los pedidos sin contestar arriba, para quien instala.
- **Se achicó:** «Gratis», «Para vos», el peso y el estado, en pastillas chicas; «Para toda la
  ferretería · Gratis» en gris debajo de cada una; las capturas, dibujos chicos que se agrandan.
- **Se guardó en «?»:** cuántas hay y qué es una extensión, por qué se reinicia el servidor, qué
  pasa con los datos al desinstalar y por qué no contesta la tienda.

### 19 · Conectar una IA

#### `ai-authorize` · Autorizar una IA (19 · 1)

- **La tarea:** «Autorizar» (o no).
- **A la vista:** qué IA pide conectarse, quién entró, tres renglones cortos (actúa con tus permisos,
  lo que lea sale hacia la IA, el costo es tuyo), «Solo leer» y los dos botones. Antes, «Entrar con
  Google».
- **Se guardó en «?»:** por qué se entra de nuevo, qué puede hacer, qué sale y qué no, y quién paga.
- **Sin el marco:** es la página a la que lleva la IA, como la entrada; con `data-states="on"` tiene
  igual el panel «Estados».

#### `ai-connections` · Más → Administración → IA conectadas (19 · 4)

- **La tarea:** ver quién conectó qué y cortar una.
- **A la vista:** el interruptor «Conectar una IA» y las conexiones, con su dueño, la IA, «Solo leer»,
  desde, último uso, vence y «Cortar».
- **Se guardó en «?»:** qué hace el interruptor apagado y qué pasa al cortar.

**«Mis IA conectadas»** vive en Configuración → Lo tuyo (`device-settings?mine=ai`), con la dirección
para una IA nueva. **«Lo que pide la IA» (19 · 3)** no se hizo: llega con las funciones que cambian
algo.

**Lo que frena el minimalismo:** R3.2 pide que la página de autorizar diga, siempre a la vista, que
actúa con los permisos, que lo que lea sale hacia la IA y que el costo es de la persona: se dejaron
como tres renglones cortos con su «?». Propuesta: que la regla pida que se vean los tres avisos y deje
el detalle en la ayuda, como quedó.

### Zócalo 13 · Atajos de teclado (`keyboard-shortcuts`, solo en la computadora)

- **Tarea:** encontrar una acción y cambiarle la tecla.
- **Lo grande:** la lista de acciones, con la tecla a la derecha en una pastilla que se toca. **Lo chico:** el grupo de cada parte, «Volver a como viene», «Imprimir». **Guardado:** el porqué del rechazo de una tecla, en el aviso que aparece debajo del renglón.
