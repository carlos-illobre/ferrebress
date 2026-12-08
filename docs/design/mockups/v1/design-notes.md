# Versión 1 · Notas de diseño

La versión 1 es la clásica: una aplicación de escritorio de mostrador, ordenada, que sigue el
análisis al pie de la letra y que se usa entera con el teclado. Toma el lenguaje visual
«Mostrador» (paleta, letra Manrope, íconos Lucide) y lo arma en un kit propio, en `common/`.

**Para quien hace otra pantalla de esta versión:** usá el kit tal cual y no lo cambies. Si te falta
una pieza, armala en el CSS de tu pantalla con los tokens del kit y anotala abajo, en «Notas por
pantalla», para que la próxima la tome de ahí. El muestrario de todas las piezas está en
`common/index.html` (Alt muestra las teclas; los botones de «Capas» abren cada una).

## 1. Cómo se arma una pantalla

Cada pantalla es `desktop/<id>/index.html` (el id de `screens.md`), abre sola desde el disco y no
pide nada a internet. El esqueleto:

```html
<link rel="stylesheet" href="../../common/v1.css">
<link rel="stylesheet" href="<id>.css">               <!-- solo lo propio -->
<body data-screen="<id>" data-part="<parte>" data-tab="<pestaña>" data-title="<Título>"
      data-perm="<permiso>" data-perm-name="<cómo se llama el permiso>" data-offline="works">
<template id="header-actions"> …botones de la cabecera… </template>
<main id="screen"> …la pantalla… </main>
<script src="../../common/icons.js"></script>
<script src="../../common/stock-adjust.js"></script>   <!-- «Hay N» / «Sacar N» y los sectores -->
<script src="../../common/whatsapp.js"></script>       <!-- Mandar por WhatsApp -->
<script src="../ready.js"></script>
<script src="<id>.js"></script>                        <!-- si hace falta -->
<script src="../../common/frame.js"></script>          <!-- siempre el último -->
```

| Atributo del `body` | Qué hace |
|---|---|
| `data-screen` | El id de la pantalla. |
| `data-part` | La parte del menú que queda marcada: `sell`, `catalog`, `warehouse`, `business`, `more`. |
| `data-tab` | La pestaña marcada (su id); si falta, el id de la pantalla. |
| `data-option` | En Más: la opción (`tickets`, `users`…) cuyas pestañas se muestran. |
| `data-title` | El título grande de la cabecera. Si falta, el nombre de la pestaña. |
| `data-crumb="Clientes\|customers"` | La miga de arriba del título, en pantallas que se abren desde otra (una ficha). |
| `data-perm`, `data-perm-name` | Sin ese permiso, la pantalla se reemplaza por «Sin permiso» (02 · R7.7) y no sale `fb:ready`: el código de la pantalla no corre. Varios separados por coma quieren decir «cualquiera de estos» (`data-perm="countStock,adjustStock"`). El nombre del permiso sale solo del catálogo si falta `data-perm-name`. |
| `data-offline="works"` | La pantalla anda sin conexión (15) y ella misma pone gris lo que no anda. Sin él, sin conexión se ponen grises la pantalla y sus botones, con «Reintentar»; el menú y las pestañas siguen, porque llevan a pantallas que pueden andar (00 · R4.4). |
| `data-frame="none"` | Sin marco (el muestrario). |

El marco (`frame.js`) arma el menú, la cabecera (título + lo de `#header-actions`), las pestañas, y
mete el contenido de `<main id="screen">` en una `section.screen`, que ocupa el resto y no hace
scroll: si tu pantalla necesita scroll, poné `class="scroll"` en `<main id="screen">` o hacé
scroll dentro de una tabla. Al terminar dispara el evento `fb:ready`; el JS de la pantalla que
necesite `FB` arranca ahí.

**La navegación:** cualquier elemento con `data-go="<id>"` lleva a `../<id>/index.html`. Si ese id
no está en `desktop/ready.js`, muestra «todavía no está en esta maqueta». **Al terminar una pantalla,
agregá su id a `ready.js`.** `data-go="sign-in"` va a la entrada (01).

**Los estados de la maqueta:** la lengüeta «Estados», abajo a la derecha, cambia quién entró
(Administrador o Vendedor), la conexión, el vínculo con el celular, los avisos del marco y el
ambiente. Se guarda en `sessionStorage` y se puede pedir por la dirección:
`?persona=seller&conn=offline&link=none&notice=new-version&env=test`. Cada pantalla suma los suyos
con `FB.addState({id, label, options: [[valor, texto]…], value, onChange})`, normalmente
reescribiendo un parámetro de la dirección (Vender usa `?sale=`, `?client=`, `?hours=`).

**Los datos:** inventados y creíbles, de una ferretería de barrio argentina. Las personas de la
maqueta son Lucía Ferreyra (Administrador) y Tomás Rivas (Vendedor); los clientes, los de
`desktop/sale/sale.js`. Teléfonos con el formato `11 5555-01xx`, CUIT que no existen
(`30-11111111-8`), nada real. Los importes suman.

## 2. El sistema

**Paleta** (tokens de `v1.css`, no se escriben colores sueltos):

| Token | Para qué |
|---|---|
| `--background`, `--sunken`, `--sunken-2`, `--surface`, `--surface-hover` | Fondo de la aplicación, zonas hundidas (botones suaves, campos de solo lectura), tarjetas. |
| `--border`, `--border-strong` | Bordes de tarjetas; bordes de campos y botones. |
| `--ink`, `--text-2`, `--text-3` | Texto principal, secundario, de relleno. |
| `--pine` (+ `-2`, `-soft`, `-text`) | La marca: menú activo, marca del teclado, botón oscuro, selección. |
| `--action` (+ `-strong`, `-soft`, `-text`) | **Una sola acción principal por pantalla** (Cobrar, Guardar). También los descuentos. |
| `--success`, `--urgent`, `--error` (+ `-soft`, `-text`) | Bien, atención, error. Siempre con texto, nunca solo color. |
| `--cash`, `--card`, `--transfer`, `--account`, `--credit-balance` | Los medios de pago, iguales en toda la aplicación. |

**Letra:** Manrope, en el kit. Clases: `t-total` (44, el total de la venta), `t-number` (28, un
número destacado), `t-title` (26, título de pantalla), `t-section` (18), `t-row` (15 negrita, el
nombre en una fila), `t-body` (15), `t-detail` (14 gris), `t-label` (14, rótulo). Números con
`.num` (cifras tabulares). Importes con `FB.money(n)` → «$ 45.500» y cantidades con
`FB.qty(n, "kg")` → «0,35 kg» (00 · R8.2 y R8.3).

**Íconos:** Lucide, en `common/icons.js`, sin internet. `<i class="icon" data-icon="search"></i>`
(20 px; `icon-s` 16, `icon-l` 24, `icon-xl` 32) o `FB.icon("search", "icon-s")` en JS. La lista
está en `window.ICONS`; uno que falte se agrega al kit, no a la pantalla.

**Fotos:** `common/photos/*.webp` (martillo, mecha, tarugos, clavos, pintura, cinta, pinza, llave
combinada, puntas, tornillos, lámpara), dentro de `.thumb`.

**Espacios y formas:** `--s1` a `--s12` (4 a 48 px); radios `--radius-sm` 8, `--radius` 12
(campos, botones), `--radius-card` 16, `--radius-sheet` 20 (diálogos); sombras `--shadow-1` (lo
apoyado), `--shadow-2` (lo levantado), `--shadow-3` (lo que flota).

**Movimiento:** solo `transform` y `opacity`, con `--ease` y `--time-micro` 120 ms (botones),
`--time` 200 ms (menús), `--time-nav` 320 ms (diálogos, pantallas). Lo que entra sube 16 px y
aparece; lo que sale se va más rápido que lo que entra. Clases: `.enter-row` (fila nueva),
`.flash-ok`, `.leave-row` (fila que se va), `.roll-up` / `.roll-down` (un número que cambia),
`.fade-in`. Con «reducir movimiento» todo queda en un fundido corto.

## 3. El marco (00 · R1)

- **Menú a la izquierda, 232 px:** logo, las seis partes (Vender, Caja, Catálogo, Depósito,
  Negocio, Más) con el número de lo que hay para mirar (R1.9; Vender no lleva número). Caja tiene
  las pestañas Caja y Cierres, y ya no está en Negocio (R1.1), y abajo el vínculo con el celular, la luz de
  conexión y la persona. **El permiso va por pestaña**, no por parte: una parte aparece si la
  persona puede abrir alguna de sus pestañas u opciones (R1.8), y al tocarla va a la primera que
  puede abrir. Lo que la regla deja ver a cualquiera con sesión no lleva permiso: Stock y Fallados
  (09 · R1.2, R6.3), Productos y Listas (07 · R14.5, 08 · R1.3), Clientes (13 · R1.3), Proveedores
  sin la deuda (11 · pantalla 7), Mis avisos (12 · R1.2), Configuración (04 · R1.1) y Administración
  (06 · R1.2). Conteos pide `countStock` o `adjustStock` (16 · R1.3); Caja, cualquiera de sus cuatro
  permisos (14 · R1.3); las pestañas de Negocio, lo de 14 · R9.3; Quién hizo qué, `viewAudit` (05 · R3.1).
- **Los números del menú** (R1.9) salen de una sola tabla del kit, con el permiso que hace falta
  para verlos, y coinciden con lo que muestra cada pantalla: Stock 12 (bajo el mínimo), Duplicados 6,
  Proveedores 2 (vencidas), Administración 9 (anomalías abiertas), Mis avisos 2, Todos 4, Errores
  sin aviso 5. La parte suma los de sus pestañas que la persona ve. Una pantalla que cambia el
  número lo avisa con `FB.setCount(id, n)` (lo hacen Anomalías y Duplicados) y lo lee con
  `FB.count(id)`.
- **Minimizado, 64 px:** solo íconos, con el nombre al pasar el mouse (R1.6). Se recuerda.
- **Cabecera:** título y, a la derecha, los botones de la pantalla (máximo tres; el principal, si
  va arriba, `btn-dark`). Debajo, **las pestañas** de la parte, con una tinta que se desliza.
- **Más** abre un menú flotante con sus opciones y «Pronto» en lo que falta (Manual).
- **La persona** abre «Avisar» y «Salir». Salir con cosas sin mandar avisa antes (15 · 8).
- **Luz de conexión** (verde, enviando, sin conexión, roja) y su detalle de lo pendiente;
  **vínculo** (Directo, Por el servidor, Desconectado, Esperando, Sin vincular) y su detalle.
- **Avisos del marco:** versión nueva (tostada), «Hay que actualizar» (bloqueo), «Algo salió mal»
  (diálogo con código), algo rechazado sin conexión (15 · 9), ambiente de prueba (marco magenta).

## 4. El teclado (00 · R2)

- **Alt + letra** aprieta el botón que la tiene. Se declara con `data-key="X"` en el botón o el
  campo; el kit pone la tecla al lado y **solo se ve mientras Alt está apretado**. Dentro de un
  diálogo, valen las letras del diálogo. **No hay teclas de función** (R2.8).
- **Como mucho ocho letras fijas por pantalla** (R2.8, E12b), las que dice el «Teclado» de cada
  pantalla en `screens.md` de su capítulo. Se declaran en el `<body>`: `data-keys="C,E,A,P,Q,D,L,S"`
  (o `"R:Reproducir"` para dar la letra solo al botón que empieza con ese texto). El kit le saca la
  letra a todo `data-key` de la pantalla que no está en la lista (no a los diálogos, hojas, menús ni
  al menú de la izquierda) y lo deja como opción del «…». Así una pantalla puede seguir poniendo
  `data-key` y el tope lo controla el kit.
- **El «…» (R2.14, R2.15)** es una pieza del kit: `FB.dots(ancla, [{label, icon, key, fn,
  disabled, danger}], {title})` abre un menú con la primera opción marcada, ↑ ↓, Enter y Esc, y una
  letra sola por opción. **Alt + .** abre el que corresponde: el del renglón marcado (su botón
  «Más…» o, si no tiene, sus botones), si no el de la ficha que se ve (`data-dots-card`; con
  `data-dots-rows`, la ficha gana también sobre el renglón marcado: la lista con la ficha al lado),
  y si no el de la pantalla, que el kit pone solo en la cabecera cuando hay algo que va ahí. Con Alt
  apretado, el «…» que abriría muestra un «.». Una pantalla suma opciones con
  `FB.screenDots(fn)` o `FB.cardDots(ficha, fn)` (van al final, debajo de lo de la pantalla) y avisa
  que cambió con `FB.refreshDots()`.
- **Letras:** la primera del verbo si se puede (Cobrar C, Descuento D). Los números quedan para
  listas y opciones (1–5). No uses `I` ni `P` en la cabecera de una pantalla si no hace falta:
  confunden con el menú. En el menú: V J C D N M las partes (J es Caja), I minimizar, E el vínculo, L la luz,
  P la persona; **Alt 0** pasa al menú y ahí las letras van sin Alt (R2.13).
- **La marca** (`.is-marked`, contorno pino): ↑ ↓ recorren la lista activa, Enter abre, ← → pasan
  entre menú, pestañas y pantalla, Esc cierra lo de arriba o saca la marca. Con el mouse, la marca
  se esconde.
- **Una lista navegable:** filas con `data-row` y `FB.list(contenedor, {rows: "[data-row]",
  onEnter: fn, input: cajaDeBusqueda})`. Con `input`, ↑ ↓ funcionan con el cursor en esa caja.
- **Teclas que no son de botones** (Enter, Esc, ↑↓) se muestran fijas con `<span class="hint">`.
- Si la pantalla necesita interceptar teclas: `FB.onKey = function (e) { …; return true; }`
  (devolver `true` las consume). Va antes que la marca y después de Alt. **Alt + ↑ ↓ ← → también
  llegan a `FB.onKey`** (para subir o bajar un renglón, por ejemplo); si no las consume, no pasa nada.

## 5. Las piezas

| Pieza | Marcado / llamada | Cuándo |
|---|---|---|
| Botón | `.btn` + `.btn-primary` (la acción principal, una), `.btn-dark` (principal de la cabecera), `.btn-soft`, `.btn-plain` (cancelar, volver), `.btn-danger`, `.btn-icon`; tamaños `.sm`, `.lg`, `.block` | Siempre con verbo («Guardar presupuesto», no «Aceptar»). |
| Espera | `FB.busy(boton, ms, "Qué se hace…", listo)` | Nada antes de 300 ms; marca en el botón; pasado 1 s, el texto (00 · R7). |
| Enlace | `a.link` | Ir a otra pantalla dentro de un texto. |
| Pastilla | `.pill` + `.success` `.urgent` `.error` `.pine` `.action` `.outline`, `.lg` | Estados (Emitida, Pendiente, Rechazada), marcas («Hay 3 un.»). Con ícono si es estado. |
| Número de pendientes | `.count`, `.count.strong` | Al lado de una parte, pestaña o botón. |
| «Pronto» | `.soon` | Lo que todavía no está. |
| Punto | `.dot` + `.success` `.urgent` `.error` `.off`, `.live` (late) | Luces de estado. |
| Filtros | `.chips` > `.chip` (`.is-selected`, `.n` para el número) | Filtrar una lista. |
| Selector corto | `.segmented` > `button.is-selected` | Dos a cuatro opciones excluyentes (Hoy/Semana/Mes). |
| Campo | `.field` > `label` (`.optional`), `.input` / `.select` / `.textarea`, `.help`, `.error-text` | El error dice qué va, con ejemplo. `.is-invalid` en el campo. |
| Campo con prefijo | `.input-group` > `.affix` + `.input` (`.num` alinea a la derecha) | Importes («$»), porcentajes, teléfono. |
| Tilde, opción, llave | `label.check` > `input[type=checkbox\|radio]`; `.switch.is-on` | — |
| Cantidad | `.qty` > `button` − / `input` / `.unit` / `button` + | Cantidades con unidad. |
| Buscador | `label.search` (`.lg`) > ícono + `input` + `.hint` | La caja principal de una lista. |
| Tarjeta | `.card` (`.raised`) > `.card-head` + `.card-body` | Agrupar. No anidar tarjetas. |
| Datos de una ficha | `dl.facts` > `dt` / `dd` | Rótulo y valor. |
| Resumen (KPI) | `.stats` > `.stat` (+ `.success` `.urgent` `.error`, `.is-selected`) > `.ico` + `.label` + `.value` | Arriba de una lista; tocarlo filtra. |
| Foto chica, avatar | `.thumb` (`.sm`, `.lg`) > `img`; `.avatar` (`.pine`) | En filas y fichas. |
| Medidor | `.meter > b` (ancho en %) | Avance, uso. |
| Tabla | `.table-wrap > table.table`; `th.r` / `td.r` alinea números; `tr[data-row]` para la marca; `tr.is-open` la fila abierta | Toda lista con columnas. |
| Aviso en el lugar | `.notice` + `.info` `.urgent` `.error` `.success`; `.inline` chico; `.actions` adentro | Lo que hay que saber ahí, con la acción que lo resuelve. |
| La cuenta de un número | `span.explain` + `FB.explain(ancla, {title, lines: [[rótulo, valor]…], total: [rótulo, valor], note})` | Todo número calculado se puede tocar y explica su cuenta (00 · R8.1). |
| Vacío | `.empty` > `.badge` (ícono) + `.t-section` + `p` + botón | Qué hacer para que haya algo. |
| Cargando | `.skeleton` (con alto y ancho), `.progress-note` con `.spinner` | — |
| Sin permiso | Automático con `data-perm`; o `FB.noPermission(contenedor, {screen, permission, purpose})` | 02 · R7.7. |
| Diálogo | `FB.dialog({title, subtitle, icon, tone, body, foot, size: "sm"\|"lg"\|"xl", focus, onClose, dismissable})` → `{el, body, close}` | Decidir o cargar algo chico. Pie: `.spacer`, cancelar a la izquierda de la acción, la acción a la derecha. `data-close` cierra. |
| Hoja lateral | `FB.drawer({title, subtitle, body, foot, onClose})` | El detalle sin perder la lista (una ficha, una historia). |
| Menú flotante | `FB.popover(ancla, html, {side, alignRight, width, menuKeys, onClose})`; adentro `.menu-list` > `.menu-item` (`.danger`, `.is-disabled`), `.menu-sep` | Más acciones de una fila; con `menuKeys` las letras van sin Alt (`data-menu-key`). |
| Tostada | `FB.toast(texto, {ok, undo: fn, action: {label, key, fn}, icon, ms})` | Lo que pasó. Lo que se puede deshacer, con «Deshacer» (Alt H) en vez de preguntar antes. |
| Lector de códigos | `FB.scanner({continuous, onCode(code) → texto \| null, onClose})` | Toda pantalla que lee códigos (03 · 2). |
| Avisar | `FB.newTicket()` | 12 · 2. Ya está en el menú de la persona. |
| Algo salió mal | `FB.somethingWrong()` | 00 · R9.5. |
| Sin conexión | `FB.offline()`; `.offline-banner` (`.amber`, `.red`); `.is-offline-dim` en lo que no anda | Pantallas que andan sin conexión dicen con qué copia trabajan. |
| Hay N / Sacar N | `FB.openStockAdjust(item, "set"\|"take", {onSave, onUndo, onRace, race, fail, only, value})` (`common/stock-adjust.js`) | 09 · 3. El mismo diálogo en Stock, en la ficha del producto y en Anomalías, en la computadora y en el celular: los motivos, la cuenta en vivo, «Deshacer» y el gris sin conexión. Los textos son los del dispositivo (09 · R5.12): largos en la computadora, cortos en el celular; la llamada no cambia. Las clases son `.adj-*`. |
| Mandar por WhatsApp | `FB.openWhatsApp({title, subtitle, icon, what, whatSub, phone, who, message, pdf, pdfLabel, lockPhone, noPhone, note, quiet, onSent, status, notice, blocked, choices, closeLabel, offlineText})` → el diálogo, con `d.unblock(texto, estado)` (`common/whatsapp.js`) | Una sola forma para toda la aplicación, también la factura (10 · R11.10): presupuesto, aviso de pedido, recibo, resumen de cuenta, recordatorio, pedido al proveedor (`lockPhone`), resumen del cierre (`noPhone`) y la factura (`status`, `notice`, `blocked`, `choices`; `unblock` la habilita cuando ARCA la emite). Textos largos en la computadora y cortos en el celular; el mensaje que se manda es el mismo. |
| Sectores | `FB.SECTORS` (y `window.FB_SECTORS` para los datos que se arman antes que el marco) | La única lista de sectores del local: Mostrador, Pasillo 1 · Fijaciones, Pasillo 1 · Granel, Pasillo 2 · Herramientas, Pasillo 2 · Medición, Pinturería, Sanitarios, Electricidad, Depósito del fondo. |
| Baldosa | `.tile` (`.sm`, `.lg`, `.muted`, `.danger`) | Un ícono en un cuadrado de color, al lado de un título. |
| Más piezas chicas | `.pill.sm`; `.avatar.off`, `.avatar.lg`, `.avatar.xs`, `.avatars` (varios encimados); `.btn-danger.strong` (borrar de verdad) | — |
| Hoja ancha | `FB.drawer({…, size: "lg"\|"xl"})` (620 y 780 px) | Un cierre de caja, una historia larga. |
| Íconos | `FB.icon(nombre)`; son 205 en `common/icons.js` | Si falta uno, la consola dice «Falta el ícono»: se suma al kit, no a la pantalla. |
| Permisos | `FB.can("permiso")`, `FB.can("a,b")` o `FB.can(["a","b"])` (cualquiera); `FB.permName(id)`; `FB.PERMISSIONS` | Los ids son los de 02 · R7.1 (`viewCosts`, `adjustStock`, `viewAudit`…). Los nombres viejos que usaron algunas pantallas (`costs`, `users`, `chatAi`…) se traducen solos. `aiKey` y `arcaCert` son solo del Superadministrador: ni el Administrador los tiene. |
| Preferencias | `FB.prefs()` → `{motion, hour}`; `FB.time("14:30")` | Las de Configuración (04) valen en toda la aplicación: sin animaciones pone `body.motion-off`; con la hora de 12, el kit pasa a «2:30 p. m.» toda hora que se escriba en la pantalla (menos en campos y en lo que tenga `data-no-time`). |
| Otros | `FB.money`, `FB.moneyHtml`, `FB.qty`, `FB.esc`, `FB.h(html)`, `FB.$`, `FB.$$`, `FB.can(permiso)`, `FB.person()`, `FB.go(id)`, `FB.on(fn)` (cambio de estado) | — |

**Cobrar y Mandar la factura** son módulos que cualquier pantalla puede cargar:
`../charge/charge.js` (+ `charge.css`) da `FB.openCharge({mode: "sale"|"deposit"|"account",
total, totals, client, title, onCharged})`; `../send-invoice/send-invoice.js` da
`FB.openSendInvoice({sale})`. Ventas del día, Pedidos de clientes y Cobrar una cuenta (13) los usan
en vez de rehacerlos.

**Las personas de la maqueta** (panel «Estados», o `?persona=` en la dirección, que se mantiene al
navegar): `admin` (Lucía Ferreyra, Administrador, todo menos lo del Superadministrador) y `seller`
(Tomás Rivas, Vendedor: vender, a cuenta, ver clientes, cobrar cuentas y trabajar sin conexión).
Con el vendedor se ve qué esconde cada permiso.

**Lo que quedó hecho una sola vez.** Al cerrar la versión se juntaron en el kit las piezas que dos
pantallas habían hecho por su lado: «Hay N / Sacar N» (Stock y la ficha del producto tenían cada una
la suya), Mandar por WhatsApp (Clientes tenía uno; Caja y el pedido al proveedor, otros dos), la
lista de sectores (Vender y Productos usaban códigos de estante que Stock no conocía) y los íconos
que cada bloque sumaba en su carpeta. Quedan parecidas, pero con reglas distintas, y por eso no se
juntaron: el panel de detalle de Administración y el de Clientes (`.split`/`.detail`, cada uno en
su CSS) y la lista de resultados de Vender y la de Stock (`.results`).

## 6. Notas por pantalla

Las de las pantallas de los otros bloques están en `notes/` (`frame-users.md`, `admin-audit.md`,
`business.md`, `catalog-lists.md`, `depot.md`, `sales-customers.md`). Las reglas que no ayudan, de
todos, están juntas en `review.md`.

### `sale` · Vender

- Dos columnas: a la izquierda el buscador (siempre con el cursor), la barra de acciones y los
  renglones; a la derecha, fijo, el cliente, la cuenta (suma, descuentos, redondeo) y **Cobrar**,
  la única acción naranja. Debajo de Cobrar, por qué está apagado o qué hace («Se cobra en
  efectivo de una»). Las cuatro acciones secundarias, suaves, debajo.
- El renglón muestra descripción (dos líneas), marca · código · ubicación, la cantidad con su
  unidad, precio con costo y margen (solo para quien ve costos), el importe exacto y «…» con el
  resto (precio a mano, margen rápido 1–5, IVA, quitar). Las marcas del renglón son pastillas
  debajo (stock bajo, reservado, servicio, a mano, sin precio, discontinuado).
- Después de cobrar, la pantalla queda vacía con el resumen de la última venta y su factura
  (pendiente → emitida) y «Mandar la factura» (R5.10).
- Sin conexión, banda ámbar con de cuándo es la copia, y en rojo pasado el tope de horas.
- Teclas: B buscar, C cobrar, L cliente, I ítem libre, D descuento, T tomar pedido, S espera,
  1 lista de espera, R retomar, N No llevó, G presupuesto, V vaciar, E escanear, F mandar la
  factura, U cobrar la cuenta del cliente; en el renglón marcado A cantidad, P precio a mano,
  M margen, Q quitar.
- Estados: `?sale=built|empty|charged|noprice|resumed`, `?client=rq|oo|gb|lh|js`, `?hours=over`.

### `charge` · Cobrar

- Diálogo grande encima de Vender: a la izquierda el total y su cuenta (con el recargo de cada
  medio y un solo redondeo al final) y la factura (B; A con CUIT y padrón; DNI cuando pasa el
  monto de ARCA); a la derecha los medios (con su color y su letra), los pagos y una banda que
  dice si está todo cubierto o cuánto falta. Enter cobra.
- Efectivo de entrada por todo; elegir otro medio lo reemplaza mientras nadie tocó el importe,
  y si ya se tocó, propone lo que falta (R5.2, R5.3). «Paga con» da el vuelto.
- Un medio que no se puede usar está gris y dice por qué (sin cliente, sin cuenta corriente,
  pasado el límite).
- Estados: `?invoice=dni`, `?race=other` (otra persona la cobró antes).

### `send-invoice` · Mandar la factura

- Es el «Mandar por WhatsApp» del kit (10 · R11.10), no un diálogo propio: la venta con el estado
  de su factura, cuál comprobante (si hay más de uno, la última marcada), el WhatsApp (el del
  cliente, cambiable solo para esta vez), «Abrir WhatsApp» con la vista del mensaje y «Bajar el
  PDF». Pendiente o rechazada: apagado y dice por qué; una pendiente se habilita sola cuando se
  emite.
- Estados: `?inv=emitida|pendiente|rechazada`, `?docs=one|many`.

### Lo que cambió con las reglas que vinieron del celular

- **Recibir mercadería (11 · R5.1, R5.13):** primero la foto («se puede seguir sin foto») y de ahí
  sale el proveedor, con la marca «Salió de la foto»; sin foto, se elige de la lista. Los renglones
  de un producto que viene de a N arrancan en cajas, con − y + por caja y las unidades al lado
  (R5.4); «No llegaron cajas enteras» pasa a unidades y «Cargar en cajas» vuelve. Un renglón del
  pedido puede quedar en 0 (R5.3); uno agregado a mano, no: se quita. «Confirmar» pide al menos una
  cantidad mayor que 0 o un renglón «sin producto» (R5.16), y si no, el panel dice «No hay nada
  para recibir».
- **Pedido al proveedor (R4.3):** lo que viene de a N se carga en cajas, con − y + por caja y debajo
  «X un. · de a N». Lo que llega de «Para comprar» se redondea a cajas enteras y lo avisa
  («Viene de a 10: quedan 10»). Lo que se manda dice «2 cajas de 12 (24 un.)».
- **Anomalías (06 · R9.11):** «Marcar revisada» abre una hoja chica con la nota y «Listo»
  (Ctrl Enter); cerrarla sin «Listo» no la marca. La nota ya no está en el detalle.
- **Duplicados (07 · R11.11):** las «Claude: puede ser» van al final de la cola, detrás de las
  dejadas para después, y ahí «Después» es el botón principal.
- **Cierre de caja (14 · R8.5):** el WhatsApp lleva solo lo contado, la diferencia y el enlace; lo
  demás va en el PDF.

## 7. Reglas que no ayudan al diseño

Los ocho choques entre reglas de `review.md` (F1 y F2, Alt E, una tecla por grupo en
Administración, el salto al subir una lista, el gris sin conexión, el conteo a ciegas, cerrar la
caja sin conexión y quedarse en Duplicados al unir) ya los resolvió Carlos: las reglas los dicen y
la maqueta los muestra. Lo que sigue es lo que quedó de la primera vuelta.

- **«F2 cobra»** (lenguaje visual) **choca con «sin teclas de función»** (00 · R2.8). Se siguió el
  análisis: Cobrar es Alt C y Enter con la caja vacía. Habría que sacar F2 del lenguaje visual.
- **Alt E minimiza el menú** (lenguaje visual) **y Alt E escanea en Vender** (10). Minimizar quedó
  en la letra I del menú (Alt 0, I).
- **Vender tiene más de veinte atajos.** Las letras se acaban y algunas quedan forzadas (U para
  cobrar la cuenta, F para mandar la factura, 1 para la lista de espera). Convendría que el
  análisis fije pocas teclas y deje el resto en el menú «…» del renglón.
- **Negocio tiene diez pestañas.** En 1366 px entran justas y no queda lugar para números largos;
  conviene agruparlas (Caja y Gastos; Ventas, Compras y Lo que no se vendió).
- **Cobrar una cuenta** (13 · 4) y Cobrar (10 · 2) son casi la misma pantalla con reglas
  distintas (sin recargos, con recibo). Acá es un solo diálogo con modo; si el análisis las
  mantiene separadas, van a divergir.
- **El recargo por medio se aplica antes del redondeo** (R5.5 y R3.8), así que el total que se ve en
  Vender cambia al elegir Débito y deja de ser redondo cuando hay servicios (exactos). Es correcto
  pero confunde al cliente: vale la pena preguntarle a Carlos si el recargo debería redondearse
  aparte.
- **La insignia de Vender con la cantidad de renglones** (lenguaje visual) no está en el análisis
  (R1.9 cuenta solo lo que hay para mirar): no se puso.

## El celular

La misma aplicación en un teléfono de 390 × 844, con una mano y sin teclado. Las reglas, los ids
y las personas son los de la computadora; cambian la forma y el largo de los textos (00 · R3.2:
resumidos). Las pantallas están en `phone/<id>/index.html`, con su `screenshot.png` (390 × 844), y
las hechas se anotan en `phone/ready.js` (las 58). Las piezas, a la vista, en `common/phone.html`
(`common/phone-screenshot.png`). Las notas de cada bloque de pantallas, en `notes/phone-*.md`; las
reglas que no ayudan en el celular, juntas, en `review.md` («El celular»).

### El sistema

- **El kit es propio y no carga `v1.css`:** `common/phone.css` (estilos), `common/phone-frame.js`
  (el marco, las capas, el lector, los estados, las piezas) y `common/phone-data.js`.
- **Una sola fuente de datos:** `common/phone-data.js` tiene el catálogo entero (`window.CAT`: los
  proveedores con sus condiciones, las listas, los productos con sus renglones de costo, ofertas,
  dólar, combos y servicios, y la cuenta del precio) y, sobre él, `window.PDATA` (la forma corta que
  usan las pantallas: productos, proveedores, clientes, sectores, códigos, `calc`). Productos,
  Duplicados, las listas y el proveedor leen lo mismo; los proveedores del depósito
  (`phone/stock/depot-data.js`) salen de `CAT` (mismo nombre, teléfono, plazo y vendedor). «Ver la
  ficha» abre el producto que corresponde: `data-go="products" data-query="p=<id>"` (o
  `FB.go(id, how, query)`) lleva a `../products/index.html?p=<id>`. Los colores y las variables tienen los
  mismos nombres y valores que `v1.css`: un cambio de paleta se hace en los dos archivos. Se separó
  para que el celular no se rompa cuando cambia la computadora; al programar, la paleta es una sola.
  Reusa sin cambios `icons.js`, `photos/`, las fuentes, `stock-adjust.js` y `whatsapp.js`; los
  íconos que faltaban van en `phone-frame.js` (`EXTRA_ICONS`).
- **Paleta:** la de «Mostrador». El naranja de acción, una sola vez por pantalla (Cobrar, Listo,
  Revisar y cerrar, Abrir WhatsApp). Lo elegido del menú de abajo va en pino, en una píldora suave
  (lenguaje visual, «Menú de abajo»), para no competir con el naranja de Cobrar. Los medios de pago, con su color fijo.
- **Letra:** Manrope. Cuerpo y renglones a 16 px (los campos también: así el teléfono no agranda la
  página al tocarlos); detalle a 14; título grande de 28 que se achica en la barra al bajar; totales
  de 28 a 40. Números con tabulares, pesos con punto de miles y el «$» pegado con espacio duro.
- **Medidas:** todo lo que se toca tiene 44 px o más; lo principal, 52 a 56. Lo que más se usa vive
  abajo, a mano del pulgar: el buscador, «Escanear» y la acción principal van en la barra de acción,
  arriba del menú.
- **Piezas:** botones (primario, oscuro, suave, plano, peligro, ícono), píldoras, filtros en fila
  que se corre, segmentado, campos con su error en el lugar, cantidad con − y +, buscador con botón
  adentro (la foto), listas con miniatura, tarjetas, avisos, vacío y esqueleto de carga. En los
  campos con «$» o «%» y en el buscador, el contorno del foco es el del recuadro, no el del campo de
  adentro (no se pisan).
- **Piezas que repitieron los bloques, ahora del kit** (todas a la vista en `common/phone.html`):
  - la **barra de abajo con dos botones** o con buscador y botón: `.bar-row` dentro de
    `#action-bar` (los botones `grow` se reparten el ancho; `.btn-icon` queda cuadrado);
  - la **barra de pasos**: numerada, `FB.steps(["El otro", "Cuál queda", "Cómo queda"], i)`, con
    `.step-title` para el título de cada paso; o en segmentos que se llenan,
    `FB.track(n, i, atributos)` (un botón: tocarla abre «Ir a un paso»). `FB.stepIn(el, dir)` hace
    entrar el paso de costado (hacia adelante desde la derecha; hacia atrás, desde la izquierda);
  - **«Elegí de la lista»**: `FB.pickFrom({title, icon, intro, search, items, current, onPick})`, una
    hoja con buscador y «El de ahora» en lo elegido (sectores, proveedores, motivos);
  - la **hoja de una cantidad**: `FB.askQty({title, label, unit, value, parse, calc, label2, onOk})`,
    el número grande con su unidad, el error en el lugar y la cuenta debajo (el mínimo, cerrar un
    fallado);
  - las **opciones con radio**, en tres formas: tarjetas que se tocan (`.opts > .opt`, con
    `.radio`), tarjetas con su radio de verdad (`.choice`) y una lista agrupada
    (`.options > .option`, como los motivos de un retiro);
  - el **menú que reemplaza al select**: `FB.chooseButton({label})` arma el botón con la flecha y
    `FB.choose({title, options, current, onPick})` abre la hoja con «Ahora» en lo elegido (el
    redondeo, el modelo de la IA);
  - la **tarjeta de un número** con sus comparaciones: `FB.kpi({label, icon, value, explain, sub,
    cmp, go, tone, wide})` dentro de `.kpis`, y `FB.compare([[ahora, antes, "1 al 8 nov."], …],
    subirEsBueno)`, que pone la flecha, el porcentaje y el color (verde si mejora, rojo si empeora);
  - la **barra del período**: `FB.periodBar({options, current, against, stamp, fixed})`: Hoy ·
    Semana · Mes · Año · Rango, contra qué se compara y de qué hora son los números;
  - la **tostada con dos botones**: `FB.toast(texto, {undo, action})` (o `actions: [...]`): el texto
    arriba y los dos botones abajo, a lo ancho.
- **Lo que se abre:** la **hoja** sube desde abajo, se cierra arrastrándola, con la X o con el atrás
  del teléfono; es lo que en la computadora es un diálogo (`FB.dialog` y `FB.popover` del kit de la
  computadora caen acá, así `stock-adjust.js` y `whatsapp.js` andan sin tocarlos). La **página** entra
  desde la derecha y empuja la pantalla de abajo (la ficha del producto, la historia, unir); «‹
  atrás» vuelve donde se estaba. El **menú «…»** (00 · R2.14) es una hoja con las acciones
  secundarias: existe en el celular aunque no haya teclado, en cada renglón, en cada ficha y en la
  pantalla. La **tostada** va arriba de la barra de acción, con «Deshacer» 5 s. Lo que se guardó
  se ilumina un momento (`flash-ok`, solo opacidad). Cada capa suma un
  paso al historial: el atrás del teléfono cierra la de arriba (03 · R10.7).
- **El lector** (`FB.scanner`): cámara a pantalla completa, el recuadro, la línea que barre, lo leído
  en una tarjeta arriba (con sus botones cuando hay que decidir algo, como «Encontrado sin producto»
  o «Cargarlo a un producto»), y abajo, para tipear el código. De corrido, sigue abierto y cuenta
  las lecturas; vibra con cada una. Se apaga a los 2 minutos sin leer. Sin permiso de la cámara,
  dice cómo dárselo. En la maqueta se lee tocando el recuadro.
- **Movimiento:** solo `transform` y `opacity`. Pestañas: la tinta se desliza de la anterior a la
  nueva; cambiar de pestaña funde (160 ms); entrar a una pantalla con «atrás» empuja desde la derecha
  y volver la saca (280 ms, la curva de «Mostrador»); hojas con un resorte corto; renglones nuevos
  que entran y se iluminan. Con `prefers-reduced-motion`, o con el movimiento apagado en los ajustes del dispositivo (04), todo es
  instantáneo.

### El marco

- **Arriba:** el título grande, sus acciones a la derecha («…», «En espera») y debajo, en una fila
  chica, el indicador del vínculo (03 · R4.5: el ícono de la computadora, su luz, «Directo», «Por
  el servidor», «Desconectado», con los KB por minuto debajo) y, solo si algo no está bien, la luz
  de conexión («Sin conexión · 2»): en el celular la luz verde no se ve, en su lugar está el vínculo
  (00 · E20). Tocar cada una abre su hoja (vincular, leer el código, probar la conexión directa,
  desvincular; lo pendiente, una por una). Debajo, las pestañas de la parte, que se corren de costado
  si no entran, con sus números. Una pantalla de segundo nivel (el conteo) muestra «‹ Conteos» en
  lugar de las pestañas.
- **Abajo:** el menú de 00 · R1.1 con sus **cinco partes**: Vender · Catálogo · Depósito · Negocio ·
  Más, a 12,5 px, cada una con su número (Vender sin número, R1.9). Caja y Cierres son las dos
  últimas pestañas de Vender (Vender · Ventas del día · Presupuestos · Pedidos de clientes · Caja ·
  Cierres), con los mismos ids (`cash-register`, `register-closings`); una pantalla que todavía
  diga `data-part="cash"` se muestra en Vender. Una parte o pestaña sin nada que la persona pueda
  ver no aparece (el vendedor no ve Caja ni Cierres). Tocar la parte en la que se está sube
  al principio.
- **Más** es una hoja: la persona arriba (sus iniciales, su nombre, cómo entró, sus roles), las
  opciones de Más con sus números («Manual», «Pronto») y, al pie, «Avisar» y «Salir». Salir con
  cosas por enviar avisa cuántas quedan guardadas en el celular, cifradas, y que salen solas al volver.
- **Sin conexión** (`data-offline="works"` en la pantalla): se pone gris solo lo que necesita al
  servidor (`data-net`), y arriba una franja ámbar dice qué se puede hacer igual. En rojo (pasado el
  tope de horas), gris también lo demás. Una pantalla sin `works` se pone gris entera, con lo último
  que se vio y «Reintentar».
- **Sin permiso:** la pantalla dice qué permiso falta, quién lo tiene y quién lo da, con «Ir a
  Vender» y «Copiar el pedido»; la barra de acción y los botones del título no se ven.
- **Estados** (la lengüeta de la derecha): quién entró (Lucía, Administrador; Tomás, Vendedor), la
  conexión (en línea, sin conexión, roja, servidor caído), el vínculo, lo que pide la computadora
  (escanear, una foto), la cámara (con o sin permiso), los avisos del marco (versión nueva, hay que
  actualizar, algo salió mal, rechazada, revinculado), el ambiente (pruebas) y lo de cada pantalla.
  Se guarda en `sessionStorage` (`fb-v1-phone-state`), así sigue al navegar.
- **Cómo se arma una pantalla:** `<body data-screen="<id>" data-part data-tab data-title>` (más
  `data-back="Conteos|counts"`, `data-perm`, `data-offline="works"`); un `<template id="header-actions">`,
  un `<template id="action-bar">` y un `<main id="screen">`. Al armar el marco, lo de adentro de
  `main#screen` pasa a una `section.screen` (con las clases que tenía `main`) y `#screen` deja de
  existir: los estilos y el código de una pantalla apuntan a `.screen`, no a `#screen`. Una página
  (`FB.page`) sin título deja todo el ancho a la vuelta («‹ Proveedores»), que se corta con
  «…» y no parte la palabra. Los scripts: `icons.js`,
  `phone-data.js`, `../ready.js`, los de la pantalla y `phone-frame.js` al final. La pantalla espera
  `fb:ready` y usa `FB` (`sheet`, `page`, `menu`, `toast`, `scanner`, `explain`, `busy`, `can`,
  `addState`, `on` y las piezas de arriba). `data-go="<id>"` navega a `../<id>/index.html`; si el id no está en
  `phone/ready.js`, una tostada lo dice y no se va.

### Por pantalla

- **`sale` (Vender):** arriba el cliente (opcional, con su «…»: cobrar la cuenta, cambiarlo,
  sacarlo), los renglones (miniatura, descripción en dos líneas, marcas, cantidad con − y +, precio
  por unidad y «…» con descuento, precio a mano, márgenes, componentes, tomar un pedido y quitar) y
  la cuenta del total. Abajo, siempre a la vista: el buscador (con «Buscar con una foto» adentro),
  «Escanear» (de corrido: cada lectura suma un renglón) y el total con «Cobrar». El total se toca y muestra su cuenta.
  Lo último cobrado queda arriba con su factura (pendiente → emitida) y «Mandar la factura». En
  espera, presupuesto, ítem libre, «No llevó» y «Vaciar», en el «…» de la venta. Estados: venta
  armada, vacía, recién cobrada, con un renglón sin precio, retomada; cliente; dos computadoras con
  Vender abierto; la IA. Carlos: mirar si «Pasar a la caja» y «Dejar en espera» al pie de la lista
  se entienden, y el lugar de «En espera» arriba.
- **`charge` (Cobrar):** una hoja entera encima de Vender. El total grande con su cuenta, los medios
  en una grilla de dos (con su color; los que no se pueden, grises y diciendo por qué), un renglón
  por medio con su importe, cuotas y recargo; «Paga con» y el vuelto en efectivo; una franja que dice
  si está cubierto; la factura B o A con el CUIT y el padrón; abajo «Volver» y «Cobrar $ N». En su
  forma de cuenta (13 · pantalla 4, el mismo diálogo): el importe, «Debe / Este pago / Sigue
  debiendo», las ventas impagas **de ese cliente** (las que se le pasan, de la más vieja) y el
  recibo. `FB.openCharge` acepta, para abrirla desde cualquier pantalla sin tocarla desde afuera:
  `title` y `subtitle` («Cobrar el pedido N.º 0091»), una nota arriba del total (`note`,
  `noteTone`, `noteIcon`), «Llevar a Vender» (`toSale`, 10 · R17.8 y R18.8), esconder medios
  (`hide: ["account"]`: la seña no va en cuenta corriente, 10 · R18.4), las ventas impagas
  (`unpaid`) y lo que dice al cerrarla sin cobrar: desde Vender, «Volviste a la venta…»; desde una
  lista (presupuestos, pedidos, clientes), nada. Presupuestos y Pedidos de clientes la abren así
  (`SC.charge` solo le pasa las opciones).
- **`send-invoice` (Mandar la factura):** hoja con la venta, su estado, cuál comprobante (si hay
  varios), el WhatsApp (el del cliente, cambiable solo esta vez), la vista del mensaje, «PDF» y
  «Abrir WhatsApp». Pendiente se habilita sola; rechazada dice dónde se corrige.
- **`products` (Productos):** los filtros en una fila que se corre (Marca abre una hoja con buscador;
  «Sin precio» y «Dados de baja» se excluyen), la cuenta («23 productos · 3 sin precio · 12 sin
  foto») y la lista; abajo, el buscador con la foto y «Escanear» (una lectura: con un producto abre
  su ficha; sin ninguno, «Ningún producto tiene el código…» y «Cargarlo a un producto», que pone la
  lista en «Elegí a qué producto cargarle el código…»). **La ficha** ocupa la pantalla: la foto
  (tocarla la agranda; «Sacar otra foto» y «Elegir de la galería», con su avance), el nombre, el
  precio con el margen y «Así se calcula» **desplegado**, como en la computadora (R2.6), que se pliega tocándolo, los cinco márgenes rápidos con el
  precio que darían y «Otro», el stock con «Hay N» y «Sacar N» (la hoja de `stock-adjust.js`), el
  sector, el mínimo y «Viene de a», los datos (código de barras, unidad, IVA), los proveedores (el
  «…» de cada uno: ponerlo en uso, ver el proveedor, «Separar»), «Historia» y «Unir con…». Unir se
  queda en la ficha al terminar, con «Deshacer». El «…» de la ficha: sacar el margen, escanear o
  sacar el código, quitar la foto, cambiar el sector, historia, unir. Estados: catálogo vacío, qué
  ficha abrir, la IA, la foto que falla, otra persona que cambia, una lista aplicándose, guardar que
  falla. Carlos: mirar si los márgenes rápidos en botones de a tres se leen bien con el precio
  debajo.
- **`count` (El conteo):** «‹ Conteos» y el sector como título; arriba, cuántos van («18 de 26») con
  su barra y quiénes cuentan ahora; la lista: «Falta contar» (cada uno con «Contar»), «Contados» (la
  cantidad, quién y a qué hora, o «Pendiente») y «Encontrado sin producto». Abajo: el buscador y
  «Escanear», y debajo «Contar escaneando» y «Revisar y cerrar». Contar abre una hoja con el
  teclado de números, y si ya estaba contado, «Ya contaste 8» / «Ana ya contó 3» con «Sumar» y
  «Reemplazar» y lo que queda. De otro sector: «Está en Pinturería, y ya se contó ahí», sin la
  cantidad (R4.12), con «Pasarlo acá». Contar escaneando suma 1 por lectura y muestra cuánto lleva;
  un código desconocido ofrece «Encontrado sin producto», y el «…» del conteo también, para anotar
  con una descripción lo que no tiene código (R4.8). Corregir y quitar, en el «…» del renglón;
  descartar, en el «…» del conteo. Sin conexión, se sigue contando y lo nuevo queda «Pendiente»;
  revisar y descartar se apagan. Estados: sector vacío, renglones perdidos al volver la conexión.

### Reglas que no ayudan en el celular

Las de todos los bloques, juntas y con su propuesta, en `review.md` («El celular»). Carlos las
aceptó todas y ya están en las reglas y en la maqueta. Lo que sumaron al kit: el «Más» de las
pestañas que no entran (`fitTabs`, en `phone-frame.js`), las formas de escanear al abrir la cámara
(`FB.scanner({modes})`, una tira «De a uno · Contar escaneando») y la lista con búsqueda de las
categorías de gastos cuando son más de 8. Los módulos compartidos («Hay N / Sacar N», WhatsApp) ya
traen sus textos cortos en el celular. Las de las primeras cinco pantallas, como se anotaron:

- **Vender tiene demasiadas acciones para una pantalla de teléfono:** cliente, espera,
  presupuesto, ítem libre, descuentos, no llevó, pasar a la caja, cobrar la cuenta. Todo lo
  secundario quedó en «…»; conviene que el análisis diga cuáles van a la vista en el celular.
- **Los módulos compartidos con la computadora** («Hay N / Sacar N», WhatsApp) traen los textos
  largos de la computadora; en el celular deberían ir los resumidos (00 · R3.2). Hacen falta los
  dos juegos de textos en esos módulos.
- **El conteo pide «Escanear», «Contar escaneando» y el buscador al alcance del pulgar** (16 ·
  pantalla 4), más «Revisar y cerrar»: son cuatro controles grandes abajo, y la lista se achica.
  Propuesta: «Contar escaneando» como forma de «Escanear» (mantener apretado), y «Revisar y cerrar»
  en el «…» cuando falta mucho por contar.
