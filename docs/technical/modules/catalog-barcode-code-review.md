# Revisión del código · 07 · Catálogo, parte b1: el código de barras

Revisa el código de los commits `f912241` (código común y servidor), `33603e9` (el lector) y `1b6c0e2`
(el catálogo) contra el [capítulo 07](../../chapters/07-catalog/rules.md) (§ 7, E39 a E55), el
[capítulo 03](../../chapters/03-device-link/rules.md) (R9, E47 a E58), las pantallas de los dos
capítulos, el [diseño técnico](catalog-barcode.md) con su [revisión](catalog-barcode-design-review.md),
la constitución, ADR-019 y ADR-020. No cambia el código.

**Gravedad:** **Frena** = frena el cierre del módulo (una regla o un escenario sin cumplir o sin
prueba, algo que contradice un ADR o que solo está en el código). **Mejora** = se puede cerrar sin
esto, pero conviene.

**Lo que corrí:** las unitarias de la aplicación y de `src/shared/` del módulo (29 archivos, 165
pruebas, pasan), las del servidor `barcode.test.ts` y `queries.test.ts` contra la base (18, pasan),
`pnpm headers`, `pnpm imports` y `pnpm repeated` (sin errores). **No corrí** `pnpm boot`, las capturas
ni nada en un navegador con cámara: lo que depende de eso está dicho como no comprobado.

## Resumen

| # | Punto | Gravedad |
|---|---|---|
| 1 | La hoja del lector, montada en el marco, importa el modelo del vínculo: sin la capa del vínculo la aplicación no compila, y el diseño dice que sin el vínculo el lector sigue | Frena |
| 2 | `price_lists.list_rows.barcode_read` y la migración `005-barcode-read` no están en ningún documento | Frena (solo documentación) |
| 3 | Zócalo 03 · E48, E51 y E57 sin una prueba que los nombre; de E57, «el lector se cierra» no se prueba; de E56, la segunda mitad tampoco | Frena (barato) |
| 4 | El diseño aprobado se cambió en el paso 6 (el modelo de la hoja, la caja vacía, las capturas, la dirección): falta que Carlos lo vea | Frena (solo avisar) |
| 5 | Con el modo de cargarlo abierto, «Escanear» abre el lector y lo leído se tira sin decir nada | Mejora (regla inventada) |
| 6 | Ocultar la pestaña en el celular cierra el pedido de la computadora (manda `cancel`) | Mejora (regla inventada) |
| 7 | `byCodeGone` y «Dados de baja» por código solo si lo escrito tiene un número | Mejora (regla inventada) |
| 8 | `invalid-barcode` del servidor se dice «No se pudo guardar», y está entre los errores de las listas | Mejora |
| 9 | `scan` apagada antes de tener la cámara no apaga la cámara que llega; la prueba usa un flujo sin pistas | Mejora (seguridad) |
| 10 | El esquema espejado `scanner` no es estricto (`z.object`) | Mejora (seguridad) |
| 11 | Pruebas que pasan sin comprobar lo que nombran (E49 «queda el rechazo», «y N más», E42) | Mejora |
| 12 | Lo que el diseño pide probar y no tiene prueba (`newer()` con el código, volver a pedir la ficha, el modo de cargarlo sin conexión y con `403`) | Mejora |
| 13 | Lógica en las vistas y en los atajos (ADR-019) | Mejora |
| 14 | Comentarios de cabecera que quedaron atrás o fuera de lugar | Mejora |
| 15 | Repeticiones y topes fuera de `settings.ts` | Mejora |
| 16 | Dos `scanner.ts` con significados distintos; `wholeCode` es una regla dentro de una ruta | Mejora |
| 17 | Elegir dos veces seguidas en el modo de cargarlo manda dos cambios y el segundo dice «otra persona» | Mejora |
| 18 | Pruebas que miran por dentro | Mejora |
| 19 | Documentación que quedó atrás (en futuro, formas que no coinciden, «la ficha no cambia la pantalla») | Mejora |
| 20 | Pantallas: el error lejos de la caja, el código debajo del IVA, el doble «ningún producto», sin capturas del celular | Mejora |
| 21 | Las cuatro desviaciones que pidió juzgar el programador | Juicio en § 21 |

## 1. Escenarios

**07 · E39 a E55:** cada uno tiene su comportamiento en el código y una prueba que lo nombra, en el
servidor (`src/server/modules/catalog/barcode.test.ts`), en `src/shared/` o en el modelo con el
servidor de mentira (`products/read.test.tsx`, `product/barcode.test.tsx`). E40 y E54 solo en el
servidor, que es donde viven. E55 se prueba en el índice y en la ruta; en la aplicación no hay una
prueba con un filtro puesto, pero `outcomeOf` no mira los filtros, así que sale igual.

**Zócalo 03 · E47, E49, E50, E52 a E56, E58:** con su prueba (`platform/scanner/scanner.test.ts`,
`view.test.ts`, `views/basic/ui/scanner/Scanner.test.tsx`).

### 3. Zócalo 03 · E48, E51 y E57 sin una prueba que los nombre · Frena (barato)

- **E48** (un QR no se toma): lo comprueban `platform/camera/accept.test.ts:5` y
  `camera/scanner.test.ts:64`, que se llaman `device-link-R9.1`. Falta nombrarlo.
- **E51** (lee sin internet): no hay prueba. La cámara no le pide nada al servidor, así que basta una
  prueba que abra el lector con `online` en `false` y lea.
- **E57** («la cámara se apaga **y el lector se cierra**»): `camera/scanner.test.ts:80` prueba que la
  cámara se apaga y avisa `onEnd`. Que el lector se cierre depende de `Camera.tsx:43`
  (`onEnd: onClose`), y ninguna prueba de `Scanner.test.tsx` lo comprueba: si se borra ese `onEnd`,
  todo sigue pasando.
- **E56**, segunda mitad («cuando se toca Reanudar, el celular dice "La computadora quiere
  escanear"»): `Scanner.test.tsx:50` comprueba que «Reanudar» llama a `resume`, no que el pedido llegue
  al celular. Sale por el mismo camino que E54 (la foto del espejo al volver), pero no hay prueba que lo
  diga.

**Propone:** sumar E51 y el cierre de E57 en `Scanner.test.tsx` (con el reloj falso), nombrar E48 y
E56 en las que ya existen.

## 2. Comentarios de cabecera

### 14. Cabeceras que quedaron atrás o fuera de lugar · Mejora

- `src/server/modules/catalog/routes/products.ts:1-3`: no dice nada de `byCode`, `byCodeId`,
  `byCodeGone` ni de los repetidos de la ficha (R7.4, R7.5), que ahora son la mitad de lo nuevo.
- `src/server/modules/catalog/data/pages.ts:1-3`: no nombra `withSame` (los repetidos) ni
  `discontinuedWith` (el dado de baja con el código).
- `src/app/modules/catalog/products/use-products.ts:1-6`: no dice que maneja la marca de lo leído, la
  página recién llegada (`useFresh`), `useReconnect` y el lector para la caja de la ficha.
- `src/server/modules/catalog/routes/changes.ts:1-5`: dice que la transacción «lee el paso compartido…
  y guarda con el precio nuevo»; el código de barras no lee el paso ni guarda precio (líneas 296-308).
  El renglón 3 pasa además de los 100 caracteres.
- `src/app/modules/catalog/shortcuts/products.ts:11-12`: el comentario de `quick` («El margen rápido de
  esa tecla…») quedó encima de `inBarcodeBox`, pegado al suyo. Y el de F1 (líneas 36-37) quedó encima
  de `scan` en lugar de `how`.

**Carpetas:** ninguna pasa de unos pocos archivos con un concepto común sin agrupar. `products/` tiene
`use-read.ts` y `assign.ts` (lo leído en la búsqueda): son dos, todavía no piden subcarpeta.

## 3. Pruebas que miran por dentro

### 18. Pruebas que dependen de cómo está hecho · Mejora

- `src/app/modules/catalog/product/barcode.test.tsx:152`: «sin conexión, Alt + E en la caja no
  escanea» comprueba `scanner.state.get().own`, el estado interno del servicio, en vez de que no se abra
  la hoja del lector (que es lo que ve la persona).
- `src/app/views/basic/catalog/products-kit.tsx`: `barcodeShown()` lee `.product-barcode p`, una clase
  de la vista; cambiar la vista rompe las pruebas del modelo. Mejor por rol o por texto.
- `src/server/modules/catalog/limits.test.ts` (la migración 004) borra a mano el índice y las columnas
  para volver a correrla: es la única forma de probar una migración, se acepta.

## 4. El diseño

### 1. La hoja del lector importa el modelo del vínculo · Frena

- **Dónde:** `src/app/views/basic/ui/scanner/Scanner.tsx:4` importa `useScanner` de
  `modules/device-link/model.ts`; `src/app/views/basic/frame/Frame/Frame.tsx:16,101` la monta.
- **Qué dicen los documentos:** ADR-020: el centro del código (`views/` incluido) no importa ninguna capa, y
  «si borrar su carpeta… deja la aplicación compilando, la capa está desacoplada; se mira en la revisión
  del código cuando la capa cambia». El diseño, § 1: «Sin el vínculo, el lector es la cámara de este
  dispositivo y la caja para tipear»; § 7: «`device-link` suma `scanner/`… Nadie lo importa».
  La arquitectura: «sin el vínculo, solo se tipea».
- **Qué hace el código:** el modelo de la hoja (`device-link/scanner/use-scanner.ts`) y sus textos
  viven en el vínculo, y la hoja (una pieza de `ui/`, la única que importa un módulo) los importa.
  Sacar el vínculo deja la aplicación sin compilar y, si se arreglara el import, sin hoja: «Escanear»
  en Catálogo no haría nada. El marco ya tiene la forma de no conocer al vínculo (`FrameLink`, en
  `views/basic/device-link/frame-link.tsx`), y acá no se usó.
- **De dónde sale:** el diseño aprobado decía solo que los textos eran de 03; el modelo de la hoja se
  pasó al vínculo en el commit `33603e9` (paso 6), y contradice § 1 y § 7 del mismo documento.
- **Propone:** que la hoja sea del lector, no del vínculo: el modelo (`useScanner`, que es casi todo
  `scannerView` más la caja) en `platform/scanner/` o en un módulo propio del lector, con los textos
  de los estados que dependen del otro dispositivo (`remote`, `waiting`, `paused`, `unlinked`) dados
  por el vínculo a través de `scannerPeer` (que ya trae `link` y `resume`), y los de siempre (`typing`,
  `blocked`, la caja) en el lector. La vista, en `views/basic/` del lector y no en `ui/`.

### Metas de performance

- **Las consultas:** `queries.test.ts` cuenta el cambio de código (6: abrir, la espera, trabar y leer,
  escribir, confirmar y la lectura de la búsqueda al confirmar; sin el paso del redondeo, como pide
  § 3), la ficha (sigue en 1: los repetidos van en la misma sentencia) y una búsqueda por un código que
  ningún activo tiene (1, la del dado de baja). Pasa.
- **La migración en menos de 30 s con 200.000, la ficha en menos de 2 ms más, la cámara a la ficha en
  menos de 1 s y el tamaño del arranque:** no lo pude comprobar (no hay prueba de tiempos para esto y
  no corrí `pnpm boot`).
- Con «Dados de baja», `routes/products.ts:119` ahora busca en el índice con el texto (antes, vacío)
  para sacar `byCode`: es una búsqueda en memoria, no una consulta; `total` y `noPrice` no dependen
  del texto, así que lo que se ve no cambia.

### Lo demás del diseño

Tablas, columnas, índice, ruta, permiso, límite por persona, auditoría, `byCode` sin filtros, formas
UPC-A/EAN-13, `mirrorByOwner` con `nonce`, el pedido en la memoria de quien pide, el tope de 10
minutos, `scannerView` con sus diez estados y los atajos: están como dice el diseño. Las diferencias
están en § 4 (cambios hechos en el paso 6) y § 19 (lo escrito que quedó atrás).

## 5. Seguridad

Cada punto de § 8 del diseño:

- **Quién puede:** la ruta pide `catalog.products` (`routes/changes.ts:140`, y
  `routes-permissions.test.ts`). Que el rechazo quede anotado no lo prueba la de E49 (§ 11).
- **El código que se guarda:** pasa por `barcodeOf` en el servidor antes de la transacción
  (`routes/changes.ts:316-322`); no es `zod` como dice el diseño sino la misma expresión en
  TypeScript, después de que `zod` corta en 64. El efecto es el mismo.
- **Lo que lee la cámara:** solo los formatos pedidos y ASCII imprimible de 1 a 64
  (`camera/accept.ts`), con pruebas de U+202E y caracteres de control. Se muestra como texto.
- **El valor espejado:** el pedido vive en la memoria de quien pide y un `answer` sin su `nonce` no
  se usa (probado). Ver § 10.
- **`fromList`:** el servidor pone `barcode_from_list`, y la unión estricta no deja mandar `value` con
  `fromList` (probado en E41).
- **La cámara:** se prende con un toque (probado en `view.test.ts:26` y `Scanner.test.tsx:71`); se
  apaga al cerrar, al leer, al ocultarse la pestaña y a los 2 minutos. Ver § 9 y § 6.
- **Límites, auditoría, secretos:** como dice el diseño.

### 9. `scan` apagada antes de tener la cámara no la apaga · Mejora (seguridad)

- **Dónde:** `src/app/platform/camera/scanner.ts:50-54`.
- **Qué dice el diseño:** «Apagar es apagar».
- **Qué hace:** si `end('hidden' | 'idle')` corre mientras `getUserMedia` todavía no contestó (la
  persona tarda en dar el permiso o la pestaña se oculta), `stop()` no tiene pistas que apagar. Cuando
  llega el flujo, se pone en el video y solo se cierra el detector (`if (stopped) detector.close()`):
  las pistas siguen prendidas hasta que alguien llame otra vez a `stop`. Hoy lo salva `Camera.tsx`, que
  al desmontarse llama a `stop` después de la promesa; un uso de `scan` que no lo haga deja la cámara
  prendida. La prueba de ese caso (`camera/scanner.test.ts:134`) entrega un flujo sin pistas, así que
  pasaría igual.
- **Propone:** después de `getUserMedia`, si `stopped`, apagar las pistas y volver; y que la prueba
  entregue una pista y compruebe su `stop`.

### 10. El esquema `scanner` no es estricto · Mejora (seguridad)

- **Dónde:** `src/app/platform/scanner/shape.ts:14-16`.
- **Qué dice el diseño:** «con su esquema estricto».
- **Qué hace:** `z.object` saca las claves de más en lugar de rechazar el valor. No abre un camino
  (lo de más se descarta), pero no es lo que dice el diseño. Otros valores espejados de la aplicación
  también usan `z.object` (`users/overlay.ts`, `price-lists/uploads/mirror.ts`), así que es una
  diferencia con el diseño, no con la costumbre.
- **Propone:** `z.strictObject` en los tres niveles.

### Del otro lado, cambiar de pantalla no cierra el pedido que se contesta

`platform/scanner/scanner.ts:121-123` cierra al cambiar de dirección solo el pedido propio. Si el
celular está contestando un pedido de la computadora (`theirs`) y cambia de pantalla, el pedido sigue.
R9.6 dice «cambiar de pantalla… lo cierra en los dos». Con la hoja y la cámara modales no encontré cómo
cambiar de pantalla sin cerrarla antes (el botón atrás la cierra), así que **no lo pude comprobar**
como un caso real. Mejora: cerrar también `theirs` al cambiar de dirección, o decir en el diseño por qué
no hace falta.

## 6. Reglas inventadas

### 5. Lo leído durante el modo de cargarlo se tira · Mejora

- **Dónde:** `src/app/modules/catalog/products/use-read.ts:89` (`if (assign.assign) return;`), y la
  prueba `read.test.tsx:91` («Mientras se elige, lo leído no se escribe en la búsqueda»).
- **Qué dicen los documentos:** nada.
- **Qué hace:** «Escanear» sigue a la vista y abre el lector (`Products.tsx:194`), la persona lee un
  código y no pasa nada, sin aviso.
- **Propone:** que el modelo diga si se puede escanear (`canScan`) y la vista no muestre «Escanear»
  durante el modo, o que leer durante el modo lo cancele y busque lo leído. Que lo decida Carlos y se
  escriba en el diseño.

### 6. Ocultar la pestaña cierra el pedido, también el de la computadora · Mejora

- **Dónde:** `src/app/views/basic/ui/camera/Camera.tsx:43` (`onEnd: onClose`).
- **Qué dicen los documentos:** R9.2 y E57: a los 2 minutos sin leer «la cámara se apaga y el lector
  se cierra». Para la pestaña oculta, el diseño § 5 dice solo que la cámara «se apaga». R9.6 dice que
  con la pantalla del celular apagada «el pedido queda».
- **Qué hace:** con la cámara abierta para un pedido de la computadora, apagar la pantalla del celular
  cierra el lector y le manda `cancel` a la computadora: el pedido se pierde y hay que volver a
  pedirlo. Vale también para la entrada y el vínculo, que ahora se cierran al ocultarse.
- **Propone:** al ocultarse, apagar la cámara y volver a `asked` (el pedido sigue, con «Abrir la
  cámara»), o escribirlo como regla con Carlos.

### 7. El dado de baja con el código, solo si lo escrito tiene un número · Mejora

- **Dónde:** `src/server/modules/catalog/routes/products.ts:84-87` (`wholeCode`).
- **Qué dicen los documentos:** R7.5 y el diseño: «con `byCode` 0 y un texto que es un código entero».
- **Qué hace:** exige que no tenga espacios y que tenga algún número. Un código cargado a mano solo de
  letras (R7.1 lo permite: «ABCD») nunca dice «Lo tiene …, dado de baja» ni se encuentra por código con
  «Dados de baja». La razón (que «clavo» no consulte la base) es buena, pero no está escrita.
- **Propone:** escribir la regla en el diseño, o pedir el dado de baja con cualquier texto de 4 a 32
  letras y números sin espacios (es una consulta por índice).

## 7. Simpleza y repetición

### 8. `invalid-barcode` · Mejora

- **Dónde:** `src/shared/contracts/errors.ts:84` y `src/app/modules/catalog/product/changes.ts:44-56`.
- **Qué dice el diseño:** `product/changes.ts` «con su texto de error de R7.1».
- **Qué hace:** el código está en `PriceListsErrorCode` («Las listas de precios»), no en uno del
  catálogo; y si el servidor lo contesta, la ficha dice «No se pudo guardar. Probá de nuevo.» en vez
  de «Un código de 4 a 32 letras y números». Hoy no pasa porque la aplicación valida antes, pero si las
  dos validaciones se separan, el mensaje engaña.
- **Propone:** un tipo de errores del catálogo y `invalid-barcode` → `texts.invalidBarcode` en
  `refusedOf`.

### 15. Repeticiones y topes · Mejora

- `src/app/modules/catalog/products/assign.ts:36` repite la expresión `^[A-Za-z0-9]{4,32}$` de
  `src/shared/catalog/barcode.ts`: si R7.1 cambia, hay que acordarse de las dos. Exportarla de ahí.
- `src/app/modules/catalog/product/use-barcode.ts:21` (`boxLetters = 64`) es `barcodeInputMax`.
- `src/server/modules/catalog/rules/views.ts:40` (`sameShown = 3`) es un tope fuera de `settings.ts`
  (constitución, XII: «Los tiempos y los topes, con nombre y en un solo lugar»).
- `src/app/views/basic/ui/scanner/Scanner.tsx:28` (`maxLength={80}`): un tope en la vista, distinto
  del de la regla (64). Ver § 13.
- `src/app/modules/catalog/product/barcode.ts` reexporta `barcodeOf` para que `assign.ts` y
  `use-barcode.ts` lo tomen de ahí: un rodeo; pueden importarlo de `@ferrebress/shared` como el
  servidor.

### 16. Nombres y lugar · Mejora

- `src/app/platform/camera/scanner.ts` (prende la cámara y lee cuadros, `scan`) y
  `src/app/platform/scanner/scanner.ts` (el pedido entre dispositivos) se llaman igual y son cosas
  distintas; el glosario dice que «Lector» es `scanner`. Propone: `camera/scan.ts`.
- `wholeCode` (`routes/products.ts:84`) decide qué es un código entero: es una regla y va en `rules/`
  (constitución, «La regla de negocio nunca está en el mismo archivo que la tecnología»).
- `catalog/scanner/places.ts`: `scanFor` solo llama a `scanner.open`; puede irse.

### 17. Elegir dos veces en el modo de cargarlo · Mejora

`use-read.ts:36-51` (`assignTo`) no espera a que termine el cambio: dos clics seguidos mandan dos, el
segundo con el `before` viejo, y el servidor contesta `409`, que se dice «Lo cambió otra persona
recién» aunque fue la misma persona. La ficha resuelve esto con `saving` para el margen. Propone: no
mandar otro mientras uno se guarda.

## 8. Documentación que quedó atrás

### 2. `barcode_read` en las filas de una lista · Frena (solo documentación)

- **Dónde:** `src/server/modules/price-lists/migrations/005-barcode-read.ts`,
  `data/rows.ts`, `data/apply.ts`, `rules/apply.ts:62`.
- **Qué dicen los documentos:** el diseño § 3 dice que `price-lists` manda el código como `undefined`
  si su lector no tiene la columna. No dice que, como la lista se aplica después de leída, eso se
  **guarda** en una columna nueva `price_lists.list_rows.barcode_read` (`boolean not null default
  true`, las filas viejas como si tuvieran la columna). Tampoco está en `price-lists.md`.
- **Por qué frena:** es una columna nueva y una migración; otro agente con solo `docs/` no la
  reconstruiría.
- **Propone:** sumarla a la tabla de `list_rows` de `price-lists.md` y nombrarla en § 3 y § 7 del
  diseño.

### 19. Lo demás que quedó atrás · Mejora

- `catalog-barcode.md:105`: «se comprueba en la tarea 2 y, si hoy lo muestra, se corrige ahí» sigue
  en futuro. La vista previa de una lista no muestra el código de barras, así que no había nada que
  corregir: escribirlo así, en presente.
- `catalog-barcode.md:83`: `byCodeGone` es `{ id, description }`; el código devuelve también
  `discontinued` (`SameBarcode`).
- `catalog-barcode.md:225-226`: «la ficha al lado de la lista no cambia la pantalla». Elegir un
  producto **sí** cambia la dirección (`/catalog/products/:id`), y por eso se cierra el pedido de la
  caja (lo que pide § 5, «La parte del catálogo»). La frase confunde.
- El diseño no dice que lo leído durante el modo de cargarlo se tira (§ 5), que ocultar la pestaña
  cierra el pedido (§ 6) ni la regla de `wholeCode` (§ 7).
- `migrations/fill-column.ts` junta el recorrido de a tandas de 002 y 004, pero
  `migrations/003-brand-key.ts:8-30` (`fillBrandKeys`) sigue con su propia copia del mismo recorrido:
  es la repetición que `fill-column.ts` venía a sacar (§ 15). Usarlo también en 003.

## 9. Pantallas

No hay maqueta (la interfaz está en pausa): se compara con `screens.md` de 07 y 03 y con las capturas
de referencia.

### 20. Diferencias visibles · Mejora

- **El aviso de R7.1 lejos de la caja:** `views/basic/catalog/Product.tsx:181-187`: `product.said`
  («Un código de 4 a 32 letras y números») va arriba de la unidad y el IVA, y la caja del código
  abajo. En el celular, quien tipea en la caja no ve el aviso sin desplazarse.
- **El código de barras, después del IVA:** `screens.md` de 07, pantalla 2, lo pone junto a la
  descripción, la marca y el código del proveedor. Ahora está en su sección, después de la unidad y
  el IVA (`Product.tsx:187`). En el celular, quien escanea en el local tiene que bajar para verlo. Ver
  § 21.
- **Dos «ningún producto»:** en `catalog-none-has-desktop.png` se ven «Ningún producto tiene el código
  …» (el aviso) y debajo «Ningún producto con eso.» con «Sacar los filtros», sin filtros puestos.
  Sobra el segundo cuando hay aviso.
- **La hoja del lector en la computadora** (`catalog-scanner-desktop.png`): «Vincular el celular» y
  «Usar el código» son los dos el botón principal (naranja); la etiqueta «O escribí el código» queda
  corrida respecto de su caja. El diseño la quería «una hoja chica»: ocupa el ancho de una hoja común.
- **Sin capturas del celular** del aviso, del modo de cargarlo ni del lector. Ver § 21.

## 10. La vista sin lógica (ADR-019)

### 13. Decisiones en las vistas y en los atajos · Mejora

| Dónde | Qué decide | Qué debería exponer el modelo |
|---|---|---|
| `views/basic/ui/scanner/Scanner.tsx:79` | Qué texto va con cada estado (`t.says[model.view.state]`) | `model.says` (las palabras del estado) |
| `views/basic/ui/scanner/Scanner.tsx:28` | El tope de la caja, 80, distinto de la regla (64) | `model.typingMax` |
| `views/basic/ui/scanner/Scanner.tsx:107` | Usa el texto largo de «No se puede usar la cámara» también en el celular | `model.cameraTexts`, ya con el largo o el corto |
| `views/basic/catalog/Products.tsx:101` | Que un clic con `event.detail > 0` es del puntero y carga el código, y uno sin `detail` (la navegación con ↑ ↓) solo marca | Dos acciones: `view.pick(id)` (cargar) y `view.mark(id)` (marcar), y que la navegación llame a la segunda; así otra vista no tiene que conocer el truco de `detail` |
| `modules/catalog/shortcuts/products.ts:13-14` | Si el cursor está en la caja del código, mirando `document.activeElement.name === 'barcode'`, un atributo que pone la vista | El modelo ya sabe a qué lugar mandó el cursor (`place`); que la vista le avise al entrar y salir de la caja y el atajo lea eso |

Lo demás es de dibujo: elegir entre `Asked`, `Camera` y `Says` según `view.state`, mostrar «Reanudar» y
«Vincular» según `view.actions`, apagar según `canData`, el foco con `place`.

## 11. Pruebas que no comprueban lo que nombran · Mejora

- `src/server/modules/catalog/barcode.test.ts:192`: «catalog-E49: … y queda el rechazo» comprueba el
  `403` y que no cambió, pero no que quede anotado como rechazado. Sumar la mirada a
  `kit.audited(...)`.
- `barcode.test.ts:111`: «la ficha nombra 3 y dice cuántos más» arma 4 productos con el mismo
  código: cada uno ve 3 otros y `sameBarcodeMore` es 0. La cuenta `sameCount - 3` nunca se prueba con
  más de 0 en el servidor. Con 5 productos, daría 1.
- `barcode.test.ts:83`: acepta `invalid-barcode` **o** `bad-request` para «12 3», «ÑANDU1» y 33 letras;
  esos tres tienen que ser `invalid-barcode` (solo el de 65 es `bad-request`).

## 12. Lo que pide el diseño y no tiene prueba · Mejora

§ 10 del diseño pide, y no encontré:

- `newer()` con otro código (que la ficha se ponga al día si otro cambió el código).
- Volver a pedir la ficha después de un cambio de código, para los repetidos (`applier`,
  `use-product.ts`).
- El modo de cargarlo sin conexión y con `403` (está con `409` y con la lista aplicándose).
- «Elegir otro producto con el lector abierto lo cierra», desde el catálogo (está en la plataforma,
  cambiando la dirección a mano, `platform/scanner/scanner.test.ts:96`).

## 21. Las desviaciones del programador

- **La caja del código empieza vacía y no se espeja.** Bien. Es como la caja del margen, `screens.md`
  no pide que la caja muestre el código de ahora (que se ve arriba, y además así no hay que borrarlo
  para tipear otro), y lo tipeado a medias de una persona no tiene por qué aparecer en el otro
  dispositivo. Choca con la arquitectura («lo escrito en un campo va en valores con nombre»), pero con
  el mismo precedente y su comentario `local:`. Falta que Carlos lo sepa: cambia el diseño aprobado
  (§ 4 de este documento).
- **El renglón de identidad ya no lleva el código de barras.** Bien en el modelo: el código tiene su
  sección con «cargado a mano», los repetidos y la caja, y repetirlo arriba sería decir lo mismo dos
  veces. En la pantalla, en cambio, queda debajo del IVA y lejos de la descripción (§ 20). Propone:
  poner la sección del código justo debajo del encabezado, o preguntarle a Carlos.
- **La búsqueda como formulario.** Bien: es lo que pide ADR-019 (la vista no escucha teclas), anda
  igual con el lector por USB y con la tecla «Ir» del celular, y las pruebas de E47 lo prueban con
  Enter.
- **Sin capturas de la cámara ni de los estados del celular.** A medias. La cámara necesita un
  dispositivo de video, pero `asked` («La computadora quiere escanear»), `blocked` (con cómo dar el
  permiso) y los estados de la computadora con el celular (`remote`, `waiting`, `paused`) no lo
  necesitan, y son los que Carlos va a mirar. El cambio de `camera.css` (el marco ancho y bajo) no tiene
  ninguna captura. Propone: capturas de `asked` y `blocked` en el celular y de `remote` en la
  computadora; la cámara, con el video falso de Chromium si hace falta.

### 4. El diseño aprobado se cambió en el paso 6 · Frena (solo avisar)

Los commits `33603e9` y `1b6c0e2` cambiaron `catalog-barcode.md`: el modelo de la hoja pasó al vínculo
(origen del punto 1), la caja del código pasó a empezar vacía y sin espejarse, el cierre pasó de «qué
pantalla está arriba» a «la dirección», y las capturas se achicaron. Algunos son buenos (§ 21), pero el
diseño técnico lo aprueba Carlos (CLAUDE.md, «No se programa sin… el diseño técnico aprobado») y estos
cambios no tienen su visto. **Propone:** listarle los cuatro cambios en una línea cada uno al cerrar
el módulo.

## Lo que se podría extraer a una librería

El módulo agregó o cambió lo siguiente no funcional:

| Parte | Dónde | ¿Sirve a otro proyecto? | Qué la ata a Ferrebress | Grupo | Cambio chico que la deja más fácil de extraer |
|---|---|---|---|---|---|
| Leer códigos con la cámara: `BarcodeDetector` o ZXing, un cuadro por vez, doble lectura de Code 39, ASCII imprimible, apagado al ocultarse y por inactividad | `src/app/platform/camera/` (`scanner.ts`, `detectors.ts`, `accept.ts`) | Sí: cualquier sistema de comercio que lea con el celular | El tipo de lectura se llama `'products'`; el tope de 64 y los 2 minutos salen de `platformSettings`; `isProductCode` nombra productos | Base de la aplicación (o uno nuevo, «cámara y lector») | Llamar al tipo por lo que lee (`'retail'` o `'linear'`), recibir el tope y los tiempos al llamar a `scan`, y apagar las pistas que llegan tarde (§ 9) |
| El pedido de un código entre dos dispositivos, con `nonce` en memoria, cierre por dirección y vencimiento | `src/app/platform/scanner/` (`scanner.ts`, `shape.ts`, `peer.ts`, `view.ts`) | Sí, junto con el espejo: cualquier par celular-computadora | Los lados se llaman `phone` y `computer` y salen de `isPhone`; valida con `isProductCode` de la cámara | Marco (junto con `mirror/` y `mirrorByOwner`) | Recibir los nombres de los lados y el validador al crearlo, como ya recibe `mirror` y `path` |
| La hoja del lector y la cámara con algo debajo | `views/basic/ui/scanner/`, `views/basic/ui/camera/` | Sí, como piezas | Importa el modelo del vínculo de Ferrebress (§ 1) | Piezas visuales | Que reciba el modelo por props (o por el marco) en vez de importarlo |
| Cómo dar permiso a la cámara según el navegador | `modules/device-link/scanner/texts.ts` (`permissionHelp`) | Sí: es igual en cualquier aplicación web | Está junto con los textos del vínculo («Abrí Ferrebress en el celular») | Manual, o base de la aplicación | Pasarla a un archivo propio sin textos del negocio |
| La página recién llegada para lo pedido ahora | `modules/catalog/products/use-products.ts` (`useFresh`) | Sí: cualquier lista que espera la respuesta de un pedido y no la anterior | Vive dentro de la lista del catálogo | Base de la aplicación (`platform/`) | Moverla a `platform/` con su prueba |
| Completar de a tandas una columna nueva con una función del servidor | `src/server/modules/catalog/migrations/fill-column.ts` | Sí: cualquier migración que calcula en TypeScript | La tabla `catalog.products` está escrita adentro | Base del servidor | Recibir la tabla como parámetro |
| UPC-A y EAN-13 como el mismo código (`codeForms`, `barcodeKeyOf`) | `src/shared/search/words.ts` | Sí, para cualquier comercio con códigos de artículos | En el mismo archivo que la forma de partir palabras del catálogo | Uno nuevo, «códigos de artículos» (con la parte de la cámara que valida formatos) | Separarlo en `shared/barcodes/` |

**Hoy no conviene extraer nada:** hay un solo proyecto y la constitución dice que se extrae cuando haya
un segundo. Lo que sí conviene ahora, porque es barato y saca los nombres del negocio: el punto 1 (la
hoja sin el vínculo), y llamar `'products'` y `isProductCode` por lo que leen.
