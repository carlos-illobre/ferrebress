# Versión 3 · Notas de diseño

## El mundo: la ferretería misma

**La idea:** la aplicación no se parece a una aplicación. Es el local. Quien la usa está parado detrás del
mostrador de una ferretería de barrio, y cada cosa que toca es una cosa que ya conoce de ahí: un cajón, una
etiqueta de precio, un ticket, una caja de cartón en un estante, un sobre con plata. **El control es la cosa
misma:** no hay un botón que dice «Retiro» al lado de un dibujo de un sobre; el sobre es el botón. Quien nunca
usó una computadora, pero atendió un mostrador, sabe qué hacer con un sobre, con un cajón o con una etiqueta.

### Dónde está parado y cómo se mueve

| En la aplicación | En la ferretería | Por qué |
|---|---|---|
| El menú (00 · R1.1) | **El plano del local**: seis lugares dibujados, a la izquierda en la computadora y abajo en el celular. Vender es el mostrador; Caja, la registradora; Catálogo, la cajonera de cajoncitos; Depósito, los estantes; Negocio, la oficina del fondo; Más, la trastienda con el tablero de herramientas | Un lugar se reconoce por cómo se ve, no por cómo se llama. Ir a otra parte es ir a otro lugar del local |
| Dónde estás | **La luz prendida** en tu lugar y un alfiler rojo «Estás acá»; los otros lugares, a oscuras (azul de noche) | Como el plano de un shopping. La luz dice dónde estás sin leer nada |
| Las pestañas (00 · R1.2) | **Los cajones de un mueble**: frente de madera, portaetiqueta de bronce con el nombre y tirador. El abierto está tirado para afuera | Una pestaña es un cajón: adentro hay una cosa distinta, y el que está abierto se nota |
| Las pestañas que no entran (00 · R1.11) | **El cajón «Más ▾»** al final del mueble; si el abierto está ahí, su nombre aparece en ese cajón | Cumple la regla sin inventar otra forma |
| El «…» de un renglón (00 · R2.14) | **La esquina doblada** de la tarjeta: se tira y la tarjeta se da vuelta; atrás están las otras acciones | Lo que hay «del otro lado» de una cosa se ve dándola vuelta |
| El «…» de la pantalla | **El cajón de abajo, «Otras cosas»**, con su manija | Lo que se usa poco se guarda en el cajón de abajo del mostrador |
| Lo que se abre encima | **Una hoja en una tablilla con clip** (computadora); en el celular, la misma hoja que sube desde abajo con su manija | Lo que pide datos es un formulario de papel |
| Hecho, con «Deshacer» | **Un talón** que sale de abajo, con una mecha que se consume en 5 segundos | Se ve cuánto tiempo queda para arrepentirse, sin números |

### Los objetos del marco

| Qué dice | Objeto | Por qué |
|---|---|---|
| La conexión (00 · R4.1) | **Un foco colgado**: prendido, parpadea mientras manda, apagado sin conexión, rojo pasadas las horas | Todos saben qué es una luz apagada |
| El vínculo con el otro dispositivo (03 · R4) | **Dos latas con un hilo**, el teléfono de los chicos: hilo tenso y una pelotita que viaja (directo), hilo flojo (esperando), hilo cortado (sin internet), una sola lata (sin vincular) | Es la imagen más vieja de «dos cosas que se hablan» |
| La persona | **El gafete colgante** con las iniciales y el rol; adentro, el **buzón** («Avisar») y el **reloj de fichar** («Salir») | El gafete dice quién atiende; avisar es echar una carta; salir es fichar |
| Esperar (00 · R7) | **Una tuerca que gira** en el botón y, pasado un segundo, **avanza por un bulón** con lo que se está haciendo | Algo del rubro que avanza |
| Sin conexión | Todo en gris y **un cartel colgado «Sin conexión»** con «Reintentar» | El cartel de «Cerrado» de la puerta |
| Sin permiso | **Una puerta con candado** que dice quién tiene la llave | Una puerta cerrada se entiende sola |
| Versión nueva / hay que actualizar | **Un paquete que llega** / **la persiana que baja** | Lo nuevo llega en una caja; la persiana baja cuando no se puede seguir |
| Rechazado | **Un sobre sellado «DEVUELTO»** | Como el correo |
| Algo salió mal | **Un tornillo partido** | Se rompió algo, no fue tu culpa |
| La letra del teclado | **Chapitas de metal** con la letra, que aparecen mientras se aprieta Alt | Como las chapitas de las llaves del tablero |
| La marca del teclado | **Un contorno de resaltador amarillo** | Lo que está resaltado es lo que va a pasar |

### Paleta

Colores de materiales, no de pantalla. Todo vive en `common/v3.css` (`:root`).

- **Madera:** el mostrador en arce claro (`--wood-1 #e2b47c`), los frentes de cajón (`--wood-2`), el marco del
  mueble y la pared del plano (`--wood-3` a `--wood-5`). Porque el mostrador es de madera.
- **Papel:** el ticket y las fichas (`--paper #fffbf2`), la cartulina (`--paper-2`), el cartón de las cajas
  (`--kraft`) y la pared a la cal (`--wall`).
- **Tinta** (`--ink #2a2119`): un marrón casi negro, como la tinta del ticket. Nunca negro puro.
- **Un solo azul enlozado** (`--enamel #1d4f91`): la chapa enlozada de los carteles viejos. Es la acción
  principal, una por pantalla (00 · R1.12), y nada más es azul de ese modo.
- **Rojo** lo que falta o está mal; **verde** lo prendido y lo que está bien; **ámbar** lo que se está
  mandando; **amarillo resaltador** la marca del teclado; **bronce** los tiradores y portaetiquetas;
  **acero** los estantes y la registradora; **azul noche** los lugares donde no estás.
- **Los medios de pago** tienen cada uno su color y es el mismo en todas partes: efectivo verde billete,
  débito azul, crédito violeta, transferencia o QR verde agua, cuenta corriente terracota, saldo a favor ocre
  (`--pay-*`).

### Letra

Tres letras, todas archivos locales con licencia libre (`common/fonts/`, con sus licencias):

- **Atkinson Hyperlegible** (OFL): todo lo que se lee. Se hizo para personas con baja visión: cada letra se
  distingue de las parecidas (I, l, 1; 0 y O).
- **Courier Prime** (OFL), como «Ticket»: los números, los precios del ticket, las etiquetas de los cajones.
  Es la letra de la impresora y de la máquina de escribir; los números son todos del mismo ancho.
- **Permanent Marker** (Apache 2.0), como «Fibrón»: los títulos y lo que alguien escribiría a mano en el
  local (el precio en la etiqueta, la cantidad en la caja de cartón, el pizarrón). Solo títulos cortos.

### Texturas y dibujos

Todo dibujado a mano en SVG o CSS, sin imágenes bajadas: la veta de la madera, el cartón, el tablero
perforado, el pizarrón, el papel milimetrado, la cinta de papel con el borde cortado. Las fotos de los
productos son las de la versión 2 (propias del repositorio). Los íconos son de trazo, propios
(`common/art.js`, `V3.icon`), y los objetos grandes (los lugares, el foco, las latas, el gafete, los medios
de pago, la espina, el buzón, el reloj, la registradora) están en `V3.art`.

### Movimiento

Solo `transform` y `opacity`, y nada se mueve con `prefers-reduced-motion`. Cada movimiento imita al objeto:
el cajón se tira hacia afuera, la tarjeta se da vuelta, la hoja cae sobre la tablilla, el ticket sale de la
impresora, la venta vacía se arruga y cae, el cartel colgado se hamaca, el alfiler cae y rebota, las paletas
de los contadores dan vuelta, las barras crecen desde el piso, la aguja de la perilla gira.

## Las piezas (el kit)

Todas juntas, para tocar, en [`common/index.html`](common/index.html). Cómo se arma una pantalla nueva:

1. Una carpeta `desktop/<id>/` y otra `phone/<id>/`, cada una con su `index.html` que carga `common/v3.css`,
   `common/<dispositivo>.css`, `../ready.js`, `common/model.js`, `common/data.js`, `common/art.js`,
   `common/kit.js` y el módulo de la pantalla (`common/modules/<módulo>.js` y su `.css`). Las dos usan el mismo
   módulo: la regla está una vez.
2. El módulo llama a `V3.screen({ id, title, perm, needsNet, cases, render })`: el marco, el permiso, la falta
   de conexión, el panel «Estados» y los avisos ya vienen.
3. Al terminar, el id va a `desktop/ready.js` y `phone/ready.js`, y el `screenshot.png` a la carpeta.

Solo scripts clásicos (sin módulos de ES), para que se abran con `file://`. El estado sale de la dirección:
`?who=seller`, `?net=sending|off|late`, `?link=none|server|off|waiting|nonet`,
`?notice=new-version|must-update|rejected|something-wrong`, `?folded=1` y `?case=` (los casos de cada
pantalla). El panel «Estados» de la maqueta (la pestaña azul de plano, arriba a la izquierda en la
computadora y en el borde derecho del celular) los cambia sin escribirlos.

| Pieza | Función del kit |
|---|---|
| El marco | `V3.screen` |
| Ir a otra pantalla | `data-go="<id>"` o `V3.go(id)`; si el id no está en `ready.js`, avisa que otro bloque la dibuja |
| La hoja | `V3.sheet({ title, body, foot, width, icon, onClose })` |
| El talón con «Deshacer» | `V3.done(texto, deshacer)`; un aviso sin deshacer, `V3.note(texto)` |
| La espera | `V3.busy(botón, ms, texto)` |
| El cajón de abajo | `V3.cajon(grupos)`: cada ítem con `label`, `icon`, `perm`, `needsNet`, `letter`, `onClick` o `go` |
| La tarjeta que se da vuelta | `V3.flipRow(frente, acciones, { id, cls, backTitle })` |
| Sin permiso | `perm` en `V3.screen` o `V3.noPermission(main, permiso, título)` |
| El lector | `V3.scanner({ continuous, onRead })` |
| ↑ ↓ y Enter en una lista | `V3.markList(contenedor, selector, { onMark, onEnter })` |
| La letra de una acción | `data-key="X"` en el botón: Alt + X lo toca y la chapita aparece sola |

## Las pantallas piloto: qué mirar

- **El marco (`app-frame`):** un pizarrón que explica, con flechas y números pegados sobre el mismo marco, cómo
  se anda por la ferretería, y un banco para probar la esquina doblada, el cajón de abajo, un «Guardar» con
  espera y «Deshacer», y el teclado. Casos: la trastienda abierta, el plano plegado, Alt apretado.
- **Vender (`sale`):** el mostrador en tres partes: el anotador para buscar (con la pistola del lector), la
  impresora de la que sale el ticket de la venta, y al costado el cliente, la espina con las ventas en espera,
  el talón de la última venta y la tecla grande de la registradora, «Cobrar». En el celular, la tira de abajo
  con buscar, la cámara, el lector y Cobrar, al alcance del pulgar.
- **Cobrar (`charge`):** el visor verde de la registradora con el total; los medios de pago como objetos (el
  billete, la tarjeta, el QR, la libreta de la cuenta corriente) que se ponen en una bandeja; el dial de las
  cuotas; los billetes para «Paga con»; el sello de la Factura A. Al cobrar, todo cae al cajón y sale el sello
  «COBRADA».
- **Productos (`products`):** el fichero de madera con una tarjeta por producto y su etiqueta de precio
  colgada. La ficha es una etiqueta grande con la foto como polaroid, la perilla del margen (cinco topes, se
  gira o se toca 1 a 5) y la tira de la sumadora que muestra la cuenta del precio. Atrás de la etiqueta, lo
  que se cambia poco.
- **Stock (`stock`):** los estantes de metal con una caja de cartón por producto y la cantidad escrita con
  fibrón. Cinta roja «STOCK BAJO», un signo de pregunta si no se contó, un hilo con etiqueta si tiene
  apartados, una cruz de cinta si está dado de baja. Los filtros son llaves de luz; los sectores, los
  carteles colgados de los pasillos. Al costado, la tarjeta de estiba con «Hay N» y «Sacar N».
- **Caja (`cash-register`):** el cajón de la registradora visto desde arriba, con los billetes en sus
  compartimentos y el visor que dice cuánto debería haber (al tocarlo, la tira de la sumadora con la cuenta).
  Abajo, el sobre del retiro, la boleta pinchada del gasto y el billete que entra; y la llave, «Cerrar la
  caja». Al costado, el rollo de papel con cada movimiento. Quien no tiene «Ver los cierres de caja» ve el
  cajón tapado y solo los retiros, gastos e ingresos (`?who=seller`).
- **Cómo va el negocio (`overview`):** la perilla del período, como la de una radio; el pizarrón con el
  resumen escrito con tiza; los tres contadores de paletas; el único gráfico, en papel milimetrado, que se da
  vuelta y es una tabla; la balanza de la ganancia contra los gastos con el ticket del resultado; y las dos
  notas pinchadas con lo que se debe. El Vendedor ve la puerta con candado.

## Para los seis bloques que siguen

- **El mundo manda:** antes de dibujar una pantalla, preguntarse qué cosa del local es. Una lista de
  compras es un pedido en una libreta; un proveedor, una carpeta con sus facturas; un conteo, una planilla en
  una tablilla con lápiz; una persona, su gafete; los procesos, un tablero de corcho con hilos.
- **No inventar piezas que el kit ya tiene.** Si hace falta una nueva, va a `common/` y a `common/index.html`.
- **Las dos a la vez:** cada pantalla, en la computadora y en el celular, con el mismo módulo.
- **Un solo azul por pantalla,** el de la acción principal. Lo demás, de madera o de papel.

## Lo que en la documentación frena el diseño

Cada punto: la regla, por qué frena y qué propongo. Decide Carlos.

1. **00 · R1.12, «Un solo botón azul por pantalla».** La regla nombra un color. Lo que quiere decir es que
   se vea de un vistazo qué se hace ahí; si un diseño usa otro material (una chapa, una tecla grande de la
   registradora), la regla lo obliga a pintarla de azul. **Propuesta:** «Una sola acción principal por
   pantalla, la que más se destaca». En la versión 3 se cumple igual: la acción principal es la chapa
   enlozada azul.
2. **00 · R2.14 y R2.15, el «…».** La regla le pone nombre y forma (los tres puntos) y la tecla sale de ahí
   (Alt + «.», «por los tres puntos»). En la versión 3 el «…» de un renglón es la esquina doblada y el de la
   pantalla, el cajón de abajo «Otras cosas». **Propuesta:** llamarlo «Otras cosas» en la regla, sin decir
   cómo se dibuja, y dejar Alt + . como tecla.
3. **03 · R4.1, el vínculo «es un punto de color con un texto corto».** Fija la forma. Las latas con hilo
   dicen lo mismo, con el texto al lado, y se entienden sin leer. **Propuesta:** «un indicador que dice su
   estado con un dibujo o un color y un texto corto».
4. **00 · R4.1, en el celular la luz va «debajo del título».** En la versión 3 el foco cuelga a la derecha
   del título (sigue apareciendo solo cuando no está todo en línea) y las latas van debajo. **Propuesta:**
   «en la cabecera de la pantalla», sin fijar el renglón.
5. **14 · R1.3 y 00 · «Lo que no se puede usar no se ve», con la caja del Vendedor.** La regla dice que quien
   no tiene «Ver los cierres de caja» ve solo los retiros, los gastos y los ingresos, sin ningún total. Dibujé
   el cajón con la tapa puesta y un texto que dice quién lo ve, porque un cajón que desaparece confunde a quien
   sabe que la registradora tiene plata. **Propuesta:** permitir que se vea que algo está tapado, sin mostrar
   ningún número. Si Carlos prefiere que no se vea nada, se saca la tapa y queda solo el rollo.
6. **14 · R9.7, «un solo gráfico por pantalla».** En Resumen están el gráfico de las ventas y además la
   balanza (ganancia contra gastos) y el cajón de los billetes en Caja. No son gráficos: no tienen escala, la
   balanza solo se inclina hacia el lado que pesa más y los billetes son siempre los mismos; los números están
   escritos al lado. **Propuesta:** que la regla diga que un dibujo sin escala, que no muestra cantidades por
   su tamaño, no cuenta como gráfico.
7. **09 · pantalla 1, los productos «en orden alfabético».** En un depósito las cosas están por pasillo, no
   por abecedario. Respeté el orden alfabético y los pasillos son un filtro (los carteles colgados).
   **Propuesta:** con «Todo el depósito», agrupar por sector y, dentro de cada sector, alfabético; es como se
   camina el depósito.
8. **00 · R3.1 y R3.2, el texto largo en la computadora.** Cuando el objeto se explica solo (el sobre del
   retiro, la llave de cerrar la caja), el texto largo sobra y tapa el dibujo. **Propuesta:** que la forma
   larga pueda ser una línea corta debajo del objeto cuando el objeto ya dice qué es.
9. **00 · R10.2, el marco magenta del ambiente de pruebas «no sigue el lenguaje visual».** Un marco magenta
   en una ferretería es lo único que no pertenece al local. **Propuesta:** una cinta de obra (amarilla y negra)
   alrededor de la pantalla con el mismo texto: igual de imposible de confundir con producción, y parte del
   mundo.
10. **00 · R1.11, el «Más» de las pestañas en el celular.** En el celular, Vender tiene cuatro cajones más
    Caja: casi siempre va uno a «Más». Funciona, pero esconde Caja, que es lo que más se usa después de
    vender. **Propuesta:** en el celular, Caja como cajón fijo al lado de Vender, antes de «Más».
