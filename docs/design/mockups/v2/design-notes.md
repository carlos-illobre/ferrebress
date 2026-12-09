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
anterior un gris `#A0A0A0`; la paleta pasó el validador (daltonismo, contraste). 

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

**Botones.** Un solo botón azul por pantalla: la acción principal. En una lista con una acción por renglón
(Para comprar en el celular), azul solo el primero; los demás, normales.

**El marco de la computadora (1366 × 768).** Una «L» azul noche: la barra de arriba (el menú que se
achica, la marca, dónde estoy, el chip del vínculo, el chip de la conexión, «Avisar» y la persona) y,
pegado a ella, el menú de la izquierda con las seis partes. La parte elegida es una placa blanca con el
ícono lleno. Adentro, sobre el gris, la pantalla: un encabezado con su ícono, el título, una línea que
dice para qué sirve y, a la derecha, sus acciones y el «…»; debajo, las pestañas; y el trabajo en
tarjetas blancas.

**El marco del celular (390 × 844).** Sin cabecera de marca: arriba el título grande (26 px) con sus
botones, los chips del vínculo y de la conexión (la conexión, solo cuando no está todo enviado), las
pestañas en pastillas, el trabajo en el medio, el «dock» con lo que se usa todo el tiempo al alcance del
pulgar y el menú de abajo con cinco partes. Vender tiene cinco pestañas: Vender, Ventas del día,
Presupuestos, Pedidos de clientes y Caja; los cierres están dentro de Caja (el botón del reloj y el «…»).
Los textos, mínimos.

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
- **Cuando no entran:** se dejan a la vista las que entran enteras, en su orden (ninguna se achica ni se
  corta), y la última es «Más ⌄», que abre la lista de las que faltan. Si la abierta es una de esas, «Más»
  toma su nombre y su ícono lleno y se pinta elegida; si el nombre es largo, se corta con «…» y el nombre
  entero queda en el globo. Vale igual en los dos dispositivos (00 · R1.11).
- **El número de «Más»** suma solo lo escondido que pide algo (anomalías, duplicados, facturas
  vencidas). Mejoras y errores muestra su número en su pestaña, pero no se suma. Cuando «Más» lleva el
  nombre de la abierta, el número va separado por una raya fina: es de las otras, no de la abierta.
  Se mide con el número puesto: si no entra, una pestaña más pasa a «Más».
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

El kit no se cambia desde una pantalla: si falta algo, se suma al kit y se anota acá. Ninguna pantalla ni
ningún módulo trae sus propios íconos, permisos o piezas.

- **Archivos.** `common/v2.css` (lo común y las piezas), `desktop.css` y `phone.css` (los marcos y el
  tamaño de las piezas en cada uno), `icons.js` (todos los íconos), `data.js` (los datos de ejemplo:
  catálogo, proveedores, clientes, personas, ventas, números del negocio, conteos, medios de pago, la
  letra para contar), `kit.js` (`window.FB2`) y `common/modules/` (la lógica que comparten las dos
  versiones de una pantalla, o varias pantallas).
- **Una pantalla.** `desktop/<id>/index.html` y `phone/<id>/index.html` cargan `v2.css`, el css del
  dispositivo, `icons.js`, `data.js`, `../ready.js`, `kit.js`, los módulos que use y su propio js y css.
  El js llama a `FB2.screen({ id, part, tab, title, sub, icon, perm, cases, dots, onKey, back, bare,
  render })`: arma el marco, las pestañas de la parte, el «…» de la pantalla, el panel Estados y, sin el
  permiso, el «sin permiso». `back` pone «← volver» en el encabezado (la computadora) o la flecha (el
  celular); `bare` saca el marco (la cinta de Quién hizo qué). `render(f)` recibe `f.page`, `f.actions`,
  `f.aside` (el costado de las pestañas, en la computadora) y `f.dock` (en el celular, con `dock: true`).
- **Permisos.** La lista entera de 02 · R7.1, con sus nombres exactos, está en `kit.js`
  (`FB2.PERMS`: los grupos, lo que incluye cada uno, lo de Superadministrador y los roles de ejemplo).
  Se pregunta con `FB2.can("Ver costos")` o `FB2.can(["Uno", "Otro"])` (alcanza con uno). Un nombre que no
  está en la lista avisa en la consola. El menú y las pestañas se arman solos con los permisos: quien no
  puede nada en una pestaña no la ve.
- **El rol Vendedor de la maqueta** tiene Vender, Vender en cuenta corriente, Registrar devoluciones,
  Cobrar cuentas corrientes, Cerrar la caja, Mover dinero de la caja, Contar stock, Recibir mercadería y
  Ver procesos. No tiene «Ver clientes»: de un cliente ve el nombre, el teléfono y el saldo.
- **Navegar.** `data-go="<id>"` lleva a `../<id>/index.html` (con `data-go-params` para lo que se abre
  adentro, por ejemplo `?p=<producto>` en Productos); si esa pantalla no está en `ready.js`, un aviso dice
  que todavía no está hecha.
- **Estados.** Por la dirección: `who` (admin o seller), `net` (on, sending, off, late), `ow=1` (trabajar
  sin conexión), `link`, `notice`, `env=test`, `motion=reduce` y `case` (los casos de cada pantalla). El
  panel Estados los cambia.
- **Teclado.** `data-key="E"` en un botón le da su letra; `data-row` en un renglón lo hace recorrible con
  ↑ ↓; `data-dots="row|card|page"` marca qué «…» abre Alt + .; `data-net` lo apaga sin conexión
  (`data-net="work"`: sigue andando con «Trabajar sin conexión»).
- **Íconos.** Todos en `icons.js` (Fluent UI System Icons, 20 px, contorno y lleno). `FB2.icon("x")` con
  un nombre que no está avisa en la consola.
- **Piezas de comportamiento.** `FB2.toast`, `sheet` (con `setTitle`, el título que cambia de costado),
  `dialog`, `confirm`, `menu`, `flyout`, `busy`, `noPermission`, `scanner` (con «Uno por vez» y «Contar
  escaneando»), `photoRequest` (sin celular vinculado, la foto se elige como archivo), `newTicket`
  (abre el aviso completo de `new-ticket.js`), `somethingWrong`, `linkDetail`, `pendingDetail`,
  `personMenu`, `fitTabs`, `money`, `qty`.
- **Piezas de forma** (en `v2.css`, con su tamaño de celular en `phone.css`):
  - el control segmentado `.seg` (`.full` a todo el ancho, `.grid` en varias filas): elegir uno entre
    pocos (el período, la vista, el modo del escáner);
  - los chips de filtro `.fchips` / `.fchip` con su número `.n` (`.fchips.inset` dentro de una tarjeta);
  - las tarjetas de números `.kpis` / `.kpi` (`.kpi-l` rótulo, `.kpi-v` número, `.kpi-s` debajo); si son
    botones, filtran la lista y muestran «Filtrando»;
  - el contador `.stepper` con − y +;
  - los pasos `.steps` / `.step` (con `.n`) y las partes numeradas `.nsteps` / `.nstep` (`.nstep-n`);
  - dato y valor `.kv`, en los dos dispositivos;
  - el aviso neutro `.msgbar.neutral`, el importe tapado `.masked` (con candado), la letra para contar
    `.abc-letter`;
  - la nota que enseña `.coach` (solo computadora) y el estado vacío `.empty`.
- **Módulos.** `sale-model.js`, `charge.js` (`FB2.openCharge`), `send-invoice.js`, `chart.js`,
  `business.js` y `business-tabs.js` (las pestañas de Negocio, con las barritas de parte en las tablas),
  `count-model.js`, `deposit.js`, `stock-adjust.js` (`FB2.openStockAdjust`: «Hay N» y «Sacar N»),
  `merge-products.js`, `unmerge-product.js`, `product-history.js`, `photo-search.js`, `lists-data.js`,
  `reader-chat.js`, `upload-price-list.js`, `cash.js`, `customer-file.js`, `customer-sheets.js`,
  `sales-records.js`, `return-exchange.js`, `people.js`, `roles-model.js`, `users-actions.js`,
  `settings-a.js`, `tickets-a.js`, `new-ticket.js`, `admin.js`, `admin-settings.js`, `anomaly-detail.js`,
  `process-flow.js` y `app-showcase.js` (las cuatro pantallas del marco).
- **Capturas.** Una `screenshot.png` en cada carpeta, a 1366 × 768 y 390 × 844; la del kit, en
  `common/screenshot.png`.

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

## El resto de las pantallas: qué conviene mirar

- **El marco** (`app-frame`, `app-notices`, `app-no-permission`, `device-link-indicator`). Son pantallas de
  muestra: en la aplicación no existen solas, el marco las pone en todas. En la computadora explican cada
  parte y la dejan probar; en el celular, una lista corta. Los avisos, con su texto largo y su texto
  corto lado a lado.
- **Las pestañas en todas las pantallas.** Las de Negocio (nueve) y las de Más son las que más prueban el
  «Más»: conviene mirar Negocio → Clientes, Lo que no se vendió y Proveedores en el celular, donde la
  abierta va adentro de «Más».
- **Vender en el celular.** Cinco pestañas con Caja; la cámara para buscar con una foto, al lado de la
  búsqueda. Lo mismo en Productos.
- **Productos.** Abre directo un producto con `?p=<id>`. La ficha tiene «Hay N», «Sacar N», la historia
  del stock, «Unir con…», «Historia», «Separar» y la letra para contar (A, B o C, sale de lo que se
  vende, con su explicación).
- **Stock (computadora).** Al elegir un producto, su ficha se abre al costado.
- **Recibir mercadería.** El botón final dice cuánto suma a la deuda («Recibir · suma $ X a la deuda»);
  la foto del comprobante se saca con el celular o se elige como archivo.
- **Negocio.** Con solo «Cargar gastos», Gastos no muestra el período: dice «este mes». Para el contador,
  los últimos doce meses, el actual «en curso». Proveedores lo ven todos; sin «Ver la deuda con
  proveedores», los importes van tapados.
- **Procesos.** Cada rol tiene siempre el mismo color.
- **Usuarios y Configuración.** La tarjeta propia lleva a Configuración, donde están tus sesiones y tus
  huellas. En el celular, «Se me perdió · corta 3»; las computadoras que entraron con el código de este
  celular van debajo de «Este celular», cada una con «Cerrar». Cada rol, con una descripción corta.
- **Clientes como Vendedor.** La ficha muestra solo el nombre, el teléfono y el saldo, con el porqué.

## Lo que en la documentación frena el diseño

Lo que ya resolvió Carlos (la luz y la persona en el marco, las letras de un renglón como una sola, el
«…» agrupado, Cierres dentro de Caja, «Más» en los dos dispositivos, Alt + P para el período,
«Encontrado sin producto» con letra solo cuando se ofrece, «Revisar y cerrar» en el «…» del celular y la
versión corta de los avisos) ya está en la maqueta y salió de esta lista. Queda:

1. **El número de «Más» cuando lleva la pestaña abierta (00 · R1.11).** La regla dice que «Más» toma el
   nombre de la abierta, pero no qué pasa con el número de lo escondido. En la versión 2 va al lado,
   separado por una raya. **Propuesta:** escribirlo así en R1.11, o dejar el número solo en la lista que
   abre «Más».
2. **Buscar con una foto solo en el celular (07 §7).** En la computadora no hay cámara, pero con el
   celular vinculado se podría pedir la foto como en la mercadería. **Propuesta:** que la computadora
   tenga «Buscar con una foto» cuando hay un celular vinculado (usa la misma pieza que la foto de la
   mercadería).
3. **Las pantallas de muestra del marco.** `app-frame`, `app-notices`, `app-no-permission` y
   `device-link-indicator` no existen en la aplicación: el marco pone todo eso en cada pantalla. Sirven
   para mirarlo junto. **Propuesta:** dejarlas solo en la maqueta, sin regla.

## Licencias

Open Sans: SIL Open Font License 1.1 (`common/fonts/OFL.txt`). Íconos: Fluent UI System Icons
(Microsoft), MIT, todos en `common/icons.js`. Las
fotos de productos son las de la versión 1. Las personas y los clientes de los datos son ficticios.
