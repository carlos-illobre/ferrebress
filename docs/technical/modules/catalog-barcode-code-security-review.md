# Revisión de seguridad del código · 07 · Catálogo (`catalog`), parte b1: el código de barras

## Paso 7: el código

Se revisó el código de los commits `f912241` (código común y servidor), `33603e9` (el lector) y
`1b6c0e2` (el catálogo en la aplicación) contra el diseño aprobado ([catalog-barcode.md](catalog-barcode.md),
§ 8) y la revisión de seguridad del diseño ([catalog-barcode-security-review.md](catalog-barcode-security-review.md)),
con las reglas de [07 · R7](../../chapters/07-catalog/rules.md) y [Zócalo 03 · R9](../../chapters/03-device-link/rules.md).

Se leyó: la ruta `POST /api/catalog/products/:id/barcode` y su regla (`routes/changes.ts`,
`rules/changes.ts`, `data/changes.ts`), las consultas nuevas (`data/pages.ts`: `withSame`, `discontinued`,
`discontinuedWith`), `routes/products.ts` (`byCode`, `wholeCode`), las migraciones `004-barcode` y
`fill-column.ts` del catálogo y `005-barcode-read` de las listas, lo que cambió en `price-lists`
(`check.ts`, `apply.ts`, `rows.ts`), `src/shared/catalog/barcode.ts`, `src/shared/search/` (`codeForms`,
`barcodeKeyOf`, `byCode`), el contrato, la auditoría; en la aplicación, `platform/scanner/` (servicio,
forma, vista, enganche), `platform/camera/` (`scan`, `accept`, `detectors`), `device-link/scanner/`,
`Camera.tsx`, `Scanner.tsx`, `catalog/products/use-read.ts`, `assign.ts`, `use-products.ts`,
`catalog/product/use-barcode.ts`, `use-product.ts`, `changes.ts`, las vistas `Barcode.tsx`, `Codes.tsx`,
`Products.tsx`, el espejo (`mirror/by-owner.ts`, `registry.ts`, `use-mirrored.ts`) y `BrowserCodeReader`
de `@zxing/library` 0.23.0.

Se corrieron las pruebas del módulo: las de la aplicación y lo común (11 archivos, 77 pruebas) y la de la
ruta en el servidor (`barcode.test.ts`, 14 pruebas): todas pasan. `pnpm audit --prod`: «No known
vulnerabilities found».

Gravedad:

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar datos personales.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**No encontré nada que frene.** La ruta nueva pasa por la sesión, el permiso `catalog.products`, el límite
por persona, la transacción con la fila trabada y la auditoría, igual que la unidad y el IVA; `value` y
`before` tienen tope (64) y `value` pasa por `barcodeOf` (R7.1) en el servidor; `fromList` no acepta un
valor del cliente. El lector guarda el pedido abierto en la memoria de quien pide y solo usa una
respuesta con su número, una vez; la cámara del celular se prende solo con un toque; lo leído se
descarta si no es de un formato pedido o tiene algo fuera de `0x20`–`0x7E`; ZXing lee un cuadro por vez
y se cierra con `reset()`. Lo pedido en la revisión del paso 4 quedó hecho (detalle abajo), salvo el
control del vínculo conectado (punto 1 del paso 4), que el diseño descartó con su razón.

| # | Punto | Gravedad |
|---|---|---|
| 1 | En el modo de cargarlo, los accesos «También lo tiene …» de la ficha cargan el código en vez de abrir | Mejora (importante) |
| 2 | `scan` no apaga la cámara si se la apagó mientras se pedía el permiso: depende de quien la llama | Mejora (privacidad) |
| 3 | Lo que queda del punto 1 del paso 4: el otro dispositivo elige el código de un pedido abierto y puede poner `catalog.assign` | Mejora (menor) |
| 4 | El esquema `scanner` no es estricto, como dice el diseño | Mejora (menor) |
| 5 | Los identificadores para abrir una ficha no se validan como UUID antes de armar la dirección | Mejora (menor) |
| 6 | Consumo: la página de «Dados de baja» ahora busca con el texto en el índice; la migración recorre sin índice | Mejora (menor) |
| 7 | Faltan pruebas que intenten algunos de los ataques | Mejora |

## Los puntos

### 1. En el modo de cargarlo, los accesos de la ficha cargan el código — Mejora (importante)

**Dónde:** `src/app/views/basic/catalog/Barcode.tsx`, línea 19 (`onClick={() => view.choose(one.id)}`);
`src/app/modules/catalog/products/use-products.ts`, `codesOf` (`choose: (id, pointer = true) => pick ?
pick(id, pointer) : open(id)`); `use-read.ts`, `useAssign.pick`. Lo mismo el acceso al dado de baja de
`Codes.tsx`, línea 18.

`choose` cambia de sentido en el modo «Elegí a qué producto cargarle el código …»: deja de abrir y pasa a
cargar. Los renglones de la lista lo saben (mandan `event.detail > 0` para distinguir el clic de ↑ ↓),
pero los accesos de la ficha llaman a `choose(id)` sin segundo argumento, que vale `pointer = true`. En la
computadora la ficha del elegido sigue a la vista al lado de la lista mientras dura el modo
(`sheetShown: !narrow || !!productId`).

1. En la computadora, la ficha de «Tarugo S8» está abierta y dice «También lo tiene Tarugo S8 x100».
2. Se escanea un código que ningún producto tiene; el aviso ofrece «Cargarlo a un producto» y se lo toca
   (o el modo llega por el espejo desde el celular, punto 3).
3. La persona toca «También lo tiene Tarugo S8 x100» en la ficha para ir a verlo (o lo activa con Enter
   o Espacio: el botón no distingue el teclado).
4. Si ese producto está en los renglones cargados (con la búsqueda vacía, la primera página), se manda
   el cambio de código y «Tarugo S8 x100» queda con el código escaneado, a mano: un dato cambiado que
   nadie pidió, que solo «Deshacer» arregla si se lo nota en 5 segundos, y que ninguna lista vuelve a
   tocar.

No es de otra persona ni escala permisos (la ruta pide el permiso), por eso no frena; es el mismo tipo de
daño que el punto 2 del paso 4 (un código en un producto que nadie eligió).

**Propuesta:** que solo los renglones de la lista lleven al `pick`: un `choose` para la lista y un `open`
para los accesos de la ficha y del aviso, que siempre abren (o que el modo esconda los accesos de la
ficha). Una prueba: en el modo, tocar «También lo tiene …» abre la ficha y no manda nada. **Costo:** unas
líneas en `codesOf` y en las dos vistas.

### 2. `scan` no apaga la cámara si se la apagó mientras se pedía el permiso — Mejora (privacidad)

**Dónde:** `src/app/platform/camera/scanner.ts`, líneas 31 a 35 (`stop`), 50 (`getUserMedia`) y 54
(`if (stopped) detector.close()`).

Si `stop` corre mientras `getUserMedia` espera (la pestaña se ocultó o pasaron los 2 minutos con el
cartel del permiso abierto), todavía no hay `stream` y no apaga nada. Cuando el permiso llega, `scan`
guarda el `stream`, lo pone en el video, ve `stopped` y cierra solo el detector: **las pistas de la cámara
quedan prendidas**. Hoy no pasa porque `Camera.tsx` llama otra vez a `stop` al desmontarse, después de que
`scan` termina; pero `scan` es una pieza de la plataforma (la usan también la entrada y el vínculo con el
QR) y su comentario promete «apagada es apagada».

1. Una pantalla nueva usa `scan` y guarda el `stop` solo para el botón de cerrar (no lo llama al recibir
   `onEnd`, porque «ya se apagó sola»).
2. En el celular, se abre la cámara y el navegador muestra el cartel del permiso; la persona lo deja
   abierto más de 2 minutos (o cambia de aplicación y vuelve).
3. Toca «Permitir»: la cámara queda encendida, con la luz del teléfono prendida, sin video a la vista,
   hasta recargar la página.

La prueba que cubre este caso (`scanner.test.ts`, «si se apaga mientras se prende…») pasa un `stream` sin
pistas (`getTracks: () => []`), así que no lo comprueba.

**Propuesta:** después de `getUserMedia`, si `stopped`, apagar las pistas y salir (y lo mismo después de
`video.play()`); en la prueba, un `stream` con una pista de mentira y comprobar que se le llamó `stop`.
**Costo:** dos líneas y una prueba.

### 3. El otro dispositivo elige el código de un pedido abierto y puede poner `catalog.assign` — Mejora (menor)

**Dónde:** `src/app/platform/scanner/scanner.ts`, `receive` (línea 94); `use-read.ts`, `useAssign`
(`useMirrored('catalog.assign', …)`).

Lo que pidió el punto 1 del paso 4 quedó hecho: el pedido vive en la memoria de quien pide
(`ctx.own`, con `onCode`), una respuesta se usa solo con su `nonce` y una vez, y el lugar no se toma del
espejo. Lo que queda es parte de la función, pero conviene tenerlo escrito:

- **Un pedido abierto lo contesta cualquiera de los dos, con el código que quiera.** El `nonce` viaja en
  `ask`, así que el otro lado lo conoce. El diseño (§ 5) decidió no mirar si el vínculo está «conectado»
  porque lo del otro solo llega por el espejo. En la ventana de E39b (hasta 4 minutos después de cortar un
  celular como perdido, el celular sigue espejando), quien tiene ese celular ve «La computadora quiere
  escanear» cuando en la computadora se toca «Escanear el código» de una ficha, y le puede contestar
  cualquier código: se guarda en ese producto, anotado en la auditoría con la sesión de la computadora.
- **`catalog.assign` lo pone cualquiera de los dos** (con `assignSchema`, R7.1): el otro lado puede dejar
  la computadora en «Elegí a qué producto cargarle el código X» con una X que nadie leyó; el clic
  siguiente en un renglón la carga. Se ve escrito en la pantalla, así que no es silencioso; con el punto
  1 sin arreglar, también lo carga un clic en un acceso de la ficha.

En los dos casos hace falta una acción de la persona en la computadora, el resultado se ve y tiene
«Deshacer», y la persona es la misma en los dos dispositivos (Zócalo 03 · R6.6): no frena.

**Propuesta:** dejarlo así, escrito en § 8 del diseño como riesgo aceptado, y que el corte por pérdida
(03) corte el espejo apenas se marca, que es donde se resuelve. Si se quiere un paso más barato acá: que
la computadora no use un `answer` ni un `catalog.assign` que llegan con `scannerPeer.kind` distinto de
`connected`. **Costo:** nulo (documento) o unas líneas.

### 4. El esquema `scanner` no es estricto — Mejora (menor)

**Dónde:** `src/app/platform/scanner/shape.ts`, líneas 14 a 16 (`z.object`).

El diseño dice «con su esquema estricto»; el código usa `z.object`, que deja pasar claves de más. El
espejo guarda el valor tal como llegó (`registry.ts`, `write` con `patch.v`), no el que devolvió el
esquema, así que las claves de más quedan en el valor (hasta el tope de 64 KB del espejo). Hoy nadie las
lee: no abre nada.

**Propuesta:** `z.strictObject` en los tres niveles, como el resto de los valores espejados, y una prueba
que manda un `scanner.phone` con una clave de más (y otro con un `code` con `\u001b` o de 65 caracteres)
y comprueba que no entra. **Costo:** nulo.

### 5. Los identificadores para abrir una ficha no se validan como UUID — Mejora (menor)

**Dónde:** `src/app/modules/catalog/schemas.ts`, `byCodeId: z.optional(short)` y `byCodeGone.id: short`;
`assign.ts`, línea 18; `Codes.tsx`, línea 18; `pages.ts`, `openProduct` (`navigate(\`${productsPath}/products/${id}\`)`).

`openProduct` arma la dirección pegando el identificador. Uno como `../../administration` lleva a
`/administration` (el navegador resuelve los `..`); `pageOf` valida el UUID al leer la dirección, pero
`navigate` ya fue a otra parte. Esos identificadores llegan del servidor o, por el espejo, de la primera
página que manda el que lidera (`useMirroredQuery`; el que sigue no la puede mandar). Lo más que consigue
quien controla el otro dispositivo es mover la pantalla, cosa que el espejo ya le permite (Zócalo 03 · R6.3):
no agrega nada hoy, pero es un camino que no debería existir.

**Propuesta:** `productId` (UUID) en el esquema de la página para `byCodeId` y `byCodeGone.id`, y que
`openProduct` no navegue con uno que no lo es. **Costo:** nulo.

### 6. Consumo — Mejora (menor)

**Dónde:** `src/server/modules/catalog/routes/products.ts`, línea 119 y `byCodeOf` (línea 92);
`migrations/fill-column.ts`.

- La página de «Dados de baja» antes contaba con `ctx.index.search({ text: '' })`; ahora corre la
  búsqueda completa con el texto (con el error de tipeo) solo para tener `byCode`. Y toda página con un
  texto con algún número y sin espacios, con `byCode` 0, suma `discontinuedWith` (una consulta por el
  índice parcial de `barcode_key`). Las dos quedan dentro del límite de 120 búsquedas por minuto por
  persona y no se piden sin sesión: no abre un abuso nuevo, pero es trabajo de más en cada página.
  **Propuesta:** en «Dados de baja», contar solo el código (`codeForms` contra `built.codes`) en vez de la
  búsqueda entera; `discontinuedWith`, solo en la primera página (sin `after`). **Costo:** bajo.
- `fillColumn` recorre por `id::text > … order by id::text`, sin índice: cada tanda ordena la tabla. Con
  200.000 productos son 200 tandas de unos milisegundos; entra en los 30 s de la meta y corre una vez,
  al arrancar. **Propuesta:** `id > …::uuid order by id`, que usa la clave. **Costo:** nulo.
- La ficha cuenta los repetidos con `count(*)` por el índice. Una lista que pone lo mismo en la columna
  del código de miles de productos («0», «S/C 1») los vuelve todos repetidos entre sí: la cuenta es por
  índice y la ficha nombra 3. Acotado; lo anoto porque los códigos de las listas no se validan (§ 12, 4).

### 7. Faltan pruebas que intenten algunos ataques — Mejora

Las de § 10 «Seguridad» están casi todas (abajo). Faltan:

- un `scanner` del otro sin su forma (clave de más, `code` con un carácter de control o de 65, `nonce`
  de otro largo) que no entra (punto 4);
- un `answer` que llega sin ningún pedido propio abierto, con `by` y `place` inventados: no llama a nadie;
- `{ before, fromList: true, value: 'X' }` y `{ before, value, manual: false }`: `400` (hoy los rechaza
  `strictObject`, pero ninguna prueba lo fija);
- `scan` apagada mientras pide el permiso: apaga las pistas (punto 2);
- en el modo de cargarlo, los accesos de la ficha abren y no cargan (punto 1);
- la ficha sin «Ver costos»: `sameBarcode` trae solo `id`, descripción y si está dado de baja (hoy es así
  por la consulta, sin prueba).

## Lo que pidió la revisión del paso 4, en el código

| Paso 4 | En el código | Prueba |
|---|---|---|
| 1. El pedido en memoria, no en el espejo | Hecho: `ctx.own` con `onCode`; `receive` usa `answer` solo con su `nonce`, una vez | `scanner.test.ts`: E52, «una respuesta de otro pedido…», E55. Sin vínculo conectado: descartado por el diseño (punto 3) |
| 2. El pedido de la caja, atado al producto | Hecho: elegir otro producto cambia la dirección y cierra el lector; lo leído se guarda con el `id` y el `before` del momento de pedir (`use-barcode.ts`) | Por la dirección, en `scanner.test.ts`; no hay una del catálogo |
| 3. `manual` del cliente, `before` sin tope | Hecho: `fromList` sin valor; el servidor pone `barcode_from_list`; `before` y `value` hasta 64 | `barcode.test.ts`: E41, E42 con `before` de 65 |
| 4. ZXing que no se frena | Hecho: `decode` de un cuadro por vez, `reset()` al cerrar, `stopped` después de cada `await`, `visibilitychange` y 2 minutos | `detectors.test.ts`, `scanner.test.ts` (cámara). Las pistas, punto 2 |
| 5. La cámara sin el toque | Hecho: `asked` siempre pide «Abrir la cámara»; un pedido nuevo del otro vuelve a pedir el toque | `view.test.ts` y `Scanner.test.tsx` (E52) |
| 6. Formato e «imprimibles» | Hecho: `accepter` mira el formato que dice el detector y `0x20`–`0x7E`, hasta 64; lo tipeado, `isProductCode` | `accept.test.ts` (control, U+202E, 65, QR) |
| 7. El pedido que vence | Hecho: 10 minutos (`scanner.waitMs`) | `scanner.test.ts`, E58 |
| 8. `catalog.assign` | Hecho: `assignSchema` es R7.1; «Cargarlo» solo si `barcodeOf` da un código y con el permiso | `read.test.tsx`, R7.1 y E46 |
| 9. Dígitos que no son ASCII | Hecho: `codeForms` con `[0-9]` | `words.test.ts` |
| 10. Las pruebas de cada ataque | Casi todas | Lo que falta, punto 7 |

## Lo que miré y no encontré nada

- **Entrar sin permiso:** la ruta nueva usa `sessions.require`, `permissions.require('catalog.products')`
  y el límite por persona antes de leer el cuerpo; nada nuevo sin sesión. El `403` queda como rechazado
  (E49, probado).
- **Permisos y lo ajeno:** el `:id` se valida como UUID antes de abrir la transacción; la fila se traba
  (`locked`); el choque compara `before` tal cual. Los productos no son de una persona. Lo leído en la
  búsqueda no pide permiso y solo escribe en la búsqueda.
- **Lo que entra de afuera:** el cuerpo es un `strictObject` (dos formas) con topes; `barcodeOf` corta a 64
  antes de la expresión (sin costo de expresiones regulares). Todo va por parámetros de Kysely; las
  palabras de «Dados de baja» siguen siendo solo letras y números; `barcode_key` lo calcula el servidor.
  Lo que trae la lista pasa por `textOf` (saca lo inseguro) y se corta a 40. `fillColumn` usa
  `sql.ref` con nombres fijos.
- **La aplicación:** lo leído, los repetidos y los avisos se muestran como texto (Preact); no hay
  `innerHTML` nuevo; lo leído nunca se abre como dirección (un QR no entra). El lugar del pedido se
  valida (`placeShape`), el `nonce` sale de `crypto.getRandomValues`.
- **Datos personales y secretos:** los códigos no son datos personales; R9.8 se cumple (el espejo anota
  lo descartado sin el valor; lo leído no va a la auditoría). Ningún secreto nuevo. La cámara no manda
  cuadros: solo viaja el texto.
- **Abuso:** cambios de código en los 60 por minuto por persona; lo leído en las 120 búsquedas. El
  conjunto `done` del lector crece solo con lo que la persona cierra o contesta de este lado. El pedido
  propio vence a los 10 minutos.
- **Sin conexión:** no se guarda nada sin conexión (la caja y «Escanear el código» se apagan; el modo de
  cargarlo pide `live`); lo leído se busca al volver.
- **Auditoría:** `products.barcode-changed` con antes y después y el producto, por la misma `record`
  que los otros cambios (quién y desde dónde los pone `ctx.record` con el pedido, como en las
  revisiones anteriores del catálogo; no lo volví a revisar acá); `same` no anota. El `400` por un código mal formado no se anota,
  como en los otros cambios (lo dice el diseño).
- **Despliegue:** no cambia nada.
- **Dependencias:** ninguna nueva (`package.json` y el lockfile no cambian). `@zxing/library` 0.23.0 sin
  fallas conocidas publicadas ([Snyk](https://security.snyk.io/package/npm/%40zxing%2Flibrary)); el
  proyecto está en mantenimiento ([Socket](https://socket.dev/npm/package/@zxing/library/overview/0.19.2)).
  `pnpm audit --prod`: sin fallas.

## Lo que no pude comprobar

- El canal del espejo en el servidor (que solo reenvíe entre dispositivos vinculados de la misma persona)
  y el corte de E39b: son de 03; esta revisión los da por buenos.
- El comportamiento en un navegador real de `BarcodeDetector.getSupportedFormats()` y de ZXing con
  códigos que traen caracteres de control (GS1-128): solo con las pruebas con detectores de mentira.
