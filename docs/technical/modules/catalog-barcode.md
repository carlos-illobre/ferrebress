# Diseño técnico · 07 · Catálogo (`catalog`), parte b1: el código de barras

Implementa la parte b1 del [capítulo 07](../../chapters/07-catalog/rules.md): R7.1 a R7.7, con sus
escenarios E39 a E50, y lo que trae en R1.1, R4.3 y R5.1; el lector del
[capítulo 03](../../chapters/03-device-link/rules.md), R9.1 a R9.8, con E47 a E55; y 08 · R7.3. Las
pantallas son las de [07](../../chapters/07-catalog/screens.md) y
[03](../../chapters/03-device-link/screens.md) (pantalla 2). Lo de antes del catálogo está en
[catalog.md](catalog.md) (el servidor) y [catalog-app.md](catalog-app.md) (las pantallas).
Corregido con sus dos revisiones ([diseño](catalog-barcode-design-review.md),
[seguridad](catalog-barcode-security-review.md)); lo que decide Carlos está en § 12.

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
  mano todavía) y `barcode_key`, que se calcula en TypeScript, en tandas de 1000, como `003-brand-key`.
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
(el corto, de 8) no se iguala con su UPC-A. Es una pregunta para Carlos (§ 12, 1).

## 3. El servidor

### API

Las formas y los errores, en `src/shared/contracts/catalog.ts`.

| Ruta | Qué cambia | Consultas |
|---|---|---|
| `POST /api/catalog/products/:id/barcode` | Nueva. `{ before: string \| null, value: string \| null }` o, para «Deshacer» hacia el de la lista, `{ before: string \| null, fromList: true }`, con `before` de hasta 64 caracteres. Con «Cambiar los datos de un producto» (R7.2), el mismo límite por persona que los otros cambios. `value` es `^[A-Za-z0-9]{4,32}$` o `null` («Sacar el código»); otra cosa, `400 invalid-barcode` (E42). Con `fromList`, el servidor pone el `barcode_from_list` de ahora, tenga los signos que tenga, y lo deja de la lista. Contesta como los otros cambios: el renglón, `409 product-changed`, `409 list-applying`, `404` | 3: traba y lee el producto, escribe; más abrir y confirmar. No lee el paso del redondeo: el código no cambia el precio |
| `GET /api/catalog/products/:id` | La ficha suma `barcodeManual`, `sameBarcode` (hasta 3 productos con el mismo `barcode_key`, `{ id, description, discontinued }`, dados de baja también, R7.4, E43) y `sameBarcodeMore` (cuántos más) | Ninguna más: una subconsulta por el índice, en la misma |
| `GET /api/catalog/products` | La página suma `byCode`: cuántos productos activos tienen entero el código escrito (R3.2, R7.5, R7.6), **sin mirar los filtros**, y `byCodeId`, el producto cuando es uno solo. Sale del índice y queda con el resultado el minuto por sesión | Ninguna más |

- **La regla del cambio** se suma a `rules/changes.ts` como un `Change` más (`field: 'barcode'`):
  choca si `before` no es el de ahora (comparado tal cual, con `null`), es `same` si no cambia, y
  escribe `{ kind: 'barcode', barcode, manual }`: con `value`, `manual` es `true`, también si es el
  mismo que trae la lista (lo cargó alguien, R7.3; § 12, 7); con `fromList`, el de la lista y `manual`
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
a mano, porque no se lo va a cambiar: se comprueba en la tarea 2 y, si hoy lo muestra, se corrige ahí.
Una lista sin la columna del código: § 12, 8.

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
- Un producto dado de baja no está en el índice: escanear su código dice «Ningún producto tiene el
  código» (§ 12, 2).

### La auditoría

`products.barcode-changed` en `src/shared/audit-log/products.ts`: el producto y `barcode: { before,
after }`, con `null` como «Sin código» (R5.1, E50). Lo leído con la cámara no se anota (R9.8).

## 4. La aplicación: el catálogo

| Archivo | Qué cambia |
|---|---|
| `api.ts`, `schemas.ts` | El cambio del código; `byCode` en la página; `barcodeManual` y `sameBarcode` en la ficha |
| `product/changes.ts` | El cuarto cambio, con su texto de error de R7.1 y «Deshacer»: hacia un código a mano, con `value`; hacia el de la lista, con `fromList` |
| `product/barcode.ts` | Nuevo, sin tecnología: si lo tipeado es un código (R7.1), lo que dice la ficha («Sin código de barras», «Cargado a mano», «También lo tiene …») y si se ofrece «Sacar el código» |
| `product/use-product.ts` | La caja del código con su texto, guardar con Enter o con lo leído, y pedir de nuevo la ficha después de un cambio de código, para los repetidos. `newer()` compara también el código: si otro lo cambió, la ficha se pone al día |
| `products/use-products.ts` | Lo leído en la búsqueda, `byCode` al llegar la página, Enter, y el modo «Elegí a qué producto cargarle el código» |
| `products/assign.ts` | Nuevo, sin tecnología: qué pasa con un código según `byCode` (abrir la ficha, la lista o «Ningún producto»), y el modo de cargarlo |
| `texts.ts` | Los textos nuevos, largos y cortos |
| `shortcuts/` | Alt + E y Alt + K |
| `scanner/` | Nuevo, la parte del catálogo del lector: sus lugares (la búsqueda y la caja del código de un producto), con su forma |

- **Lo leído en la búsqueda** (R7.5) se escribe en la búsqueda, se pide sin la espera de 150 ms de
  lo tipeado y queda marcado como «leído». Cuando llega la página de ese texto: con `byCode` 1, se
  abre la ficha de `byCodeId` (en la computadora, al lado; en el celular, en su lugar), aunque los
  filtros lo dejen fuera de la lista; con más de 1, nada más; con 0, el aviso «Ningún producto
  tiene el código …» con «Cargarlo a un producto» si la persona tiene «Cambiar los datos de un
  producto» y el código cumple R7.1 (si no, solo el aviso). Escribir otra letra saca la marca.
- **Enter en la búsqueda** (R7.6, E47) hace lo mismo que lo leído con `byCode` 1, con la página que ya
  llegó para ese texto; si todavía no llegó, espera esa. Con 0 o con varios, Enter no hace nada nuevo
  (no hay aviso: un texto escrito a mano no es un código leído).
- **El modo de cargarlo** es un valor espejado (`catalog.assign`, un código que cumple R7.1 o nada, con
  ese esquema): pone la búsqueda
  vacía con «Elegí a qué producto cargarle el código …» y «Cancelar». Elegir un producto manda el
  cambio de código con `before` igual al de su renglón, abre su ficha con «Deshacer» y sale del modo.
  El cambio se manda al elegir (clic o Enter), no al pasar por los productos con ↑ ↓. Si no se guarda
  (`409`, `403`, sin conexión u otro error), dice lo de siempre (diseño de 07a2, § 3) y el modo sigue,
  para elegir de nuevo o cancelar. Esc o «Cancelar» salen sin cambiar nada. Lo hace solo quien elige:
  el otro lado lo ve por el espejo.
- **La ficha:** la caja del código muestra el de ahora; lo que se tipea se espeja como cualquier texto
  (03 · R6). Enter guarda si es un código (R7.1); si no, dice «Un código de 4 a 32 letras y números»
  sin mandar nada. Esc vuelve a la búsqueda sin guardar. «Escanear el código» abre el lector para la
  caja: lo leído se guarda al llegar, con la misma validación. «Sacar el código» manda `null`.
- **Sin conexión,** lo leído queda escrito en la búsqueda en gris (R7.7, E48). **Al volver la
  conexión, la lista se pide sola:** `use-products.ts` usa `useReconnect`
  (`platform/server/reconnect.ts`), que hoy no usa, con «Reintentar» como prueba; lo leído conserva
  su marca y, al llegar la página, hace lo de arriba. En la ficha, la caja y «Escanear el código» se
  ven apagados.
- **Sin el permiso,** el código y los repetidos se ven, y la caja, «Escanear el código» y «Sacar el
  código» no están (R4.2); «Cargarlo a un producto» tampoco.

## 5. La aplicación: el lector (03 · R9)

### La cámara, `platform/camera/scanner.ts`

- `scan` recibe qué lee: `'qr'` o `'products'` (EAN-13, EAN-8, UPC-A, UPC-E, Code 128 y Code 39).
  `BarcodeDetector` se usa si `getSupportedFormats()` tiene todos los formatos pedidos; si no, ZXing con
  `BrowserMultiFormatReader` y esos formatos como pista. El QR queda como está.
- **Un cuadro cada 250 ms, desde el ciclo de `scan`,** con los dos detectores: ZXing decodifica un
  cuadro por vez (no con `decodeOnce`, que reintenta solo y sin fin) y se cierra con `reset()`.
- **Code 39 no tiene dígito de control:** se toma recién cuando dos cuadros seguidos leen lo mismo.
  Los otros cinco lo tienen y se toman al primero.
- **Lo leído se comprueba:** que su formato sea uno de los pedidos (el que dice el detector, no solo la
  pista que se le dio) y que sean de 1 a 64 caracteres ASCII imprimibles (0x20 a 0x7E): ni caracteres
  de control ni los que dan vuelta el texto.
- **Apagar es apagar:** después de apagada, nada avisa un código. `scan` escucha `visibilitychange` y
  se apaga al ocultarse la pestaña; también a los `camera.openMaxMs` (2 minutos) sin leer nada. Vale
  también para el QR de la entrada y del vínculo, que hoy tienen el mismo problema con ZXing.
- La cámara no le pide nada al servidor (R9.1): lee sin internet.

### El pedido, `platform/scanner/`

Un servicio de la plataforma (ADR-020, «Los servicios de plataforma»): no nombra productos ni
ferreterías, solo «este lado» y «el otro». Arranca con la aplicación, una sola vez.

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
  onCode }`. Un `answer` del otro se usa solo si trae ese `nonce` y llega con el otro conectado; se usa
  una vez y cierra el pedido. Un `answer` viejo, de otro pedido o de otra pantalla, no hace nada.
- **Cerrar** (la ×, Esc o «Cancelar»): quien pidió pone `ask` en nada; el otro, `cancel` con ese
  `nonce`, y quien pidió cierra al verlo. **Cambiar de pantalla** cierra el pedido: el lector escucha
  qué pantalla está arriba (`platform/screens.ts`). Un pedido que espera vence a los
  `scanner.waitMs` (10 minutos).
- **Contestar desde cualquiera de los dos:** el celular, con la cámara; los dos, con la caja para
  tipear (R9.3). Si contesta el mismo lado que pidió, no pasa por el espejo.
- **El otro dispositivo, por un punto de enganche:** `scannerPeer`, un `createStore` de la plataforma
  con `{ kind: 'none' | 'unlinked' | 'away' | 'paused' | 'connected', link?, resume? }`. Lo llena el
  vínculo desde su carpeta `device-link/scanner/`, con su estado y sus acciones («Vincular el
  celular», «Reanudar»). Sin el vínculo es `none`: no se ofrece leer con otro dispositivo.
- **Qué ve cada lado:** `scannerView` (`platform/scanner/view.ts`, puro) recibe el pedido propio, el
  `ask` del otro, si este es el celular (`isPhone`), `scannerPeer` y si la cámara falló, y devuelve el
  estado, si hay caja para tipear y qué acciones se ofrecen:

| Estado | Cuándo | Qué muestra |
|---|---|---|
| `closed` | Nadie pidió | Nada |
| `camera` | El celular, con su propio pedido o después de «Abrir la cámara» | La cámara y la caja para tipear |
| `asked` | El celular, con un pedido de la computadora | «La computadora quiere escanear», «Abrir la cámara» y «Cancelar» |
| `remote` | La computadora, con su pedido y el celular conectado | «Leyendo con el celular…» y la caja para tipear |
| `watching` | La computadora, con un pedido del celular | «Leyendo con el celular…» y la caja para tipear, que le contesta al celular |
| `waiting` | La computadora, vinculada sin conectar (`away`) | «Abrí Ferrebress en el celular» y la caja; el pedido sigue |
| `paused` | La computadora, con el espejo en pausa | § 12, 3; la caja |
| `unlinked` | La computadora, sin celular vinculado | Que el lector es la cámara del celular, «Vincular el celular» y la caja |
| `typing` | La computadora sin el vínculo (`none`) | Solo la caja |
| `blocked` | El celular, si la cámara no se pudo abrir | «No se puede usar la cámara» y cómo dar el permiso en ese navegador (R9.4); la caja sigue |

- **La cámara se prende siempre con un toque en el celular:** «Abrir la cámara» con un pedido de la
  computadora, «Escanear» si lo pide el celular. Un pedido de la computadora nunca la prende solo.
- **El pedido que espera** (`waiting`) es el `ask` de la computadora: al conectarse, el celular recibe
  la foto del espejo, va a la pantalla de la computadora (R6.3) y ve `asked`.
- **Los textos** son del capítulo 03: `device-link/scanner/texts.ts`, que las vistas toman de su
  `model.ts`.

### La parte del catálogo

- **El pedido de la caja es de un producto** (`catalog.barcode:<id>`): elegir otro producto, o cerrar
  la ficha, cierra el lector. Lo leído se guarda con el `before` que se vio al pedirlo: si el producto
  cambió mientras tanto, es el choque de siempre (R1.5).
- **Un solo pedido por pantalla,** desde `use-products.ts`: la ficha le pide a la lista que abra el
  lector para su caja, así no hay dos registros.

### Las vistas

| Archivo | Qué muestra |
|---|---|
| `views/basic/ui/camera/Camera.tsx` | Suma qué lee y una caja para tipear (R9.3); el marco ancho y bajo para los códigos de artículos |
| `views/basic/ui/scanner/Scanner.tsx` | Nuevo: el lector según `scannerView`, en la computadora como una hoja chica sobre la pantalla y en el celular a pantalla completa. Se monta una vez, en el marco de la aplicación |
| `views/basic/catalog/Products.tsx` | «Escanear» al lado de la búsqueda, el aviso de «Ningún producto» y el modo de cargarlo |
| `views/basic/catalog/Product.tsx` | El renglón del código, la caja, «Escanear el código», «Sacar el código» y los repetidos con su acceso («y 2 más» si hay más de 3) |

## 6. El teclado

- `catalog-products.scan`, **Alt + E**: con el cursor en la caja del código, el lector para la caja;
  en cualquier otro lugar de la pantalla, para la búsqueda (R9.7). Alt + E solo se usa en
  `administration.entry`, otra pantalla.
- `catalog-products.barcode`, **Alt + K**: lleva a la caja del código. Enter guarda y Esc (`data-close`)
  vuelve a la búsqueda, como la caja del margen.
- **Esc con el lector abierto** lo cierra (`data-close` en la hoja), antes que cualquier otro Esc.
- Un lector por USB escribe en la caja que tenga el cursor y aprieta Enter: no necesita nada aparte
  (E47). Con el cursor en la caja del margen, un código de 1 a 5 números (de 1 a 10.000) se tomaría como
  margen: los códigos de artículos tienen 8 o más, así que solo pasaría con un código interno muy
  corto. Se acepta así.

## 7. Conexiones y lo que cambia en otros lugares

- `price-lists` no cambia: sigue pasando el código de cada artículo; el catálogo decide si lo pone.
- `device-link` suma `scanner/`: llena `scannerPeer` y tiene los textos del lector. Nadie lo importa.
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
    otro producto que el del pedido;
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
| E42 | La regla de R7.1 (unitaria) y la ruta con `400`; la ficha no manda nada |
| E43 | La ficha con `sameBarcode`, `sameBarcodeMore` y su acceso; la búsqueda devuelve los dos con `byCode` 2; con un filtro puesto, `byCode` es el mismo |
| E45, E46, E47 | El modelo de la lista con lo leído, con Enter y con el modo de cargarlo, con el servidor de mentira |
| E48 | El modelo sin conexión: lo leído queda escrito y, al volver (`useReconnect`), se pide solo y abre la ficha |
| E49 | La ruta sin el permiso: `403`, nada cambia, queda rechazado |
| E50 | La auditoría del cambio y su texto en Quién hizo qué |
| 03 · E47 a E55 | `scannerView` en cada estado; el lector con dos espejos conectados (como las pruebas del espejo): el pedido de la computadora, lo leído en el celular usado solo por la computadora, cerrar de un lado, cerrar justo cuando el otro contesta (no se usa), un `answer` que llega en la pantalla siguiente (no se usa), el pedido que espera y llega al conectar, sin el vínculo; `scanner.ts` con los formatos, el respaldo de ZXing, la doble lectura de Code 39, la pestaña oculta y el tope de tiempo |
| Otros | `codeForms` y la búsqueda exacta con sus formas («07» no trae los UPC-A); «Dados de baja» encuentra por código de barras; la vista previa de una lista con un código a mano; el modo de cargarlo con `409` y sin conexión; `newer()` con otro código |
| Seguridad | Un código fuera de R7.1 no llega a la base; un `before` de más de 64 da `400`; un `scanner` sin su forma no entra; un `code` para un pedido que este lado no hizo, o con otro `nonce`, no se usa; elegir otro producto con el lector abierto lo cierra; un pedido de la computadora no prende la cámara sin el toque; después de cerrar, ZXing no avisa nada y no queda leyendo; lo leído con caracteres de control, U+202E o de otro formato no entra; `catalog.assign` con un código fuera de R7.1 no entra; `codeForms` con dígitos que no son 0 a 9; `fromList` pone el de la lista y no el que manda el cliente |
| Capturas | La ficha con código, sin código, a mano y con un repetido; «Ningún producto tiene el código»; el modo de cargarlo; el lector en sus estados, en la computadora y en el celular |

Las de punta a punta, si hacen falta (el espejo del lector entre dos navegadores), se le justifican a
Carlos antes de escribirlas.

## 11. Tareas

1. **Código común:** `codeForms` y `byCode` en `src/shared/search/`; `scan` con los formatos, la doble
   lectura, el ciclo propio de ZXing, la pestaña oculta y el tope de tiempo.
2. **El servidor:** la migración, el cambio de código, las listas (y su vista previa), la ficha con los
   repetidos, `byCode` en la página, «Dados de baja» por código y la auditoría. Depende de 1.
3. `[P]` **El lector:** `platform/scanner/` con `scannerPeer`, `device-link/scanner/`, la cámara con la
   caja para tipear y `Scanner.tsx`; la arquitectura. Depende de 1.
4. **El catálogo:** la ficha, la búsqueda con lo leído, con Enter y con `useReconnect`, el modo de
   cargarlo, el teclado y las vistas. Depende de 2 y 3.
5. Las capturas, los documentos (el diseño de 07 y de 03, el glosario), las revisiones (paso 7).

## 12. Para que decida Carlos

1. **UPC-A y EAN-13 como el mismo código** (§ 2): «036000291452» y «0036000291452» son el mismo
   artículo. Sin esto, el mismo artículo leído con otro lector, o traído así por la lista, no se
   encuentra.
2. **Un código de un producto dado de baja:** hoy, escanearlo dice «Ningún producto tiene el código»,
   porque la búsqueda no muestra los dados de baja (R1.6). La alternativa es decir «Lo tiene <producto>,
   dado de baja», con un acceso a su ficha.
3. **El espejo en pausa:** R9.6 cubre el celular sin vincular y sin conectar. Con el espejo en pausa
   (R6), la propuesta es decir «El espejo está en pausa» con «Reanudar», en vez de «Abrí Ferrebress en
   el celular».
4. **R7.1 y los códigos de las listas:** el límite de 4 a 32 letras y números se aplica a los que se
   cargan a mano. Las listas traen hasta 40 caracteres, con signos (08); la propuesta es dejarlos como
   vienen.
5. **Code 39 con signos:** ese formato admite «-», «.», espacio y otros. Uno leído con signos no se puede
   cargar (R7.1); en la búsqueda se encuentra igual, porque buscar no mira los signos. La alternativa es
   sacarle los signos al cargarlo.
6. **Los topes de tiempo del lector** (revisión de seguridad, 5 y 7): la cámara se apaga sola a los 2
   minutos sin leer nada, y un pedido de la computadora que espera al celular se cierra a los 10
   minutos. Sin topes, la cámara puede quedar prendida en un celular olvidado y un pedido viejo
   aparecer horas después.
7. **Cargar a mano el mismo código que trae la lista:** queda «a mano», y la lista ya no lo cambia
   (R7.3 dice «cargado a mano»). La alternativa es que siga siendo de la lista, porque no cambió nada.
8. **Una lista sin la columna del código de barras** (revisión de diseño): hoy, aplicarla deja sin
   código a los productos que no lo tienen cargado a mano. La propuesta es que una lista sin esa
   columna no toque los códigos; una celda vacía, en cambio, sí lo saca.
