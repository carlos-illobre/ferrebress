# Lenguaje visual «Barrio»

El lenguaje visual oficial de Ferrebress: la paleta, la letra, la forma, los íconos, las piezas, el
movimiento y el marco que toma cualquier pantalla, en la computadora y en el celular. Es el de la
maqueta final, la versión 1.5: el estilo de PancakeSwap llevado a una ferretería, minimalista,
redondeado y amable. Se llama «Barrio» porque busca lo mismo que la ferretería de barrio: cercana,
simple y sin vueltas. Es la guía que sigue el código. Solo cambia si Carlos elige otra cosa; en ese
caso se cambia acá, en el mismo commit que explica por qué.

Este documento dice las reglas y los valores que importan. Lo demás está en dos lugares, que mandan
en el detalle:

- **El kit** ([`mockups/v15/common/`](mockups/v15/common/)): los valores reales de cada variable
  y cada pieza armada. Sus muestrarios: [`index.html`](mockups/v15/common/index.html)
  (computadora) y [`phone.html`](mockups/v15/common/phone.html) (celular).
- **Las notas de diseño** ([`mockups/v15/design-notes.md`](mockups/v15/design-notes.md)): el porqué
  de cada valor, el contraste medido de cada paleta y cómo se usa cada pieza.

## La idea

**Cada pantalla destaca su tarea; lo complementario va chico o detrás de un «?».** En Vender, la
lista y «Cobrar»; en Catálogo, la búsqueda y el producto encontrado. Lo demás va más chico, en el
color secundario, detrás de una ayuda «?», en un desplegable cerrado o en el «…» de la pantalla.

- Un fondo suave y tarjetas blancas, con radios grandes y casi sin sombra.
- **Un solo color fuerte por pantalla:** la acción (`--action`) es la única acción principal
  («Cobrar», «Guardar»). Si hay otra, va en contorno violeta o en un botón suave.
- El secundario (`--pine`) dice «dónde estoy» y «esto se toca»: lo elegido, los enlaces, el foco.
- Las señales (bien, atención, mal) son chicas y siempre con texto o ícono, nunca un fondo.
- Una pantalla, un panel o un fondo nunca llevan color propio.

**A la vista, lo justo** (Zócalo 00 · R3). Los textos son mínimos en los dos dispositivos. Lo que explica un
campo o por qué algo está ahí va en la ayuda «?», al lado de lo que explica, nunca como un párrafo
fijo debajo. Lo que una regla obliga a mostrar siempre (un aviso, un error, un estado, un bloqueo y
su motivo) se ve sin tocar nada, en una línea, y su porqué va en su «?». Una lista vacía muestra su
título y la acción; el pie de una lista dice solo cuántas hay, chico y apagado. «opcional» no se
escribe: el error de lo obligatorio lo dice. Con «Atajos de teclado», las teclas se ven con Alt y en la
ayuda, nunca en una fila fija al pie (Zócalo 13 · R3.1, R3.2).

## Nombres

Las variables del kit tienen los nombres que usa el código (`--background`, `--surface`, `--pine`,
`--action`, `--s4`, `--radius`, `--time`…): se copian tal cual. `--pine` se llama así por la versión
1, aunque hoy es violeta en Lavanda. Ninguna pantalla escribe un color suelto: siempre `var(--nombre)`,
y un halo o una sombra que sale de un color se escribe con `color-mix()` sobre su variable (el halo
de lo marcado, `--pine` al 14 %), así sigue a cualquier paleta y modo.

Las clases del kit (`.btn-primary`, `.pill`, `.chip`…) son de la maqueta; en el código cada pieza
es un componente propio, con el nombre de la pieza, que usa estas variables.

## Paleta (cada color tiene un trabajo)

Lavanda, la paleta de arranque, en [`palette.css`](mockups/v15/common/palette.css) (claro) y
[`theme-dark.css`](mockups/v15/common/theme-dark.css) (oscuro). El trabajo de cada variable es el
mismo en las cuatro paletas y en los dos modos.

| Trabajo | Variable | Claro | Oscuro |
|---|---|---|---|
| Fondo de la aplicación | `--background`, y el área de trabajo con `--wash` | `#F5F2FC`; lavado turquesa → lavanda | `#08060B`; el lavado, muy apagado |
| Tarjeta, renglón, hoja | `--surface` (`-hover`, `--pressed`) | `#FFFFFF` | `#27262C` |
| Campos y botones suaves (hundido) | `--sunken` / `--sunken-2` | `#EEEAF4` / `#E3DCF1` | `#372F47` / `#433A57` |
| Bordes | `--border` / `--border-strong`; la raya entre renglones, `--rule` | `#E7E3EB` / `#D7CAEC`; `#F1EEF5` | `#383241` / `#524B63`; `#322D3A` |
| Texto / secundario / apagado | `--ink` / `--text-2` / `--text-3` | `#280D5F` / `#6E629F` / `#6E61A2` | `#F4EEFF` / `#B8ADD2` / `#9D97B1` |
| **Dónde estoy, lo elegido, enlaces, foco** | `--pine` (`-2`, `-soft`, `-text`) | `#7645D9` | `#AB85FC` |
| **La acción principal** (una por pantalla) | `--action` (`-strong`, `-soft`, `-text`), su letra `--on-action` | `#1FC7D4`, letra `#280D5F` | `#1FC7D4`, letra `#191326` |
| Lo elegido en un interruptor (pestaña, segmento, filtro) | `--selected` / `--on-selected` | `#6E629F` / blanco | `#6B55B5` / blanco |
| Lo que flota con letra clara (tostada, globo) | `--float` / `--on-float` | `#280D5F` / blanco | `#3A3349` / `#F4EEFF` |
| **Bien** (salió bien, hay, en línea) | `--success` (`-soft`, `-text`) | `#31D0AA` | `#31D0AA` |
| **Atención** (mirá esto pronto, no frena) | `--urgent` (`-soft`, `-text`) | `#FFB237` | `#FFB237` |
| **Mal** (está mal o frena, borrar) | `--error` (`-soft`, `-text`) | `#ED4B9E` | `#ED4B9E` |
| La letra de un aviso sobre su fondo suave | `--notice-urgent`, `-error`, `-success` | oscuras | claras |
| Medios de pago, siempre el mismo | `--cash`, `--transfer`, `--card`, `--account` (`-soft`); saldo a favor `--credit-balance` | `#1F9E78`, `#2F7FE0`, `#9A5CF0`, `#C0762A` | un paso más claros |
| Detrás de una capa | `--backdrop` | violeta al 32 % | negro al 60 % |

Las demás (`--on-pine`, `--on-dark`, `--on-soft`, `--disabled-text`, `--stage`, `--series-prev`,
`--flow-edge`, `--qr-*`) y para qué es cada una, en las notas («Paleta»).

Reglas:

- El color fuerte va en piezas chicas: una pastilla, un número, un botón. Un texto sobre un `-soft`
  va en su `-text`.
- La letra sobre la acción es oscura (`--on-action`), nunca blanca: blanco sobre turquesa no se lee.
- Todo texto, salvo el de un botón apagado, pasa 4,5:1 contra lo que tiene detrás, en las cuatro
  paletas y en los dos modos (Zócalo 00 · R11.11). Los valores medidos, en las notas («Contraste»).

## Las cuatro paletas y los dos modos

- **Cuatro paletas:** Lavanda (la de arranque, `lavender`), Arcilla (`clay`, cálida: crema, acción
  naranja, petróleo), Acero (`steel`, fresca: gris azulado, acción amarilla, cobalto) y Bosque
  (`forest`, de tierra: salvia, acción verde brote, verde bosque). Cada una en
  [`common/palettes/<id>.css`](mockups/v15/common/palettes/), con sus valores claros y oscuros; la
  hoja para compararlas, [`palettes/`](mockups/v15/palettes/index.html).
- **Una paleta cambia solo colores.** La letra, los radios, las formas de las sombras, los espacios,
  las piezas y el movimiento son los mismos en las cuatro.
- **Cada paleta tiene una sola acción fuerte,** y lo elegido va lejos de ella en el círculo de color
  o mucho más hondo, para que no compita con «Cobrar».
- **Lo que no cambia de sentido** (Zócalo 00 · R11.10): `--pine` sigue diciendo «dónde estoy», `--action`
  la acción principal, y las señales lo que dicen. Una señal que chocaría con la acción se corre de
  tono (en Acero la atención es naranja, porque la acción es amarilla; en Bosque lo bueno es verde
  agua). Cada medio de pago conserva su color (efectivo verde, transferencia azul, tarjeta violeta,
  cuenta corriente ocre o marrón): el tono se mueve, pero nunca se confunde con otro medio ni con la
  acción.
- **La paleta y el modo se eligen por separado** (Zócalo 00 · R11.9): el sol y la luna cambian el modo y
  dejan la paleta; «Colores», en Configuración, cambia la paleta y deja el modo (Zócalo 04 · R11), con su
  muestra de colores: una tarjetita por paleta, en el modo puesto, que se reconoce sin leer. Los dos
  son del dispositivo. De entrada, el modo es el del dispositivo (`prefers-color-scheme`) y la
  paleta, Lavanda.
- **El modo oscuro** sale del tema oscuro de PancakeSwap: fondo casi negro, tarjetas gris violáceo,
  campos violeta hondo, el violeta más claro para que se lea. Sobre lo oscuro la sombra casi no se
  ve: separan el borde y la tarjeta más clara que el fondo.
- **El botón del sol y la luna** está siempre a la vista (Zócalo 00 · R11.2): en la computadora, de 40 px,
  arriba del menú lateral, entre el logo y el botón de minimizar (minimizado, debajo del logo) y,
  con «Atajos de teclado», también con Alt O desde cualquier lugar; en el celular, en la cabecera de todas las pantallas (44 px en la
  grande, 36 en la chica); en la entrada, en un rincón. Muestra el modo al que se pasa.
- **Cambiar de modo o de paleta** es un fundido de 260 ms de la vista vieja a la nueva, sin mover
  nada de lugar; el sol y la luna se cruzan girando. Sin animaciones, en el acto (Zócalo 00 · R11.5).
- **Lo impreso sale siempre en claro y con colores neutros** (facturas, listas, resúmenes), sea cual
  sea el modo y la paleta (Zócalo 00 · R11.8).

## Letra

Dos familias, locales, en [`common/fonts/`](mockups/v15/common/fonts/):

- **Kanit** (`--font-display`; pesos 400, 500 y 600) en títulos, números e importes, botones,
  pestañas, el menú, pastillas, contadores, la ayuda «?», tostadas y los encabezados de tabla. Es la
  que le da el carácter.
- **Manrope** (`--font`; variable, 200 a 800) en el texto corrido, los campos, los renglones y las
  tablas: Kanit en párrafos largos se lee apretada.

Números tabulares en todo el cuerpo. El «$» va chico (`.peso`, al 62 %). Mayúsculas solo al
principio, salvo los encabezados de grupo y de tabla, chicos y espaciados.

| Clase | Computadora | Celular | Familia | Para |
|---|---|---|---|---|
| `.t-total` | 48 / 600 | 42 / 600 | Kanit | El número que manda en la pantalla (el total a cobrar) |
| `.hero-n` | 40 / 600 | 38 / 600 | Kanit | El número grande de un resumen |
| `.t-title` | 28 / 600 | 30 / 600 | Kanit | Título de pantalla |
| `.t-number` | 28 / 600 | 26 / 600 | Kanit | Números de resumen |
| `.t-section` | 18 / 600 | 18 / 600 | Kanit | Título de sección |
| `.t-row` | 15 / 700 | 16 / 700 | Manrope | Nombre de producto, título de renglón |
| `.t-body` | 15 / 500 | 16 / 500 | Manrope | Texto que explica |
| `.t-detail`, `.t-label` | 13, en `--text-2` | 13, en `--text-2` | Manrope | Detalle y rótulo arriba de un número |
| `.quiet` / `.quieter` | 13 / 600 en `--text-2` · 12 / 600 en `--text-3` | igual | Manrope | Lo de al lado de la tarea (código, pasillo, marca), para que no compita |
| `.group-head`, encabezado de tabla | 12, mayúsculas | 12, mayúsculas | Kanit | El nombre de un grupo o una columna |

En el celular los campos van a 16 px, así el teléfono no agranda la página al tocarlos.

## Forma

- **Espacios:** múltiplos de 4: `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 20 · `--s6`
  24 · `--s8` 32 · `--s10` 40 · `--s12` 48. Margen de pantalla: 32 en la computadora, 16 en el
  celular.
- **Radios grandes y amables:** `--radius-sm` 12 (piezas chicas, botón chico) · `--radius` 16
  (botones, campos, pestañas) · 20 (resúmenes, menús flotantes) · `--radius-card` 24 (tarjetas,
  tablas) · `--radius-sheet` 32 (diálogos, hojas) · `--radius-round` (pastillas, chips, avatares).
- **Sombras mínimas:** `--shadow-1` tarjetas y renglones (con borde de 1 px); `--shadow-2` lo que
  se levanta; `--shadow-3` lo que flota (hojas, menús, tostadas); `--shadow-up` la barra de abajo
  del celular.
- **El leve relieve de PancakeSwap:** la acción principal lleva un borde hundido abajo
  (`--shadow-action`, `inset 0 -2px 0`); un botón común, uno más fino (`--shadow-press`). Al
  apretarlo, el botón baja 1 px y pierde el relieve.
- **Los campos van hundidos:** fondo `--sunken`, borde fino y una sombra adentro (`--shadow-field`);
  al foco, el anillo violeta (`--ring`; con error, `--ring-error`).

## Íconos

**Lucide 0.460** (ISC), trazo 2, esquinas redondeadas, del color del texto que acompañan. Están en
[`common/icons.js`](mockups/v15/common/icons.js) y `icons-more.js`. Tamaños: 20 (el normal), 16
(dentro de botones chicos y pastillas), 24 (menú del celular), 32. Los de cada parte: Vender
`shopping-cart`, Caja `banknote`, Catálogo `tags`, Depósito `package`, Negocio `chart-column`, Más
`ellipsis` en la computadora y `menu` en el celular.

## Piezas

Todas armadas en los muestrarios del kit; cómo se usa cada una, en las notas («Piezas»).

| Pieza | Cómo es | Cuándo |
|---|---|---|
| Botón de la acción (`.btn-primary`) | Lleno de `--action`, letra `--on-action`, relieve abajo | **Una sola por pantalla** |
| Botón común (`.btn`) | Tarjeta, borde fino, letra `--pine` | Acciones comunes |
| Botón secundario fuerte (`.btn-dark`) | Contorno violeta de 2 px, sin relleno | La herramienta que sigue en importancia (escanear) |
| Botón suave (`.btn-soft`) | Hundido, sin borde, letra violeta | Terciarias, dentro de tarjetas; la segunda acción |
| Botón liso (`.btn-plain`) | Solo texto | Cancelar, Vaciar, No llevó |
| Peligro (`.btn-danger`; `.strong`, lleno) | Rojo suave; lleno solo para confirmar lo que no se deshace | Anular, quitar, borrar |
| Botón apagado | Hundido, letra `--disabled-text` | Lo que todavía no se puede |

Altos: en la computadora 40 (normal), 34 (chico) y 56 (la acción grande); en el celular 44 como
mínimo, 36 y 56. En la computadora, con «Atajos de teclado», la tecla de cada botón se ve solo con Alt apretado (`.key`).

- **Pestañas y segmentos:** un interruptor segmentado sobre `--sunken`; lo elegido es una píldora
  llena de `--selected` con letra blanca, que se desliza a la elegida (solo `translateX`). Así se nota
  que son botones.
- **Chips** (filtros de una lista): redondos, el elegido lleno de `--selected`. **Las pastillas con
  número que filtran** (`.stat-pill`) reemplazan a las tarjetas grandes de resumen: el color va solo
  en el número, la elegida lleva el anillo violeta y la que vale cero no se muestra (Zócalo 00 · R3.7).
- **Pastillas** (`.pill`): el estado de algo, en el `-soft` de su señal con su `-text`; con un punto
  delante para un estado vivo («En línea»). **Contadores** (`.count`): el número chico de Zócalo 00 · R1.9.
- **Tarjetas:** blancas, radio 24, borde fino, `--shadow-1`. **Tablas:** dentro de una tarjeta,
  encabezado chico en mayúsculas, rayas `--rule`, el renglón abierto en `--pine-soft`.
- **Renglón:** foto o ícono sobre su azulejo hundido (radio 14) · nombre (`.t-row`) y lo de al lado
  en `.quiet` · el número que importa, teñido por su significado · la acción · la flecha.
- **Foto de producto:** recortada, sin fondo, centrada, sobre el azulejo `--sunken`; todas iguales.
  Sin foto, el ícono.
- **La ayuda «?»** (`.help-q`): un círculo chico al lado de lo que explica. En la computadora abre un
  globo (se cierra con otro clic o Esc); en el celular, una hoja con «Entendido», con 44 px de toque.
- **El desplegable** (`details.disclosure`): cerrado de entrada, con un resumen de una línea en
  violeta y el valor que se ve cerrado; adentro, lo que se consulta pero no es la tarea.
- **El «…» de la pantalla:** lo que se usa poco, «Otras cosas» (Zócalo 00 · R2.14).
- **El número grande** (`.hero`), **la fila de un ajuste con su «?»** (`.setting`), **la fila que
  lleva a otra pantalla** (`.go-row`), **el ícono en un cuadro** (`.tile`) y **el avatar**: en el kit.
- **Avisos en el lugar:** el hecho en una línea, en el `-soft` de su señal; el porqué, en su «?».
- **Capas:** diálogos y hojas de radio 32 sobre `--backdrop`; la tostada, en `--float`.

## Movimiento

Solo `transform` y `opacity`, entre 120 y 320 ms. Con «reducir movimiento» o con las animaciones
apagadas en Configuración (Zócalo 04 · R2), nada se mueve.

- Curvas: `--ease` (entra), `--ease-out` (sale), `--spring` (lo que se suma). Tiempos: `--time-micro`
  120 ms (apretar), `--time` 200 ms (aparecer), `--time-nav` 320 ms (pantallas y hojas).
- Apretar: el botón baja 1 px y pierde el relieve.
- La píldora de las pestañas se desliza a la elegida; el globo de la ayuda, el desplegable y la
  tarjeta de la conexión aparecen subiendo un poco y con fundido.
- Algo nuevo en una lista entra desde abajo con fundido; un número que cambia (total, stock) rueda
  hacia arriba si sube y hacia abajo si baja.
- Hojas del celular: suben desde abajo (320 ms).
- Navegar en el celular: entrar a algo desliza desde la derecha; cambiar de parte o de pestaña es un
  fundido corto; el menú de abajo no se mueve.
- Cambiar de modo o de paleta: el fundido de arriba.

## El marco

Las partes del menú y sus pestañas son las de 00 · R1.1 y R1.2: seis en la computadora (Vender ·
Caja · Catálogo · Depósito · Negocio · Más) y cinco abajo en el celular. Entrar va fuera del marco.
Los dos marcos del kit (`frame.js`, `phone-frame.js`) lo arman con los permisos de la maqueta.

**Computadora (1366 × 768)**

- El menú lateral de 232 px, en `--surface`: arriba el logo, el sol y la luna y el botón de
  minimizar; las partes de 44 px (ícono y nombre en Kanit, en `--text-2`); la elegida, con fondo
  `--pine-soft` y el nombre y el ícono en `--pine`. Minimizado, 72 px de íconos, con el isotipo.
- Al pie, la persona y la luz de la conexión, sola, con el color de su estado (Zócalo 00 · R4.1). Su
  tarjeta (la conexión en palabras, el vínculo con el celular y lo que gasta) aparece encima al
  tocarla, y sola mientras hay algo pendiente o el vínculo se cayó después de usarlo (Zócalo 03 · R4.6).
- El área de trabajo, sobre `--wash`: la cabecera (título y las acciones a la derecha, la principal
  en `--action`) y debajo las pestañas segmentadas.
- Teclado, con «Atajos de teclado»: ← va al menú, ↑ ↓ lo recorren, → entra a las pestañas; Alt muestra las letras.

**Celular (390 × 844)**

- Arriba, la cabecera de la pantalla: el título grande, el sol y la luna, los botones de la
  pantalla y el «…»; debajo, el indicador del vínculo y, solo cuando no está todo en línea, la luz.
  Al desplazarse queda una cabecera chica translúcida con el título.
- Las pestañas, segmentadas como en la computadora (38 px); las que no entran, en un «Más» al final.
- La acción principal, fija abajo en una barra translúcida de bordes redondeados, justo arriba del
  menú.
- El menú de abajo (64 px más la barra del sistema): las cinco partes, con el ícono y el nombre en
  `--text-2`; la elegida, en `--pine`, con una píldora `--pine-soft` detrás del ícono.
- La cámara y los modos de una sola tarea pueden tapar el marco a pantalla completa, con una × para
  volver.

## La entrada, la excepción

La entrada es la puerta que vende la aplicación y no es minimalista (Zócalo 01 · R7.1). Su maqueta es la de
la 1.5 (`mockups/v15/desktop/sign-in/` y `phone/sign-in/`), y su porqué, en las notas («La entrada
sobre la actual»):

- Una escena oscura con la foto de un local, en el tono hondo de cada paleta (variables propias de
  la escena, con un valor por paleta, nunca un color suelto). En la computadora queda oscura en los
  dos modos; en el celular, el velo sobre la foto sigue al modo.
- La promesa grande, con su última parte resaltada en la acción; las tres funcionalidades y las
  tres características técnicas, cada una con su «?»; «Ver el manual».
- En la computadora, el celular vendiendo, armado con las piezas de este lenguaje, y la tarjeta con
  el QR (siempre sobre blanco) y Google.

## El logo

El oficial es **la F de cintas** (la Mejorada A): una «F» de dos cintas paralelas que giran como la
espiral de una mecha, con la punta naranja abajo y «errebress» pegado, en verde `#08322F` y naranja
`#D85F10`. Está en [`common/brand/`](common/brand/) (el kit lleva una copia) y va **a color en todas
partes**: `logo-on-light.svg` sobre fondo claro y `logo-on-dark.svg` sobre fondo oscuro (también en el
modo oscuro), con sus `.png` para lo que no toma vectores; `isotype.svg` e `isotype-dark.svg`, la F
sola, para el menú minimizado, el centro del QR y el ícono de la aplicación; `isotype-small.svg` e
`isotype-small-dark.svg`, la F simplificada para 16 a 24 px (el favicon); y `mono.svg`, de una tinta,
para el ticket. Es más alto que ancho de lo que era el anterior: en el menú lateral va a 40 px de alto
y en la entrada a 96. **Sus colores son fijos de marca:** no cambian con la paleta ni con el modo. El
anterior y las propuestas que no se eligieron quedan como consulta en
[`mockups/v15/logo/`](mockups/v15/logo/index.html), y lo que se pidió de un logo, en las notas («El
logo»).

## Lo que no sigue la paleta ni el modo

A propósito: la cinta y el cartel del ambiente de pruebas (Zócalo 00 · R10.2); el código QR de la entrada,
siempre sobre blanco; la cámara, el visor de fotos y el lector, que son oscuros; el botón de Google
(su tema claro en claro y el oscuro en oscuro, Zócalo 01 · R2.1); el WhatsApp; el logo; los colores de los
roles en Procesos, las franjas de la cinta de Quién hizo qué y las series «ventas» y «ganancia» de
Negocio.

## Datos y textos

Nombres reales y largos («Mecha acero rápido HSS 8 mm», «Tarugos nylon S8 con tope × 100»), marcas y
proveedores argentinos, «un.» para unidades, punto de miles, sin centavos (con centavos solo en las
explicaciones). Los importes de venta son múltiplos de $1.000, salvo el precio a mano. Castellano
rioplatense: «escaneá», «elegí», «tocá».

## Fotos de producto

En [`common/photos/`](mockups/v15/common/photos/), 512 × 512, sin fondo: cinta métrica, clavos,
lámpara, llave combinada, martillo, mecha, pinza, pintura, puntas, tarugos y tornillos. Salen de
Pexels (licencia libre; fotos 19658254, 190101, 7140253, 210881, 4919430, 17368635, 6349399,
13606561, 20874129, 3926785, 3926784), recortadas sin fondo, centradas y con 40 px de aire. Una foto
nueva se recorta igual.
