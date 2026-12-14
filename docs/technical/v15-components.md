# La 1.5: las piezas que se repiten en la maqueta y la biblioteca de componentes

Análisis de todas las pantallas de la maqueta final (`docs/design/mockups/v15/`), en la computadora
(`desktop/`) y en el celular (`phone/`), para armar la biblioteca de componentes de Preact de la 1.5. La
maqueta no se toca: se copia a `src/app/views/v15/` (ADR-034) y el refactor a componentes se hace sobre
esa copia, que es el código final. Lo que este documento llama «el HTML de la maqueta» es el punto de partida
de la copia; las inconsistencias se unifican en la copia (§ 5).

Cómo se lee: § 1 dice cómo se recorrió la maqueta; § 2, las reglas que salen del recorrido para todos los
componentes; § 3 es el resumen de la biblioteca; § 4, el catálogo, pieza por pieza; § 5, las inconsistencias
y cómo quedan; § 6, lo que ya existe en `views/v15/ui/` y `views/v15/frame/`; § 7, el orden de construcción en
paquetes; § 8, cómo se mira que un componente dibuja lo mismo que la maqueta.

**Cómo se nombra una pantalla.** `sale` es la pantalla `docs/design/mockups/v15/desktop/sale/index.html` en
la computadora y `docs/design/mockups/v15/phone/sale/index.html` en el celular. «c:» es la computadora y
«p:» el celular. Las listas largas se dan al revés: «todas menos …».

## 1. Cómo se recorrió

- **Las pantallas:** las 65 carpetas con `index.html` de `desktop/` (las 64 de `screens.md` y `soon/`) y
  las 64 de `phone/` (todas menos `keyboard-shortcuts`). Todas las arma JS (`frame.js`, `phone-frame.js` y el
  JS de cada una), así que se abrieron con Playwright (Chromium, 1366 × 768 y 390 × 844) y se guardó el HTML
  que queda dibujado, sin el panel «Estados» y sin el interior de los íconos.
- **Los estados:** cada opción propia de cada pantalla en el panel «Estados» (1.426 en total), cada una
  abierta de cero; los del marco («Avisos del marco», «Conexión», «Quién entró») en `sale`, en los dos.
- **Las capas:** se tocó cada botón de la pantalla (hasta 45 por pantalla) y se guardó lo que se abrió
  encima: 830 capas (diálogos, hojas laterales, menús flotantes, globos de ayuda, hojas del celular,
  tostadas). Las capas que se abren desde la cabecera del celular no las alcanzó el recorrido: para esas se
  contó en el JS de cada pantalla quién llama a `FB.dialog`, `FB.sheet`, `FB.menu` y las demás (§ 4.8).
- **Las hojas:** el kit (`common/v15.css`, `common/phone.css`, `common/block.css`, `palette.css`,
  `theme-dark.css`), las hojas de familia (las que cargan varias pantallas: `charge/charge.css`,
  `stock/depot.css`, `stock/depot-phone.css`, `overview/business.css`, `price-lists/lists.css`,
  `tickets/tickets.css`, `customers/sales-customers.css`, `customers/sc.css` y otras) y la de cada pantalla.
- **La vitrina del kit** (`common/index.html` y `common/phone.html`) se leyó aparte: muestra cada pieza
  con su HTML, pero no es una pantalla, y varias de sus piezas no las usa ninguna pantalla (§ 5, I1).

Por cada pieza se juntó en qué pantallas aparece y cada «forma» distinta de su HTML (la etiqueta y las
clases de la pieza y de sus hijos, dos niveles). Las formas distintas de una misma pieza son las
inconsistencias de § 5.

## 2. Las reglas que valen para todos los componentes

1. **Un componente dibuja el HTML de la copia, con sus clases, y no trae hoja propia.** Su aspecto lo dan
   las hojas copiadas de la maqueta. Lo que una regla pide y la maqueta no dibuja va en una hoja chica
   aparte, como dice ADR-034.
2. **La misma pieza se ve distinta según la pantalla, y está bien.** 37 hojas de pantalla retocan `.btn`, 28
   retocan `.help-q`, 22 `.pills`, 19 `.chip`, 18 `.pill`, 17 `.search` y `.input`, 14 `.card`, `.tile` e
   `.input-group`, 12 `.stat`, 10 `.notice` (la lista entera sale de comparar cada regla de cada hoja de
   pantalla con las clases del kit). Por eso el componente no cambia de pantalla en pantalla: cambia la hoja
   que carga la pantalla. Un componente no le pone a una pieza una clase que la maqueta no le pone «para que
   se vea bien en otro lado».
3. **La computadora y el celular son dos HTML distintos**, como en la maqueta y en ADR-034. Cuando la pieza
   es la misma con otras medidas (un botón, una pastilla, un campo), es un solo componente: las medidas las da
   `v15.css` o `phone.css`. Cuando el HTML cambia (el diálogo de la computadora es una hoja en el celular,
   la tabla es una lista), son dos componentes, o uno con dos dibujos elegidos por `useNarrow`, y el catálogo
   lo dice en cada caso.
4. **Props: datos y acciones, sin lógica de negocio.** Los textos llegan resueltos por el modelo (también
   la forma corta y la larga de la ayuda); los tonos llegan como nombre de la maqueta (`urgent`, `error`,
   `success`, `pine`, `action`); las acciones, como funciones. El componente no decide qué se muestra ni con
   qué permiso.
5. **Los íconos son `<svg class="icon">`** con el tamaño de la maqueta: `icon` (20), `icon-s` (16),
   `icon-l` (24), `icon-xl` (32). En la maqueta se escriben `<i class="icon-s" data-icon="…">` y `icons.js`
   los cambia por el `<svg>`: la copia dibuja el `<svg>` directamente.
6. **La tecla va adentro del botón:** `<span class="key" data-scope="screen">C</span>` (o `data-scope="menu"`
   en el menú). La que se ve siempre (Enter, Esc) es `<span class="hint">`. En el celular no hay teclas
   (00 · R2): el componente no las dibuja con `phone`.
7. **Los estilos en línea de la maqueta son parte de su HTML.** Hay unos 2.000 en las pantallas abiertas
   (`style="display:block"` 275 veces, `min-width:0` 105, `margin:0` 70). La copia los conserva; un componente
   que unifica una pieza toma la forma de la mayoría (§ 5).
8. **Los estados van con las clases de la maqueta:** `is-selected`, `is-active`, `is-on`, `is-open`,
   `is-marked`, `is-busy`, `is-disabled`, `is-invalid`, `is-in` y `is-out` (las capas), y `aria-pressed`
   donde la maqueta lo usa.

## 3. La biblioteca, de un vistazo

Cuántas pantallas usan cada pieza (de 64 en la computadora y 63 en el celular, sin `soon`), ordenadas por
uso. «Kit» es la hoja común que la dibuja; «familia», una hoja que comparten varias pantallas.

| Componente | Qué es | c | p | Hojas | Paquete |
|---|---|---|---|---|---|
| `Icon` | El ícono de Lucide | todas | todas | kit | C1 |
| `Button` | El botón, con su tecla y su espera | 63 | 64 | kit | C1 |
| `Key`, `Hint` | La letra con Alt y la tecla que se ve siempre | 62 | — | kit | C1 |
| `HelpQ` | El «?» y lo que abre | 60 | 58 | kit | C2 |
| `Pill`, `Pills` | La pastilla y la fila de pastillas | 51 | 51 | kit | C1 |
| `LayerRoot` | Donde van las capas y las tostadas | todas | todas | kit | C2 |
| `AppFrame` y sus partes | El marco de la computadora | 61 | — | kit | C3 |
| `PhoneFrame` y sus partes | El marco del celular | — | 60 | kit | C4 |
| `DotsMenu` | El «…» de la pantalla y de una ficha | 61 | 43 | kit | C2 |
| `Empty` | El vacío | 46 | 45 | kit | C6 |
| `Card` | La tarjeta | 45 | 51 | kit | C6 |
| `Sheet` | La hoja que sube (celular) | — | 64 | kit | C2 |
| `Popover`, `MenuList` | El menú flotante | 51 | — | kit | C2 |
| `Dialog` | El diálogo (computadora) | 40 | — | kit | C2 |
| `Table` | La tabla con la marca del teclado | 39 | — | kit | C6 |
| `PhoneList`, `PhoneItem` | La lista de renglones del celular | — | 38 | kit | C6 |
| `Notice` | El aviso en el lugar | 28 | 33 | kit | C6 |
| `Search` | El buscador | 24 | 62 | kit | C5 |
| `Toast` | La tostada | 27 | 8 | kit | C2 |
| `Field`, `Input`, `Select`, `InputGroup` | Los campos | 32 | 16 | kit | C5 |
| `Segmented` | El interruptor segmentado | 25 | 15 | kit | C5 |
| `Chip`, `Chips` | El filtro de un toque | 13 | 24 | kit | C5 |
| `Disclosure` | El desplegable | 19 | 18 | kit | C6 |
| `Thumb`, `Avatar`, `Tile`, `TypeIco`, `Meter` | Las figuras chicas | 16 | 21 | kit, `block.css` | C1 |
| `Explain`, `Calc` | El número que dice de dónde sale | 16 | 12 | kit | C2 |
| `MenuSheet` | El menú de acciones del celular | — | 43 | kit | C2 |
| `Page` | La página que entra de costado (celular) | — | 14 | kit | C2 |
| `Check`, `Switch`, `Qty` | Casilla, interruptor, cantidad | 12 | 6 | kit, `block.css` | C5 |
| `NoPermission` | Sin permiso | 11 | 11 | kit | C3, C4 |
| `ListTopBar` | La barra de arriba de una lista | 18 | — | familias | C8 |
| `Split`, `DetailPane` | La lista con el detalle al lado | 12 | — | `block.css`, familia | C8 |
| `TopFilters` (`Stats`, `Stat`) | Los números de arriba que filtran | 10 | 9 | kit, familias | C7 |
| `Kpis`, `Kpi`, `PeriodBar` | Los números de Negocio | 6 | 6 | familia, kit del celular | C7 |
| `SectionHead` | El título de un grupo | 6 | 13 | kit | C6 |
| `ActionBar`, `BarRow` | La barra de abajo del celular | — | 59 | kit | C4 |
| `Steps`, `Track` | Los pasos | 6 | 3 | familias, kit del celular | C7 |
| `Skeleton`, `Spinner`, `ProgressNote` | Cargando y la espera | 8 | 8 | kit | C1 |
| `Facts` | Rótulo y valor | 6 | 4 | kit | C6 |
| `SettingRow`, `Settings` | La fila de un ajuste | 2 | — | `block.css` | C8 |
| `PickButton` | El botón que abre «elegí» (celular) | — | 3 | kit | C5 |
| Piezas de familia | Depósito, Negocio, Ventas y Clientes, Listas, Mejoras, Cobrar | 4 a 18 | 4 a 14 | familias | C9 |

Son **52 componentes de la biblioteca común** (contando como uno los que van siempre juntos, como `Field` con
sus campos o `Popover` con `MenuList`) y **6 grupos de piezas de familia** (§ 4.12), que viven al lado de
su familia de pantallas y no en `ui/`.

## 4. El catálogo

Cada pieza dice: el componente, el HTML y las clases que dibuja, las hojas, las variantes y los estados, las
props, dónde aparece y qué cambia entre la computadora y el celular. Las formas que no siguen la mayoría van
a § 5.

### 4.1 La base

#### `Icon`

- **Dibuja:** `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`. Con `chev` en la flecha de un renglón
  del celular (`svg.icon.chev`). El teléfono de latas del vínculo es otro dibujo: `svg.can-phone` con
  `viewBox="0 0 36 18"` y `stroke-width="1.8"`.
- **Hojas:** kit (`v15.css` «Íconos», `phone.css` «Íconos y letra»).
- **Variantes:** `icon` (20), `icon-s` (16), `icon-l` (24), `icon-xl` (32).
- **Props:** `name`, `size` (`'s' | 'l' | 'xl'`), `className` extra (`chev`).
- **Dónde:** todas. Los nombres son los de `common/icons.js` y `common/icons-more.js`.

#### `Button`

- **Dibuja:** `<button class="btn …">` con el ícono (`svg.icon-s`, o `svg.icon` en uno grande), el texto suelto
  y, al final, `span.key` o `span.hint`. Con espera, `.is-busy` y `<span class="spinner">` adentro; pasado
  un segundo, `span.progress-note` al lado (lo pone `FB.busy`).
- **Hojas:** kit («Botones» en `v15.css` y `phone.css`, y la piel 1.5 al final de cada uno). Lo retocan 37
  hojas de pantalla.
- **Variantes:** el aspecto (`btn-primary`, `btn-dark`, `btn-soft`, `btn-plain`, `btn-danger`, y
  `btn-danger.strong`, el rojo lleno); el tamaño (`sm`, `lg`); `block` (todo el ancho); `btn-icon` (solo el
  ícono, con `aria-label`). Las más usadas: `btn btn-plain` (70 pantallas), `btn btn-plain sm` con ícono
  (42), `btn btn-icon btn-soft sm` (38), `btn sm` (27), `btn btn-primary` (23).
- **Estados:** `disabled` o `.is-disabled`, `.is-busy`.
- **Props:** `look`, `size`, `block`, `icon`, `children`, `keyLetter` (la letra con Alt), `hint` (Enter,
  Esc), `onPress`, `disabled`, `ariaLabel`, y la espera (hoy `doing` y `useWaiting`, § 6). Puede ser `<a>`
  cuando la maqueta lo dibuja así (`a.btn.sm.btn-plain` «Su cuenta» en `faulty`).
- **Dónde:** todas menos `sign-in` y `sign-in-landing` en la computadora; todas en el celular.
- **Compu y celu:** en el celular mide 44 de alto como mínimo, no lleva `.key` ni `.hint`, y suma `.wrap`
  (el texto baja de renglón) y `span.sub` (una línea chica debajo del texto).

#### `Key` y `Hint`

- **Dibuja:** `<span class="key" data-scope="screen|menu">C</span>` (la letra con Alt) y
  `<span class="hint">Esc</span>` (la tecla que se ve siempre).
- **Hojas:** kit («La tecla»); la marca de la letra sobre un botón, en «La letra con Alt no cambia el ancho».
- **Props:** `letter`, `scope`; `Hint`, el texto.
- **Dónde:** `Key` en todas las pantallas de la computadora menos `close-register`, `soon` y
  `unreported-errors`; `Hint` en 32 (las listas y los diálogos). Ninguna en el celular.

#### `Pill` y `Pills`

- **Dibuja:** `<span class="pill [success|urgent|error|pine|action|outline] [sm|lg]">`, con un `svg.icon-s`
  adelante si lleva ícono. Varias juntas: `<div class="pills">` (en el celular también `span.pills` dentro de
  un renglón). Las de lo hecho sin conexión: `span.pill.outline.unsent` («Sin mandar», nube) y
  `span.pill.urgent.in-review` («En revisión», reloj de arena), de `FB.unsentPill` y `FB.reviewPill`.
- **Hojas:** kit («Pastillas, contadores, puntos»); la retocan 18 hojas de pantalla y `.pills`, 22.
- **Variantes:** los seis tonos, con o sin ícono, `sm` y `lg`.
- **Props:** `tone`, `size`, `icon`, `children`.
- **Dónde:** 51 pantallas en cada dispositivo: todas menos `ai-authorize`, `business-purchases`,
  `close-register` (solo c), `count-history` (solo c), `duplicates`, `free-items`, `inventory`,
  `keyboard-shortcuts` (solo c), `overview`, `own-list`, `process`, `process-editor` (solo p),
  `business-sales` (solo p) y la entrada. `Pills` en c: `charge`, `extension-store`, `processes`, `sale`;
  en p: 27 pantallas (es como el celular junta las marcas de un renglón).

#### `Count`, `Dot`, `Soon`

- **Dibuja:** `<span class="count">3</span>` (el número de lo que hay para mirar; `strong` en turquesa y
  `pine`); `<span class="dot success|urgent|error|off [live]">` (la luz); `<span class="soon">Pronto</span>`.
- **Hojas:** kit.
- **Dónde:** `Count` en las pestañas y el menú de todas las pantallas, y en el cuerpo de 14 (c) y 7 (p);
  `Dot` en la luz del marco y en `price-list-review`, `audit-tape`; `Soon` en `manual` y Más.

#### Las figuras chicas: `Thumb`, `Avatar`, `Tile`, `TypeIco`, `Meter`

- **Dibujan:** `span.thumb [sm|lg]` con `<img>` o con un ícono cuando no hay foto; `span.avatar [pine|off|
  error|xs|lg]` con las iniciales o un ícono, y `span.avatars` para varios juntos; `span.tile [sm|lg]
  [muted|danger|action|amber]` (el ícono en un cuadro); `span.type-ico [lg] [pine|amber|red]` (el ícono
  redondo de un tipo de acción o de anomalía, de `block.css`); `div.meter > b[style="width:…"]` o
  `span.meter.success|urgent|error > b` (la barra que se llena).
- **Hojas:** kit; `type-ico` en `block.css`; `tile` y `avatar` retocadas por 14 y 6 hojas.
- **Props:** la foto o el ícono, el tono, el tamaño; `Meter`, la parte llena (0 a 1) y el tono.
- **Dónde:** `Thumb` en 16 (c) y 14 (p), lo que muestra productos (`sale`, `products`, `stock`, `count`,
  `receive-goods`, `purchase-order`…); `Avatar` en 7 (c) y 9 (p), y en el marco; `Tile` en 4 (c:
  `device-settings`, `manual`, `roles`, `users`) y 21 (p: es el ícono de un renglón); `TypeIco` en las
  pantallas de `block.css` (`administration`, `anomalies`, `audit-log`, `audit-tape`, `extension-store`,
  `processes`, `readers`, `ticket`); `Meter` en 11 (c) y 10 (p).

#### Cargando y la espera: `Skeleton`, `Spinner`, `ProgressNote`

- **Dibuja:** `div.skeleton` (o `span.skeleton` en un renglón) con su alto en línea; `span.spinner`;
  `span.progress-note > span.spinner + texto` (lo que hace pasado un segundo).
- **Dónde:** `Skeleton` en las seis pestañas de Negocio y `stock`, en los dos; `Spinner` en esas y `sale`.
  `ProgressNote` lo pone la espera de cualquier botón (`FB.busy`, en 27 pantallas de cada dispositivo).

#### Los números y el texto apagado

- **Dibuja:** el importe como `span.num` (cifras tabulares) y, en los grandes, `<span class="peso">$</span>`
  adentro (`sale`, `charge`, `cash-register`, `close-register`, `quotes`, `today-sales`, `products`);
  tachado, `.strike`; lo complementario, `.quiet` (32 c, 16 p) y `.quieter` (35 c, 21 p); un enlace,
  `a.link` o `button.link`.
- **Componente:** `Money` (`value`, `big` para el `peso`, `sensitive` para el ojo) y nada más: `.quiet`,
  `.quieter` y `.num` son clases, no componentes.
- **El ojo:** la maqueta tapa los importes cambiando el texto por «$ ••••» (`FB.eye`). La aplicación ya lo
  resuelve con `Amount` (§ 6); su hoja (`amount.css`) es de las que piden las reglas y la maqueta no dibuja.

#### Lo que precisó el código de la base

- **`Icon`:** `size` es `s`, `m`, `l` o `xl`; `m` (o nada) es `icon`. La clase va sola, como la deja `icons.js`:
  `svg.icon-s`, no `svg.icon.icon-s`.
- **`Button`:** `look` es `primary`, `dark`, `soft`, `plain`, `danger` o `danger-strong` (`btn-danger strong`); sin
  `look`, el `btn` de siempre. Sin texto es `btn-icon` y `label` es su nombre. La letra con Alt llega como
  `shortcut` (la pantalla y el comando) y la pone la capa de los atajos (`ShortcutKey`), no como una letra
  fija. El ícono es `icon-s` en la computadora, `icon` si es solo el ícono o en el celular, `icon-s` en uno
  `sm`; `iconSize` lo cambia donde la maqueta pide otro. Con espera dibuja la ruedita adentro a los 300 ms; pasado
  el segundo, `ProgressNote` dice al lado lo que hace, como `FB.busy`, y al terminar bien dice «Listo» con
  `circle-check` por 700 ms (`settings.waiting.doneMs`; `useWaiting().done`, el texto es `doneLabel` de
  `LayerRoot`). La espera de la entrada no dice «Listo» (00 · R7.3). El `<a class="btn">` lo suma la pantalla que lo dibuja
  (`faulty`).
- **`Key` y `Hint`:** llevan `aria-hidden`: no son parte del nombre de lo que marcan, que es su texto (ADR-019,
  contrato 5). `Key` tiene tres alcances: `screen`, `menu` y `groups` (la lista de grupos de Administración,
  que muestra la hoja de esa pantalla). La maqueta prende las letras con una clase en `<body>` y marca con
  `.is-marked`; la aplicación pone `show-keys` en la capa de arriba y marca con `.marked`: esas reglas, con los
  valores de la maqueta, van en `ui/key/keyboard.css`. Configuración → Atajos de teclado no usa `Key`: dibuja
  su `.kcap`, como la maqueta.
- **`Pill`:** suma `className` (`unsent`, `in-review`); `Pills` con `inline` es el `span.pills` de un renglón.
- **`TypeIco`:** su hoja, `block.css`, está copiada en `views/v15/mockup/common/` (sin `mock-shot`); la carga la
  página de muestra, y cada pantalla que la usa, en el paquete que la rehace.
- **`Money`:** recibe lo mismo que `Amount` (`amount`, `format`) más `big` y `private`: si es sensible lo dice
  el importe del modelo. Lo tapa con `amount.css`, con `span.num.amount` y el «$» chico también en «$ ••••».
- **Decorativos:** `Avatar`, `Tile`, `TypeIco`, `Dot`, `Meter`, `Skeleton` y `Spinner` llevan `aria-hidden`: lo
  que significan lo dice el texto de al lado.
- **`Avatar` con el nombre:** con `name`, el círculo de iniciales lo muestra al pasar el mouse (`title`); sigue
  siendo decorativo para el lector de pantalla, que lee el nombre de al lado.

### 4.2 La ayuda y el desplegable

#### `HelpQ`

- **Dibuja:** `<button class="help-q" data-help-title="…" aria-label="…">?</button>`. Abierto, `.is-open`.
  En la computadora abre un menú flotante: `div.popover[.up] > div.help-pop > div.help-title > svg.icon-s` y
  `div.help-body` (con `p`, y `.key-only` y `.mouse-only` para lo que depende de «Atajos de teclado"). En el
  celular abre una hoja: `section.sheet` con `div.sheet-body > div.help-body` y, al pie,
  `button.btn.btn-soft.block` «Entendido».
- **Hojas:** kit («1.5 · La ayuda»); la retocan 28 hojas (casi siempre el lugar: `margin-left`,
  `align-self`, el fondo sobre una tarjeta de color).
- **Variantes:** `lg` (en la vitrina), `sm` (en la entrada).
- **Props:** `label` (el nombre para quien no ve), `title`, `body` (texto o nodos), `onOk` del celular.
- **Dónde:** 60 pantallas de la computadora (todas menos `audit-log`, `audit-tape`, `count-history`, `roles`
  y `soon`) y 58 del celular (todas menos `audit-log`, `audit-tape`, `process-editor`, `products`, `readers`
  y `soon`). Es la pieza más repetida del cuerpo: 2.783 veces.
- **Compu y celu:** el «?» es el mismo; lo que abre cambia (globo o hoja), y en el celular tiene 44 px de
  zona de toque.

#### `Disclosure`

- **Dibuja:** `<details class="disclosure [in-card]"><summary>Texto <span class="sum-val">valor</span>
  </summary><div class="disclosure-body">…</div></details>`.
- **Hojas:** kit («1.5 · El desplegable» y «El desplegable dentro de una tarjeta»); la retocan 8 hojas.
- **Variantes:** suelto o `in-card` (abierto ocupa la tarjeta, con una raya arriba); con o sin `sum-val`.
- **Props:** `summary`, `value`, `open`, `inCard`, `children`, `className` (la maqueta le suma la clase de
  su pantalla: `np-who`, `fc-disc`, `f-sec`, `f-more`, `rg-tot`, `bills-wrap`, `up-samples-d`).
- **Dónde:** c: `accountant`, `business-purchases`, `business-sales`, `cash-register`, `close-register`,
  `expenses`, `inventory`, `overview`, `own-list`, `price-lists`, `products`, `receive-goods`,
  `register-closings`, `roles`, `sale`, `stock`, `supplier`, `ticket`, `today-sales`; p: las mismas sin
  `own-list`, `price-lists`, `receive-goods`, `supplier`, y con `purchase`, `purchase-order`. Además en el
  aviso «Sin permiso» de las 11 pantallas que lo tienen.

#### `Explain` y `Calc`

- **Dibuja:** el número que se toca: `span.explain.num` (y `div.explain.t-total` en los totales grandes,
  `b.explain.num`, `span.explain.mp.pay-card` en un medio de pago). Lo que abre: en la computadora,
  `div.popover > div.calc.pad > div.t-label, div.line × n, div.line.total, div.t-detail`; en el celular,
  una hoja «Así se calcula» con `div.calc > div.line …`.
- **Hojas:** kit («La explicación de un número» y `.calc` del celular); lo retocan 5 hojas.
- **Props:** `value`, `title`, `lines` (rótulo, valor, tono), `total`, `note`.
- **Dónde:** c: 16 (Negocio, Caja y su cierre, Vender, Cobrar, `products`, `purchase-order`, `quotes`,
  `to-buy`, `today-sales`); p: 10. Se llama `FB.explain` en 13 (c) y 12 (p) pantallas.

### 4.3 Las capas

Todas van dentro de `div.layer-root` (al final de `body` en la computadora; dentro de `div.ph-device` en el
celular), detrás de `div.backdrop.is-in`; las tostadas, en `div.toast-stack`. Entran con `.is-in` y salen con
`.is-out`.

#### `LayerRoot`

- **Dibuja:** `div.layer-root`, `div.backdrop`, `div.toast-stack` (`over-bar` en el celular cuando hay barra
  de abajo) y, en la computadora, `div.tip` (el globo del nombre de un botón del menú minimizado).
- **Dónde:** todas.

#### `Dialog` (computadora)

- **Dibuja:** `div.dialog[.sm|.md|.lg|.xl][role=dialog][aria-modal] > div.dialog-head (div.head-icon
  [error|urgent|action] > svg.icon, div.titles > h2 + p, button.close-x > svg.icon), div.dialog-body,
  div.dialog-foot`. El pie, casi siempre `span.spacer` y después los botones (`btn-plain` «Cancelar» con
  `hint` Esc, y la acción); a veces un botón o un `t-detail` antes del `spacer`.
- **Hojas:** kit («Capas»).
- **Variantes:** los tamaños; el ícono con tono; sin ícono; el pie con la acción roja (`btn-danger`).
- **Props:** `size`, `icon`, `tone`, `title`, `subtitle`, `children`, `foot`, `onClose`, `dismissable`.
- **Dónde:** 40 pantallas lo abren (`FB.dialog` en `administration`, `ai-settings`, `anomalies`,
  `cash-register`, `charge`, `close-register`, `count`, `count-review`, `counts`, `customer`,
  `customer-orders`, `customers`, `device-settings`, `duplicates`, `expenses`, `faulty`, `free-items`,
  `not-sold`, `price-list-review`, `price-lists`, `process`, `process-editor`, `processes`, `products`,
  `purchase`, `purchase-order`, `receive`, `receive-goods`, `roles`, `sale`, `sectors`, `stock`, `supplier`,
  `supplier-account`, `suppliers-debt`, `ticket`, `tickets`, `to-buy`, `today-sales`, `users`), y el marco
  («Algo salió mal», avisar, el lector de códigos).
- **En el celular:** no hay diálogo: `FB.dialog` abre una `Sheet` (`lg` y `xl` pasan a `full`).

#### `Drawer` (computadora)

- **Dibuja:** `aside.drawer[.lg|.xl]` con el mismo `dialog-head`, `dialog-body` y `dialog-foot`.
- **Dónde:** `count-history`, `customer`, `price-list-review`, `products`, `register-closings`, `sectors`,
  `stock`. **En el celular** es una `Page`.

#### `Popover` y `MenuList` (computadora)

- **Dibuja:** `div.popover[.up][role=menu]`, con adentro `div.menu-list > button.menu-item (svg.icon,
  span.grow, span.key)`, `button.menu-item.danger`, `button.menu-item.is-disabled`, `div.menu-sep`; o un
  globo de ayuda; o un `div.pad` con un formulario chico.
- **Dónde:** 51 pantallas abren alguno (el «…», la ayuda, el menú de un renglón). `FB.popover` propio, en
  `cash-register`, `customer`, `expenses`, `not-sold`, `overview`, `process`, `process-editor`, `sale`,
  `to-buy`, `today-sales`.

#### `DotsMenu` (el «…»)

- **Dibuja:** el botón `button.btn.btn-plain.btn-icon.dots[data-dots="screen"]` en la cabecera (o
  `…dots.dots-corner.sm[data-dots="card"]` arriba a la derecha de una ficha, en `products` y `stock`); abierto,
  `div.popover > div.dots-menu.menu-list > div.t-label` (el título), `div.dots-group` (con más de un grupo:
  «Filtros», «Acciones») y `button.menu-item > span.grow + span.key`.
- **Hojas:** kit («El «…»» y «El «…» con grupos»).
- **Props:** `groups` (título y opciones: texto, ícono, letra, acción, apagada con su porqué), `corner`.
- **Dónde:** el botón, en todas las pantallas con marco de la computadora menos `ai-authorize` y `manual`;
  el menú abierto se vio en 41. **En el celular** el «…» abre un `MenuSheet` (43 pantallas llaman `FB.menu`).

#### `Toast`

- **Dibuja:** `div.toast[role=status]`, con `span.ok > svg` (lo hecho, con la tilde que se dibuja), o un
  `svg.icon`, o nada; el texto en `span`; y `button.btn.sm` «Deshacer» u otra acción. En el celular, con dos
  botones el texto va arriba (`.top`).
- **Props:** `text`, `ok`, `icon`, `tone`, `undo`, `actions`.
- **Dónde:** se vio en 27 (c) y 8 (p); la llaman 53 y 54 pantallas.

#### `Sheet` (celular)

- **Dibuja:** `section.sheet[.full|.tall][role=dialog] > div.grabber, div.sheet-head (div.head-icon
  [tono] > svg.icon, div.titles > h2 + p, button.close-x > svg.icon-s), div.sheet-body, div.sheet-foot
  [.stack-foot]` (y `div.foot-why` debajo del botón, cuando dice por qué está apagado).
- **Estados:** `is-in`, `is-out`, `is-dragging` (se baja arrastrando la manija).
- **Props:** `size`, `icon`, `tone`, `title`, `subtitle`, `children`, `foot`, `footClass`, `dismissable`,
  `onClose`.
- **Dónde:** las 63 pantallas (también la ayuda y «La computadora quiere una foto» del marco); `FB.sheet` en
  43.

#### `MenuSheet`, `PickFrom`, `Choose`, `AskQty` (celular)

- **Dibujan:** una `Sheet` con `div.menu-list > button.menu-item (svg.icon, span.grow > texto + small,
  final)`. `PickFrom` suma un `label.search` arriba y `span.pill.pine.sm` «El de ahora» en el elegido;
  `Choose` es el `select` del celular, con `span.pill.pine` «Ahora»; `AskQty` es la hoja de una cantidad,
  con `div.qty-big > input.input.num + span.unit`, `div.error-text` y el botón `btn-primary lg`.
- **Dónde:** `MenuSheet` en 43 pantallas; `Choose` en `administration`, `ai-settings`, `not-sold`;
  `PickFrom` en `cash-register`, `expenses`; `AskQty` en `sale`.

#### `Page` (celular)

- **Dibuja:** `section.page[role=dialog] > div.page-head (div.side > button.ph-back > svg.icon-l + span,
  div.ttl, div.side.r > button.theme-btn.sm + lo de la derecha), div.page-body, div.page-foot`. Debajo, la
  pantalla se corre (`ph-app.is-behind`).
- **Dónde:** `FB.page` en `administration`, `anomalies`, `count-history`, `customer`, `customers`,
  `duplicates`, `extension-store`, `price-list-review`, `process-editor`, `products`, `readers`,
  `register-closings`, `sectors`, `users`.

#### El lector de códigos (`Scanner`)

- **Dibuja:** en el celular, `div.cam` a pantalla completa (`cam-top`, `cam-view > feed, frame, beam`,
  `cam-hint`, `cam-read`, `cam-bottom`, `cam-log`, `cam-modes`); en la computadora, un `Dialog` que espera la
  lectura del celular vinculado.
- **Dónde:** `count`, `products`, `purchase-order`, `receive-goods`, `sale`, `stock`, en los dos. Es del
  marco (03 · R2): va en el paquete del marco.

#### Lo que precisó el código de las capas

- **`LayerRoot`:** lo pone el marco (`frame/Frame`), con las tostadas (`NoticeToast`, el aviso al pie del modelo)
  y el nombre de la cruz (`closeLabel`, de los textos del marco); cada capa lo lee de su contexto. Sin
  `LayerRoot`, las capas van al final de `body` y la cruz dice «Cerrar». `inPlace` lo deja en su lugar y quieto
  (la página de muestra): ni deja inerte lo de atrás ni se lleva el cursor.
- **Se cierra o no:** lo dice `onClose`. Sin él, no hay cruz, el fondo no lo cierra y la hoja no se baja; no
  hay un `dismissable` aparte.
- **Entrar y salir:** entra con `.is-in` dos cuadros después de dibujarse (`useEntered`, en
  `platform/view/motion.ts`). La salida (`.is-out`) no se dibuja: cuando el modelo cierra la capa, la vista la
  saca.
- **Computadora o celular:** `Dialog`, `Drawer`, `HelpQ`, `Explain` y `DotsMenu` eligen por el ancho
  (`useNarrow`, 900 px): globo o menú flotante en la computadora, hoja en el celular; `Drawer` en el celular es
  una `Page`.
- **`Popover`:** se mide contra el `div.layer-root` (o la ventana) y no se sale de ella; tocar afuera lo cierra,
  pero no el toque que lo abrió. Es una capa con sus letras (`data-letters`) y un `data-close` escondido,
  para que Esc lo cierre como a las demás.
- **`Sheet`:** se baja con el dedo desde la manija o la cabecera, no desde un botón ni una caja: se cierra si
  bajó más de 110 px o si se la tiró rápido (los de la maqueta).
- **`Explain`:** el número que se toca es un `button.explain` (la maqueta usa `span`), así llega con Tab y
  Enter; lleva la clase que le pasa la pantalla (`num`, `t-total`).
- **`Page`:** el botón del tema (`theme-btn.sm`) y la pantalla que se corre (`ph-app.is-behind`) son del
  marco del celular (C4): los da `PhoneFrame` por un contexto (`ui/sheet/page-cover.ts`), que la página lee;
  `right` queda para lo de la pantalla. Fuera del marco (la página de muestra), la página va sin el tema.
- **`PickFrom`:** el buscador lo maneja el modelo (`search`: lo escrito y lo encontrado); «el de ahora» es una
  `Pill` y la hoja es alta desde 7 opciones. **`AskQty`:** en el celular no se lleva el cursor (00 · R2.12) y
  se confirma con el botón.
- **`DotsMenu`:** el título del menú es su `label`; en el celular, los grupos van separados por una raya.
  `FlipCard` y `DotsShown` quedan como estaban hasta que Carlos decida (la maqueta no los dibuja).

### 4.4 El marco de la computadora (`AppFrame`)

`div.app[.is-collapsed] > nav.sidebar + div.main`, y aparte `div.layer-root`, `div.toast-stack`, `div.tip`.

- **`Sidebar`:** `div.brand` (`img.logo.logo-light`, `img.logo.logo-dark`, `img.iso.iso-light`,
  `img.iso.iso-dark`, `button.theme-btn > span.theme-ico.sun, span.theme-ico.moon, span.key`,
  `button.btn.btn-plain.btn-icon.sm.collapse`); una `button.nav-part[.is-active] > svg.icon, span.label,
  span.count, span.key` por parte; `div.sidebar-foot > div.status-card[hidden|.card-in] > button.status-line
  × 2` y `div.foot-row > button.person (span.avatar, span.txt > span.name + span.roles, span.key) +
  button.conn-light (span.dot, span.light-txt, svg.icon-s)`.
- **`StatusCard`:** las dos líneas: la conexión (`span.dot` y el texto) y el vínculo (`svg.can-phone`, el
  estado, `small` el aparato y `small.meter-kb` lo que gasta).
- **`Header`:** `header.header > div.titles > h1.t-title` (y `crumb` para volver) + `div.actions`, con
  `button.eye-btn.btn.btn-plain.btn-icon`, los botones de la pantalla (del `template#header-actions`) y el
  `DotsMenu`. Los botones mandados al «…» van `hidden data-dots-item`.
- **`Tabs`:** `nav.tabs[role=tablist] > a.tab[.is-active][role=tab] (texto, span.count) + span.tab-ink`
  (la píldora, con su `transform` y su ancho medidos). En 49 pantallas.
- **`ScreenArea`:** `section.screen.screen-enter` (y `.scroll` cuando la pantalla hace scroll entera).
- **Lo que pone el marco encima:** `OfflineBanner` (`div.offline-banner.amber|.red > svg.icon,
  span.grow, help-q`; y `.is-offline-dim` en lo que no anda sin conexión), `TestFrame`
  (`div.test-frame > span`), `Blocker` (`div.blocker > div.card.raised`, «Hay que actualizar»),
  `NoPermission` (`div.card.no-permission > div.door > svg, div.np-body > h2.t-section, p.t-body,
  div.np-acts, details.disclosure.np-who > summary + div.disclosure-body > dl.who`), y `Soon`
  (`div.soon-page > div.soon-card > span.badge …`).
- **Hojas:** kit («El marco», «Menú minimizado», «El sol y la luna», «La luz de la conexión», «Sin
  permiso», «Sin conexión», «Ambiente de pruebas», «Bloqueo de versión», «El ojo»).
- **Dónde:** las 61 pantallas con marco de la computadora (todas menos `ai-authorize`, `manual`, `sign-in`,
  `sign-in-landing`); `NoPermission` se vio en `accountant`, `business-purchases`, `business-sales`,
  `close-register`, `expenses`, `inventory`, `overview`, `register-closings`, `roles`, `sale` y `users`.

#### Lo que precisó el código del marco

- **Las piezas y el marco:** las piezas de `frame/` (`AppFrame`, `Sidebar`, `NavPart`, `PersonButton`,
  `StatusCard`, `StatusLine`, `CanPhone`, `ConnLight`, `Tabs`, `ScreenArea`, `OfflineBanner`, `TestFrame`,
  `Blocker`, `Soon`, `Scanner`) solo dibujan: lo que muestran y lo que avisan llega por sus props. Las que
  conocen el modelo (`Frame`, `Side`, `ConnectionCard`, `Header`, `TabStrip`, `Notices`, `NoPermission`) las
  usan; de `Header` y `NoPermission`, el dibujo está aparte (`HeaderBar`, `NoPermissionCard`), porque el
  modelo del marco lee los ajustes al cargarse y la página de muestra no los tiene. Como piezas de la biblioteca, sus pruebas pueden buscar por clase (ADR-034; `test-selectors` exime
  `views/*/frame/` como a `ui/`).
- **Lo que cambia de la maqueta, por accesibilidad:** `ScreenArea` es `main` (la maqueta usa `section`): es el
  lugar de la pantalla y lo buscan las pruebas. `Tabs` es `div.tabs[role=tablist]`: un `nav` no puede ser una
  lista de pestañas. `StatusCard` es un `section` con su nombre. `Blocker` es una capa (`alertdialog`, lo de
  atrás inerte). Con el menú minimizado, cada botón lleva su nombre en `aria-label` y el globo (`div.tip`) lo
  pone el menú, medido al lado del botón.
- **Los botones de la pantalla en la cabecera (T184):** la pantalla los pone dentro de `ScreenActions`, que
  los lleva a la cabecera (`HeaderSpot`), después del ojo y antes del «…»; se van con la pantalla. Sin marco
  quedan donde la pantalla los pone.
- **La acción principal abajo, en el celular:** lo mismo con `ScreenBar`, que la lleva a la barra de abajo
  (`.ph-actionbar`, `BarSpot`) mientras la pantalla está abierta; en la computadora no se dibuja (allá va en
  la cabecera). Sin marco, queda donde la pantalla la pone.
- **La pestaña de una dirección:** si una dirección está dentro de dos pestañas, es de la más larga
  (`/users/roles` es de Roles, no de Usuarios).
- **El menú minimizado:** al lado del ícono va solo el número, arriba como en la maqueta; «Pronto» y «Sin
  conexión» no entran en 44 px y el globo ya dice el nombre (`Side/Marks`).
- **El lector de códigos:** la raya de «leyendo» queda quieta (la maqueta la anima con su propio
  `@keyframes`, que no está en la hoja copiada).
- **La tarjeta de la conexión:** la línea de la conexión no abre nada todavía: no hay modelo para lo que falta
  enviar.
- **Sin hojas propias:** el marco no trae hojas que reescriban la maqueta; quedan solo las de lo que la
  maqueta no dibuja (la fila que mide la tira, el video de la cámara, «Ya no tenés permiso» y los avisos).
  El lugar de la pantalla es `.screen` de la maqueta, que no corre entero: cada pantalla mueve lo suyo, como
  en su maqueta; las nueve que en la maqueta corren enteras (`.screen.scroll`) lo suman al rehacerse
  (`ScreenArea` ya recibe `scroll`).
- **Más y el menú de la persona:** son el menú flotante de la biblioteca (`Popover` con `MenuItem`) al
  costado de su botón, que el menú le da a quien lo abre (`buttonRef`); la lista de «Más» de la tira se abre
  debajo de su pestaña (`Tabs` avisa cuál se tocó y dónde está). En el celular, Más es la hoja de la maqueta
  (la persona arriba, las opciones y «Avisar» y «Salir» en dos `div.list`). La línea «Entró con …» de la
  maqueta no se dibuja: el modelo no la da.
- **«Próximamente»:** en el celular, la tarjeta va sola y las salidas sin ícono, como `phone/soon/`.

### 4.5 El marco del celular (`PhoneFrame`)

`div.ph-device > div.ph-app[.is-behind|.is-back] > div.ph-compact, div.ph-scroll, div.ph-actionbar,
nav.ph-nav`, y `div.layer-root`, `div.toast-stack`.

- **`PhHead`:** `header.ph-head > a.ph-back` (si vuelve a otra pantalla) `+ div.ph-title-row > h1.t-title,
  button.eye-btn, button.theme-btn, div.ph-actions` `+ div.ph-status > button.st-pill[data-status=link]` (el
  vínculo, con `svg.can-phone`) `+ button.st-pill[data-status=conn]` (la luz, solo si no está todo en línea;
  `is-red`, `is-amber`).
- **`PhCompact`:** `div.ph-compact[.is-in] > a.back-mini, span.ttl, button.theme-btn.sm` (la barra chica al
  bajar).
- **`PhTabs`:** `nav.ph-tabs > div.strip > a.ph-tab[.is-active] (texto, span.count) + span.ink`, y
  `ph-tab-more` cuando no entran. En 32 pantallas.
- **`ScreenArea`:** `section.screen[.flush]`.
- **`ActionBar`:** `div.ph-actionbar` con lo de `template#action-bar`: un `btn-primary lg block`, o una
  `BarRow` (`div.bar-row` con un buscador y un botón, o dos botones con `grow`), o la barra propia de una
  familia (`dp-ab` del depósito, `sb` de Vender, `cr-bar` de Caja). Vacía en 25 pantallas.
- **`PhNav`:** `nav.ph-nav > button.nav-part[.is-active] > span.pip > svg.icon-l + span.count`, y el nombre;
  `div.home-indicator`.
- **Lo que pone encima:** el mismo `OfflineBanner`, `TestFrame`, `Blocker`; `NoPermission` en su forma del
  celular (`div.card.no-permission > div.door, h2, p, button.btn.btn-primary.block, button.btn.block,
  details.disclosure.np-who`), la hoja «La computadora quiere una foto» (`ask` del panel) y el aviso
  «Algo salió mal» como hoja.
- **Dónde:** todas las del celular con marco menos `ai-authorize`, `audit-tape` (sin cabecera: es la cinta a
  pantalla completa) y la entrada; `PhNav` y `ActionBar` tampoco en `manual`.
- **Compu y celu:** el sol y la luna van en la cabecera (no en el menú); la luz solo cuando hay algo; no hay
  teclas ni marca.

#### Lo que precisó el código del marco del celular

- **Dónde vive:** en `frame/phone/`, presentacional, salvo `PhoneTabs` (la tira con el modelo del marco). `Frame`
  arma el celular con `PhoneFrame`, `Header` con `PhHead` y `PhoneTabs`, `BottomBar` con `PhNav` y
  `PhoneStatus` con `StatusPill`; sus hojas propias (`bottom-bar.css`, `phone-status.css` y las reglas del
  celular de `header.css`, `frame.css` y `tab-strip.css`) se fueron: vale `phone.css` de la maqueta.
- **Las páginas encima:** `PhoneFrame` cuenta las páginas abiertas (`page-cover.ts`): con alguna, `is-behind`; al
  cerrarse la última, `is-back`, que queda hasta la próxima (la animación corre una vez y no hace falta
  sacarla con un reloj).
- **La barra chica:** aparece al bajar más de 44 px (el alto del título grande); mientras no se ve, no se la
  alcanza ni la lee el lector de pantalla (`inert`, `aria-hidden`), porque la maqueta solo la vuelve
  transparente y su sol y luna repetirían el de la cabecera.
- **Las pestañas:** `ph-tab` es un `button[role=tab]` dentro de `div.strip[role=tablist]` (la maqueta usa `a`;
  la pestaña cambia de pantalla con el modelo, no con un enlace). Lo que entra lo mide una fila escondida con
  las mismas clases (`useFit`) y lo decide el modelo (`frame.strip`); lo que no entra va a una `MenuSheet`
  «Más» con la abierta marcada. La raya (`span.ink`) se mide y se corre con la elegida.
- **La luz:** `StatusPill` es un botón si hace algo y, si no, un `span[role=status]`; adelante va el dibujo del
  vínculo, el punto o la ruedita (`LightLead`, con la medida que la maqueta le pone en línea).
- **`div.home-indicator`:** se dibuja como en la maqueta, aunque el celular de verdad tiene el suyo.
- **`NoPermission` del celular:** `PhoneNoPermission`, elegido por el ancho; el desplegable de quién lo da se
  dibuja como `details.disclosure.np-who`, porque `Disclosure` no recibe clase.
- **La cámara (`Camera`) y la foto (`PhotoAsk`):** solo dibujan; lo leído, lo escrito, los permisos y lo que se
  manda los pone quien los abre. `cam-bottom` es un `form`, así Enter en la caja manda el código; las formas
  de escanear son botones con `aria-pressed`. La foto elige con un `input[type=file]` escondido
  (`capture=environment` para la cámara). Los abre el marco, uno de cada uno, conectados a sus modelos
  como en la vista de hoy: `Scanner/OpenScanner` (en la computadora el diálogo `Scanner`; en el celular
  `Camera`, con lo que ve la cámara en `CameraFeed`, la pregunta de abrirla o por qué no se puede) y
  `phone/OpenPhotoAsk`. La caja para tipear está siempre, también en la pregunta (03 · R9.3, como la
  maqueta). En la computadora, el pedido de foto no se dibuja: la maqueta no tiene su franja.
- **Los íconos:** los del marco del celular (`camera-off`, `circle-check`, `clipboard-copy`, `flashlight`,
  `images`, `keyboard`, `vibrate`) están en `ui/icon/phone-shapes.tsx` y se suman donde se usan.
- **Administración en el celular:** el redondeo y las horas sin conexión se eligen con `PickButton` y `Choose`
  (con «Ahora» en la de hoy), no con el `select` nativo; la hoja todavía no lleva subtítulo, porque el modelo
  no trae un texto para eso.

### 4.6 Los campos y los filtros

#### `Field` y los campos

- **Dibuja:** `div.field > label[for]` (o `span.label`) `(texto, span.optional, span.key)`, el control,
  `div.help` y `div.error-text > svg.icon-s + texto`. Los controles: `input.input[.num][.is-invalid]`,
  `select.select`, `textarea.textarea`, y `div.input-group[.lg|.wide][.is-invalid] > span.affix` (antes,
  «$») `+ input.input.num` o `input + span.affix.end` (después, «%», «un.»).
- **Hojas:** kit («Campos»; en el celular a 16 px para que el teléfono no agrande); los retocan 17
  (`.input`), 14 (`.input-group`) y 9 (`.select`) hojas.
- **Props:** `label`, `optional`, `keyLetter`, `help`, `error`; el control con `value`, `onInput`,
  `affix`, `affixEnd`, `size`, `numeric`.
- **Dónde:** `Field` en 31 (c) y 11 (p); `Input` en 32 y 16; `Select` en 22 y 3 (en el celular casi siempre
  es un `PickButton`); `InputGroup` en 17 y 11; `Textarea` en `ticket`, `tickets` (c) y `close-register`,
  `roles`, `supplier`, `ticket` (p).

#### `Check`, `Switch`, `Qty`

- **Dibujan:** `label.check > input[type=checkbox|radio]` + texto (o `span > span.t-row + span.t-detail`);
  `button.switch[.is-on][role=switch]` (en `block.css`, apretable) o `span.switch`, y en el celular
  `label.switch > input + span`; `div.qty > button > svg, input, span.unit, button > svg` (`span.qty` en una
  celda).
- **Dónde:** `Check` en 12 (c) y 5 (p): las listas que se tildan (`stock`, `to-buy`, `faulty`, `tickets`,
  `supplier-account`…); `Switch` en `ai-authorize`, `ai-connections`, `ai-settings`, `audit-log`,
  `audit-tape`, `customer`, `device-settings`, `readers`; `Qty` en `charge`, `customer-orders`,
  `purchase-order`, `receive-goods`, `sale`, `to-buy`, `today-sales` (y `close-register` en el celular).

#### `Search`

- **Dibuja:** `label.search[.lg][for] > svg.icon + input + span.hint + span.key` en la computadora; en el
  celular `label.search > svg.icon + input + button.clear[hidden]` (la cruz) y `button.in-btn` (la cámara, o
  buscar con una foto). Buscar con una foto en la computadora: `span[data-photo-slot] >
  button.btn.btn-soft.photo-search` adentro del buscador (`charge`, `products`, `sale`).
- **Hojas:** kit («Buscador»); lo retocan 17 hojas.
- **Props:** `value`, `placeholder`, `onInput`, `onClear`, `size`, `keyLetter`, `hint`, `camera`
  (`onScan`, `onPhoto`).
- **Dónde:** 24 de la computadora (las listas: `customers`, `products`, `stock`, `price-lists`, `sale`…) y
  todas las del celular (también en la hoja del pedido de foto del marco).

#### `Chip` y `Chips`

- **Dibuja:** `div.chips > button.chip[.is-selected] (svg.icon-s, texto, span.n)`.
- **Dónde:** `Chip` en 13 (c) y 24 (p); `Chips` como fila en 8 y 2 (en el resto el chip va suelto en una
  barra).

#### `Segmented`

- **Dibuja:** `div.segmented[.block] > button[.is-selected] (svg, texto, span.count, span.key)`.
- **Variantes:** `block` (todo el ancho); en un filtro de período, `period-seg`.
- **Dónde:** 25 (c) y 15 (p).

#### `PickButton` (celular)

- **Dibuja:** `button.pick-btn[.sm] > svg.icon-s, span.grow, svg.icon-s` (la flecha), que abre `Choose`.
- **Dónde:** `administration`, `ai-settings`.

#### Lo que precisó el código de los campos

- **`Field` y su control:** el rótulo es `label[for]` con el id del control (`useId`: el componente no fija ids);
  con `group` es `span.label`, para lo que no es una caja (unos botones, el `PickButton`). El control toma del
  campo, sin que la pantalla lo repita, el id, lo que lo explica (`aria-describedby` con la ayuda y el error) y
  si no vale (`is-invalid` y `aria-invalid`); suelto, se nombra con `label`. La letra con Alt llega como
  `shortcut`, como en `Button`, y va al final del rótulo, donde la pone `frame.js`.
- **`Input`, `Textarea`, `InputGroup`:** avisan lo escrito (`onInput`) y lo que quedó al salir (`onBlur`), con el
  texto; `commit` es el `data-commit` de la navegación del teclado. En `InputGroup` el rojo es del grupo, no de
  la caja. `Select` recibe las opciones y la elegida del modelo; `placeholder` es la primera, vacía, mientras no
  hay ninguna.
- **`Switch`:** dos dibujos. Con acción, `button.switch[role=switch][aria-checked]`, con su nombre y su letra;
  sin acción, el `span.switch` que va dentro de otro botón que la prende («Actualizar solo»).
  `label.switch > input + span` lo dibuja solo la vitrina del celular, ninguna pantalla: no entra (I1).
- **`Qty`:** la caja es siempre `input.num`, la forma de la mayoría; «menos» y «más» van solo si la pantalla
  los da; `inline` es el `span.qty` de una celda.
- **`Search`:** la caja es `type="search"` (el lector de pantalla y el teclado del celular), sin la cruz que le
  pone el navegador (`ui/search/search.css`): la cruz es `button.clear`, a la vista solo con algo escrito. Su
  nombre (`label`) es obligatorio y, sin `placeholder`, también lo que se ve vacío. El botón de adentro
  (`action`) es cualquiera de la maqueta: la cámara de buscar con una foto o «Mandar» del lector. Buscar con
  una foto en la computadora lo pone quien lo tiene, adentro (`children`).
  Lo buscado puede nombrar personas: con `private`, la caja va en una parte privada (`privateProps`), que no se
  ve al compartir la pantalla. Las marcas de la navegación (21 · R2) las pide la pantalla con `keys`:
  `autofocus` (el cursor arranca en la caja; nunca en el celular, que abriría el teclado), `slash` (/ lleva a
  ella) y `clear` (Esc la vacía). Usuarios y Roles las usan.
- **`Chip` y `Segmented`:** el elegido lleva `is-selected` y `aria-pressed`. `Segmented` avisa también la
  opción que se mira con el mouse o el foco (`onLook`), para mostrar lo que haría (Administración). El
  `role="radiogroup"` que la maqueta de Administración le pone no se toma: las demás pantallas no lo llevan.
- **`PickButton`:** dentro de un `Field` de grupo lo nombran el rótulo y lo elegido (`aria-labelledby`); lo que
  abre lo da la pantalla como acción.
- **Los íconos de los campos:** `circle-alert` (el error en el lugar) y `camera` (buscar con una foto) entran
  al contrato de los íconos; `search`, `minus`, `plus` y `chevron-down` los suma cada componente que los usa.
  El lint sabe que `Input`, `InputGroup`, `Select`, `Textarea` y `Qty` son cajas, para un `label` que las
  envuelve (`biome.json`).

### 4.7 Las tarjetas, los títulos y los avisos

#### `Card`

- **Dibuja:** `div.card[.raised]` (o `section`, o `aside` cuando es el detalle), con `div.card-head >
  h2.t-section` (o un `span.tile` y dos renglones) y `div.card-body`. Muchas pantallas ponen su contenido
  directo adentro, sin `card-body`.
- **Hojas:** kit; la retocan 14 hojas.
- **Props:** `as`, `raised`, `head`, `children`, `className`.
- **Dónde:** 45 (c) y 51 (p). `CardHead` solo en `device-settings`, `purchase`, `purchase-order` y la
  entrada.

#### `SectionHead`

La maqueta titula un grupo de cuatro maneras (§ 5, I7): `div.group-head` (chico y en mayúsculas, del kit:
`administration`, `ai-connections`, `device-settings`, `extension-store`, `keyboard-shortcuts`, `manual`, y en
el celular `roles`), `div.section-title` (del celular: 13 pantallas; en la computadora solo
`business-purchases`, de `business.css`), `div.sec-title` (de `sales-customers.css`: `customer`,
`customer-orders`, `not-sold`, `quotes`, `today-sales`, `users`) y el `h3` de la cabecera de una tarjeta
(`cash-register`). Un componente con `look`.

#### `Facts`

- **Dibuja:** `dl.facts > dt + dd` (rótulo a la izquierda, valor a la derecha), y `dl.who` en «Sin permiso».
- **Dónde:** `anomalies`, `audit-log`, `audit-tape`, `purchase`, `purchase-order`, `sale` (c);
  `anomalies`, `purchase`, `purchase-order`, `sale` (p).

#### `Notice`

- **Dibuja:** `div.notice[.info|.urgent|.error|.success][.inline] > svg.icon + span.grow` (o `div.grow`, con
  `b` y `div.actions > button.btn.sm` adentro) `+ button.help-q` y a veces `button.btn.sm` al final.
- **Hojas:** kit («Avisos en el lugar»); la retocan 10 hojas.
- **Props:** `tone`, `icon`, `children`, `help`, `actions`, `inline`.
- **Dónde:** 28 (c) y 33 (p).

#### `Empty`

- **Dibuja:** `div.empty > div.badge > svg.icon-xl` + `div.t-section` (el título, con su `help-q`) y, a
  veces, `p` y un `button.btn`.
- **Hojas:** kit («Estado vacío»); el celular le cambia el radio y el color del ícono.
- **Props:** `icon`, `title`, `help`, `line`, `action`.
- **Dónde:** 46 (c) y 45 (p): toda lista que puede quedar vacía.

### 4.8 Las listas

#### `Table` (computadora)

- **Dibuja:** `div.table-wrap > table.table[.dense|.compact|.tight] > thead > tr > th[.r]` y `tbody > tr
  [data-row][.is-marked][.is-selected][.is-dim][.muted][.tone-red|.tone-amber][.is-new] > td[.r][.num]`,
  y a veces `tfoot`. En una celda: `b` + `span.t-detail` (dos renglones), `span.pill`, `button.btn.btn-plain
  .btn-icon.sm` (el menú del renglón). La marca del teclado es `.is-marked` (y `body.mouse-mode`).
- **Hojas:** kit («Tabla»), `block.css` (`compact`, `tone-*`, `is-new`, `min`, `ellipsis`); `depot.css`
  (`dense`, `chk`, `go`, `group-row`); `sales-customers.css` (`tight`, `strong`, `marks`, `muted`).
- **Props:** `columns` (rótulo y si va a la derecha), `rows` con sus celdas, `marked`, `onOpen`,
  `className`; la navegación con flechas es de la capa del teclado.
- **Dónde:** 39 pantallas: todas menos `administration`, `ai-authorize`, `ai-connections`, `ai-settings`,
  `charge`, `close-register`, `count`, `device-settings`, `duplicates`, `extension-store`,
  `keyboard-shortcuts`, `manual`, `overview`, `own-list`, `process`, `process-editor`, `processes`,
  `products`, `roles`, `sale`, `supplier`, `ticket`, `users` y la entrada.
- **En el celular** no hay tablas: es una `PhoneList`.

#### `PhoneList` y `PhoneItem` (celular)

- **Dibuja:** `div.list > button.item[.has-thumb|.has-lead]` con lo de adelante (`span.thumb`,
  `span.tile`, `span.type-ico` o `div.lead` con el número y la fecha), `div.main` (o `span.main`) `> t-row
  + t-detail (+ pills)`, `div.end` (lo de la derecha: el importe, la cantidad) y `svg.icon.chev`. Cuando el
  renglón tiene otra acción, `div.item > button.<pantalla>-tap` (lo que abre) `+ button.go` o un
  `btn-soft sm`.
- **Hojas:** kit («La lista: renglones de 56 como mínimo»); lo retocan 5 hojas, y cada pantalla suma su
  clase al renglón (`sc-row`, `tk-row`, `ad-group`, `mv`, `cn-row`, `act`).
- **Props:** `lead`, `title`, `detail`, `pills`, `end`, `chevron`, `onOpen`, `secondary`.
- **Dónde:** `List` en 38 pantallas del celular, `Item` en 35.

#### `ListFoot` y `Pager`

- **Dibujan:** cuántas hay, al pie: `div.list-foot > span + button.help-q` (`sales-customers.css`), y el
  paginado `div.pager > span.t-detail.pg-total, span.grow, button.btn.sm × 2` (`block.css`; en el celular
  dentro de la barra de abajo, con `btn-soft`).
- **Dónde:** `ListFoot` en `customer-orders`, `customers`, `free-items`, `not-sold`, `quotes`,
  `to-remember`, `today-sales`; `Pager` en `audit-log`, `audit-tape` (y `audit-log` del celular). Las demás
  pantallas dicen la cuenta con su propia clase (§ 5, I8).

#### Lo que precisó el código de las tarjetas, las listas y los avisos

- **`Card`:** `head` con texto es el `h2.t-section` de la cabecera; con otra cosa (un `span.tile` y dos
  renglones), eso va en `div.card-head`, y `headEnd` es lo de la derecha. `bare` pone el contenido directo
  adentro, sin `card-body`. `label` nombra la `section` o el `aside`.
- **`SectionHead`, el vacío:** el título de un grupo y el del vacío son títulos para el lector de pantalla,
  pero la maqueta los dibuja con un `div`: el `div` lleva `role="heading"` (un `h3` les sumaría el margen
  del navegador). `look="card"` es el `h3` sin clase, que la cabecera de su pantalla acomoda
  (`cash-list-head`). Lo de la derecha (`end`) va después de un `span.spacer`, y en `sec` el título va en un
  `span.grow`.
- **`Empty`:** la «?» llega armada (`help`), como en `Notice`, `ListFoot` y `SectionHead`: el componente no
  conoce la capa de la ayuda. La vitrina de la computadora todavía dibuja la forma vieja (`span.badge` con
  `icon-l`): la página de muestra la compara así, y la del celular ya es la unificada (I5).
- **`Notice`:** con `title` es `div.grow > b + div`, la forma del celular; con acciones, `div.grow` con
  `div.actions` al final; si no, `span.grow`. `role` es `status` o `alert` según lo pida la pantalla.
- **`Facts`:** recibe los pares (rótulo y valor); `look="who"` envuelve cada par en un `div`, y
  `privateData` le pone la marca de lo privado.
- **`Table`:** el renglón que se abre lleva `data-mark` (la capa de la navegación lo recorre, lo marca con
  `.marked` y Enter hace lo que el toque) y el elegido, `is-selected` con `aria-selected`. La marca del
  teclado no es una propiedad: la pone la capa (`.marked`, la `.is-marked` de la maqueta). Los demás estados de la familia (`is-dim`,
  `tone-*`, `is-new`) llegan en la clase del renglón.
- **`PhoneItem`:** sin acción es `div.item`. La clase `item-tap` (I10) está en la copia de `phone.css`, al
  lado de `.item`, con las reglas de `cn-tap`; la de Caja (`cr-tap`) alinea arriba, y lo dice su hoja cuando
  se copie.
- **`Pager`:** es `nav.pager` (la maqueta, `div.pager`) para que el lector de pantalla lo encuentre; los dos
  botones llevan `data-page`, así RePág y AvPág los tocan. En el celular dibuja la forma de
  `phone/audit-log`, sin teclas.
- **Las hojas de familia:** `list-foot`, `sec-title` y las cuentas de `ListFoot` son de hojas de familia; la
  página de muestra dibuja `ListFoot` con la de Mejoras y la de las listas en sus secciones (C9b, § 8).

### 4.9 Los números de arriba y los resúmenes

#### `TopFilters` (`Stats` y `Stat`)

Los números de arriba que filtran una lista. Hay seis formas (§ 5, I2); la del kit es
`div.stats[.compact] > button.stat[.success|.urgent|.error][.is-selected] > span.ico > svg.icon` y
`div > div.label + div.value.num`.

- **Dónde:** c: `all-tickets`, `audit-log`, `audit-tape`, `customer-orders`, `customers`, `not-sold`,
  `own-list`, `price-list-review`, `price-lists`; p: `all-tickets`, `audit-log`, `cash-register`,
  `customer-orders`, `customers`, `not-sold`, `own-list`, `price-list-review`, `price-lists`,
  `to-remember`, `users`.
- **Props:** `items` (rótulo, número, tono, ícono, elegido, acción), `compact`.

#### `Kpis`, `Kpi`, `PeriodBar`

- **Dibuja:** `div.kpis > div.kpi[.wide][.apart][.tone-urgent|…]` (o `button.kpi`) `> span.k-label (svg.icon-s
  + texto), k-value, span.k-sub` y las comparaciones; arriba de todo, `div.period-bar >
  div.segmented.block.period-seg, div.period-against, div.period-stamp` (o `div.period-fixed`).
- **Hojas:** en la computadora, `overview/business.css` (familia); en el celular, el kit (`phone.css`,
  «La tarjeta de un número» y «La barra del período»).
- **Dónde:** las seis pestañas de Negocio (`overview`, `business-sales`, `business-purchases`, `inventory`,
  `expenses`, `accountant`), en los dos. `PeriodBar` como pieza solo en el celular; en la computadora la
  barra es de `business.css`.
- **Compu y celu:** distinto HTML para lo mismo (§ 5, I6).

#### `Steps` y `Track`

- **Dibujan:** los pasos numerados (`div.steps > span.st[.on|.done] > b` + texto, `span.sep`) y los pasos en
  segmentos, un botón por paso (`div.track > button.seg[.on|.done]`, la forma de `manual`).
- **Dónde:** `Steps` en `close-register`, `ticket`, `today-sales` y la entrada (c), `customer` y la entrada
  (p); `Track` en `manual` y `receive-goods` (p). Cuatro formas de `Steps` (§ 5, I9). La maqueta dibuja `Track`
  de dos maneras: en `receive-goods` un solo botón que abre los pasos (`button.track > span.seg > b`, el del
  kit); en `manual`, un botón por paso. **Queda un botón por paso en todas las pantallas, también en Recibir
  mercadería**: es la forma de `manual`.

#### Lo que precisó el código de los números

- **`Stats` y `Stat`:** `Stats` recibe los `Stat` adentro (no una lista), con `compact` y la clase de la
  pantalla (`au-stats`, `sc-stats`). `Stat` elige su dibujo por el ancho (`useNarrow`): la tarjeta con el
  ícono en la computadora, el rótulo y el número solos en el celular, con lo de abajo (`sub`) en `small`. Con
  acción es un botón con `data-mark` (la capa de la navegación lo recorre) y `aria-pressed` si filtra; sin
  acción, `div.stat`. Los tonos son los del kit (`success`, `urgent`, `error`): `amber` y `red` de
  `phone/audit-log` pasan a ellos.
- **`StatPill`:** siempre botón, con `aria-pressed` (la maqueta de la computadora no lo pone) y `data-mark`.
- **`Kpi`:** la comparación (`Compare`) trae el texto del cambio, si subió o bajó (la flecha) y si es bueno,
  malo o «sin datos» (`none`); contra qué llega escrito. El número es un `Explain`: en la computadora,
  `button.explain.num` dentro de `span.k-value`; en el celular, `button.explain.k-value.num` con
  `span.explain` adentro (la clase `explain` del botón no tiene reglas en `phone.css`). Sin cuenta, el número
  no se toca: `span.num` o `span.k-value.num`. **En la computadora la tarjeta y el número van separados**, así
  no queda un botón dentro de otro: la maqueta dibuja la tarjeta que lleva a otra pestaña como un `button.kpi`
  con el número adentro; acá es `div.kpi.has-cover`, y la flecha de su título (`span.go` en la maqueta) es el
  botón que lleva (`button.go.cover`, nombrado con la pestaña y con `data-mark`), que tapa la tarjeta entera con
  su `::after`; el número y la «?» quedan encima y abren lo suyo. Se ve casi igual que la maqueta: el fondo al
  pasar el mouse es el de `button.kpi:hover`, y no achica al tocar. Las reglas, en `ui/kpi/cover.css`, que
  `Figures` también usa. La comparación con el año pasado que la computadora esconde en la tarjeta (`div.cmp-year`) no se dibuja: la
  da el modelo en la nota de la cuenta. `wide` solo existe en el celular; `Kpis` con `columns` pone las
  columnas en línea, como `overview`.
- **`PeriodBar`:** solo del celular. Los períodos son un `Segmented` (`block period-seg`), sin el
  `role="radiogroup"` de la maqueta, como en C5.
- **`Steps`:** el de ahora lleva `aria-current="step"`. En la computadora `v15.css` no tiene reglas de
  `.steps`: las da la hoja de Ventas y Clientes o la de cada pantalla, que se ajusta al rehacerla.
- **`Track`:** un solo dibujo, el de `manual`, en todas las pantallas: `div.track[role=group]` con su nombre y un
  `button.seg` por paso, con el nombre de cada uno, `done` en los hechos y `on` (y `aria-current="step"`) en el
  de ahora; tocar uno avisa a qué paso ir. Sus reglas son las de `manual.css`, copiadas en `ui/steps/track.css`:
  en la computadora, la fila, el segmento de 8 px y el paso bajo el mouse; en el celular el kit pone la fila,
  el alto y el fondo (`phone.css`, que pesan más), como queda `manual` del celular. El botón único del kit
  (`FB.track`, `.track .seg b`) no se dibuja.
- **El ícono que baja:** `trending-down` entra al contrato de los íconos y a la base de las dos vistas;
  `trending-up` y `calendar` los suma cada componente que los usa.
- **Las hojas de familia:** `compact` y los pasos numerados de la computadora se ven con la hoja de Ventas y
  Clientes, y `pl-stat` con la de las listas y la de Mejoras, cada uno en su sección de la página de muestra
  (C9b). El `Kpi` de la computadora se ve con la hoja de Negocio (`business.css`, C9a).

### 4.10 Cómo se arma una pantalla de lista (computadora)

#### `ListTopBar`

La barra de arriba de una lista: el buscador, los filtros, la ayuda y, a la derecha, lo demás. La maqueta
la dibuja con seis clases distintas (§ 5, I3): `div.toolbar` (`sales-customers.css`: `customer`,
`customer-orders`, `customers`, `free-items`, `not-sold`, `quotes`, `to-remember`, `today-sales`),
`div.dp-top` (`depot.css`: `faulty`, `purchase-orders`, `stock`), `div.pl-top` (`price-lists`),
`div.filters` (`block.css`: `all-tickets`, `audit-log`, `audit-tape`, `register-closings`; `anomalies` en el
celular), `div.cash-list-head` (`cash-register`, `register-closings`), `div.an-filters` y `div.rd-search`
(`anomalies`, `readers`).

#### `Split` y `DetailPane`

La lista con el detalle al lado. Tres formas (§ 5, I4):

- `div.split > div.list-col (div.table-wrap, div.pager) + aside.detail-pane > div.dp-head, div.dp-body,
  div.dp-foot` (`block.css`: `anomalies`, `audit-log`, `audit-tape`, `readers`);
- `div.split > div.list-col (div.table-wrap, div.list-foot) + aside.card.detail.raised > div.detail-head,
  div.detail-body, div.detail-foot` o `div.detail-empty` (`sales-customers.css`: `customer-orders`,
  `not-sold`, `quotes`, `today-sales`);
- la ficha al costado de `products` y `stock` (`aside.card.st-pane` con `st-pane-head`, `st-pane-body`,
  `st-pane-foot`, de `depot.css` y `products.css`).

`.split` y `.list-col` están definidas dos veces, distinto, en `block.css` (detalle de 380 px) y en
`sales-customers.css` (452 px): una pantalla carga una u otra.

#### `SettingRow` y `Settings`

- **Dibuja:** `div.settings > nav.group-nav (button.group-head, button[.is-current]) + div.settings-body >
  section.settings-group > div.setting > div.s-name (texto + help-q), div.s-what, div.s-ctl (span.s-range +
  el control), div.s-msg`.
- **Hojas:** `block.css` (computadora) y `phone.css` («La fila de un ajuste»).
- **Dónde:** `administration`, `ai-settings`. En el celular `administration` la arma como lista de grupos
  (`button.item.ad-group`) y una `Page` por grupo.

#### Lo que precisó el código de cómo se arma una lista

- **`ListTopBar`:** `look` es la clase de la familia; lo de la derecha (`end`) va después de un `span.spacer`.
  `cash-list-head` de `register-closings` llega en `className`, al lado de `filters`.
- **`Split` y `DetailPane`:** `Split` dibuja lo mismo en las dos formas (`div.split > div.list-col` y el
  detalle): el ancho lo da la hoja que carga la pantalla (I11). La forma es de `DetailPane` (`look`: `pane` o
  `card`), que recibe lo elegido (`shown`: el título, su línea, lo de la derecha, el ícono del tipo en `pane`, lo
  demás de la cabecera en `card`, el cuerpo y el pie) y, sin nada elegido, el ícono y el texto del vacío: en
  `pane`, el `Empty` a todo el alto (`fill`, el `height:100%` de la maqueta); en `card`, `div.detail-empty`. Al
  cambiar de elegido, la cabecera y el cuerpo vuelven a entrar: `dp-swap` en `pane` desde el primer cambio
  (la maqueta no anima el primero), `enter` en `card` siempre. Lleva el `aria-live` de la maqueta.
- **`SettingRow`:** dos formas: la de Administración (`s-what`, aunque esté vacío, y el rango antes del
  control) y `stacked`, la de IA (sin `s-what`, el control debajo del nombre y el rango después). El error
  va en `s-msg` como `div.error-text` con `circle-alert`; `readOnly` es `is-readonly` y `saved`, `saved-flash`.
  La «?» llega armada. Es una pieza de la computadora: ninguna pantalla del celular la dibuja (Administración
  del celular usa sus `.set`), y en el celular dibuja el mismo HTML con las medidas de `phone.css`.
- **`Settings`:** la lista de los grupos es una región con letras propias (`data-letters`, cada grupo con su
  `data-key` y su `Key` de alcance `groups`), y el elegido lleva `aria-current`. `SettingsGroup` es la
  `section.settings-group` con su título.
- **Las pantallas hechas:** Quién hizo qué usa `Split` y `ListTopBar` (`filters`) con su HTML de antes;
  Administración, `SettingRow` y, en el celular, la lista de grupos como `PhoneItem` (`ad-group`), y carga
  `block.css`. Rehecha con la biblioteca (E1a.56), su lista de grupos de la computadora sigue siendo la suya
  (`GroupNav`, el HTML de `Settings` con una casilla por grupo en lugar de un botón): la navegación del
  teclado toca la letra sola de una región con letras propias solo con la marca adentro o con el cursor en
  una casilla, y Alt + G lleva el cursor; con botones, la letra sola no elegiría el grupo. Se ve como la
  maqueta con las medidas de `.group-nav button` copiadas a la hoja de la pantalla. Las filas de la
  computadora son `SettingRow` con `mark` (las recorren ↑ ↓) y lo plegado en `below`; las del celular, las
  `div.set` de su hoja. Las hojas copiadas de la pantalla (`mockup/administration/`) van dentro de
  `@scope (.admin, .ad-page)`: `.ad-page` es el cuerpo de la `Page` de un grupo, que se abre fuera de la
  pantalla; para ella, `Page` recibe `label`, el nombre cuando la cabecera va sin título.

### 4.11 Lo que sale del kit y queda en una pantalla

No son de la biblioteca: los usa una sola pantalla o su par del celular. Se copian con la pantalla y se
sacan a componente solo si otra los empieza a usar.

- La entrada (`sign-in`, `sign-in-landing`): `section.hero`, `g-slot`, `qr`, `picker`, `camera`, sus
  `steps` y `help-pop` propios. Es la excepción del principio XV y tiene su propio mundo.
- `manual`, `process-editor` y `processes` (el dibujo del proceso, `flow.css`), `audit-tape` (la cinta),
  `keyboard-shortcuts`, `extension-store`, `ai-authorize`, `ai-connections`.
- La muestra de colores (`div.palette-pick > button.pal-sw`, en `device-settings`), que ya es un componente
  (`PalettePick`, § 6).

### 4.12 Las piezas de familia

Piezas que comparten varias pantallas de un mismo capítulo, con su hoja de familia. Van en un componente al
lado de su familia (por ejemplo `views/v15/depot/`), no en `ui/`.

| Familia | Hoja | Pantallas | Piezas |
|---|---|---|---|
| Depósito (09, 11, 16) | `stock/depot.css` (c), `stock/depot-phone.css` (p) | 14 en cada uno: `stock`, `faulty`, `to-buy`, `purchase-orders`, `purchase-order`, `receive`, `receive-goods`, `purchase`, `suppliers-debt`, `supplier-account`, `counts`, `sectors`, `count`, `count-review`, `count-history` | `dp-top`, `dp-group` y `dp-group-head` (el grupo por proveedor con su tabla), `dp-selbar` (lo tildado), `dp-prod` (el producto en un renglón), `dp-hero-n` / `dp-hero` (el número grande), `results` (el buscador con resultados), `acc-line` (importes), `abc`, la barra de abajo `dp-ab` del celular |
| Negocio (14) | `overview/business.css` | 12 (c): las seis pestañas, `cash-register`, `close-register` y otras | `kpi`, `tcard` y `tcard-head` (la tarjeta con tabla), `chart-card`, `stamp-head`, `figs` y `fig`, `words`, `sk-kpi` y `sk-card` |
| Ventas y Clientes (10, 13) | `customers/sales-customers.css` (c), `customers/sc.css` (p) | 8 en cada uno: `customers`, `customer`, `customer-orders`, `quotes`, `not-sold`, `free-items`, `to-remember`, `today-sales` | `toolbar`, `stats.compact`, `split` con `detail`, `mini-lines` (los renglones de una venta), `kv` (rótulo y número), `mp` (el medio de pago con su punto), `history`, `steps`, `choice`, `list-foot` |
| Cobrar (10) | `charge/charge.css` | 18: todas las que cobran o muestran medios de pago | los medios de pago (`m-cash`, `m-card`, `m-transfer`, `m-debit`, `m-credit`, `m-account`), el total, el cambio |
| Listas (08) | `price-lists/lists.css` | 11 | `pl-top`, `pl-stat`, `pl-count`, `rv-*` (ver qué cambia) |
| Mejoras y errores (12) | `tickets/tickets.css` | 10 | `tk-stat`, `tk-row`, `tk-count`, `tkt-head` |

#### Lo que precisó el código del depósito y de Negocio (C9a)

- **Las hojas:** la de cada familia está copiada tal cual (I11) en `views/v15/mockup/stock/` (`depot.css`,
  `depot-phone.css`) y `views/v15/mockup/overview/` (`business.css` y la del celular, `business-phone.css`); la
  carga la hoja de la familia (`depot/depot.css`, `business/business.css`), cada copia en su ancho, como
  `v15.css` y `phone.css`. La cargan cada pantalla de la familia, cuando se rehace, y la página de muestra.
  `body.show-keys .tcard.is-chosen` (el anillo de la tarjeta elegida con las letras a la vista) queda como en
  la maqueta: la capa de los atajos pone `show-keys` en la capa de arriba, no en `<body>` (§ 4.1), y lo pasa a
  `ui/key/keyboard.css` el paquete de las pestañas de Negocio.
- **El depósito (`views/v15/depot/`):** `DepotGroup` (`dp-group` con `dp-group-head` en la computadora; la
  tarjeta `dp-group.card` con `dp-ghead` y el pie `dp-gfoot`, que solo tiene el celular), `DepotProduct`
  (`dp-prod`, de la computadora: en el celular el producto es un `PhoneItem` con `dp-row`), `DepotQty`
  (`dp-qty` o `dp-q`, con lo de abajo), `SelectionBar` (`dp-selbar` con su ícono, o `dp-ab-sel` en la barra
  de abajo), `DepotHero` (el rótulo y `dp-hero-n`, el chico `dp-hero-n.sm` de una fila, o `dp-hero`),
  `Results` (`dp-find` con `results`, de la computadora), `AccountLines` (`acc`), `Abc` y `AbcSplit` y
  `DepotActionBar` (`dp-ab`, del celular). La barra de arriba (`dp-top`) es `ListTopBar` (C8). El título de un
  grupo es un título para el lector de pantalla (`role="heading"`, como `SectionHead`).
- **`Results`:** la lista es un `listbox` con su nombre y cada resultado una `option` (`aria-selected` en el
  marcado), sin foco propio: las flechas y Enter son del buscador y el marcado lo decide el modelo. Con el
  mouse se elige al apretar, sin sacarle el cursor al buscador. Cerrado (sin lista), queda vacío y escondido
  para el lector de pantalla.
- **Negocio (`views/v15/business/`):** `BusinessBar` (`biz-bar`, la barra del período de la computadora; elige lo
  mismo que `PeriodBar`, el tipo `PeriodChoice`), `StampHead`, `TableCard` (`tcard` o `card.bz-card`),
  `ChartCard` (la `TableCard` del gráfico, con la elección de gráfico o tabla, la planilla y la leyenda de las
  tres series), `Figures` (`figs` o `bz-rows`), `Words` (`words` o `bz-words`) y `BusinessLoading`
  (`loading-note` con `sk-kpi` y `sk-card`, o `bz-loading`). El `Kpi` sigue en `ui/kpi/` (C7) y se ve con
  esta hoja. El dibujo del único gráfico (`chart`, `bz-chart`) es de la pantalla que lo tiene: `ChartCard` lo
  recibe adentro.
- **`Figures`:** el renglón que lleva a otra pestaña y tiene un número que abre su cuenta (`overview`) es como
  el `Kpi`: en la computadora el rótulo es el botón (`button.cover` dentro del `span`, con el `data-row` de la
  maqueta), en el celular la flecha (`button.cover > svg.chev`, la maqueta hace `button.bz-r`), y los dos tapan
  el renglón. El tono del número (`success`, `error`) es el color en línea de la maqueta. `sub` y `muted` son
  del celular; `total` y `big`, de los dos.
- **Lo que no entra:** lo que dibuja una sola pantalla o su par se copia con ella (§ 4.11): la ficha del stock
  (`st-*`), la historia (`hist`, `hs`), los motivos, `ck`, `done`, `msg-out`, `pdf-out`, `dp-chips`, `dp-count`,
  `dp-chipsel`; en Negocio, `prod-cell`, `rank`, `proposed` y `prop`, `bz-prop`, `bz-doc`, `bz-out`,
  `bz-section`, `bz-note` y los ajustes de cada pestaña (`sales-grid`, `exp-*`, `acc-*`).

#### Lo que precisó el código de ventas, cobrar, listas y mejoras (C9b)

- **Las hojas:** copiadas tal cual (I11) en `views/v15/mockup/desktop/<familia>/` y
  `views/v15/mockup/phone/<familia>/`, con la carpeta de la maqueta, porque la de Cobrar se llama igual en los
  dos (`charge.css`): `customers/sales-customers.css` y `customers/sc.css`, `charge/charge.css`,
  `price-lists/lists.css` y `tickets/tickets.css`. Dos cambios: en la de Mejoras de la computadora la píldora
  que filtra es la de las listas (`tk-stat` pasa a `pl-stat`, elegida con `is-selected` y el rojo `error`, como
  `StatPill`, I2), y la del celular no trae la captura de mentira (`mock-shot`), que es solo de la maqueta. Los
  colores de los medios de pago siguen en `palette.css`. La hoja de Cobrar la carga `charge/charge.css`, cada
  copia en su ancho, como la del depósito; la de las otras tres la suma la primera pantalla que se rehace.
- **Cobrar (`views/v15/charge/`):** `PayMethod`, `PayMethods` (`methods` o `ch-methods`) y `PayTitle`;
  `ChargeTotal` (`charge-sum` con `acc-line`, o `ch-total` con `line`; la factura va adentro en la
  computadora y aparte en el celular); `Pay` (`pay` con la raya, el importe y «Quitar», o el hueco donde iría;
  el recién sumado, `enter-row`); `Coverage` (`coverage` con el ícono de cada tono, `role=status`) y `Change`
  (el vuelto). El medio de pago (`PayKind`: efectivo, débito, crédito, transferencia, cuenta corriente, saldo
  a favor) da el ícono, la clase (`m-cash`…), el color en línea de un pago (`--c`) y el punto de Ventas y
  Clientes (`pay-cash`…, donde débito y crédito son la tarjeta): `pay-kind.ts`. **El medio que no se puede
  elegir no es un botón:** la maqueta lo dibuja como un `button.method` con la «?» adentro, un botón dentro de
  otro; acá es `div.method[aria-disabled=true]`, y la «?» es lo único que se toca. En la computadora el nombre
  va en `span.mt` y lleva la letra con Alt (`ShortcutKey`); en el celular, en el `span` con el estilo en línea
  de la maqueta, sin letra. `ui/payment-method/` se borró: la parte «Cobrar» de la página del kit usa
  `PayMethods`, así que sus capturas (`tests/screens/`) cambian y se regeneran donde haya Docker.
- **Ventas y Clientes (`views/v15/customers/`):** `MiniLines` y `MiniLine` (`mini-lines`, tachado el que ya
  no está, `is-gone`), `Kv` y `KvLine` (`kv` con `ln`; `tot`, y `neg` y `pos` del celular), `PayDot` y
  `PayDots` (`mp` con `pay-*` en la computadora y `m-*` en el celular; `ink` lo deja del color del texto),
  `History`, `Choice` (`label.choice` con su radio; la que no se puede, `aria-disabled`), y del celular
  `DetailHead` (`dh`), `PageFoot` (`pf` con `pf-why`) y `ScCount` (`sc-count`). La barra de arriba (`toolbar`),
  los números chicos (`compact`), la cuenta al pie y los pasos son las piezas de la biblioteca con esta hoja;
  `split` con `detail` es `Split` (C8). El renglón del celular (`sc-row`) es un `PhoneItem` con su clase.
- **Las listas (`views/v15/price-lists/`):** del celular, `ReviewRow` (`item.rv-row`, la raya del que hay que
  revisar `is-review`), `CostButton` (el costo que abre su cuenta), `ReviewChange` (`chg` que sube o baja) y
  `ReviewGroup` (`rv-group`, en rojo el de revisar). `pl-top` es `ListTopBar`, `pl-stat` es `StatPill` y
  `pl-count` es `ListFoot`.
- **Mejoras y errores (`views/v15/tickets/`):** `TicketType` (`tk-type.bug` o `.idea`, sin ícono con `bare`),
  `TicketBlocks` (la mano, con «·» antes en la tabla), `TicketHead` (`tkt-head` con el `TypeIco` del tipo) y,
  del celular, `TicketRow` (`item.tk-row`, con `has-news`, `is-unsent` e `is-picked`; el que no se mandó no se
  abre y lleva su botón en lugar de la flecha). En la computadora el aviso es un renglón de la tabla, con
  `TicketSummary` (`tk-text` y `tk-sub`). `tk-stat` es `StatPill` y `tk-count`, `ListFoot`.
- **Los íconos:** `credit-card` (débito y crédito), `hand` (lo que frena) y `lightbulb` (una mejora) entran al
  contrato de los íconos y a las dos vistas, en su propio archivo (`ui/icon/sales-shapes.tsx`).
- **Lo que no entra:** lo que dibuja una sola pantalla o su par se copia con ella (§ 4.11): en Cobrar, la
  factura y el padrón (`invoice-box`, `padron`, `ch-invoice`, `ch-padron`), lo que queda en la cuenta
  (`acct-*`, `unpaid`, `ch-unpaid`) y la cabecera y el pie del celular (`ch-head`, `ch-tosale`); en las listas,
  las demás piezas de «Ver qué cambia» (`rv-*`, salvo `rv-row` y `rv-group`) y las de proveedores, subir una
  lista y la conversación (`sp-*`, `up-*`, `rc-*`, `of-*`, `calc-card`), y la tabla de la computadora
  (`pl-table`, `pl-name`…); en Ventas y Clientes del celular, la búsqueda y sus resultados (`sc-box`,
  `sc-results`, `sc-chips`); en Mejoras, la conversación, las fotos y el estado de un aviso (`thread`, `msg`,
  `composer`, `media`, `photo`, `state-pick`, `tkt-card`) y los errores sin mandar (`ue-*`).

## 5. Las inconsistencias y cómo quedan

La misma pieza, dibujada con otro HTML u otras clases en dos pantallas. Todas se unifican en la copia: el
componente dibuja una sola forma y la hoja copiada de cada pantalla se ajusta en la copia. Las que cambian
cómo se ve una pantalla lo dicen; las demás se ven igual que en la maqueta. Cada una la resuelve el paquete
que la toca (§ 7).

**I1 · Las piezas de la vitrina que no usa ninguna pantalla no entran.** `stat-pills`, `search-top`,
`go-row`, `hero` y `active-filters` están en `v15.css`, en `phone.css` y en la vitrina del kit, pero ninguna
de las 127 pantallas las dibuja: cada pantalla tiene su propia versión (`pl-stat`, `tk-stat`, `dp-top`,
`dp-hero-n`, `.toolbar`). La biblioteca sigue a las pantallas, no a la vitrina: esas cinco piezas no entran
hasta que una pantalla las use. `StatPills`, `SearchTop`, `GoRow` y `Hero` de `views/v15/ui/`, que salieron
de la vitrina, se borran (C8). Ninguna pantalla cambia.

**I2 · Los números de arriba que filtran son dos componentes.** Hoy tienen seis formas:
`button.stat > span.ico + div > div.label + div.value.num` (`customers`, `customer-orders`, `not-sold`, con
`stats.compact`); la misma con `span > span.label + span.value[style=display:block]` (`audit-log`,
`audit-tape`, `price-list-review`); `div.stat` sin ícono (`own-list`, `not-sold`); `button.pl-stat > svg +
span.label + b.value` (`price-lists`, y en el celular `all-tickets`, `price-list-review`); `button.tk-stat`
igual a `pl-stat` (`all-tickets`); en el celular `button.stat > span.label + span.num.value` (`audit-log`,
`cash-register`, `customer-orders`, `customers`, `users`). Quedan `Stat` (la tarjeta con su ícono, la del
kit, con `div > div.label + div.value.num`, y `compact`) y `StatPill` (la píldora chica: `pl-stat`, que
absorbe `tk-stat`). En el celular, la forma del celular. Se ven igual (C7).

**I3 · La barra de arriba de una lista es `ListTopBar`.** Hoy tiene siete clases (`toolbar`, `dp-top`,
`pl-top`, `filters`, `cash-list-head`, `an-filters`, `rd-search`, § 4.10), con las mismas piezas adentro
(buscador, segmentado, chips, ayuda, `spacer`, una cuenta). `ListTopBar` dibuja la clase de su familia
(`look`: `toolbar`, `dp-top`, `pl-top`, `filters`); el HTML de adentro lo arman los componentes de siempre.
Se ven igual (C8).

**I4 · La lista con el detalle al lado es un `Split` con dos formas.** Hoy tiene tres (`detail-pane` de
`block.css`, `card.detail` de `sales-customers.css`, `st-pane` de `products` y `stock`; § 4.10). `Split`
dibuja `pane` (`detail-pane`, 380 px) y `card` (`card.detail`, 452 px) con las clases de cada una tal cual;
la ficha de `products` y `stock` queda en su familia. Se ven igual (C8).

**I5 · El vacío tiene una sola forma:** `div.empty > div.badge > svg.icon-xl` y el `?` directo dentro de
`div.t-section`, en todas. Hoy el ícono va en `span.badge` en 8 pantallas de `sales-customers` (`customer`,
`customer-orders`, `customers`, `free-items`, `not-sold`, `quotes`, `to-remember`, `today-sales`) y con
`icon-l` en 18; el «?» va dentro de un `span` con `display:inline-flex` en línea (22) o con el `t-section` en
`display:flex` en línea (16). **Cambia cómo se ven** las 18 pantallas con `icon-l`: el ícono del vacío pasa de
24 a 32 px, en el mismo cuadro (C6).

**I6 · Los números de Negocio son un `Kpi` con dos dibujos,** cada uno el de su dispositivo, porque las hojas
son distintas: en la computadora `span.k-value` y `div.cmp > div.cmp-line` (`business.css`); en el celular
`button.k-value.num` y `div.kpi-cmp > div.kpi-cmp-line` (`phone.css`). Se ven igual (C7).

**I7 · El título de un grupo es `SectionHead` con `look`** (`group`, `section`, `sec`), para las cuatro clases
de hoy (`group-head`, `section-title`, `sec-title`, `h3` de tarjeta; § 4.7), cada una con su tamaño y su peso.
Se ven igual (C6).

**I8 · Cuántas hay, al pie, es `ListFoot`** para las que van al pie (`list-foot`, y `pl-count`, `tk-count`,
`cn-count`, `rc-order-foot` como `look`); `pg-total` queda en el `Pager`, y las que van arriba, en la barra
(`span.quiet` en `faulty`, `span.asof` en `customers`), siguen dentro de `ListTopBar`. Se ven igual (C6).

**I9 · Los pasos tienen la forma del kit:** `Steps` dibuja `div.steps > span.st > b` en todas, la más usada y
la del kit del celular. Las otras tres pasan a ella en la copia: `span.steps` (`customer` del celular),
`ol.steps > li.done|now > span.mark` (`close-register`, `today-sales`) y `ol.steps > li > span.n + span.tx`
(`ticket`). **Cambia cómo se ven** `close-register`, `ticket` y `today-sales`: los números van en círculo (C7).

**I10 · El marcado distinto que se ve igual se unifica** en la copia, sin cambiar cómo se ve (C1, C2, C5 y C6,
cada uno en sus piezas):

- `span.help-q[role=button]` en `business-sales`, `charge`, `expenses`, `quotes`, `sale` (c) y `charge` (p)
  pasa a `button.help-q`.
- `kbd.key` de la entrada pasa a `span.key`, como en todas las demás (la entrada usa la tecla de otra forma: no
  depende de Alt).
- `div.search > span > svg` en `count`, `products`, `sale`, `stock` (el buscador de un código dentro de un
  diálogo) pasa a `label.search > svg`.
- `button.mn-clear` de `manual` pasa a `button.clear`; el `input.input` dentro del buscador de
  `keyboard-shortcuts`, al `input` de las demás.
- `btn-block` en un botón de `anomalies` (celular), que el kit no tiene y se arregla con `style` en línea, pasa
  a `block`.
- `div.tile` en `audit-tape` y `sale` del celular pasa a `span.tile`; `i.dot` de la entrada, a `span.dot`.
- `div.item > button.cr-tap` (Caja) y `button.cn-tap` (Conteo), la misma pieza (el renglón con una segunda
  acción), pasan a una sola clase: `item-tap`.
- La flecha del renglón del celular es `svg.icon.chev` en todas, también en `tickets` y `all-tickets`.
- `.notice > span > svg` (el ícono envuelto) de `ai-authorize` pasa a `svg` directo.

**I11 · Lo que la maqueta define dos veces queda como está.** `.adj-qty` y `.adj-calc` (el «Hay N» de Stock)
están en `v15.css` y otra vez en `depot.css`, con otro alto; `.table .group-row` dos veces en `depot.css`;
`.split`, `.list-col` y `.steps` en el kit (o en `block.css`) y en `sales-customers.css`. La copia es tal cual
y cada pantalla carga sus hojas: el componente se ve según la hoja que cargó la pantalla, y la página de
muestra (§ 8) muestra la pieza con cada hoja. Ninguna pantalla cambia (C9a y C9b). La página de muestra carga
a la vez las hojas del depósito y de Negocio, así que ahí la pieza del kit se ve con la última que cargó; las de
C9b, en cambio, valen solo dentro de su sección (§ 8.3).

**I12 · La columna de un número va a la derecha en todas,** con `th.r` y `td.r`, como en 25 pantallas. Las de
`sales-customers` (`customer`, `customers`, `free-items`, `not-sold`, `to-remember`) usan hoy `th.num` y
`td.num`, que no alinean. **Cambia cómo se ven** esas cinco: los importes pasan a la derecha (C6).

## 6. Lo que ya existe

`views/v15/ui/` y `views/v15/frame/` se escribieron de memoria (ADR-034): tienen lo que piden las reglas (la
espera, las teclas, el ojo, los textos del modelo, el teclado), pero con otras clases. Lo que se conserva es
el comportamiento; el HTML pasa a ser el de la maqueta, y su hoja propia se borra.

| Hoy | Qué dibuja hoy | Contra la maqueta | Qué pasa |
|---|---|---|---|
| `ui/icon/Icon` | `svg.icon`, `svg.icon-s|l|xl` | igual | **Hecho** (C1) |
| `ui/button/Button` | `btn`, `btn-dark`, `sm`, `lg`, el texto suelto, `spinner`, `span.key`, `span.hint` | igual | **Hecho** (C1): se quedó con `useWaiting` y la tecla |
| `ui/key/Key`, `Hint`, `ShortcutKey` | `span.key[data-scope]`, `span.hint` | igual (Configuración → Atajos dibuja su `.kcap`) | **Hecho** (C1) |
| `ui/help/HelpQ` | `button.help-q` + `div.popover > div.help-pop > div.help-title + div.help-body` (c) o `Sheet` (p) | igual | **Hecho** (C2) |
| `ui/help/Said` | la forma corta con su «?» | — | **Se queda** (no dibuja clases propias) |
| `ui/disclosure/Disclosure` | `details.disclosure[.in-card]` | igual | **Hecho** (C6): suma `className`; su hoja solo apaga el movimiento |
| `ui/empty/Empty` | `section.empty > span.empty-badge + h2.empty-title + p.empty-line` | `div.empty > div.badge + div.t-section + p` | **Hecho** (C6) |
| `ui/dialog/Dialog`, `Drawer` | `backdrop`, `dialog sm`, `div.dialog-head > div.head-icon + div.titles + button.close-x`; `aside.drawer` | igual | **Hecho** (C2) |
| `ui/sheet/Sheet`, `Page`, `MenuSheet`, `PickFrom`, `Choose`, `AskQty` | `backdrop`, `grabber`, `div.sheet-head`, `div.sheet-foot`; `section.page` | igual | **Hecho** (C2) |
| `ui/toast/Toast` | `div.toast > span` y `button.btn.sm` | igual | **Hecho** (C2) |
| `ui/dots/DotsMenu` | `button.btn.btn-plain.btn-icon.dots` + `div.popover > div.dots-menu.menu-list` | igual | **Hecho** (C2) |
| `ui/dots/MenuItems` | `div.dots-group`, `div.t-label` | igual | **Hecho** (C2) |
| `ui/dots/FlipCard`, `ui/dots/DotsShown` | la ficha que se da vuelta; lo del «…» a la vista | la maqueta no da vuelta la ficha: abre el «…» de la ficha (`dots-corner`) | **Se pregunta** antes de seguir: la maqueta no lo dibuja |
| `ui/tabs/Tabs` | `div.tabs > button.tab > span.tab-count` | `nav.tabs > a.tab > span.count` (c), `nav.ph-tabs > div.strip > a.ph-tab` (p) | **Hecho** en la computadora (C3): el marco usa `frame/Tabs`, y la píldora (`ui/tabs/ink.ts`) es de los dos; `ui/tabs` queda solo para la página del kit |
| `ui/stat-pill/StatPills` | `fieldset.stat-pills` | ninguna pantalla lo usa (I1) | **Borrado** (C8) |
| `ui/search-top/SearchTop` | `search-top > label.search-box`, `scan-btn` | ninguna pantalla lo usa (I1) | **Borrado** (C8); `Search` lo reemplaza |
| `ui/go-row/GoRow` | `button.go-row > span.grow > span.go-title` | ninguna pantalla lo usa (I1) | **Borrado** (C8); Administración del celular usa `PhoneItem` |
| `ui/hero/Hero` | `div.hero > span.hero-label, span.hero-n, span.hero-line` | ninguna pantalla lo usa (I1); la pieza real es `dp-hero-n` | **Borrado** (C8); es `DepotHero`, de la familia del depósito (C9a) |
| `ui/group-head/GroupHead` | `div.group-head` | igual | **Hecho** (C6): es `SectionHead` |
| `ui/setting-row/SettingRow` | `div.setting > span.s-name, span.s-range, span.s-ctl` | `div.setting > div.s-name, div.s-what, div.s-ctl > span.s-range + control, div.s-msg` | **Hecho** (C8): `ui/settings/`, con `Settings` |
| `ui/split/Split` | `div.split > div.split-list + aside.split-card` | `div.split > div.list-col + aside.detail-pane` o `aside.card.detail` (I4) | **Hecho** (C8), con `DetailPane` |
| `ui/amount/Amount`, `ui/hidden/Hidden` | `span.amount` con `amount-value` y `amount-mask` | la maqueta cambia el texto | **Se quedan**: es lo que la regla pide (R1.13) y la maqueta resuelve con JS |
| `ui/payment-method/PaymentMethod` | `div.pay-method > button.pay-pick > pay-dot, pay-name, pay-amount` | los medios de `charge.css` | **Hecho** (C9b): se borró; es `PayMethod`, de la familia de Cobrar |
| `ui/progress-wait/ProgressWait` | sin medida, `ProgressNote`; con medida, `div.progress-wait > progress` | `span.progress-note > span.spinner` (la maqueta no dibuja la barra de avance) | **Hecho** (C1); la barra con avance y «Listo» van en su hoja (R7.3) |
| `ui/palette-pick/PalettePick` | `palette-pick`, `pal-*` | igual | **Se queda** |
| `ui/row-action/RowAction` | un `Button` | — | **Se queda** |
| `frame/Frame` | `main`, `ph-app`, `ph-scroll`, `offline-banner` | `div.app > nav.sidebar + div.main`; `div.ph-device > div.ph-app …` | **Hecho** (C3 en la computadora, con `AppFrame` y `ScreenArea`; C4 en el celular, con `PhoneFrame`) |
| `frame/Side`, `frame/Side/Marks` | `sidebar`, `brand`, `collapse`, `sidebar-foot`, `foot-row`, `person` | igual, más `nav-part > span.label + span.count + span.key` y `conn-light` | **Hecho** (C3): dibuja `Sidebar`, `NavPart` y `PersonButton` |
| `frame/Header` | `header.header > div.titles + div.actions`; `ph-head`, `ph-title-row`, `ph-actions`, `ph-status` | igual | **Hecho** en la computadora (C3): `h1.t-title`, `crumb` y los botones de la pantalla (`ScreenActions`) |
| `frame/TabStrip` | `tabs`, `tab-count`, `tab-measure`, `tab-more-pop` | `nav.tabs > a.tab > span.count`, `span.tab-ink`; en el celular `ph-tab-more` | **Hecho** en la computadora (C3); el celular es `phone/PhoneTabs` (C4) |
| `frame/BottomBar` | `nav.ph-nav > … span.pip` | igual | **Se queda**, con `PhNav` adentro |
| `frame/ConnectionCard`, `frame/PhoneStatus` | `status-card`, `status-line`, `conn-spinner`; `st-pill` | igual, más `svg.can-phone` y `small.meter-kb` | **Hecho** `ConnectionCard` (C3, sobre `StatusCard` y `ConnLight`, sin `conn-spinner`); `PhoneStatus`, C4 |
| `frame/Eye`, `frame/ThemeToggle` | `eye-btn`; `theme-btn` | `button.eye-btn.btn.btn-plain.btn-icon`; `theme-btn > span.theme-ico.sun|moon` | **Hecho** en la computadora (C3) |
| `frame/NoPermission` | `card no-permission > door, np-body, np-acts, np-who` | igual (c); la forma plana en el celular | **Hecho** (C3 en la computadora, `NoPermissionCard`; C4 en el celular, `PhoneNoPermission`) |
| `frame/NoLongerAllowed` | `lost-*` | la maqueta no lo dibuja | **Se queda**, con hoja propia (02 · R7.8) |
| `frame/Notices` | `version-notice`, `update-block`, `crash-detail`, `wait-float` | `Toast` (versión nueva), `div.blocker > div.card.raised` (actualizar), `Dialog` «Algo salió mal» | **Hecho** el bloqueo (C3, `Blocker`); la espera del marco se borró: la dice el botón (`ProgressNote`) |
| `frame/More`, `frame/PersonMenu` | `more-pop`, `side-pop`, `person-pop`, `menu-list` | `Popover` + `MenuList` (c), la hoja con `div.list` (p) | **Hecho** (E1a.54): sobre las piezas comunes, sin hoja propia |
| `frame/Soon`, `frame/TestRibbon`, `frame/brand/Logo` | `soon-page`, `test-frame` con `test-sign`/`test-tape`, el logo | `soon-page`, `div.test-frame > span`, `img.logo…` | **Hecho** (C3): `Soon` y `TestFrame`; `TestRibbon` se borró |

Las hojas propias de `ui/` y `frame/` (unas 3.700 líneas, contando `styles/`) se borran a medida que cada
componente dibuja la clase de la maqueta; quedan solo las que dibujan lo que la maqueta no tiene (`amount.css`,
`hidden.css`, `print.css`, `no-longer-allowed.css`, la barra de avance).

## 7. El orden de construcción

Lo más usado va primero, y cada paquete entra en una sesión. Cada uno: escribe sus componentes sobre la copia
de la maqueta, los suma a la página de muestra (§ 8) con todas sus variantes y estados, cambia por ellos lo
que ya existe (§ 6) en las pantallas hechas (`administration`, `audit-log`, `keyboard-shortcuts`) y corre las
pruebas de lo que tocó. Cada paquete unifica en la copia las inconsistencias de § 5 que toca.

| Paquete | Qué deja | Depende de | Unifica |
|---|---|---|---|
| **C0 · La página de muestra** (E1a.59) | La página de § 8, vacía, con la maqueta al lado | La copia de la base en `src/` (E1a.50) y este catálogo (E1a.51) | — |
| **C1 · La base** (E1a.60) | `Icon`, `Key`, `Hint`, `Button`, `Pill`, `Pills`, `Count`, `Dot`, `Soon`, `Thumb`, `Avatar`, `Tile`, `TypeIco`, `Meter`, `Skeleton`, `Spinner`, `ProgressNote`, `Money`; ajusta `ui/button`, `ui/icon`, `ui/key` y borra `key-hint`, `mark`, `offline-pill` | C0 | I10 |
| **C2 · Las capas** (E1a.61) | `LayerRoot`, `Dialog`, `Drawer`, `Popover`, `MenuList`, `DotsMenu`, `Toast`, `HelpQ` con su globo y su hoja, `Explain` y `Calc`, `Sheet`, `MenuSheet`, `PickFrom`, `Choose`, `AskQty`, `Page` | C1 | I10 |
| **C3 · El marco de la computadora** (E1a.62) | `AppFrame`, `Sidebar`, `StatusCard`, `Header`, `Tabs`, `ScreenArea`, `OfflineBanner`, `TestFrame`, `Blocker`, `NoPermission`, `Soon`, el lector de códigos de la computadora | C1, C2 | — |
| **C4 · El marco del celular** (E1a.63) | `PhoneFrame`, `PhHead`, `PhCompact`, `PhTabs`, `ActionBar`, `BarRow`, `PhNav`, `NoPermission` del celular, la hoja del pedido de foto, la cámara | C1, C2 | — |
| **C5 · Los campos y los filtros** (E1a.64) | `Field`, `Input`, `Select`, `Textarea`, `InputGroup`, `Check`, `Switch`, `Qty`, `Search`, `Chip`, `Chips`, `Segmented`, `PickButton` | C1 | I10 |
| **C6 · Tarjetas, listas y avisos** (E1a.65) | `Card`, `SectionHead`, `Facts`, `Disclosure`, `Notice`, `Empty`, `Table`, `PhoneList`, `PhoneItem`, `ListFoot`, `Pager` | C1, C5 | I5, I7, I8, I10, I12 |
| **C7 · Los números** (E1a.66) | `Stat`, `StatPill`, `Kpis`, `Kpi`, `PeriodBar`, `Steps`, `Track` | C6 | I2, I6, I9 |
| **C8 · Cómo se arma una lista** (E1a.67) | `ListTopBar`, `Split`, `DetailPane`, `SettingRow`, `Settings`; borra lo que I1 deja sin uso | C5, C6, C7 | I1, I3, I4 |
| **C9a · Familias: depósito y negocio** (E1a.68) | Las piezas de `depot.css`, `depot-phone.css` y `business.css` | C6, C7, C8 | I11 |
| **C9b · Familias: ventas, cobrar, listas y mejoras** (E1a.69) | Las piezas de `sales-customers.css`, `sc.css`, `charge.css`, `lists.css`, `tickets.css` | C6, C7, C8 | I11 |

Entre paréntesis, el número del paquete en el plan de trabajo. C3 y C4 van a la vez, y C5 a la vez que C2:
`PickButton` recibe como acción lo que abre `Choose`, sin importarlo. Cada pantalla se arma con los
componentes y se conecta al servidor cuando están los paquetes que usa, en el orden del plan de trabajo; una
pantalla que necesita una pieza de familia espera a su C9.

## 8. Cómo se mira que un componente dibuja lo mismo

Sin prueba de fidelidad automática: se mira, en el momento.

1. **La página de muestra, con la maqueta al lado.** La página del kit (`/kit.html`, `views/v15/kit/`) se
   rehace como un catálogo: una sección por componente, con cada variante y cada estado de § 4 dibujados con
   datos de muestra, y al lado un marco (`iframe`) con la misma pieza en la maqueta: la vitrina del kit
   (`common/index.html`, `common/phone.html`) o la pantalla y el estado donde aparece
   (`desktop/customers/index.html`, con el estado elegido en su panel). El marco tiene el ancho del
   dispositivo (1366 o 390), y la página cambia el modo y la paleta en los dos lados a la vez. La maqueta la
   sirve solo el servidor de desarrollo; la aplicación armada no la incluye, así `src/` sigue sin depender de
   `docs/`.

   Lo que precisó el código: en el servidor de desarrollo, `/kit.html` es la página de muestra
   (`views/v15/kit/showcase/`, que `kit.ts` baja aparte, así el armado no la trae); armada con `KIT_PAGE`,
   la misma dirección sigue siendo la página que miden las capturas del kit (frame.md § 7.10). La maqueta
   no la sirve Vite (`server.fs.allow`): Vite transforma lo que sirve, no deja pasar el HTML y vuelve JS
   cada hoja. La sirve tal cual, en `/__mockup/`, un paso del servidor de desarrollo
   (`tools/mockup/serve.ts`), que la página encuentra en `VITE_MOCKUP`. El ancho es el de la ventana:
   desde 900 px la página y el marco son de la computadora (la vitrina `common/index.html` o la pantalla, a
   1366 × 768); por debajo, del celular (`common/phone.html` o la pantalla, a 390 × 844), así el
   componente y la maqueta usan siempre el mismo kit. El modo y la paleta llegan al marco en su dirección
   (`?theme=…&palette=…`, que la maqueta ya entiende). Cada sección dice dónde está su pieza en la maqueta
   (`sections.ts`: la página, el selector de la pieza y, en una capa, lo que la abre), el marco se corre
   hasta ahí, y el paquete que la llena ajusta ese lugar si hace falta. `pnpm boot` arma la aplicación con
   la página del kit y mira que no traiga nada de la maqueta ni de la página de muestra.
2. **«Ver el HTML».** Un botón de cada sección muestra, uno al lado del otro, el HTML del componente y el de
   la pieza de la maqueta, sin el interior de los íconos y sin los atributos de la maqueta (`data-key-placed`,
   `data-tip`). Es para quien revisa: una diferencia se ve de un vistazo. No es una prueba y no corre en
   `pnpm check`.
3. **Las mismas hojas.** La página carga las hojas copiadas, no hojas propias; una sección que muestra una
   pieza de familia carga la hoja de su familia, y la que retoca una pantalla (§ 2.2) se muestra con esa
   hoja.

   Lo que precisó el código: una sección dice su hoja en `sheets` (la de la computadora y la del celular,
   el texto de la copia, que Vite da con `?raw`), y la página la pone en un `<style>` al lado de la muestra,
   dentro de `@scope ([data-sheet="…"])`, con la muestra marcada con ese `data-sheet` (`scope-sheet.ts`; los
   `@keyframes` quedan afuera, porque `@scope` no los toma). Así dos familias que definen distinto las mismas
   clases (`.split` y `.steps` en el kit y en Ventas y Clientes, I11) se ven cada una en su sección. Las
   secciones de Ventas y Clientes cargan también la de Cobrar, como sus pantallas, y las de Mejoras del
   celular la de las listas, de donde toman `pl-stat`. Las de C9a cargan su hoja en toda la página.
4. **Quién lo mira.** Cada paquete termina con su sección de la página de muestra completa; quien coordina la
   ola la abre y la mira en claro y en oscuro, en los dos anchos, antes de cerrar el paquete. Las capturas de
   `tests/screens/` siguen cuidando que un cambio sin querer se note después (ADR-034).
