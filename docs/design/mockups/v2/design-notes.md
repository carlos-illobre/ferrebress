# Versión 2 · Notas de diseño

La versión 2 es una aplicación de empresa al estilo de Microsoft: Fluent 2 y Dynamics 365 como
referencia. Toma de la versión 1 solo los ids de las pantallas y los datos de ejemplo; el estilo, los
colores, el marco, las pestañas y la disposición son nuevos. Todas las piezas, en todos sus estados,
están en [`common/index.html`](common/index.html); el inventario, en [`screens.md`](screens.md).

## El sistema

**Paleta.** Un solo azul de marca, la rampa «Azul Ferrebress» (los tonos de marca de Fluent 2):
`#0D2B4E` para el marco, `#0F6CBD` para la acción principal, `#115EA3` al pasar el mouse y tintes
`#CFE4FA`, `#EBF3FC`, `#F5F9FE` para lo elegido y la ayuda. Neutros grises de Fluent: el fondo `#F3F4F6`,
las tarjetas blancas, bordes `#D1D1D1` a `#EDEDED`, texto `#242424` a `#707070`. Los estados (bien
`#107C10`, atención `#DA3B01`, mal `#C50F1F`) van siempre con ícono y palabra: el color solo no dice
nada. En los gráficos, la serie principal es el azul, la segunda el cobre `#C4623A` y el período
anterior un gris `#A0A0A0`; la paleta pasó el validador (daltonismo, contraste). Un solo botón azul por
pantalla: la acción principal.

**Letra.** Open Sans variable (licencia OFL), guardada en `common/fonts/`: no se pide nada a internet.
Escala de Fluent: 12 · 14 (cuerpo) · 16 · 20 · 24 · 28 · 40. Los montos con números tabulares.

**Íconos.** Fluent UI System Icons (licencia MIT), de 20 px, en `common/icons.js`: el contorno para lo
normal y el lleno para lo elegido. Se usan con `<i data-i="cart">` o `FB2.icon("cart")`.

**Grilla y medidas.** Todo en múltiplos de 4. Radios de 4, 6, 8 y 12 px y la pastilla. Sombras de Fluent
(2, 4, 8, 16, 28 y 64) para decir qué está encima de qué: la tarjeta (4), lo que se abre (16), la hoja
(28). En la computadora, 24 px de margen y tarjetas separadas por 16; en el celular, 16 y 12.

**Piezas.** Botones (principal, normal, sutil, ícono; grande y muy grande para cobrar; 48 px en el
celular), campos con la barra azul abajo cuando tienen el cursor y roja con el error dicho en el lugar,
interruptores, casillas, etiquetas, contadores, avatares, tarjetas, la barra de mensaje (información,
atención, mal, bien), la nota que enseña (azul claro, para que la computadora se explique sola), el
estado vacío que dice qué hacer, el «…», la hoja del costado (computadora) o de abajo (celular), el
diálogo de preguntar antes, el aviso con «Deshacer» y su barra de vida, la espera (botón ocupado,
barra, esqueletos), el gris de sin conexión y el «sin permiso».

**Movimiento.** Los tiempos de Fluent (100, 200, 300 y 400 ms) con su curva de salida. Solo `transform`
y `opacity`. Con «reducir el movimiento» del sistema, o el caso «Animaciones reducidas» del panel
Estados, todo pasa sin animarse.

**El marco de la computadora (1366 × 768).** Una «L» azul noche: la barra de arriba (el menú que se
achica, la marca, dónde estoy, el chip del vínculo, el chip de la conexión, «Avisar» y la persona) y,
pegado a ella, el menú de la izquierda con las seis partes. La parte elegida es una placa blanca con el
ícono lleno. Adentro, sobre el gris, la pantalla: un encabezado con su ícono, el título, una línea que
dice para qué sirve y, a la derecha, sus acciones y el «…»; debajo, las pestañas; y el trabajo en
tarjetas blancas.

**El marco del celular (390 × 844).** Sin cabecera de marca: arriba el título grande (26 px) con sus
botones, los chips del vínculo y de la conexión (la conexión, solo cuando no está todo enviado), las
pestañas en pastillas, el trabajo en el medio, el «dock» con lo que se usa todo el tiempo al alcance del
pulgar y el menú de abajo con cinco partes (Caja es una pestaña de Vender). Los textos, mínimos.

**El teclado (computadora).** Alt muestra la letra de cada acción sobre su botón (como mucho ocho);
Alt + letra la hace; Alt + . abre el «…» del renglón marcado, el de la tarjeta o el de la pantalla;
Alt + 0 lleva al menú, donde cada parte tiene su letra; ← → recorren las pestañas y, desde la primera,
el menú; ↑ ↓ los renglones; Enter abre; Esc cierra lo de arriba. La marca del teclado es un contorno
negro con aire, la misma en todas las piezas.

## Pestañas

**Cómo son.** Pastillas, como las pestañas «circulares» de Fluent 2 en Microsoft 365: el ícono y el
nombre adentro de una pastilla de 32 px (34 en el celular).

- **Normal:** sin fondo, ícono de contorno gris, texto gris oscuro.
- **Elegida:** la pastilla se llena del azul de la acción, el texto pasa a blanco y el ícono a lleno.
- **Al pasar el mouse:** un gris suave de fondo y el ícono se pone azul.
- **Con el foco del teclado:** el contorno negro con aire, el mismo de toda la aplicación.
- **Con contador:** el número va adentro, en una pastillita azul clara (roja si es una alerta: facturas
  vencidas, anomalías); en la elegida, blanca.
- **Todavía no está:** gris, con «Pronto».
- **Cuando no entran:** se dejan a la vista las que entran enteras, en su orden, y la última es
  «Más ⌄», que abre la lista de las que faltan y suma sus contadores. Si la abierta es una de esas,
  «Más» toma su nombre y se pinta elegida (00 · R1.11). Vale igual en la computadora (cuando el costado
  de la fila o el menú abierto achican el lugar) que en el celular.
- **En el celular** son más altas, con un fondo gris claro para que se vean tocables, y solo la elegida
  lleva ícono: así entran más.
- **El menú** sigue la misma idea: en la computadora la parte elegida es una placa blanca sobre el azul
  noche; en el celular, el ícono lleno, el nombre en azul y una barra azul arriba.

**En qué se diferencian de la versión 1.** La versión 1 tenía pestañas de texto con la elegida marcada
por una raya debajo, sobre un fondo beige, y el menú blanco a la izquierda. La versión 2 usa pastillas con
ícono, la elegida se ve de lejos (el bloque azul con el ícono lleno), los contadores van adentro de la
pestaña, el desborde es el mismo «Más» en los dos dispositivos y el menú es la «L» oscura.

**Por qué.** La raya debajo de la palabra se pierde en una pantalla con muchas tablas (es la misma línea
que separa todo lo demás); la pastilla llena se ve en una mirada desde el mostrador, también a un paso
de la pantalla. El ícono ayuda a encontrar la pestaña sin leer y es el mismo que la representa en el resto
de la aplicación. Es el patrón de Microsoft 365 y de Teams, que la gente ya conoce. Y con una sola forma
para todo (pestañas, período, filtros), la aplicación se aprende una vez.

## El kit: cómo se usa

Para los próximos diseñadores. El kit no se cambia desde una pantalla: si falta algo, se suma al kit y
se anota acá.

- **Archivos.** `common/v2.css` (lo común), `desktop.css` y `phone.css` (los marcos), `icons.js`,
  `data.js` (los datos de ejemplo: catálogo, proveedores, clientes, personas, ventas del día, números
  del negocio, conteos, medios de pago), `kit.js` (`window.FB2`) y `common/modules/` (la lógica que
  comparten las dos versiones de una pantalla).
- **Una pantalla.** `desktop/<id>/index.html` y `phone/<id>/index.html` cargan `v2.css`, el css del
  dispositivo, `icons.js`, `data.js`, `../ready.js`, `kit.js`, los módulos que use y su propio js y css.
  El js llama a `FB2.screen({ id, part, tab, title, sub, icon, perm, cases, dots, onKey, render })`: arma
  el marco, las pestañas de la parte, el «…» de la pantalla, el panel Estados y, sin el permiso, el
  «sin permiso». `render(f)` recibe `f.page`, `f.actions`, `f.aside` (el costado de las pestañas, en la
  computadora) y `f.dock` (en el celular, con `dock: true`).
- **Navegar.** `data-go="<id>"` lleva a `../<id>/index.html`; si esa pantalla no está en `ready.js`, un
  aviso dice que todavía no está hecha. Al terminar una pantalla, se suma su id a `desktop/ready.js` y
  `phone/ready.js`.
- **Estados.** Por la dirección: `who` (admin o seller), `net` (on, sending, off, late), `ow=1` (trabajar
  sin conexión), `link`, `notice`, `env=test`, `motion=reduce` y `case` (los casos de cada pantalla). El
  panel Estados los cambia.
- **Teclado.** `data-key="E"` en un botón le da su letra; `data-row` en un renglón lo hace recorrible con
  ↑ ↓; `data-dots="row|card|page"` marca qué «…» abre Alt + .; `data-net` lo apaga sin conexión
  (`data-net="work"`: sigue andando con «Trabajar sin conexión»).
- **Piezas.** `FB2.toast`, `sheet`, `dialog`, `confirm`, `menu`, `flyout`, `busy`, `noPermission`,
  `scanner` (con `modes` para «Uno por vez» y «Contar escaneando»), `photoRequest`, `newTicket`,
  `somethingWrong`, `linkDetail`, `pendingDetail`, `money`, `qty`. Módulos: `sale-model.js`,
  `charge.js` (`FB2.openCharge`), `send-invoice.js` (`FB2.openSendInvoice`), `chart.js`
  (`FB2.lineChart`), `business.js` (`FB2.biz`), `count-model.js`.
- **Capturas.** Una `screenshot.png` en cada carpeta, a 1366 × 768 y 390 × 844.

## Las pantallas piloto: qué conviene mirar

- **Vender** (`sale`). Dos columnas: a la izquierda el buscador y los renglones, con la barra «Al
  elegido» (cantidad, precio, descuento, quitar); a la derecha la última venta, el cliente, el total que
  explica cómo se calcula y «Cobrar» bien grande. En el celular, el buscador y el escáner en el dock con
  el total y «Cobrar». Casos: vacía, cobrada, con advertencias, cliente atrasado, otra persona cobró.
- **Cobrar** (`charge`, también cobrar una cuenta). Una hoja ancha: el total arriba, los medios de pago
  como mosaicos con su letra, partir el pago, cuotas, «Paga con» y el vuelto, el DNI desde el monto que
  fija Administración y la Factura A con el padrón.
- **Mandar la factura** (`send-invoice`). El comprobante, su estado (emitida, pendiente, rechazada),
  «Bajar el PDF» y «Abrir WhatsApp» con el teléfono validado.
- **Productos** (`products`). La lista y la ficha lado a lado en la computadora; en el celular la ficha
  ocupa la pantalla. Margen rápido, «Así se calcula», stock, proveedores; combos y ofertas.
- **Resumen del negocio** (`overview`). El período en pastillas arriba (vale para las seis pestañas), el
  resumen en palabras sobre una franja azul noche, los tres números con la comparación contra el período
  anterior y contra el año pasado (en el celular, el año pasado al tocar el número), el único gráfico
  (ventas por día contra el anterior y la ganancia, con «Ver como tabla») y, a la derecha, la plata:
  ganancia y resultado, deuda con proveedores, lo que deben los clientes y lo invertido.
- **El conteo** (`count`). La barra de mando (buscador, Escanear, Contar escaneando), el renglón en curso
  que aparece arriba de la lista con la cantidad y, si hace falta, «Pasarlo acá» o «Sumar / Reemplazar»,
  y la lista: primero lo que falta, después lo contado, sin el stock. En el celular, el sector y cuánto
  va en una franja azul noche, la lista, y abajo el buscador y «Escanear», que deja elegir «Contar
  escaneando»; la cantidad se escribe en una hoja de abajo con «−» y «+» grandes.

## Cómo seguir: los bloques

El resto se puede repartir en seis bloques, cada uno para un diseñador que hace la computadora y el
celular a la vez (la letra de cada pantalla está en la columna «Bloque» de `screens.md`):

- **A · El marco y las personas** (00, 02, 03, 04, 05, 12, 15): usuarios, roles, quién hizo qué, la cinta,
  configuración y lo mío, el aviso para instalar, mejoras y errores, las marcas de sin conexión.
- **B · Administración y procesos** (06, 17): administración, anomalías, archivos de listas, IA, lectores,
  procesos y su editor.
- **C · Catálogo y listas** (07, 08): duplicados, unir y separar, historia, listas, revisar y aplicar, el
  proveedor, el chat con la IA, ofertas, la lista propia.
- **D · Depósito y compras** (09, 11, 16): stock, ajustar, fallados, para comprar, pedidos a proveedores,
  recibir, la compra, la deuda con proveedores, conteos (para contar, sectores, revisar y cerrar,
  historial).
- **E · Ventas y clientes** (10, 13): ventas del día, cambiar o devolver, presupuestos, pedidos de
  clientes, lo que no se vendió, ítems libres, clientes, la ficha, el resumen de cuenta, para recordar.
- **F · La caja y los números** (14): la caja, retiros y gastos, cerrar, cierres, ajuste, y las cinco
  pestañas de Negocio que faltan (usan `chart.js` y `business.js`).

## Lo que en la documentación frena el diseño

Cada punto: la regla y la propuesta. Decide Carlos.

1. **La luz de conexión y la persona, al pie del menú (00 · R4.1 y R1.10).** La regla pone en la
   computadora la luz de conexión y el vínculo en una tarjeta al pie del menú, y la tarjeta de la persona
   también ahí. En la versión 2 están arriba a la derecha, en la barra del marco, como en Microsoft 365:
   el estado se ve sin bajar la vista y el menú queda solo para navegar (y se puede achicar a íconos sin
   esconder la conexión). **Propuesta:** que la regla diga «siempre a la vista, en el marco» sin fijar el
   lugar. Si Carlos prefiere el pie del menú, es un cambio solo del kit.
2. **Ocho letras fijas (00 · R2.8) en Vender.** Lo que se hace con un renglón (cantidad, precio,
   descuento, quitar) más buscar, escanear, el cliente, cobrar y dejar en espera pasa de ocho. La versión
   2 lo resuelve con la barra «Al elegido» y deja «Escanear» con su letra. **Propuesta:** que las letras
   que obran sobre el renglón marcado cuenten como un grupo, o subir el tope a diez en Vender.
3. **«/» y los márgenes rápidos en Productos (07 y 00 · R2.8).** «/» para buscar y Alt + 1 a 5 para los
   márgenes rápidos: si cada número cuenta como letra, la pantalla pasa de ocho. **Propuesta:** que un
   grupo numerado (1 a 5) cuente como una sola letra, y que «/» no cuente (es la tecla de buscar de
   siempre).
4. **El período con una letra (14 · «Cómo va el negocio»).** Son cinco períodos y una sola letra: en la
   versión 2, Alt + P abre el período y otra letra elige (H, S, M, A, R). **Propuesta:** aceptar las dos
   teclas, o que ← → cambien el período cuando la marca está sobre él.
5. **«Encontrado sin producto» con letra fija, pero solo después de un código desconocido
   (16 · pantalla 4 y R4.6).** La regla lo ofrece solo al leer un código que no es de ningún producto, y
   el teclado le da letra fija. En la versión 2 aparece (con Alt + N) en el aviso del código desconocido.
   **Propuesta:** sacarle la letra fija de la lista de la pantalla, o permitir anotarlo también sin
   código (hay mercadería sin etiqueta).
6. **«Revisar y cerrar» en el «…» del celular mientras falta contar (16 · R6.1).** Escondido, quien
   cierra no sabe que existe hasta terminar. **Propuesta:** a la vista pero apagado o secundario, con
   «Faltan 6», y que se encienda con todo contado.
7. **Vender en el celular, con casi todo en el «…» (10 · pantalla 1).** El «…» de la pantalla junta diez
   acciones (ítem libre, espera, retomar, pasar a la caja, foto, cobrar cuenta, sacar el cliente, no
   llevó, presupuesto, vaciar): es una lista larga para una mano. **Propuesta:** dejar en el dock las dos
   o tres más usadas (por ejemplo «Dejar en espera») y ordenar el resto por uso.
8. **Las pestañas de Vender en el celular (00 · R1.1).** Con Caja y Cierres como pestañas, Vender tiene
   seis y nunca entran: siempre hay «Más». **Propuesta:** que «Cierres» viva dentro de Caja (un botón o
   un «…»), y queden cinco.
9. **Textos largos en la computadora, mínimos en el celular (00 · R3.2).** La regla pide que digan lo
   mismo, largos y cortos. Algunos avisos del análisis no tienen versión corta (por ejemplo, los de sin
   conexión o los de cobrar). La versión 2 los resume en el celular. **Propuesta:** que la regla permita
   que en el celular se omita la explicación y quede solo el qué y el botón.
10. **Las pestañas que no entran en la computadora (00 · R1.11 habla solo del celular).** En la
    computadora, con el costado de la fila o el menú abierto, Negocio (nueve pestañas) tampoco entra. La
    versión 2 usa el mismo «Más» en los dos. **Propuesta:** que R1.11 valga para los dos dispositivos.

## Licencias

Open Sans: SIL Open Font License 1.1 (`common/fonts/OFL.txt`). Íconos: Fluent UI System Icons, MIT. Las
fotos de productos son las de la versión 1. Las personas y los clientes de los datos son ficticios.
