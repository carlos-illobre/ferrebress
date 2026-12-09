# Revisión de seguridad del diseño · 07 · Catálogo (`catalog`), parte b1: el código de barras

## Paso 4: el diseño

Se revisó [catalog-barcode.md](catalog-barcode.md) contra la constitución, las reglas de
[07](../../chapters/07-catalog/rules.md) (R7.1 a R7.7, E39 a E50) y de
[03](../../chapters/03-device-link/rules.md) (R9.1 a R9.8, E47 a E55), la arquitectura y las revisiones
anteriores del catálogo ([catalog-security-review.md](catalog-security-review.md),
[catalog-app-security-review.md](catalog-app-security-review.md)). Del código que el diseño va a tocar se
leyó: `src/server/modules/catalog/routes/changes.ts`, `rules/changes.ts`, `settings.ts`,
`src/shared/search/words.ts`, `src/shared/contracts/catalog.ts`, `src/app/platform/mirror/registry.ts`,
`src/app/platform/camera/scanner.ts`, `src/app/views/basic/ui/camera/Camera.tsx` y el código de
`@zxing/library` 0.23.0 que usa la aplicación (`BrowserCodeReader.decodeOnce`).

Gravedad:

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar datos personales.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**No encontré nada que frene.** El cambio de código pasa por la misma ruta, sesión, permiso
(`catalog.products`), límite por persona, transacción y auditoría que la unidad y el IVA; lo que se
guarda se valida con `^[A-Za-z0-9]{4,32}$` en el servidor antes de tocar la base; no hay costos en lo
nuevo que se ve; la cámara no manda cuadros a ningún lado.

Lo que más importa: la promesa de § 8 de que «el otro dispositivo no puede hacer que se guarde un código
que nadie pidió» **solo es cierta si la computadora guarda su pedido en su memoria y no en el valor
espejado**, porque el `nonce` viaja en ese valor y el otro lado lo ve (punto 1). Además, el pedido de la
ficha no está atado al producto (punto 2) y el código actual de la cámara no apaga el lector de ZXing al
cerrar (punto 4).

| # | Punto | Gravedad |
|---|---|---|
| 1 | El `nonce`, `by` y `place` viajan en el valor espejado: no prueban nada si se leen de ahí | Mejora (importante) |
| 2 | El pedido de la caja de la ficha no está atado al producto | Mejora (importante) |
| 3 | «Deshacer» y `manual: false`: el cliente puede marcar cualquier código como «de la lista»; `before` sin tope | Mejora |
| 4 | Cerrar la cámara no frena a ZXing: sigue leyendo y puede avisar después de cerrar | Mejora (disponibilidad) |
| 5 | La cámara del celular nunca se tiene que prender por un pedido de la computadora sin un toque | Mejora (privacidad) |
| 6 | Lo leído: el formato y «imprimibles» sin definir | Mejora |
| 7 | El pedido que espera no vence | Mejora (menor) |
| 8 | `catalog.assign`: su forma y cuándo se ofrece | Mejora (menor) |
| 9 | Las formas UPC-A / EAN-13 con dígitos que no son ASCII | Mejora (menor) |
| 10 | Faltan en § 10 las pruebas que intentan cada ataque | Mejora |

## Los puntos

### 1. El `nonce`, `by` y `place` viajan en el valor espejado — Mejora (importante)

**Dónde:** § 5, «El pedido», y § 8, «Lo que entra de afuera».

El valor `reader` es `{ place, by, nonce, code }`, y el espejo es «gana el último que escribe» sobre el
valor entero (`registry.ts`, `receiveOne` y `wins`): cualquiera de los dos lados escribe los cuatro campos.
El `nonce` lo genera la computadora pero **llega al celular en el mismo valor**, así que no es un secreto
entre los dos: solo distingue un pedido de otro. Si la computadora decide qué hacer leyendo `by`, `nonce` y
`place` del valor que llegó, el celular los puede poner a gusto.

El ataque, paso a paso:

1. La computadora pide leer para la búsqueda: escribe `{ place: 'catalog.search', by: 'computer',
   nonce: N, code: null }`.
2. El celular (uno perdido que todavía espeja en los hasta 4 minutos de E39b, uno con otra versión o con
   un XSS) lo recibe y escribe `{ place: 'catalog.barcode', by: 'computer', nonce: N, code: 'X' }`.
3. Si el `useReader('catalog.barcode', …)` de la ficha abierta mira solo que `by` sea él y que el `nonce`
   sea «uno de un pedido» leído del mismo valor, guarda «X» en el producto abierto: un código que nadie
   pidió para esa caja.

Lo mismo sin pedido previo: el celular escribe `{ place: 'catalog.barcode', by: 'computer', nonce: M,
code: 'X' }` con un `nonce` inventado; si la computadora no tiene anotado que pidió `M`, no debe usarlo.

Qué se consigue: cambiar el código de un producto en nombre de la persona de la computadora. La persona
es la misma (Zócalo 03 · R6.6) y con su sesión el celular podría llamar a la ruta directamente, por eso no frena;
lo que se agrega es el rato después de cortar el celular como perdido, y la auditoría, que lo anota como
hecho desde la computadora.

**Propuesta:** escribir en el diseño que el lado que pide **guarda en su memoria** (fuera del espejo)
`{ place, nonce }` de su pedido abierto, y usa `code` solo si el valor que llega trae ese mismo `place` y
ese mismo `nonce`; el `by` del valor solo sirve para la vista. Sin pedido propio abierto, nada se usa. Y
que la computadora no use un código llegado por el espejo si el vínculo no está «conectado» en ese momento
(lo que corta E39b). La garantía de § 8 queda así: «solo se usa un código para un pedido abierto en ese
mismo lado, en el lugar que pidió y una sola vez»; que el celular elija qué código manda es parte de la
función (es el lector). **Costo:** unas líneas en `reader/` y dos pruebas.

### 2. El pedido de la caja de la ficha no está atado al producto — Mejora (importante)

**Dónde:** § 4, «La ficha» («lo leído se guarda al llegar»), y § 5 («cambiar de pantalla lo cierra»).

El lector se cierra al cambiar de pantalla, pero elegir otro producto en la lista es la misma pantalla. El
producto elegido es un valor espejado (07 · R6.1).

1. En la computadora, ficha de «Tarugo S8», Alt + E: el lector queda pidiendo para la caja del código.
2. Mientras espera (o en el celular, antes de tocar «Abrir la cámara»), alguien elige otro producto, en
   cualquiera de los dos lados.
3. Llega el código y se guarda «al llegar» en el producto abierto **ahora**, con `before` de su renglón:
   el código termina en un producto que nadie eligió para él, sin choque (el `before` es el correcto
   para el producto nuevo).

No es de otra persona, pero es un cambio de datos que nadie pidió y que el «Deshacer» solo arregla si se
lo nota en 5 segundos.

**Propuesta:** el pedido de la caja guarda en memoria el `id` del producto y el código que tenía al
pedirlo; si al llegar la ficha muestra otro producto, no se guarda (o mejor: elegir otro producto cierra
el lector en los dos, como cambiar de pantalla). Y el `before` que se manda es el que se vio al pedir,
así si cambió por otro lado choca (R1.5). **Costo:** bajo.

### 3. «Deshacer», `manual: false` y `before` — Mejora

**Dónde:** § 3, la API y «La regla del cambio».

- **`manual` lo decide el cliente.** Con `{ before: 'A', value: 'X', manual: false }` queda `barcode = 'X'`
  con `barcode_manual = false`: un código cualquiera marcado como «de la lista», que la próxima lista pisa
  sin que nadie lo vea (la lista no anota a mano). Lo puede hacer quien tiene el permiso, así que no es
  una escalada, pero deja la base en un estado que ninguna regla describe (R7.3 dice que `manual: false`
  solo es «volver al de la lista»).
- **«Deshacer» a un código de lista con signos falla.** R7.1 se aplica a `value`; las listas traen hasta
  40 caracteres con signos (§ 12, 4). Cargar uno a mano sobre un producto con «779-0001» y tocar
  «Deshacer» manda `value: '779-0001'` y recibe `400 invalid-barcode`. No es un ataque; es un hueco de la
  validación que va a empujar a aflojar el patrón.
- **`before` sin tope** en `{ before: string | null }`: el cuerpo tiene el tope general de `readBody`,
  pero conviene que el contrato diga el largo.

**Propuesta:** en el servidor, `manual: false` solo vale si `value` es igual a `barcode_from_list` (y en
ese caso no se le aplica R7.1, porque es el de la lista); con otro valor, `400`. `before` con
`maxLength(40)`, el tope de las listas. **Costo:** una condición en `rules/changes.ts` y su prueba.

### 4. Cerrar la cámara no frena a ZXing — Mejora (disponibilidad)

**Dónde:** § 5, «La cámara», y § 8 («se apaga al cerrar…»); hoy, `platform/camera/scanner.ts`.

Comprobado en `@zxing/library` 0.23.0: `decodeOnce(element)` tiene `retryIfNotFound = true` por defecto y
reintenta con `setTimeout` hasta encontrar un código; solo lo frena `reader.reset()`. `scanner.ts` lo llama
así y `stop()` solo apaga las pistas del video, nunca llama a `reset()`. Además, después del `await`
no vuelve a mirar `stopped` antes de `onText`.

1. En un iPhone (sin `BarcodeDetector`), abrir y cerrar el lector varias veces.
2. Cada vez queda un ciclo de ZXing leyendo un video apagado, para siempre: gasta batería y procesador
   hasta recargar la página, y se suman.
3. Si el último cuadro tenía un código, el ciclo lo puede devolver **después** de cerrar: `onText` corre
   con el lector ya cerrado (contra E55, «lo que el celular lea después no llega»).

El diseño suma `BrowserMultiFormatReader`, que se comporta igual. Y § 8 promete apagar la cámara «al
ocultarse la pestaña», que hoy no existe en `scanner.ts` ni en `Camera.tsx`.

**Propuesta:** `decodeOnce(video, false, true)` (un intento por cuadro, el ritmo lo pone `tick`) o
`reset()` en `stop()`; mirar `stopped` después de cada `await`; apagar con `visibilitychange`. **Costo:**
bajo, con una prueba que cierra y comprueba que no llega nada.

### 5. La cámara del celular no se prende sin un toque — Mejora (privacidad)

**Dónde:** § 5, «“Abrir la cámara” existe porque el navegador del celular pide un toque **la primera
vez**».

La frase deja abierta una implementación que, ya dado el permiso, prenda la cámara del celular apenas
llega el pedido de la computadora (el navegador lo permite con el permiso guardado). Entonces la
computadora, o quien escriba en el espejo, prende la cámara de un celular que puede estar en un bolsillo
o sobre una mesa, con la luz encendida y sin que la persona lo haya decidido. Los cuadros no salen del
celular, así que no se filtra la imagen; pero es la cámara de un teléfono que muchas veces es personal.

**Propuesta:** escribir que el estado `asked` **siempre** pide «Abrir la cámara» en el celular, y que
ningún valor que llegue por el espejo prende la cámara por sí solo. Y un tope de tiempo con la cámara
abierta sin leer nada (por ejemplo 60 s, después se apaga y queda «Abrir la cámara»), por la batería.
**Costo:** nulo en la regla; unas líneas en la vista.

### 6. Lo leído: el formato y «imprimibles» — Mejora

**Dónde:** § 5 («hasta 64 caracteres imprimibles») y § 8.

- Los formatos se le pasan al detector como pista (`formats` de `BarcodeDetector`, `POSSIBLE_FORMATS` de
  ZXing). Conviene comprobar además el formato del resultado (`format` en `BarcodeDetector`,
  `getBarcodeFormat()` en ZXing) y descartar lo que no esté en la lista: así un QR (que puede traer una
  dirección o cualquier texto) no entra aunque un navegador ignore la pista.
- «Imprimibles» no está definido. Code 128 lleva caracteres de control (el separador de GS1, `\x1d`) y
  ZXing puede devolver Latin-1 por encima de 127. Si «imprimible» se entiende como Unicode, entran los de
  control de dirección (U+202E) que dan vuelta lo que se ve en «Ningún producto tiene el código …» y en
  la auditoría.

**Propuesta:** escribir que lo leído se acepta solo si es ASCII de `0x20` a `0x7E`, de 1 a 64, y de un
formato de la lista; lo demás se descarta entero (no se limpia). El esquema del valor `reader` usa lo
mismo para `code`. Lo que se muestra va siempre como texto (Preact lo escapa; en `src/app` no hay
`innerHTML` ni `dangerouslySetInnerHTML` fuera de las pruebas). **Costo:** bajo.

### 7. El pedido que espera no vence — Mejora (menor)

**Dónde:** § 5, «El pedido que espera».

Un Alt + E olvidado en la computadora queda horas en `waiting`. Quien abra Ferrebress en el celular
vinculado al día siguiente ve «La computadora quiere escanear» y lo que lea se guarda en la caja que
estaba abierta. Con el punto 2 resuelto el daño es chico, pero un pedido viejo no debería seguir vivo.

**Propuesta:** el pedido vence (por ejemplo, a los 2 minutos o con la sesión de la pantalla inactiva); al
vencer se borra el valor en los dos. **Costo:** bajo.

### 8. `catalog.assign`: su forma y cuándo se ofrece — Mejora (menor)

**Dónde:** § 4, «El modo de cargarlo».

El modo es un valor espejado con el código; cualquiera de los dos lo puede poner. El celular puede dejar
a la computadora en «Elegí a qué producto cargarle el código X» con una X que nadie leyó; la persona lo
ve escrito y elige, así que no es silencioso. Pero el diseño no dice su esquema, y un código leído de 33 a
64 caracteres o con signos (Code 39, § 12, 5) se ofrece para cargar y termina en `400`.

**Propuesta:** el esquema de `catalog.assign` es el de R7.1 o `null`, y «Cargarlo a un producto» se ofrece
solo si lo leído cumple R7.1. **Costo:** nulo.

### 9. Las formas UPC-A / EAN-13 con dígitos que no son ASCII — Mejora (menor)

**Dónde:** § 2, «Cuándo dos códigos son el mismo».

`codeOf` deja letras y números de Unicode (`\p{L}\p{N}`), así que «０３６…» (dígitos de ancho completo) o
dígitos arábigos cuentan como «12 números» si `codeForms` usa `\p{N}` o `\d` con `u`. No abre nada: R7.1 en
el servidor es ASCII. Pero `barcode_key` y las formas del índice tienen que salir de `[0-9]`, o dos códigos
distintos a la vista se vuelven «el mismo».

**Propuesta:** `codeForms` con `/^[0-9]{12}$/` y `/^0[0-9]{12}$/`. **Costo:** nulo.

### 10. Faltan en § 10 las pruebas que intentan cada ataque — Mejora

La fila «Seguridad» tiene tres. Faltan:

- un `reader` que llega con el `nonce` del pedido pero otro `place`: no se usa (punto 1);
- un `reader` con un `nonce` que este lado no pidió y `by` igual a él: no se usa (punto 1);
- un código que llega con el vínculo cortado: no se usa (punto 1);
- elegir otro producto con el lector abierto: no se guarda en el nuevo (punto 2);
- `manual: false` con un `value` que no es el de la lista: `400`; «Deshacer» a un código de lista con
  signos: se guarda (punto 3);
- cerrar la cámara y comprobar que ZXing no avisa nada después (punto 4);
- un resultado de otro formato o con caracteres fuera de `0x20`–`0x7E`: se descarta (punto 6);
- el código de otro producto y sin «Ver costos»: `sameBarcode` no trae proveedor ni costo.

## Lo que miré y no encontré nada

- **Entrar sin permiso:** la ruta nueva usa `sessions.require` y `permissions.require('catalog.products')`
  como la unidad y el IVA (`routes/changes.ts`); el `403` queda como rechazado. Nada nuevo sin sesión.
- **Permisos y lo ajeno:** el `:id` se valida como UUID y el producto se traba en la transacción; los
  productos no son de una persona. Sin el permiso, la aplicación no muestra la caja, pero lo que vale es
  el servidor (E49).
- **Inyección:** el código va por parámetros de Kysely; `barcode_key` lo calcula el servidor con `codeOf`,
  no llega del cliente. Lo leído se escribe en la búsqueda (tope de 80 letras, más que los 64 del lector).
- **Lo que se ve:** `sameBarcode` trae `id`, descripción y si está dado de baja, lo mismo que cualquiera
  con sesión ve con el filtro (R1.6); nada de costos ni proveedor. `byCode` es un número que la búsqueda
  ya deja deducir.
- **Datos personales y secretos:** los códigos no son datos personales; R9.8 se cumple (lo descartado por
  el espejo se anota sin el valor). Ningún secreto nuevo.
- **Abuso:** los cambios de código cuentan en los 60 por minuto por persona; lo leído en la búsqueda, en
  los 120 de la búsqueda. El valor `reader` es chico y el espejo ya tiene sus topes (64 KB por valor, 64
  claves esperando). El índice suma a lo sumo una forma por código de 12 o 13 números.
- **Sin conexión:** no se guarda nada sin conexión (la caja y «Escanear el código» se apagan); lo leído
  solo se busca al volver.
- **Auditoría:** `products.barcode-changed` con antes y después, como los otros cambios; los rechazos por
  permiso quedan anotados. El `400` por un código mal formado no se anota, como en los otros cambios.
- **Despliegue:** no cambia nada.
- **Dependencias:** ninguna nueva. `@zxing/library` 0.23.0 ya está en la aplicación; no encontré fallas
  conocidas publicadas para ese paquete (las CVE-2023-40889 y 40890 son de ZBar, otra biblioteca). El
  proyecto está en mantenimiento, sin desarrollo activo: conviene tenerlo en cuenta si algún día aparece
  una falla. Se baja de la propia aplicación con `import()`, no de un tercero.
- **No pude comprobar** el canal del espejo por el servidor (que solo reenvíe entre dispositivos
  vinculados de la misma persona): es de 03 y lo cubre su revisión; este diseño lo da por bueno.
