# Diseño técnico · 07 · Catálogo (`catalog`), parte b1: el código de barras

Implementa la parte b1 del [capítulo 07](../../chapters/07-catalog/rules.md): R7.1 a R7.7, con sus
escenarios E39 a E55, y lo que trae en R1.1, R4.3 y R5.1; el lector del
[capítulo 03](../../chapters/03-device-link/rules.md), R9.1 a R9.8, con E47 a E58; y 08 · R7.3. Las
pantallas son las de [07](../../chapters/07-catalog/screens.md) y
[03](../../chapters/03-device-link/screens.md) (pantalla 2). Lo de antes del catálogo está en
[catalog.md](catalog.md) (el servidor) y [catalog-app.md](catalog-app.md) (las pantallas).
Corregido con sus dos revisiones ([diseño](catalog-barcode-design-review.md),
[seguridad](catalog-barcode-security-review.md)); lo que decidió Carlos está en § 12.

## 1. La idea técnica

- **El lector ya existe:** la entrada y el vínculo leen un QR con la cámara (`platform/camera/`,
  diseño de 01, § 10): `BarcodeDetector` donde el navegador lo tiene, y si no, ZXing
  (`@zxing/library`, ya en la aplicación), que se baja recién al abrir la cámara. Se le suma **qué
  códigos lee**: el QR, como hasta ahora, o los de los artículos (R9.1). No hace falta otra librería
  ni un ADR: es la misma decisión con otros formatos.
- **El código de barras es un dato más del producto,** como el IVA: se cambia con la misma ruta, la
  misma transacción, el mismo choque y el mismo «Deshacer» (diseño de 07, § 3). Lo nuevo es que puede
  quedar vacío y que hay que saber qué otro producto tiene el mismo (R7.4).
- **La búsqueda ya encuentra por código de barras** (R3.2, ADR-022): el índice tiene los códigos de
  cada producto. Lo que falta es que diga **cuántos lo tienen entero**, para abrir la ficha cuando es
  uno solo (R7.5, R7.6) sin que la pantalla lo deduzca.
- **El lector (`scanner`, glosario) es un servicio de la plataforma,** como la cámara y el espejo:
  cualquier pantalla le pide un código, sin saber si lo lee este dispositivo o el otro. El vínculo es
  una capa que se puede sacar (ADR-020): no lo importa nadie, sino que le cuenta al lector, por un
  punto de enganche, si hay otro dispositivo y cómo está. Sin el vínculo, el lector es la cámara de
  este dispositivo y la caja para tipear.
- **En la computadora lee el celular, por el espejo** (R9.5), con un valor por lado
  (`mirrorByOwner`): cada uno escribe solo lo suyo (lo que pide y lo que contesta), así ninguna
  escritura pisa a otra. **Lo leído lo usa solo el lado que lo pidió,** y solo para el pedido que
  tiene abierto: así un código no se guarda dos veces, ni abre dos fichas, ni llega tarde a otra
  pantalla. Si el celular no está conectado, el pedido espera en el valor de la computadora y llega
  con la foto del espejo al conectarse (R9.6).

## 2. Entidades

### `catalog.products` (migración `004-barcode`)

| Columna | Tipo | Para qué |
|---|---|---|
| `barcode` | `text`, nulo (ya existe) | El código de ahora: el de la lista o el cargado a mano (R7.1) |
| `barcode_manual` | `boolean not null default false` | Lo cargó o lo sacó alguien a mano: ninguna lista lo toca (R7.3, 08 · R7.3) |
| `barcode_from_list` | `text`, nulo | El que trae la lista, siempre, para que «Deshacer» vuelva a él (R7.3), como `vat_from_list` |
| `barcode_key` | `text`, nulo | El código sin signos ni mayúsculas (`codeOf`, el mismo de la búsqueda), para encontrar los repetidos (R7.4) |

- **La migración** llena `barcode_from_list` con el de ahora en una sola sentencia (nadie lo cambió a
  mano todavía) y `barcode_key`, que se calcula en TypeScript, en tandas de 1000 con `fillColumn`
  (`migrations/fill-column.ts`, el mismo de `002` y `003`), que recorre por la clave primaria en orden.
- **Índice:** `create index on catalog.products (barcode_key) where barcode_key is not null`. Los
  repetidos se buscan por él; son pocos por código.
- **Sacarlo a mano** es `barcode = null, barcode_manual = true`: queda sin código y la lista no se lo
  vuelve a poner (E44).

### Cuándo dos códigos son el mismo

`codeOf` ya iguala mayúsculas y signos («A-1.2» y «a12»). Se le suma una regla de los códigos de
artículos: **un UPC-A de 12 números es el mismo código que el EAN-13 con un 0 adelante**. Un lector lo
puede dar de una forma y la lista traerlo de la otra; sin esto, escanear un artículo importado diría
«Ningún producto tiene el código». `codeForms` (en `src/shared/search/words.ts`, sin tecnología)
devuelve las formas de un código: las dos, si son 12 números o 13 que empiezan con 0, contando solo
los dígitos del 0 al 9. **Se igualan solo al buscar un código entero,** no en el índice: así «07» no
trae como empezados todos los UPC-A que empiezan con 7. `barcode_key` guarda la forma de 13. El UPC-E
(el corto, de 8) no se iguala con su UPC-A (R3.2, E51).

### El código cargado a mano

`barcodeOf(text)` (en `src/shared/catalog/barcode.ts`, sin tecnología, la usan el servidor y la
aplicación): le saca los espacios y los signos ASCII (R7.1, E53: «AB-123.4» → «AB1234») y devuelve el
código si lo que queda es `^[A-Za-z0-9]{4,32}$`, o nada. Las letras con tilde o la ñ no son signos:
un código con ellas no se guarda. El de la lista no pasa por acá: queda como viene.

## 3. El servidor

### API

Las formas y los errores, en `src/shared/contracts/catalog.ts`.

| Ruta | Qué cambia | Consultas |
|---|---|---|
| `POST /api/catalog/products/:id/barcode` | Nueva. `{ before: string \| null, value: string \| null }` o, para «Deshacer» hacia el de la lista, `{ before: string \| null, fromList: true }`, con `before` de hasta 64 caracteres. Con «Cambiar los datos de un producto» (R7.2), el mismo límite por persona que los otros cambios. `value` pasa por `barcodeOf` en el servidor y se guarda lo que devuelve; `null` es «Sacar el código»; si `barcodeOf` no devuelve nada, `400 invalid-barcode` (E42). Con `fromList`, el servidor pone el `barcode_from_list` de ahora, tenga los signos que tenga, y lo deja de la lista. Contesta como los otros cambios: el renglón, `409 product-changed`, `409 list-applying`, `404` | 3: traba y lee el producto, escribe; más abrir y confirmar. No lee el paso del redondeo: el código no cambia el precio |
| `GET /api/catalog/products/:id` | La ficha suma `barcodeManual`, `sameBarcode` (hasta 3 productos con el mismo `barcode_key`, `{ id, description, discontinued }`, dados de baja también, R7.4, E43) y `sameBarcodeMore` (cuántos más) | Ninguna más: una subconsulta por el índice, en la misma |
| `GET /api/catalog/products` | La página suma `byCode`: cuántos productos activos tienen entero el código escrito (R3.2, R7.5, R7.6), **sin mirar los filtros** (E55), y `byCodeId`, el producto cuando es uno solo. Sale del índice y queda con el resultado el minuto por sesión. Con `byCode` 0 y un texto que es un código entero, suma `byCodeGone`: el primer dado de baja con ese `barcode_key` en sus formas, `{ id, description, discontinued }` (R7.5, E52), solo en la primera página. Es «un código entero» si no tiene espacios y tiene algún número (`rules/codes.ts`): una palabra no hace la consulta de más, y un código cargado a mano solo de letras no se busca entre los dados de baja. En «Dados de baja», `byCode` cuenta solo los códigos en el índice, sin buscar lo escrito, y los números de arriba son de todo el catálogo | Ninguna más; con `byCode` 0, una por el índice de `barcode_key` |

- **La regla del cambio** se suma a `rules/changes.ts` como un `Change` más (`field: 'barcode'`):
  choca si `before` no es el de ahora (comparado tal cual, con `null`), es `same` si no cambia, y
  escribe `{ kind: 'barcode', barcode, manual }`: con `value`, `manual` es `true`, también si es el
  mismo que trae la lista (lo cargó alguien, R7.3); con `fromList`, el de la lista y `manual`
  en `false` (E41). Quien cambia no puede marcar como «de la lista» un código que la lista no trajo: la
  próxima lista lo pisaría. `changeIn` no lee el paso ni calcula el precio para este cambio.
- **La escritura** (`data/changes.ts`) pone `barcode`, `barcode_manual` y `barcode_key` en la misma
  sentencia.
- **Se guarda como se escribió,** sin espacios alrededor: el lector y quien lo tipea lo dan igual que
  la etiqueta. Buscar no distingue mayúsculas.
- **Los repetidos no se calculan al guardar:** la ficha los pide al abrirse y la aplicación la vuelve
  a pedir después de un cambio de código (§ 4), así la respuesta del cambio sigue siendo el renglón,
  como las demás.

### Las listas (08 · R7.3)

`data/products.ts` aplica el código como el IVA: `barcode_from_list` siempre; `barcode` y `barcode_key`,
solo si `barcode_manual` es falso (E40). Un producto nuevo arranca con los tres de la lista. El
`barcode_key` de cada fila lo calcula `keyed()`, que ya calcula la clave de la descripción y de la
marca. **La vista previa de una lista** (08) no muestra como cambio el código de un producto cargado
a mano: no muestra el código de barras de ningún producto.
**Una lista sin la columna del código** no toca los códigos (08 · R7.3, E54): `price-lists` manda el
código de cada fila como `undefined` si su lector no tiene esa columna y `null` si la celda está vacía;
en la sentencia, una marca por fila (`hasBarcode`) deja `barcode`, `barcode_key` y `barcode_from_list`
como estaban. Como la lista se aplica después de leída, `price-lists` guarda esa marca en cada fila,
en `list_rows.barcode_read` (su migración `005-barcode-read`; diseño de 08, «`price_lists.list_rows`»).

### La búsqueda

- `src/shared/search/`: `Found` suma `byCode` y `byCodeId`: los productos activos con el código entero
  en cualquiera de sus formas (§ 2), contados antes de los filtros de marca y «Sin precio». Así,
  escanear con un filtro puesto abre igual la ficha del producto que lo tiene, aunque la lista no lo
  muestre. Cuenta el código del proveedor y el de barras, como R3.2: lo que se escribe entero es un
  código, sea cual sea.
- **Con «Dados de baja»** se busca en la base, como hoy; esa consulta suma el código de barras entero
  (`barcode_key` en sus formas) a lo que ya busca. `byCode` sigue saliendo del índice: cuenta los
  activos.
- **Al cambiar un código,** el producto se pone al día en el índice por la cola de siempre
  (`ctx.changed`), como al cambiar un margen.
- **Un producto dado de baja no está en el índice:** con `byCode` 0, la página dice si un dado de baja
  tiene el código (`byCodeGone`), y la pantalla lo dice en vez de «Ningún producto tiene el código»,
  con un acceso a su ficha y sin ofrecer cargarlo (R7.5, E52).

### La auditoría

`products.barcode-changed` en `src/shared/audit-log/products.ts`: el producto y `barcode: { before,
after }`, con `null` como «Sin código» (R5.1, E50). Lo leído con la cámara no se anota (R9.8).

## 4. La aplicación: el catálogo

| Archivo | Qué cambia |
|---|---|
| `api.ts`, `schemas.ts` | El cambio del código; `byCode` en la página, con `byCodeId` y el `id` de `byCodeGone` como UUID (otro texto no entra); `barcodeManual` y `sameBarcode` en la ficha |
| `product/changes.ts` | El cuarto cambio, con su texto de error de R7.1 (el servidor contesta `invalid-barcode`, un error del catálogo) y «Deshacer»: hacia un código a mano, con `value`; hacia el de la lista, con `fromList` |
| `product/barcode.ts` | Nuevo, sin tecnología: lo que dice la ficha del código («Sin código de barras», «cargado a mano», «También lo tiene …», «y N más») y si se ofrece «Sacar el código». Va en las líneas de la ficha (`lines.ts`), aparte del renglón de la marca y el código del proveedor |
| `product/use-barcode.ts` | Nuevo: la caja del código con su texto (hasta `barcodeInputMax` letras), guardar con Enter o con lo leído (con `barcodeOf` de `shared`, R7.1) y «Sacar el código» |
| `product/use-product.ts` | La caja, el lector para ella y buscar los repetidos; pedir de nuevo la ficha después de un cambio de código, para los repetidos. `newer()` compara también el código: si otro lo cambió, el renglón de la lista se pone al día. Compara con el renglón de cuando llega la ficha y, si la ficha llegó antes que la página, cuando llega el renglón. Lo que no se guardó del código se dice junto a su caja; lo de los otros datos, arriba de ellos |
| `products/use-read.ts` | Nuevo: lo leído en la búsqueda, Enter, el aviso y el modo «Elegí a qué producto cargarle el código» |
| `pages.ts` | `openProduct` no navega con un identificador que no es un UUID: se pega a la dirección |
| `products/use-products.ts` | La marca de lo leído, la página recién llegada de lo pedido ahora y `useReconnect` |
| `products/assign.ts` | Nuevo, sin tecnología: qué pasa con un código según `byCode` (abrir la ficha, la lista o el aviso), el texto del aviso y el esquema del modo de cargarlo |
| `texts.ts` | Los textos nuevos: el corto a la vista y el largo en su «?» (Zócalo 00 · R3.2) |
| `shortcuts/` | Alt + E y Alt + K |
| `scanner/` | Nuevo, la parte del catálogo del lector: sus lugares (la búsqueda y la caja del código de un producto). Se piden con `scanner.open` de la plataforma |

- **Lo leído en la búsqueda** (R7.5) se escribe en la búsqueda, se pide sin la espera de 150 ms de
  lo tipeado y queda marcado como «leído». Cuando llega la página de ese texto: con `byCode` 1, se
  abre la ficha de `byCodeId` (en la computadora, al lado; en el celular, en su lugar), aunque los
  filtros lo dejen fuera de la lista; con más de 1, nada más; con 0, el aviso «Ningún producto
  tiene el código …» con «Cargarlo a un producto» si la persona tiene «Cambiar los datos de un
  producto» y `barcodeOf` da un código (si no, solo el aviso). Si lo tiene un dado de baja, el aviso de arriba. Escribir otra letra saca la marca.
- **Enter en la búsqueda** (R7.6, E47) hace lo mismo que lo leído con `byCode` 1, con la página que ya
  llegó para ese texto; si todavía no llegó, espera esa. Con 0 o con varios, Enter no hace nada nuevo
  (no hay aviso: un texto escrito a mano no es un código leído). La búsqueda es un formulario: Enter
  lo manda con la navegación en la computadora y con el navegador en el celular, sin que la vista
  escuche teclas.
- **El modo de cargarlo** es un valor espejado (`catalog.assign`, un código ya pasado por `barcodeOf` o nada, con
  ese esquema; el aviso guarda ese código, y sin él no ofrece cargarlo): pone la búsqueda
  vacía con «Elegí a qué producto cargarle el código …» y «Cancelar». Elegir un producto manda el
  cambio de código con `before` igual al de su renglón, abre su ficha con «Deshacer» y sale del modo.
  El cambio se manda al elegir (clic o toque, o Enter sobre el marcado), no al pasar por los
  productos con ↑ ↓: el modelo tiene `choose(id)` (elegir con el puntero) y `mark(id)` (marcar con
  ↑ ↓); fuera del modo los dos abren el producto, y en el modo el primero carga el código y el segundo
  solo marca. La vista llama a uno u otro según el clic traiga `detail` (la navegación con ↑ ↓ no lo
  trae). Los accesos de la ficha («También lo tiene …», «y N más») y el del aviso («Ver su ficha»)
  usan `open(id)`: siempre abren y nunca cargan. Mientras se guarda uno, elegir otro no manda nada.
  Mientras dura el modo, «Escanear» no está y Alt + E no abre el lector para la búsqueda
  (`canScan`). Si el marcado ya no está en la lista (se buscó otra cosa), Enter no hace nada.
  Si otra persona le cambió el código recién, se dice con el de ahora y el modo sigue. Si no se guarda
  (`409`, `403`, sin conexión u otro error), dice lo de siempre (diseño de 07a2, § 3) y el modo sigue,
  para elegir de nuevo o cancelar. Esc o «Cancelar» salen sin cambiar nada. Lo hace solo quien elige:
  el otro lado lo ve por el espejo. **El modo que llega del otro dispositivo se usa solo con el
  vínculo conectado** (`scannerPeer`, como lo que contesta el otro al lector, § 5); el que se empezó
  en este, siempre.
- **La página que cuenta** para lo leído y para Enter es la que llega para lo pedido ahora: la que
  se ve mientras tanto (la anterior) no abre ni avisa nada. Con el aviso a la vista, la lista vacía no
  dice además «Ningún producto con eso».
- **La ficha:** la sección del código va debajo de la descripción, antes del precio (lo decidió
  Carlos: quien escanea en el local lo ve sin bajar). El código de ahora se ve arriba de la caja, que
  empieza vacía; lo que se tipea es de
  quien lo tipea y no se espeja (como la caja del margen). Enter guarda lo que da `barcodeOf` (R7.1); si no da nada, dice «Un código de 4 a 32 letras y números»
  sin mandar nada. Esc vuelve a la búsqueda sin guardar. «Escanear el código» abre el lector para la
  caja: lo leído se guarda al llegar, con la misma validación. «Sacar el código» manda `null`.
- **Sin conexión,** lo leído queda escrito en la búsqueda en gris (R7.7, E48). **Al volver la
  conexión, la lista se pide sola:** `use-products.ts` usa `useReconnect`
  (`platform/server/reconnect.ts`), que hoy no usa, con «Reintentar» como prueba; lo leído conserva
  su marca y, al llegar la página, hace lo de arriba. En la ficha, la caja y «Escanear el código» se
  ven apagados.
- **Sin el permiso,** el código y los repetidos se ven, y la caja, «Escanear el código» y «Sacar el
  código» no están (R4.2); «Cargarlo a un producto» tampoco.

## 5. La aplicación: el lector (Zócalo 03 · R9)

### La cámara, `platform/camera/scan.ts`

La cámara no nombra nada del negocio ni lee la configuración: lo que lee, el tope de lo leído y sus
tiempos se le pasan al llamarla, y sirve igual en otra aplicación.

- `scan(video, onText, onFail, options)` recibe qué lee (`kind`): `'qr'` o `'linear'`, los de barras
  de una línea (EAN-13, EAN-8, UPC-A, UPC-E, Code 128 y Code 39). En `options` van además el tope de
  caracteres (`maxLength`; si falta, el de su tipo: 2000 el QR y 64 los de una línea), cada cuánto mira
  un cuadro (`everyMs`) y a cuánto se apaga sin leer nada (`idleMs`). Las vistas la usan desde
  `platform/view/camera.ts`, que le pone los tiempos de `platformSettings.camera`.
  `BarcodeDetector` se usa si `getSupportedFormats()` tiene todos los formatos pedidos; si no, ZXing con
  `BrowserMultiFormatReader` y esos formatos como pista. El QR queda como está.
- **Un cuadro cada 250 ms, desde el ciclo de `scan`,** con los dos detectores: ZXing decodifica un
  cuadro por vez (no con `decodeOnce`, que reintenta solo y sin fin) y se cierra con `reset()`.
- **Code 39 no tiene dígito de control:** se toma recién cuando dos cuadros seguidos leen lo mismo.
  Los otros cinco lo tienen y se toman al primero.
- **Lo leído se comprueba:** que su formato sea uno de los pedidos (el que dice el detector, no solo la
  pista que se le dio) y que sean de 1 hasta el tope de caracteres ASCII imprimibles (0x20 a 0x7E), con
  `isPrintable(text, max)` (`platform/camera/accept.ts`): ni caracteres de control ni los que dan
  vuelta el texto.
- **Apagar es apagar:** después de apagada, nada avisa un código, y una cámara que llega después de
  apagar (la persona dio el permiso tarde) se apaga apenas llega. `scan` escucha `visibilitychange` y
  se apaga al ocultarse la pestaña; también a los `camera.openMaxMs` (2 minutos) sin leer nada, y
  avisa por qué. La entrada y el vínculo se cierran en los dos casos; el lector, al ocultarse, solo
  apaga la cámara: el pedido sigue y se vuelve a abrir con «Abrir la cámara» (a los 2 minutos sí se
  cierra, E57).
- La cámara no le pide nada al servidor (R9.1): lee sin internet.

### El pedido, `platform/scanner/`

Un servicio de la plataforma (ADR-020, «Los servicios de plataforma»): no nombra productos ni
ferreterías, solo «este lado» y «el otro». Arranca con la aplicación, una sola vez.

- **Genérico y enganchado aparte:** `createScanner(deps)` (`platform/scanner/create.ts`) no importa
  nada de la aplicación; recibe si este lado es el celular (`phone`), si el otro está conectado
  (`connected`), la dirección que escucha (`path`), el tope de un código (`codeMax`) y cuánto espera un
  pedido (`waitMs`), y opcionalmente el espejo. `platform/scanner/scanner.ts` es el de Ferrebress: lo
  arma con `isPhone`, `scannerPeer`, el router y `platformSettings.scanner` (64 caracteres y 10
  minutos). El esquema de lo espejado se arma con ese tope (`scannerShapeOf(codeMax)`, en `shape.ts`).
  Lo que lo ata todavía a la plataforma: los lados se llaman celular y computadora, y usa su espejo,
  su `createStore` y la forma de su router.

- **Pedir:** `scanner.open(place, onCode)` desde el modelo de una pantalla. `place` es un texto de
  hasta 60 letras que la pantalla elige y valida (en el catálogo, `catalog.search` o
  `catalog.barcode:<id>`); el lector no sabe qué es. Hay un solo pedido abierto por dispositivo: uno
  nuevo cierra el anterior.
- **Lo que se espeja,** con `mirrorByOwner` (clave `scanner`, un valor por lado):
  `{ ask: { nonce, place } | null, answer: { nonce, code } | null, cancel: nonce | null }`, con su
  esquema estricto (`code` como lo comprueba la cámara, `nonce` de 16 letras). Cada lado escribe
  solo el suyo: lo que pide (`ask`), lo que contesta a un pedido del otro (`answer`) y si cerró un
  pedido del otro (`cancel`).
- **El pedido abierto vive fuera del espejo,** en la memoria del lado que pide: `{ nonce, place,
  onCode }`. Un `answer` del otro se usa solo si trae ese `nonce`; se usa una vez y cierra el pedido.
  Un `answer` viejo, de otro pedido o de otra pantalla, no hace nada, y uno que llega con el vínculo
  sin conectar (`scannerPeer` distinto de `connected`) tampoco: un celular cortado como perdido que
  todavía espeja (Zócalo 03 · E39b) no elige el código. Los pedidos del otro que este lado ya contestó o
  cerró no se vuelven a mostrar.
- **Cerrar** (la ×, Esc o «Cancelar»): quien pidió pone `ask` en nada; el otro, `cancel` con ese
  `nonce`, y quien pidió cierra al verlo. **Cambiar de pantalla** cierra el pedido propio y el del
  otro que se está contestando (R9.6): el lector escucha la dirección (`platform/router.ts`), no lo
  que hay abierto encima (la hoja del propio lector no la cambia; elegir otro producto, sí, y por eso
  cierra el pedido de la caja de la ficha). Un pedido que espera vence a los
  `scanner.waitMs` (10 minutos).
- **Contestar desde cualquiera de los dos:** el celular, con la cámara; los dos, con la caja para
  tipear (R9.3). Si contesta el mismo lado que pidió, no pasa por el espejo.
- **El otro dispositivo, por un punto de enganche:** `scannerPeer`, un `createStore` de la plataforma
  con `{ kind: 'none' | 'unlinked' | 'away' | 'paused' | 'connected', link?, resume? }`. Lo llena el
  vínculo desde su carpeta `device-link/scanner/peer.ts`, con su estado y sus acciones («Vincular el
  celular», «Reanudar»). Sin el vínculo es `none`: no se ofrece leer con otro dispositivo.
- **Qué ve cada lado:** `scannerView` (`platform/scanner/view.ts`, puro) recibe el pedido propio, el
  `ask` del otro, si este es el celular (`isPhone`), `scannerPeer` y si la cámara falló, y devuelve el
  estado, si hay caja para tipear y qué acciones se ofrecen:

| Estado | Cuándo | Qué muestra |
|---|---|---|
| `closed` | Nadie pidió | Nada |
| `camera` | El celular, con su propio pedido o después de «Abrir la cámara» | La cámara y la caja para tipear |
| `asked` | El celular, con un pedido de la computadora, o el propio con la cámara apagada al ocultarse la pestaña | «La computadora quiere escanear» (o «Escanear», si es el propio), «Abrir la cámara» y «Cancelar» |
| `remote` | La computadora, con su pedido y el celular conectado | «Leyendo con el celular…» y la caja para tipear |
| `watching` | La computadora, con un pedido del celular | «Leyendo con el celular…» y la caja para tipear, que le contesta al celular |
| `waiting` | La computadora, vinculada sin conectar (`away`) | «Abrí Ferrebress en el celular» y la caja; el pedido sigue |
| `paused` | La computadora, con el espejo en pausa | «El espejo está en pausa» con «Reanudar» (`resume` de `scannerPeer`) y la caja; al reanudar, el pedido llega al celular (R9.6, E56) |
| `unlinked` | La computadora, sin celular vinculado | Que el lector es la cámara del celular, «Vincular el celular» y la caja |
| `typing` | La computadora sin el vínculo (`none`) | Solo la caja |
| `blocked` | El celular, si la cámara no se pudo abrir | «No se puede usar la cámara» y cómo dar el permiso en ese navegador (R9.4); la caja sigue |

- **La cámara se prende siempre con un toque en el celular:** «Abrir la cámara» con un pedido de la
  computadora, «Escanear» si lo pide el celular. Un pedido de la computadora nunca la prende solo.
- **El pedido que espera** (`waiting`) es el `ask` de la computadora: al conectarse, el celular recibe
  la foto del espejo, va a la pantalla de la computadora (R6.3) y ve `asked`.
- **La hoja es del marco, no del vínculo:** sus textos (`frame/scanner/texts.ts`; cómo dar permiso a
  la cámara según el navegador es de la cámara, `platform/camera/permission.ts`) y su modelo
  (`frame/scanner/use-scanner.ts`) están en el módulo del marco, que es parte del centro del código. El modelo arma `scannerView` con lo tipeado, lo que dice cada
  estado, el título de la pregunta, el tope de la caja y los textos de la cámara (los cortos y, en su «?», los largos), y
  qué pasa cuando la cámara se apaga sola. Sin el vínculo, la aplicación compila y el lector es la
  caja y la cámara de este dispositivo (ADR-020).
- **Lo leído o tipeado se comprueba igual:** de 1 a 64 caracteres imprimibles, sin los espacios de
  los bordes (`isPrintable` con `scanner.codeMax`, de la cámara). Lo que no, dice «Un código de hasta 64 letras, números o
  signos» y no se manda.

### La parte del catálogo

- **El pedido de la caja es de un producto** (`catalog.barcode:<id>`): elegir otro producto, o cerrar
  la ficha, cierra el lector. Lo leído se guarda con el `before` que se vio al pedirlo: si el producto
  cambió mientras tanto, es el choque de siempre (R1.5).
- **Un solo pedido por pantalla,** desde `use-products.ts`: la ficha le pide a la lista que abra el
  lector para su caja, así no hay dos registros.

### Las vistas

| Archivo | Qué muestra |
|---|---|
| `views/basic/ui/camera/Camera.tsx` | Suma qué lee, lo que va debajo (la caja para tipear, R9.3), el cierre solo de `scan` y quién dice que falló; el marco ancho y bajo para los códigos de artículos |
| `views/basic/frame/scanner/Scanner.tsx` | Nuevo: el lector según `scannerView`, en la computadora como una hoja chica sobre la pantalla y en el celular a pantalla completa. Se monta una vez, en el marco de la aplicación |
| `views/basic/catalog/Products.tsx` | «Escanear» al lado de la búsqueda, el aviso de «Ningún producto» y el modo de cargarlo |
| `views/basic/catalog/Product.tsx` | El renglón del código, la caja, «Escanear el código», «Sacar el código» y los repetidos con su acceso («y 2 más» si hay más de 3) |

## 6. El teclado

- `catalog-products.scan`, **Alt + E**: con el cursor en la caja del código, el lector para la caja;
  en cualquier otro lugar de la pantalla, para la búsqueda (R9.7), salvo en el modo de cargarlo. Si el
  cursor está en la caja lo sabe el modelo (`inBarcode`): la vista le avisa al entrar y al salir. Alt + E solo se usa en
  `administration.entry`, otra pantalla.
- `catalog-products.barcode`, **Alt + K**: lleva a la caja del código. Enter guarda y Esc (`data-close`)
  vuelve a la búsqueda, como la caja del margen.
- **Esc con el lector abierto** lo cierra (`data-close` en la hoja), antes que cualquier otro Esc.
- Un lector por USB escribe en la caja que tenga el cursor y aprieta Enter: no necesita nada aparte
  (E47). Con el cursor en la caja del margen, un código de 1 a 5 números (de 1 a 10.000) se tomaría como
  margen: los códigos de artículos tienen 8 o más, así que solo pasaría con un código interno muy
  corto. Se acepta así.

## 7. Conexiones y lo que cambia en otros lugares

- `price-lists` dice si su lector tiene la columna del código (`undefined` sin ella, `null` con la
  celda vacía, § 3), y lo guarda en cada fila (`list_rows.barcode_read`, su migración
  `005-barcode-read`); el catálogo decide si lo pone.
- `device-link` suma `scanner/peer.ts`: llena `scannerPeer`. Nadie lo importa.
- El marco suma `scanner/`: el modelo y los textos de la hoja del lector.
- La plataforma suma `scanner/` y `scannerPeer`; la arquitectura los anota entre los servicios y los
  puntos de enganche.
- La auditoría suma la acción y su texto en Quién hizo qué.
- `keymap.ts` suma los dos atajos. El glosario ya tiene «Lector» como `scanner`.

## 8. Seguridad

- **Quién puede:** cargar, cambiar o sacar un código pide `catalog.products` en el servidor (E49),
  que lo rechaza con `403` y lo anota como rechazado, como los otros cambios. Leer con la cámara no
  pide permiso: lo leído solo se escribe en una búsqueda.
- **Lo que entra de afuera:**
  - el código que se guarda: `^[A-Za-z0-9]{4,32}$` en el servidor, con `zod`, antes de tocar la base;
  - lo que lee la cámara: un código impreso puede traer cualquier texto. Se toma solo de los formatos
    de R9.1 (un QR no entra) y hasta 64 caracteres imprimibles; se muestra siempre como texto y nunca
    se abre como dirección;
  - el valor espejado `scanner`: con su esquema estricto (el espejo descarta lo que no tiene su
    forma). **Un lado solo usa un código para un pedido suyo,** que guarda en su memoria y no en el
    espejo (§ 5): el otro dispositivo no puede hacer que se guarde un código que nadie pidió, ni en
    otro producto que el del pedido. Lo que contesta el otro, y el modo de cargarlo que deja, se usan
    solo con el vínculo conectado: en los minutos que un celular cortado por perdido sigue espejando
    (Zócalo 03 · E39b), no deja cargar nada;
  - los identificadores que abren una ficha (`byCodeId`, `byCodeGone.id`) tienen que ser UUID, y
    `openProduct` no navega con otra cosa: un `../` no lleva a otra pantalla;
  - «Deshacer» hacia la lista (`fromList`) pone el código que el servidor tiene guardado de la lista:
    nadie puede marcar como de la lista uno que la lista no trajo (§ 3).
- **Los repetidos** dicen la descripción de otro producto: cualquiera con sesión ya la ve en el
  catálogo. No dicen nada de costos.
- **La cámara:** se prende solo con un toque de la persona, cada vez, y se apaga al cerrar el lector,
  al leer, al cambiar de pantalla, al ocultarse la pestaña y a los 2 minutos sin leer. Ningún cuadro sale del celular: viaja solo el texto
  leído.
- **Límites:** los cambios de código cuentan en el mismo límite por persona que los otros cambios
  del catálogo (diseño de 07, § 9). La búsqueda, el suyo.
- **La auditoría** guarda los dos códigos: no son datos personales.
- **Secretos:** ninguno nuevo.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Catálogo»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- **De la cámara a la ficha, menos de 1 s** en un celular de gama media: un cuadro cada 250 ms; la
  búsqueda por código entero sale del índice en menos de 5 ms; la ficha, la de siempre.
- **ZXing se baja solo donde falta `BarcodeDetector`** (iPhone, algunos navegadores), al abrir la
  cámara, y queda en la caché.
- **Cambiar el código:** 3 consultas, sin el paso del redondeo; el índice se pone al día por la cola.
- **La ficha:** ninguna consulta más (una subconsulta por índice), menos de 2 ms más con 200.000
  productos.
- **Lo leído** se pide sin la espera de 150 ms de lo tipeado.
- **La migración:** una sentencia y `barcode_key` en tandas de 1000; con 200.000 productos, menos de
  30 s.
- **El arranque:** `platform/scanner/` suma unos 3 KB; la vista del lector, unos 2 KB más, y la cámara
  se baja al abrirla.
- Las pruebas cuentan las consultas de la ruta nueva y de la ficha.

## 10. Escenarios y pruebas

| Escenarios | Prueba |
|---|---|
| E39, E41, E44 | La ruta: guarda, «Deshacer» vuelve al de la lista con `fromList`, sacar deja `null` a mano; la ficha con «Deshacer» |
| E40 | Aplicar una lista sobre un código a mano: no lo toca, y guarda el de la lista aparte |
| E42, E53 | `barcodeOf` (unitaria) y la ruta con `400`; la ficha no manda nada |
| E51, E52, E54, E55 | `byCode` con las formas y con filtros, `byCodeGone`, aplicar una lista sin la columna y con la celda vacía |
| E43 | La ficha con `sameBarcode`, `sameBarcodeMore` y su acceso; la búsqueda devuelve los dos con `byCode` 2; con un filtro puesto, `byCode` es el mismo |
| E45, E46, E47 | El modelo de la lista con lo leído, con Enter y con el modo de cargarlo, con el servidor de mentira |
| E48 | El modelo sin conexión: lo leído queda escrito y, al volver (`useReconnect`), se pide solo y abre la ficha |
| E49 | La ruta sin el permiso: `403`, nada cambia, queda rechazado |
| E50 | La auditoría del cambio y su texto en Quién hizo qué |
| Zócalo 03 · E47 a E58 | `scannerView` en cada estado; el lector con dos espejos conectados (como las pruebas del espejo): el pedido de la computadora, lo leído en el celular usado solo por la computadora, cerrar de un lado, cerrar justo cuando el otro contesta (no se usa), un `answer` que llega en la pantalla siguiente (no se usa), el pedido que espera y llega al conectar, sin el vínculo; `camera/scan.ts` con los formatos, el respaldo de ZXing, la doble lectura de Code 39, la pestaña oculta y el tope de tiempo |
| Otros | `codeForms` y la búsqueda exacta con sus formas («07» no trae los UPC-A); «Dados de baja» encuentra por código de barras; la vista previa de una lista con un código a mano; el modo de cargarlo con `409` y sin conexión; `newer()` con otro código |
| Seguridad | Un código fuera de R7.1 no llega a la base; un `before` de más de 64 da `400`; un `scanner` sin su forma no entra; un `code` para un pedido que este lado no hizo, o con otro `nonce`, no se usa; elegir otro producto con el lector abierto lo cierra; un pedido de la computadora no prende la cámara sin el toque; después de cerrar, ZXing no avisa nada y no queda leyendo; lo leído con caracteres de control, U+202E o de otro formato no entra; `catalog.assign` con un código fuera de R7.1 no entra; `codeForms` con dígitos que no son 0 a 9; `fromList` pone el de la lista y no el que manda el cliente |
| Capturas | La ficha con su código y un repetido; el lector en la computadora sin el celular; «Ningún producto tiene el código»; el modo de cargarlo; en el celular, el lector sin permiso para la cámara (`blocked`, con cómo darlo) y la pregunta de volver a abrirla (`asked`), con `getUserMedia` reemplazado. La cámara con video y los estados de la computadora con el celular vinculado (`remote`, `waiting`, `paused`) necesitan una cámara o un vínculo de verdad: se prueban con sus pruebas de la vista |

Las de punta a punta, si hacen falta (el espejo del lector entre dos navegadores), se le justifican a
Carlos antes de escribirlas.

## 11. Tareas

1. **Código común:** `codeForms` y `byCode` en `src/shared/search/`; `scan` con los formatos, la doble
   lectura, el ciclo propio de ZXing, la pestaña oculta y el tope de tiempo.
2. **El servidor:** `barcodeOf`, la migración, el cambio de código, las listas (con y sin la columna,
   y su vista previa), `byCodeGone`, la ficha con los
   repetidos, `byCode` en la página, «Dados de baja» por código y la auditoría. Depende de 1.
3. `[P]` **El lector:** `platform/scanner/` con `scannerPeer`, `device-link/scanner/`, `frame/scanner/`, la cámara con la
   caja para tipear y `Scanner.tsx`; la arquitectura. Depende de 1.
4. **El catálogo:** la ficha, la búsqueda con lo leído, con Enter y con `useReconnect`, el modo de
   cargarlo, el teclado y las vistas. Depende de 2 y 3.
5. Las capturas, los documentos (el diseño de 07 y de 03, el glosario), las revisiones (paso 7).

## 12. Lo que decidió Carlos

1. **UPC-A y EAN-13 son el mismo código** al buscar uno entero (§ 2; R3.2, E51).
2. **El código de un dado de baja** dice «Lo tiene <descripción>, dado de baja», con un acceso a su
   ficha, y no ofrece cargarlo (§ 3; R7.5, E52).
3. **Con el espejo en pausa,** el lector dice «El espejo está en pausa» con «Reanudar» (§ 5; Zócalo 03 · R9.6,
   E56).
4. **El límite de R7.1 es para los códigos cargados a mano;** los de las listas quedan como vienen.
5. **Al cargar un código a mano se le sacan los signos** (`barcodeOf`, § 2; R7.1, E53).
6. **Los topes del lector:** la cámara se apaga a los 2 minutos sin leer y un pedido que espera se
   cierra a los 10 (§ 5; 03 · R9.2, Zócalo 03 · R9.6, E57, E58).
7. **Cargar a mano el mismo código que trae la lista lo deja a mano** (§ 3; R7.3).
8. **Una lista sin la columna del código no toca los códigos;** una celda vacía, sí (§ 3; 08 · R7.3,
   E54).
9. **Lo que contesta el otro dispositivo, y el modo de cargarlo que deja, se usan solo con el vínculo
   conectado** (§ 5 y § 8; Zócalo 03 · R9.5).
10. **Si la pestaña se oculta, la cámara se apaga y el pedido sigue,** con «Abrir la cámara» para
    volver a prenderla (§ 5; 03 · R9.2).
11. **La sección del código va debajo de la descripción,** antes del precio (§ 4).
12. **La caja del código empieza vacía y no se espeja,** y **«Escanear» no está mientras se elige a qué
    producto cargarle un código** (§ 4).

## 13. Lo que cambia con la 1.5 y la etapa c

- **Las vistas pasan a la 1.5** ([ADR-026](../adr/ADR-026-view-v15.md)): `Camera.tsx` y `Scanner.tsx` a
  `views/v15/ui/` y `views/v15/frame/`; el botón «Escanear» y el renglón del código, a
  `views/v15/catalog/`. Los modelos y el lector (`platform/scanner/`) no cambian.
- **Buscar por cualquier código** (07 · R3.2): el índice suma los códigos de todos los proveedores de un
  producto unido (`catalog.product_codes`, [catalog-c.md](catalog-c.md), § 2); el código de barras sigue
  siendo uno por producto, el del proveedor de los datos (07 · R12.2).
- **Duplicados por código de barras** usan `barcodeKey` de § 2 (07 · R11.2, E92).
- **Un combo** puede tener su código de barras (10 · R7.2): las mismas rutas.
