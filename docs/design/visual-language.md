# Lenguaje visual «Mostrador»

El lenguaje visual oficial de Ferrebress: la paleta, la letra, los íconos, las piezas, el
movimiento y el marco que toma por defecto cualquier pantalla nueva o rediseñada, en la
computadora y en el celular. Solo cambia si el director de arte propone algo superador y Carlos lo
elige; en ese caso se cambia acá, en el mismo commit que explica por qué.

En [common/](common/): `common.css` (las variables y las piezas, la fuente de verdad de los
valores), `icons.js` y `icons/`, las fuentes, las fotos de producto, `sample.png` (todo aplicado),
`desktop-frame.html` / `phone-frame.html` (el marco de la aplicación) y `brand/`, el único juego
del logotipo para todas las pantallas: `logo-on-light.png` (sobre fondo claro),
`logo-on-dark.png` (sobre fondo oscuro), con «errebress» pegado a la F para que se lea como una
sola palabra, e `isotype.svg` (la F sola, para el menú minimizado y el centro del QR).

El ambiente de pruebas se distingue con una cinta de obra amarilla y negra y un cartel (00 · R10.2), que no siguen este lenguaje y
solo aparecen en pruebas.

Guía corta para quien diseñe cualquier pantalla. Mirá primero `sample.png` (todo esto aplicado) y
partí de `desktop-frame.html` o `phone-frame.html`.

**La idea en una línea:** papel cálido y tarjetas blancas; pino dice «dónde estoy», naranja dice
«esto es lo que sigue»; ámbar, rojo y verde son señales chicas, nunca fondos. En modo oscuro, lo
mismo con su versión oscura: cada color sigue diciendo lo mismo.

Hay un modo claro y un modo oscuro (00 · R11). Los valores de esta guía son los del claro; cada uno
tiene su versión oscura con el mismo nombre (abajo, «Modo claro y modo oscuro»).

## Cómo enlazarlo

```html
<link rel="stylesheet" href="../../../../common/common.css">   <!-- variables, piezas, marco y la fuente -->
<script src="../../../../common/icons.js"></script>           <!-- <i class="i" data-i="scan-barcode"></i> -->
<img src="../../../../common/photos/hammer.webp">              <!-- fotos de producto ya recortadas -->
```

Las rutas son desde una maqueta en `docs/design/mockups/<pantalla>/<dispositivo>/<versión>/index.html`.
No copies colores sueltos: usá siempre `var(--nombre)`.

**En la aplicación** las variables y las piezas tienen su nombre en inglés, como todo el código, y
los valores son los mismos: `--fondo` es `--background`, `--hundido` `--sunken`, `--superficie`
`--surface`, `--borde` `--border` (`-fuerte` es `-strong`), `--tinta` `--ink`, `--texto-2` `--text-2`,
`--pino` `--pine`, `--accion` `--action`, `--urgente` `--urgent`, `--logro` `--success` (`-suave` es
`-soft` y `-texto` es `-text`), `--e1`… `--s1`…, `--r` `--radius`, `--sombra-1` `--shadow-1`, `--curva`
`--ease` y `--t` `--time`. La aplicación suma `--on-dark` (el texto sobre un fondo oscuro o de
color), `--radius-round` (pastillas y círculos), `--ring` y `--ring-error` (el anillo de un campo
en el que se escribe). Las piezas: `.btn` es `.button` (`-accion` `-action`, `-oscuro` `-dark`,
`-fantasma` `-plain`), `.i` es `.icon`, la hoja es `.sheet` y la tarjeta blanca, `.surface`.

## Paleta (cada color tiene un trabajo)

| Uso | Variable | Valor (claro) | Cuándo |
|---|---|---|---|
| Fondo de la app | `--fondo` | #F4F2EC | Siempre, con el valor de cada modo. Nunca un fondo de color |
| Rellenos | `--hundido` / `--hundido-2` | #ECE9E1 / #E3DFD5 | Azulejo de la foto, segmentos, campo de solo lectura |
| Tarjetas | `--superficie` | #FFFFFF | Tarjetas, renglones, hojas, campos |
| Bordes | `--borde` / `--borde-fuerte` | #E6E2D8 / #CEC8BA | Tarjeta / campo y botón común |
| Texto | `--tinta` / `--texto-2` / `--texto-3` | #1A1D1B / #545955 / #6B706B | Principal / detalle / lo menos importante |
| **Marca, lugar** | `--pino` (+ `-2`, `-suave`, `-texto`) | #12382F | Menú y pestaña elegidos, chip elegido, botón oscuro (escanear), foco |
| **Acción** | `--accion` (+ `-fuerte`, `-suave`, `-texto`) | #E8541C | **Una sola acción principal por pantalla** (Cobrar, Confirmar). Insignias de cantidad. Parte activa del menú del celular |
| **Urgente** | `--urgente` (+ `-suave`, `-texto`) | #F0A20F | Mirá esto pronto, no frena: sin precio, stock bajo, por enviar |
| **Error** | `--error` (+ `-suave`, `-texto`) | #D7372A | Está mal o frena: stock negativo, rechazo, anulada, borrar |
| **Logro** | `--logro` (+ `-suave`, `-texto`) | #1E9E62 | Salió bien o hay: con stock, en línea, en espejo, venta registrada |
| Medios de pago | `--efectivo` `--mp` `--tarjeta` `--cuenta` (+ `-suave`) | #23845A #0A72C2 #6A4BD1 #9A5B2E | Solo para el medio de pago, siempre el mismo |

Reglas: el color fuerte va en piezas chicas (pastilla, insignia, un botón, el número de un dato).
Texto sobre un `-suave` va en su `-texto`. Una pantalla, un panel o un fondo nunca llevan color
propio. Lo oscuro (pino lleno o negro) solo cuando la tarea lo pide: la cámara, una tostada, el
botón de escanear.

## Modo claro y modo oscuro

- **Una sola paleta con dos valores:** cada variable de color tiene su valor claro y su valor oscuro,
  con el mismo nombre, en `common.css` (y en los `styles/` de la aplicación). Una pantalla nunca
  pregunta en qué modo está: usa `var(--nombre)` y le sirve para los dos. Un color suelto no cambia
  de modo; por eso no se escriben.
- **El mismo significado en los dos:** pino sigue siendo «dónde estoy», naranja la acción principal,
  ámbar, rojo y verde las señales, y cada medio de pago su color. En oscuro se reconocen igual, se
  distinguen entre sí y el texto sobre un `-suave` se sigue leyendo en su `-texto`. Las reglas de la
  paleta (color fuerte en piezas chicas, ninguna pantalla ni panel con color propio) valen igual.
- **El logotipo** va con `logo-on-dark.png` sobre los fondos oscuros; las fotos de producto, sobre su
  azulejo `--hundido` de cada modo. La cinta y el cartel del ambiente de pruebas no cambian.
- **El botón de sol y luna** está siempre a la vista: al pie del lateral en la computadora (también
  minimizado), en la cabecera del celular y en un rincón de la entrada, y en la computadora lleva Alt
  O. Los valores oscuros se fijan con la maqueta del modo oscuro (00 · pantallas, «El modo oscuro»).
- **Lo impreso sale siempre en claro** (facturas, listas, resúmenes), esté como esté la pantalla
  (00 · R11.8). El botón de Google de la entrada usa el tema claro de Google en claro y el oscuro en
  oscuro (01 · R2.1).

## Tipografía

**Manrope** (la de la aplicación), variable, en `common/fonts/`. Una sola familia. Números
tabulares (ya activados en `body`). El «$» va chico con `<span class="peso">$</span>`.

| Clase | Tamaño / peso | Para |
|---|---|---|
| `.t-total` | 48 / 800 | El número que manda en la pantalla (el total a cobrar) |
| `.t-numero` | 32 / 800 | Números de resumen |
| `.t-titulo` | 28 / 800 | Título de pantalla |
| `.t-seccion` | 20 / 750 | Título de sección (sin mayúsculas,) |
| `.t-renglon` | 16 / 700 | Nombre de producto, título de renglón |
| `.t-cuerpo` | 16 / 500 | Texto que explica |
| `.t-detalle` | 14 / 500, `--texto-2` | Marca, código, proveedor, explicaciones cortas |
| `.t-etiqueta` | 14 / 650, `--texto-2` | Rótulo arriba de un número |

Mayúsculas solo al principio. Celular: mismos tamaños, no se achican; los textos son cortos en los
dos dispositivos (00 · R3.2).

## Íconos

**Lucide** (ISC), trazo 2, esquinas redondeadas. 96 en `common/icons/` y todos dentro de
`icons.js`. Tamaños: `.i` 20 (compu), `.i-l` 24 (celu y menú), `.i-s` 16 (dentro de botones
chicos y pastillas), `.i-xl` 32. Siempre del color del texto que acompañan. Los de cada parte:
Vender `shopping-cart`, Catálogo `tags`, Depósito `package`, Negocio `chart-column`, Más `menu`
(celu) / `ellipsis` (compu). Si falta uno, bajalo de `unpkg.com/lucide-static@0.460.0/icons/` a

## El molde: renglón, dato y resumen

- **Renglón** (`.renglon`): foto o ícono 56 px sobre `--hundido` · título (16/700) y detalle
  (14, «Marca · Código · Est. A-03-12») · **el número que importa en su caja** (`.dato`, teñida por
  su significado: `logro`, `urgente`, `error`) · la acción (botón chico) · la flecha. Siempre en
  ese orden; entre renglones, 8 px.
- **Foto** (`.foto`): producto recortado, centrado, con sombra propia, sobre el azulejo hundido.
  Todas iguales: nunca una foto con su fondo original. Sin foto: `.foto-icono` con el ícono.
- **Resumen** (`.resumen`): ícono en círculo + etiqueta + número 24/800 (+ `.barra` de avance).
  Neutro en blanco; con significado, el fondo `-suave` entero (como «Sin stock» en la
  referencia). Van arriba de todo, en una fila.
- **Orden de una pantalla:** resumen (números) → una visualización chica (barras, avance) →
  filtros → la lista.

## Botones

| Clase | Aspecto | Cuándo |
|---|---|---|
| `.btn.btn-accion` | Naranja lleno, sombra naranja | La acción principal, una por pantalla |
| `.btn.btn-oscuro` | Pino lleno | La herramienta fuerte: escanear, abrir la cámara |
| `.btn` | Blanco, borde, sombra 1 | Acciones comunes |
| `.btn.btn-suave` | Hundido, sin borde | Terciarias, dentro de tarjetas |
| `.btn.btn-fantasma` | Solo texto | Vaciar, No llevó, Cancelar |
| `.btn.btn-peligro` | Rojo suave | Anular, quitar |

Altos: **44** (normal, mínimo táctil), **56** (`.grande`, la acción principal), **36**
(`.chico`, secundarios). Radio 12. En la computadora la tecla de cada botón se ve con `.kbd` solo
mientras Alt está apretado, y en la ayuda (Alt + letra, sin teclas de función: 00 · R2.8, R2.9); no
hay una fila fija de teclas al pie, y las ayudas «?» no llevan letra.

## Pastillas, chips y segmentos

- `.pastilla` (28 px, redonda, 14/650): estado de algo. Variantes `logro`, `urgente`, `error`,
  `pino`, `accion`, `contorno`; con `.punto` delante para un estado vivo («En línea»).
- `.insignia`: número naranja chico, para lo que 00 · R1.9 dice que lleva número.
- `.chip` (40 px): filtros de una lista; el elegido, pino lleno con su número «Todos (18)». Los que
  filtran por un número muestran solo los que tienen algo (00 · R3.7).
- `.segmentos`: elegir uno de pocos (margen, unidad, pestañas del celular); el elegido, blanco
  con sombra 1.
- `.cantidad`: − n + con la unidad («un.», «kg»).

## Espaciado, radios y relieve

- Múltiplos de 4: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 (`--e1`…`--e12`). Entre tarjetas 8;
  dentro de una tarjeta 12–16; entre bloques 20–24; margen de pantalla 16 (celu) y 32 (compu).
- Radios: 8 (foto chica, tecla) · 12 (botón, campo, foto) · 16 (tarjeta) · 24 (hoja) · redondo
  (pastilla, chip).
- Relieve, solo tres: `--sombra-1` tarjetas y renglones (con borde de 1 px); `--sombra-2` paneles
  que mandan (el panel de cobro) y botón oscuro; `--sombra-3` lo que flota (hojas, menús,
  sugerencias, tostadas). Nada de bordes gruesos ni de sombras de color, salvo `--sombra-accion`.

## Movimiento

Curvas y tiempos en variables: `--curva` (entra), `--curva-salida`, `--rebote` (lo que se suma);
`--t-micro` 120 ms (apretar), `--t` 200 ms (aparecer), `--t-nav` 320 ms (pantallas y hojas).
Solo `transform` y `opacity`. Con «reducir movimiento» o Animaciones apagadas, nada se mueve.

- Cambiar de modo: la pantalla de un modo se funde en la del otro (`--t-nav`), sin mover nada de
  lugar; sin animaciones, en el acto (00 · R11.5).

- Apretar: el botón baja a 97 % y vuelve (120 ms).
- Algo nuevo en una lista: entra desde 8 px abajo con fundido y rebote corto; su borde se pinta
  de `--logro` 1 s y se apaga. En el celular, vibra 10 ms.
- Un número que cambia (total, stock): los dígitos ruedan hacia arriba si sube, hacia abajo si
  baja (200 ms).
- Hojas: suben desde abajo (320 ms, `--curva`); el fondo se oscurece a 30 %.
- Navegar en el celular: como iPhone: entrar desliza desde la derecha, cambiar de
  parte o de pestaña es un fundido corto; el menú de abajo no se mueve.
- Éxito: el tilde se dibuja (300 ms), vibración doble 10-40-10 ms, y la pantalla queda lista para
  lo siguiente.

## El marco de la aplicación

Cinco partes, en el mismo orden en los dos dispositivos:

| Parte | Pestañas (sus pantallas) |
|---|---|
| **Vender** | Vender · Ventas de hoy |
| **Catálogo** | Productos (con su ficha) · Listas de precios · Duplicados |
| **Depósito** | Stock · Compras · Contar |
| **Negocio** | Resumen |
| **Más** | Anomalías · Procesos · Mejoras y errores · Usuarios (con sus pestañas Usuarios · Auditoría) · Configuración (lista de tarjetas, no pestañas) |

Entrar va fuera del marco, a pantalla completa. Cada parte abre en su primera pestaña.

**Computadora (1366 × 768)** — `desktop-frame.html`
- Lateral blanco de 216 px (`.lateral`): el logotipo con el botón de minimizar a su derecha, las
  seis partes (44 px, ícono + nombre), a 21 px del logotipo. La elegida va con fondo
  `--pino-suave`, bordes redondeados y el nombre y el ícono en `--pino`, sin raya; los números del menú son los de
  00 · R1.9, y Vender no lleva ninguno.
- Al pie del lateral: el sol y la luna, la luz de conexión, sola, con el color de su estado, y la
  persona. Al tocar la luz, o sola mientras hay algo pendiente (sin conexión, por enviar, enviando,
  en rojo) o el vínculo con el celular se cayó después de usarlo (03 · R4.6), se abre
  su tarjeta: la conexión en palabras («En línea · todo enviado» / ámbar «Sin conexión · 2 por
  enviar»), el espejo con el celular (`.vinculo`, verde si están juntos) y lo que gasta la
  aplicación (00 · R4.1).
- Se minimiza a 64 px de íconos con su botón (I, con la marca en el menú: 00 · R2.13): queda la F, los íconos, el sol y la luna, la luz como un punto y
  la persona como sus iniciales, centrados en la columna. La maqueta de referencia es
  `mockups/app-frame/final/`.
- Contenido: cabecera (título 28 + acciones a la derecha, la principal en naranja) y debajo las
  pestañas subrayadas en pino. Área útil ≈ 1.070 × 600 px.
- Teclado: ← va al lateral, ↑ ↓ lo recorren, → entra a las pestañas; Alt muestra las letras.

**Celular (390 × 844)** — `phone-frame.html`
- Arriba: título grande (28), a la derecha el botón del espejo (`.btn-vinculo`: verde «En
  espejo», gris «Desconectado», contorno «Vincular») y el sol y la luna; debajo, una línea con la
  conexión.
- Pestañas como segmentos de 44 px (`.celu-pestanas`).
- La acción principal, fija abajo en `.barra-accion` (blanca translúcida), justo arriba del menú.
- Menú de abajo (`.nav-inferior`, 76 px): las cinco partes del celular (00 · R1.1), con el ícono y
  el nombre en `--texto-2`; la elegida, con el ícono y el nombre en `--pino` y en negrita, sin
  fondo ni raya, como en la computadora: el naranja queda solo para la acción principal. Con Más
  abierto, la elegida es Más.
- La cámara y los modos de una sola tarea (escanear, contar) pueden tapar el marco a pantalla
  completa, con una × arriba a la izquierda para volver.

## Datos y textos

Nombres reales y largos («Mecha acero rápido HSS 8 mm», «Tarugos nylon S8 con tope × 100»),
marcas y proveedores argentinos, «un.» para unidades, punto de miles, sin centavos (con centavos
solo en las explicaciones). Los importes de venta son múltiplos de $1.000, salvo el precio a mano.
Castellano rioplatense: «escaneá», «elegí», «tocá».

**A la vista, lo justo** (00 · R3): cada pantalla destaca su tarea y los textos son mínimos. Las
líneas que explican un campo o por qué algo está ahí van detrás de una ayuda «?» o de un
desplegable, al lado de lo que explican; nunca como un párrafo fijo debajo. Lo que una regla obliga
a mostrar siempre (un aviso, un error, un estado, un bloqueo y su motivo) se ve sin tocar nada, en
pocas palabras, y su detalle va en la ayuda. Una lista vacía muestra su título y la acción; la
explicación, en su «?» (00 · R3.6).

## Fotos disponibles (`common/photos/`, 512 × 512, fondo transparente)

cinta-metrica · clavos · lampara · llave-combinada · martillo · mecha · pinza · pintura ·
puntas · tarugos · tornillos. Salen de Pexels (licencia libre; fotos 19658254, 190101, 7140253,
210881, 4919430, 17368635, 6349399, 13606561, 20874129, 3926785, 3926784), recortadas con rembg.
Para sumar una: bajala, recortala igual (sin fondo, centrada, 40 px de aire) y ponela en esta
carpeta para que la usen todos.


- `iconos.py`: rearma `icons.js` con los SVG de `icons/`.
- `recortar.py`: el recorte de fotos (rembg, modelo `isnet-general-use` o `birefnet-general-lite`).
- `capturar.py`: captura con Playwright (`compu` 1366 × 768, `celu` 390 × 844 a escala 2, `pagina` entera):
  `uv run --with playwright==1.56.0 python capturar.py celu /ruta/index.html /ruta/captura.png`.

