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
| Las pestañas que no entran (00 · R1.11) | **El cajón «Más ▾»** al final del mueble; si el abierto está ahí, su nombre aparece en ese cajón, recortado si es largo | Cumple la regla sin inventar otra forma |
| El «…» de un renglón (00 · R2.14) | **La esquina doblada** de la tarjeta: se tira y la tarjeta se da vuelta; atrás están las otras acciones | Lo que hay «del otro lado» de una cosa se ve dándola vuelta |
| El «…» de la pantalla | **El cajón de abajo, «Otras cosas»**, con su manija, igual en todas las pantallas. Los filtros que se usan mucho, además, están a la vista como objetos (llaves de luz, sellos, contadores) | Lo que se usa poco se guarda en el cajón de abajo del mostrador |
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

### El celular

- **Caja es un cajón fijo al lado de Vender** (00 · R1.1, R1.11): en el celular, Caja no es un lugar del plano
  sino el segundo cajón de Vender, siempre a la vista, nunca en «Más». Lleva una sombra hundida que lo
  distingue de los que se corren. Cierres y el ajuste se abren desde ahí.
- Lo que en la computadora está en la pared, en el celular está en la mano: las hojas suben desde abajo, las
  cosas se arrastran y se deslizan, la cámara lee códigos, saca fotos y busca con una foto.

### El ambiente de pruebas

Una **cinta de obra amarilla y negra** arriba y abajo de la pantalla, con el cartel «Ambiente de prueba · nada
de esto es real» (00 · R10.2). Se ve con `?env=test` o en el panel «Estados».

## Las piezas (el kit)

Todas juntas, para tocar, en [`common/index.html`](common/index.html). **Una pieza, un lugar:** las pantallas
usan las del kit y no tienen copias propias.

Cómo se arma una pantalla:

1. Una carpeta `desktop/<id>/` y otra `phone/<id>/`, cada una con su `index.html` que carga `common/v3.css`,
   `common/<dispositivo>.css`, `../ready.js`, `common/model.js`, `common/data.js`, `common/art.js`,
   `common/kit.js` y los módulos de la pantalla (`common/modules/`). Las dos usan el mismo módulo.
2. El módulo llama a `V3.screen({ id, drawer, title, perm, needsNet, cases, render })`: el marco, el permiso,
   la falta de conexión, la copia del catálogo, la cinta de obra, el panel «Estados» y los avisos ya vienen.
3. El id está en `desktop/ready.js` y `phone/ready.js`, y el `screenshot.png` en la carpeta.

Solo scripts clásicos (sin módulos de ES), para que se abran con `file://`. El estado sale de la dirección:
`?who=seller`, `?net=sending|off|late`, `?ow=1` (trabaja sin conexión), `?copy=old`,
`?link=none|server|off|waiting|nonet`, `?env=test`, `?notice=new-version|must-update|rejected|something-wrong`,
`?per=today|week|month|year|range` (el período de Negocio), `?case=` (los casos de cada pantalla) y `?cx=` (los
casos que un módulo le suma a una pantalla que no es suya). El panel «Estados» de la maqueta los cambia sin
escribirlos.

| Pieza | En el local | Función del kit |
|---|---|---|
| El marco | El plano, los cajones, el foco, las latas, el gafete | `V3.screen` |
| Ir a otra pantalla | Ir a otro lugar del local | `data-go="<id>"`; con algo elegido, `data-gowith="<id>"` y `data-p`, `data-sup`, `data-list`, `data-id`, `data-case`…, o `V3.go(id, { p, sup, id, case, … })`; del otro lado, `V3.param(k)`. Una pantalla que no está avisa en la consola |
| Lo que viaja al navegar | — | `V3.carry()`: quién entró, la conexión, el vínculo, «Trabajar sin conexión», la copia, el ambiente y el período |
| La hoja | El formulario en la tablilla | `V3.sheet({ title, body, foot, width, icon, onClose })` |
| Preguntar antes | La hoja con «Sí» y «No» | `V3.confirm({ title, text, ok, danger })` |
| El talón con «Deshacer» | El talón con la mecha | `V3.done(texto, deshacer)`; sin deshacer, `V3.note(texto)` |
| La espera | La tuerca y el bulón | `V3.busy(botón, ms, texto)` |
| «Otras cosas» de la pantalla | El cajón de abajo | `V3.cajon(grupos)` |
| «Otras cosas» de un renglón | La esquina doblada | `V3.flipRow(frente, acciones, o)`; una ficha entera, `V3.flipCard({ front, actions })` |
| Más y menos | Dos teclas de goma | `V3.stepper({ value, min, max, unit, sm })` |
| Lo hecho, lo que hay que mirar, lo anulado | El sello grande | `V3.bigStamp(texto, "green"|"amber"|"red", "sm"|"lg")` |
| Un importe que no se puede ver | La cinta de papel encima | `V3.taped(grande)` |
| Lo que llega o se manda | El sobre | `V3.art.envelope({ tone, stamp, label })` |
| El período de Negocio | La perilla de la radio | `V3.dial(paradas)`, `V3.wireDial(raíz, paradas, alElegir)`, `V3.period.id()` y `.set()` (vale para Resumen y todas las pestañas), `V3.rangeSheet` |
| Una fecha | La hoja del almanaque | `V3.calendar(número, día, mes, chica)` |
| «¿De dónde sale?» | La tira de la sumadora | `V3.addingTape(renglones)`, `V3.explain(título, renglones, nota)` |
| Un total grande | El visor verde de la registradora | `V3.vfd(rótulo, importe, abajo)` |
| Sin permiso | La puerta con candado | `perm` en `V3.screen` o `V3.noPermission(main, permiso, título, { what, desc })`; perderlo mientras se usa, `V3.lostPermission(main, o)` (la mecha se detiene mientras se lee) |
| Avisar | La carta al buzón | `V3.avisar()`; un aviso nuevo, `V3.openNewTicket(o)` (con «Algo anda mal» y «Quiero una mejora») |
| La foto desde el celular | La soga con broches / la cámara | `V3.photoRequest({ for, photo, onPhoto })` |
| Vincular | El código para leer | `V3.linkQR()`, `V3.readCode()`; «Desvincular» y «Desconectar» en el detalle de las latas |
| El lector | La pistola | `V3.scanner({ continuous, onRead })` |
| ↑ ↓ y Enter | El resaltador | `V3.markList(contenedor, selector, o)` |
| La letra de una acción | La chapita | `data-key="X"` en el botón: Alt + X lo toca (por la tecla física, también con números) |
| Una foto de producto | La polaroid, o la caja vacía si no tiene | `D.thumb(producto)` |
| Las personas, los roles | El gafete, el llavero | `V3.gafete(persona)`, `V3.roleTag(rol)`, `V3.STAFF`, `V3.ROLE_INFO` |
| Las categorías de gastos | — | `V3.EXPENSE_CATS`: una sola lista de diez (Sueldos, Alquiler, Servicios, Impuestos, Flete, Mantenimiento, Limpieza, Librería, Comida y Otros), la misma en la Caja, en Gastos y en Administración |
| «Sin mandar» y «En revisión» | La etiqueta colgante gris y la ámbar | `.tag.gray`, `.tag.amber` |
| Un ícono | El trazo | `V3.icon(nombre)`; si falta, lo dice en la consola |

## Las pantallas: qué mirar

Una por lugar del local; el inventario completo, con dónde vive cada una, en [`screens.md`](screens.md).

- **Vender (`sale`, `charge`):** el mostrador con el anotador, el ticket que sale de la impresora y la tecla
  grande «Cobrar». «Cobrar cuenta», «Cliente nuevo» (alta rápida) y «Tomar un pedido» abren lo mismo que en
  Clientes y en Pedidos. Cobrar: los medios de pago son objetos que se ponen en la bandeja; al cobrar, todo cae
  al cajón.
- **Después de vender (`today-sales`, `quotes`, `customer-orders`, `send-invoice`):** el cordel de tickets con
  el almanaque de taco; cambiar o devolver es una balanza de dos platos; el corcho de los presupuestos; el
  estante de bolsas de encargos, que dicen cómo están sin leer.
- **Clientes (`customers`, `customer`, `to-remember`):** el fichero rotativo con las letras; la libreta de tapa
  dura con el índice troquelado (Alt + D, U, F, P, O y C); los papelitos al lado del teléfono, más rojos cuanto
  más atrasados.
- **Caja (`cash-register`, `close-register`, `register-closings`):** el cajón de la registradora y el rollo.
  Cerrar es girar la llave por sus posiciones; lo esperado está en un sobre cerrado hasta que se cuenta. La
  comparación con el posnet dice «coincide», «revisá» (hasta el tope de la caja) o «no coincide» (pasa el tope y
  va a Anomalías). **El ajuste es una hoja que se abre encima**, desde la caja y desde un cierre.
- **Catálogo (`products`, `duplicates`, `free-items`, `price-lists`, `price-list-review`, `supplier`,
  `own-list`):** el fichero y la etiqueta grande con la perilla del margen; en la etiqueta, «Hay N», «Sacar N»
  y la historia del stock (las mismas hojas que en Stock); «Armar un combo» es una caja de cartón donde se
  ponen los componentes. Duplicados es el juego de las diferencias; las listas llegan en sobres por la ranura
  de la puerta.
- **Depósito (`stock`, `faulty`, `to-buy`, `purchase-orders`, `receive`, `counts`, `sectors`, `count`):**
  los estantes por pasillo (con «Todo el depósito», agrupados por sector y alfabético adentro, «Sin sector» al
  final); el rincón de los reclamos; los talonarios de pedido; el portón de carga; el plano del local como mapa
  de calor para contar y la planilla en la tablilla con el contador de mano.
- **Negocio (`overview`, `business-sales`, `business-purchases`, `inventory`, `expenses`, `accountant`,
  `suppliers-debt`, `not-sold`):** la perilla del período es una sola: lo que se elige en Resumen vale en
  todas las pestañas, y cada número de Resumen lleva a la suya. Los gastos son boletas en la soga y sobres por
  categoría; el contador, doce sobres; lo que no se vendió, el cuaderno de faltas con palotes (Alt + C, Alt + 5
  a 8 para los motivos y Alt + P para el período).
- **La trastienda (`users`, `roles`, `audit-log`, `audit-tape`, `device-settings`, `tickets`, `administration`,
  `anomalies`, `processes`):** el tarjetero del reloj de fichar; los llaveros (en el celular, «Guardar rol» es la
  acción principal y «Duplicar» y «Borrar» están en «Otras cosas»); el libro de actas y el rollo de pianola; el
  tablero eléctrico; el buzón; el cuaderno de la casa y la repisa de Administración; las bandejas de
  Anomalías (Alt + M); los procesos como juegos de mesa (en el editor, Alt + P, D, B y U).
- **Las muestras del marco (`app-frame`, `app-notices`, `app-no-permission`, `device-link-indicator`):** el
  pizarrón que enseña a moverse, la vidriera de los avisos, la puerta con candado y las latas en grande.

## La entrada

Una propuesta para que Carlos la mire (`desktop/sign-in/`, `phone/sign-in/`, módulo `sign-in.js`); mientras no
la elija, la entrada aprobada sigue siendo `sign-in/adapted/`.

**La analogía: la persiana del local.** Antes de entrar, la ferretería está cerrada: la vereda de baldosas, el
cartel enlozado y la persiana baja con el candado puesto. Entrar es abrir el candado; abierto, la persiana sube y
adentro está el mostrador. Es la misma persiana que baja cuando hay que actualizar, y la que baja encima del
trabajo cuando vence la sesión (01 · R3.4): al volver a entrar, sube y todo sigue donde estaba.

- **La computadora, a la mañana.** En la persiana, pegada con cinta, la calcomanía con el código (como el QR de
  pago de cualquier mostrador) y debajo una **mecha** que se consume en 60 segundos: cuando se termina, la
  calcomanía se arranca y aparece otra (R2.5). Al lado, un cartón escrito a mano con los dos pasos. El candado
  tiene cerradura, porque la computadora no tiene huella: tocarlo dice que se abre con el celular. A la derecha,
  la chapa de bronce «¿Sin el celular?» con el botón de Google, tal cual lo dibuja Google; a la izquierda, la
  vidriera con lo que hace Ferrebress y el cuadernito «Ver el manual» (Alt + M). Arriba, la chapa con el número
  de la casa dice «Esta computadora» y el foco, si llega al servidor.
- **El celular, de noche** (R7.1 lo pide oscuro): la misma fachada bajo un farol, con los textos de R7.1 pintados
  en la persiana. **El candado es la huella** (tiene la huella grabada en lugar de la cerradura); el visor azul
  abre la cámara para leer el código de la computadora.
- **La luz es la conexión:** las galponeras del cartel (el farol en el celular) se apagan sin conexión, y en la
  computadora un cartel colgado «Sin conexión» tapa el código.
- **Los avisos son papeles pegados**: rojo, la cuenta no autorizada; ámbar, la sesión vencida o cerrada; verde,
  la huella sin conexión. Los intentos de más, el reloj de cartón «Vuelvo en…», con la aguja que baja.
- **Google cargando** (R2.1) es la espera de esta versión: una varilla roscada con una tuerca que la recorre;
  cuando Google llega, la tuerca termina, la varilla se completa y el botón crece desde ella.
- **Entrando:** el candado se abre y cae, la persiana sube un poco (por abajo ya se ve el mostrador) y queda
  colgado un papel con cómo entra, el camino (Google, la huella o el celular → el candado → el local) y los dos
  pasos. Abierta la sesión, **la persiana sube del todo y se entra caminando**: la fachada se agranda hacia la
  puerta y se desvanece, y queda Vender (`../sale/`). En el celular, la primera vez con Google, la hoja «¿Entrar
  con la huella la próxima vez?» aparece ya sobre Vender (R2.2).
- **Para mirar:** el panel «Estados» (arriba a la izquierda en la computadora) tiene todos los casos, la conexión,
  «Trabajar sin conexión», los momentos de Google y la cinta de obra; «El celular lee el código» prueba el camino
  de la computadora, y en los casos de Entrando, «Abrir la sesión» levanta la persiana.

## Lo que en la documentación frena el diseño

Carlos resolvió todos los puntos que esta versión le planteó. No queda ninguno pendiente.
