# Revisión del código · 07 · Catálogo, parte b2a: la foto del producto

Revisa el código de los commits `a5095a2` (código común), `55626a5` y `44a53c3` (el servidor),
`e5023ee` (la aplicación) y `0df41cf` (capturas y documentos), es decir `git diff ea24905..0df41cf`,
contra el [capítulo 07](../../chapters/07-catalog/rules.md) (R8.1 a R8.11, E56 a E70, y lo que toca de
R3.4, R4.3 y R5.1), el [capítulo 06](../../chapters/06-administration/rules.md) (R12, E60 y E61), las
pantallas de los dos capítulos, el [diseño técnico](catalog-photo.md) con sus revisiones
([diseño](catalog-photo-design-review.md) y [seguridad](catalog-photo-security-review.md)), la
constitución y ADR-023. No cambia el código.

**Gravedad:** **Frena** = frena el cierre del módulo (una regla o un escenario sin cumplir o sin
prueba, algo que la constitución pide en el paso 6 y falta, algo que contradice el diseño aprobado o
que solo está en el código). **Mejora** = se puede cerrar sin esto, pero conviene.

**Lo que corrí:** las unitarias del módulo en la aplicación, en `src/shared/` (búsqueda y auditoría) y
en el servidor (`photo.test.ts`, `photo-care.test.ts`, `photo-boot.test.ts`, `platform/images/`,
`platform/storage/`, `http.test.ts`): 29 archivos, 208 pruebas, pasan (la única salteada es la de
tiempos de la auditoría, que no es de este módulo). También `queries.test.ts` del catálogo,
`routes-permissions.test.ts` y `queries.test.ts` del vínculo (9, pasan), y `pnpm headers`,
`pnpm imports` y `pnpm repeated` (sin errores, 0 repeticiones). **No corrí** `pnpm boot`, `pnpm perf`,
`pnpm screens`, las de punta a punta ni Caddy: lo que depende de eso está dicho como no comprobado.

## Resumen

| # | Punto | Gravedad |
|---|---|---|
| 1 | Faltan las pruebas que cuentan las consultas de subir una foto y de `photo/choose` | Frena (barato) |
| 2 | E67, segunda mitad («en la transacción si cambió mientras se achicaba»), sin prueba | Frena (barato) |
| 3 | El diseño aprobado se cambió en el paso 6 (`catalog.changed` para todo cambio, «Quitar» y «Deshacer» en `uploads.ts`, `use-sheet.ts`, `back-step.ts`): falta que Carlos lo vea | Frena (solo avisar) |
| 4 | La foto grande de la ficha se pide enseguida, sin esperar los 150 ms: con ↓ apretada se baja una tras otra | Mejora (importante) |
| 5 | Las metas de performance de la foto no se miden (`pnpm perf`), y el tope de 400 MB quedó «a confirmar» | Mejora (importante) |
| 6 | `catalog.changed` es un valor espejado que se vuelve a mandar con la foto del espejo: puede pisar un renglón nuevo con uno viejo (un precio) | Mejora (importante, a comprobar) |
| 7 | Caddy corta en `31MB` decimales, menos que los 30 MB (MiB) que acepta el servidor | Mejora |
| 8 | Una grande de 2.048 px que pasa de 1 MB se rechaza como «No se pudo leer la foto» | Mejora |
| 9 | Quien sube guarda el original como «la grande» en memoria: rompe el tope de 7 MB y pierde direcciones `blob:` | Mejora |
| 10 | Una imagen que falló no se vuelve a pedir: el lugar queda vacío para siempre | Mejora |
| 11 | Lo que no se guardó queda dicho en ese producto hasta la próxima foto | Mejora (regla inventada) |
| 12 | Pruebas que no comprueban lo que nombran, y escenarios a medias (E63, E70, R8.1, R8.9, R12.4, 06 · E60, Zócalo 06 · E57 en la aplicación) | Mejora |
| 13 | Una carrera chica entre la limpieza y una subida de la misma imagen | Mejora (menor) |
| 14 | Decisiones en las vistas | Mejora |
| 15 | Comentarios de cabecera que quedaron atrás | Mejora |
| 16 | La foto repartida entre `product/` (9 archivos) y `photos/`; `NumberParts` dentro de `Lists.tsx` | Mejora |
| 17 | Pruebas que miran por dentro | Mejora |
| 18 | Repeticiones y código que sobra | Mejora |
| 19 | Documentación que quedó atrás | Mejora |
| 20 | Pantallas: el precio queda debajo del pliegue con foto; renglones del celular más altos | Mejora (para Carlos) |

## 1. Escenarios

Cada escenario de 07 · E56 a E70 y de 06 · E60 y E61 tiene comportamiento en el código y al menos una
prueba que lo nombra:

| Escenario | Dónde se prueba | Comentario |
|---|---|---|
| E56 | `server/.../photo.test.ts:29`, `product/photo-sheet.test.tsx:33`, `photo-phone.test.tsx:33` | El renglón con la miniatura se ve en la de E66 |
| E57 | `photo.test.ts:60`, `photo-care.test.ts:119`, `photo-sheet.test.tsx:33` | «Pasados los 5 s, sin cómo volver» en la aplicación: ver 12 |
| E58 | `photo.test.ts:76`, `photo-sheet.test.tsx:55` | |
| E59 | `photo-ways.test.tsx:41` y `:51` | |
| E60, E61 | `photo.test.ts:118`, `photo-sheet.test.tsx:74`, `photo-phone.test.tsx:53`, `product/photo.test.ts:31` | |
| E62 | `photo.test.ts:29` (el proceso de verdad), `platform/images/job.test.ts:34` | |
| E63 | `photo.test.ts:159`, `photo-sheet.test.tsx:121` | «Sin leer el cuerpo» y «queda rechazado»: ver 12 |
| E64 | `shared/search/index.test.ts:116`, `photo-care.test.ts:32`, `products-photo.test.tsx:38` | |
| E65 | `photo-sheet.test.tsx:99` | |
| E66 | `photo-ways.test.tsx:120`, `photo-sheet.test.tsx:160` | |
| E67 | `photo.test.ts:86`, `photo-sheet.test.tsx:109` y `:138` | La segunda mitad del diseño, no (2) |
| E68 | `photo-phone.test.tsx:67` y `:77` | |
| E69 | `photo.test.ts:60`, `shared/audit-log/products.test.ts:63` | |
| E70 | `photo-ways.test.tsx:89` y `:101`, `photo-phone.test.tsx:97` | «Y Enter»: ver 12 |
| R8.10 | `photo-care.test.ts:32` | |
| 06 · E60, E61 | `photo.test.ts:143` (con 1 MB), `administration-photos.test.tsx:33` y `:44`, `photo-sheet.test.tsx` («06 · R12.1», con 5 MB) | Ver 12 |

### 2. E67, la segunda mitad, sin prueba · Frena (barato)

- **Dónde:** `src/server/modules/catalog/routes/photo.ts:111` (el cambio con `before`) y
  `routes/changes.ts` (`changeIn`, que compara otra vez con la fila trabada).
- **Qué dicen los documentos:** el diseño, § 3: «La huella de `before` se compara otra vez al final, en
  la transacción: la de antes de leer ahorra la subida; esta es la que vale (E67)»; § 11: «`409` antes
  de leer el cuerpo, **y en la transacción si cambió mientras se achicaba**».
- **Qué hace el código:** lo hace (`changed` → `productChanged`), pero `photo.test.ts:86` solo prueba
  el `409` de antes de leer y el de `choose`. Si se sacara la comparación de la transacción para la
  foto, ninguna prueba fallaría; y es la que dice el diseño que vale.
- **Propone:** una prueba que mande una subida con `held()`, cambie la foto del producto con `choose`
  mientras tanto, la suelte y espere `409` con la foto de ahora, sin cambio en Quién hizo qué.

## 2. Comentarios de cabecera

### 15. Cabeceras que quedaron atrás · Mejora

- `src/app/modules/catalog/products/use-products.ts:1-8`: no dice «Sin foto» (un filtro espejado que
  va con todos, R8.7), y todavía dice que «el lector se abre... para la caja del código de la ficha»,
  que pasó a `use-sheet.ts`.
- `src/app/modules/catalog/products/lines.ts:1-3`: no nombra la miniatura ni «sin foto» en los números
  de arriba (lo que se sumó, R8.6 y R8.7).
- `src/app/modules/catalog/product/lines.ts:1-3`: no nombra la foto, que ahora va primera.
- `src/server/modules/catalog/data/pages.ts:1-5`: no dice que cada producto trae su foto con una
  subconsulta, ni el filtro «Sin foto» de los dados de baja.
- `src/app/views/basic/catalog/Product.tsx:1-5`: no dice que la ficha recibe lo que se arrastra ni que
  muestra la foto y la foto entera.
- `src/app/views/basic/catalog/Products.tsx:1-4`: no nombra la miniatura ni el filtro «Sin foto».
- `src/app/views/basic/administration/Lists.tsx:1-3`: dice que es el panel de las listas, pero ahora
  exporta `NumberParts`, que usa también el de las fotos (ver 16).
- `src/shared/search/built.ts:1-4`: no dice que el índice guarda si cada producto tiene foto ni que
  cuenta «sin foto».
- `src/app/modules/catalog/shortcuts/products.ts:5-6`: el renglón queda cortado después de «La» (se
  lee bien, pero es un corte a mano en medio de la oración).

Los comentarios de los archivos nuevos dicen de qué se encargan y por qué, y siguen siendo ciertos.

### 16. Carpetas · Mejora

- `src/app/modules/catalog/product/` tiene 21 archivos; 9 son de la foto (`photo.ts`, `use-photo.ts`,
  `use-photo-of.ts`, `use-paste.ts`, `use-enlarged.ts` y cuatro pruebas). Y la foto ya tiene su
  carpeta, `photos/` (`uploads.ts`, `images.ts`). El concepto está partido en dos lugares.
- `src/app/views/basic/administration/Lists.tsx` exporta `NumberParts` (los números de un panel en
  partes con título), que ahora es una pieza común de los paneles.
- **Propone:** juntar lo de la foto en `modules/catalog/photos/` (o en `product/photo/`), y pasar
  `NumberParts` a su propio archivo de `administration/`.

## 3. Pruebas que miran por dentro

### 17. Pruebas que dependen de cómo está hecho · Mejora

- `src/app/views/basic/catalog/photo-kit.tsx:226-229`: `shownPhoto()` y `thumbPlace()` buscan las
  clases `.product-photo-image` y `.catalog-row-thumb` de la vista; las pruebas del modelo
  (`modules/catalog/product/photo-*.test.tsx`) se rompen si cambia la vista. Mejor por rol y nombre
  (`getByRole('img', { name: 'Foto de …' })`, que la de E66 ya usa).
- `photo-kit.tsx:231-236`: `resetPhotos()` escribe a mano los almacenes internos `sending` y
  `photoFailures` de `photos/uploads.ts`.
- `src/server/modules/catalog/photo-care.test.ts:92-100` y `:107-113`: cambian
  `catalogSettings.photos.images.waiting` y `receive.idleMs` en el objeto del módulo, en medio de la
  prueba. Si una aserción falla antes de volverlos atrás, las pruebas siguientes del archivo corren con
  esos topes. Mejor un `try/finally`, o pasar los topes por las opciones del servidor de prueba.
- `src/server/platform/images/job.test.ts:86-88` habilita todos los lectores de sharp para comprobar
  que el bloqueo es lo que frena: es la única forma de probarlo, se acepta (y vuelve a bloquearlos).

## 4. El diseño

### 3. El diseño aprobado se cambió en el paso 6 · Frena (solo avisar)

- **Dónde:** el commit `0df41cf` reescribe partes de `catalog-photo.md`, que Carlos aprobó en el paso 5.
- **Lo que cambió:**
  - **`catalog.changed`** (`products/use-sheet.ts:51-70`): un valor espejado nuevo con el último
    renglón cambiado en este dispositivo, **para cualquier cambio de la ficha** (margen, unidad, IVA,
    código y foto) y también cuando la ficha trae un producto más nuevo que su renglón
    (`use-product.ts:58` y `:88`). El diseño aprobado decía que la foto llegaba al otro «como cualquier
    cambio de la ficha». Es un comportamiento que se ve: desde ahora un margen cambiado en la
    computadora aparece solo en el celular. Ver también 6.
  - **«Quitar la foto» y «Deshacer»** pasaron de la ficha (`said.ts`) a `photos/uploads.ts`, y las
    subidas pasaron de «una por producto» a «una a la vez».
  - **`use-sheet.ts`** y **`use-photo-of.ts`**, nuevos; `back-step.ts` recuerda la dirección.
  - `photo-format` se sacó (ahora todo lo que no es lo que dijo `type` es `photo-unreadable`), que
    corrige el punto 1 de la revisión del diseño y coincide con E60.
- **Propone:** decírselo a Carlos al presentarle el módulo, sobre todo lo primero.

### 6. `catalog.changed` puede volver a aplicar un renglón viejo · Mejora (importante, a comprobar)

- **Dónde:** `src/app/modules/catalog/products/use-sheet.ts:53-70` (`useShared`).
- **Qué dicen los documentos:** el diseño, § 5: se espeja «el último producto cambiado desde este
  dispositivo», y «los renglones propios se distinguen de los que llegan para no volver a aplicarlos».
  Zócalo 03 · R6.3: al conectarse, cada dispositivo manda la foto de todo lo vivo.
- **Qué hace el código:** `catalog.changed` es un valor espejado como lo buscado o el filtro: queda
  vivo con el último renglón cambiado, aunque sea de hace horas. Cuando el otro dispositivo se vuelve a
  conectar, le llega con la foto del espejo; como no está en su `WeakSet` de propios, lo pone en su
  lista (`pages.change`) y, si lo tiene abierto, en su ficha (`receive`). Si mientras tanto una lista o
  otra persona cambió ese producto, el celular muestra el precio, el margen o la foto de antes, hasta
  que cambie la búsqueda. No lo comprobé con una prueba: es la lectura del código y de
  `mirror/registry.ts` (`snapshot`).
- **Propone:** que lo que llega se aplique solo si es más nuevo que lo que hay (una versión o la hora
  del servidor en el renglón), o que `catalog.changed` no vaya en la foto del espejo (es un aviso, no un
  estado); y una prueba que conecte el espejo con un `catalog.changed` viejo.

### 4. La foto grande se pide sin esperar a que la ficha se quede quieta · Mejora (importante)

- **Dónde:** `src/app/modules/catalog/product/use-product.ts:158` (`base = detail?.product ??
  sheet.row`) y `src/app/views/basic/catalog/Photo.tsx:20-21` (`useLarge(photo.sha)` al dibujar).
- **Qué dice el diseño:** § 9: «La ficha: una imagen de unos 150 KB, pedida cuando la ficha se queda
  quieta 150 ms, como el resto de la ficha (con ↓ apretada no se piden fotos una tras otra)».
- **Qué hace el código:** el renglón ya trae `photo`, la ficha se dibuja con el renglón mientras llega
  la ficha entera, y `Image` pide la grande enseguida. Con ↓ apretada sobre 30 productos se piden 30
  imágenes de unos 150 KB, y el guardado de 20 grandes se renueva entero. En el celular que sigue a la
  computadora pasa lo mismo (R8.9).
- **Propone:** que el modelo dé la huella de la grande recién cuando el producto elegido se asentó
  (el mismo `useSettled` de la ficha), y la vista pida solo lo que le da el modelo.

### 5. Las metas de performance de la foto no se miden · Mejora (importante)

- **Dónde:** no hay ningún `*.perf.ts` que achique una foto (`catalog.perf.ts` no cambió).
- **Qué dice el diseño:** § 9: «Se miden con `pnpm perf`»: 12 MP en menos de 1 s; la peor PNG (16 bits
  RGBA, 50 MP) en menos de 5 s y dentro del tope de memoria; § 4: «el tope de memoria (400 MB, **a
  confirmar con la medición de la peor PNG**)».
- **Qué hace el código:** `settings.ts:31` deja 400 MB, y `job.ts:118-119` dice en un comentario que
  esa PNG «usa unos 240 MB», sin una prueba que lo muestre. Si se pasa, la foto más grande permitida da
  «No se pudo leer la foto».
- **Propone:** sumar a `pnpm perf` las dos mediciones del diseño, y anotar el resultado en § 9.

### Metas de performance (consultas)

- **La página y la ficha:** `queries.test.ts` sigue contando 1 para buscar y para la ficha, y 2 para
  «Dados de baja»: la foto va en la misma consulta y la cuenta sin foto va en la misma que la de los
  dados de baja (mejor que lo que dice el diseño, «una más»; ver 19). Pasa.
- **Ver una imagen:** 0 consultas (`photo.test.ts:173`). Pasa.

### 1. Faltan las pruebas que cuentan las consultas de subir y elegir · Frena (barato)

- **Qué dicen los documentos:** la constitución, paso 6: «una por escenario y **las que cuentan las
  consultas de cada pedido**»; el diseño, § 3 (la tabla: subir, «1 + 1 + 3, más abrir y confirmar»;
  `choose`, «4») y § 9: «Las pruebas cuentan las consultas de las rutas nuevas».
- **Qué hace el código:** `queries.test.ts` no cambió: subir y `photo/choose` no tienen su cuenta.
  `photo.test.ts:173` solo cuenta la de ver una imagen.
- **Propone:** sumar las dos en `queries.test.ts`, como las del margen y del código.

### Lo demás del diseño

Tablas, columnas, índices y clave foránea (`005-photos.ts`), las tres rutas, el orden al subir (lo de
antes del cuerpo, recibir al temporal, los primeros bytes, el proceso, la fila primero, los archivos,
el cambio, borrar el temporal en `finally`), `for share` sobre la foto elegida, `unused_since` con el
reloj del servidor, la limpieza por `unused_since` y después los archivos sin fila, `under('photos')` y
vaciar su `tmp/` al arrancar, la imagen de prueba al arrancar, el grupo de procesos en
`platform/workers/` (las listas lo usan desde ahí), `sniff.ts`, `job.ts`, `process.ts` e `images.ts`, el
camino de subida con parámetros en `http.ts`, el bloque de Caddy, los tres ajustes de 06 · R12, la
auditoría, `noPhoto` en el índice y en la clave de la búsqueda guardada, el filtro espejado
`catalog.noPhoto`, `catalog.enlarged`, «Foto» en «Otras cosas» y Alt + F: están como dice el diseño. Las diferencias son
las de 3 (cambios hechos en el paso 6), 4 y 19.

## 5. Seguridad

Cada punto de § 8 del diseño:

- **Quién puede:** subir y `choose` piden `catalog.products` (`routes/photo.ts:173`,
  `routes/changes.ts`), ver pide la sesión (`photo.ts:186`); lo controla `routes-permissions.test.ts`.
  El `403` lo da `permissions.require` antes del cuerpo y lo anota la plataforma; la prueba de E63 no
  lo comprueba con un cuerpo retenido ni mira la auditoría (12).
- **La imagen:** `Content-Length` (`photo.ts:65`) y el tope mientras llega (`files.ts:56`), 30 s sin
  datos y 180 s en total (`receive.ts`, con prueba), una subida a la vez por persona (`photo.ts:169`,
  `429`), los primeros bytes (`sniff.ts`), el proceso sin entorno, con `oom_score_adj`, tope de memoria
  y plazo (`workers/`), solo tres lectores (`job.ts:110-116`), `limitInputPixels`, y lo guardado es
  siempre la WebP nueva, mirada antes de creerle (`images.ts:28-33`). El original va a `tmp/<uuid>` y
  nunca al almacén; subir los bytes exactos de otra foto no la toca (`photo-care.test.ts:61`, que
  también mira que el temporal no quede). Todo con prueba.
- **Las huellas:** `photoSha` con `zod` en el camino, en `before` y en `choose`; `checked` en
  `files.ts:43`; `choose` con una miniatura o una que no está da `photo-gone` (`hold`, con prueba).
- **Pegar y arrastrar:** pasan por el mismo `startUpload` que un archivo elegido, con «Deshacer».
- **Al servirla:** `image/webp`, `inline`, `same-origin`, `nosniff` (con prueba); `default-src 'none'`
  y `no-store` los pone la plataforma en `/api` (no lo comprobé en esta revisión).
- **Abuso:** 20 subidas y 1.000 imágenes por minuto por persona, `503` con la cola llena antes de leer
  (con prueba), `409` antes de leer (con prueba).
- **La auditoría:** `products.photo-changed` con las huellas, sin mostrarlas; `photo-rejected` una vez
  por ventana con la huella del original; el registro del servidor dice la huella cuando el proceso no
  pudo (`photo.ts:107`).
- **Dependencias:** sharp 0.35.6, fijo, con sus binarios en el lockfile.
- **Secretos:** ninguno; el proceso arranca con el entorno vacío (con prueba).

Lo que la revisión de seguridad del código mire aparte: 7 (Caddy) y 13 (la carrera de la limpieza).

### 7. Caddy corta antes que el servidor · Mejora

- **Dónde:** `deploy/Caddyfile` (`@photo`, `max_size 31MB`), contra `routes/photo.ts:32` y
  `product/photo.ts:11` (`mb = 2 ** 20`).
- **Qué dicen los documentos:** el diseño, § 7: «`max_size 31MB` (apenas más que el máximo de
  06 · R12.1)».
- **Qué hace el código:** Caddy lee `MB` como 1.000.000 bytes (`31MB` = 31.000.000), y el servidor y la
  aplicación cuentan el MB como 1.048.576 (30 MB = 31.457.280). Con el ajuste en 30, un archivo de
  entre 29,6 y 30 MB pasa el control de la aplicación y lo corta Caddy: la persona ve «No se pudo
  guardar» en lugar del texto de R8.4. No lo comprobé contra un Caddy de verdad.
- **Propone:** `max_size 31MiB` (o más), y decir en el diseño que el MB es de 1.048.576 bytes.

### 13. Una carrera chica entre la limpieza y una subida · Mejora (menor)

- **Dónde:** `src/server/modules/catalog/photo-cleanup.ts:85-91` y `data/photos.ts:45-54`.
- **Qué hace:** la limpieza borra la fila, pregunta qué huellas siguen nombradas y después borra los
  archivos. Si en ese medio alguien sube una imagen que da exactamente la misma WebP (la fila vuelve a
  crearse y el archivo se escribe encima), la limpieza borra el archivo que la fila nueva nombra: el
  producto queda con una foto que no está. Lo mismo con la segunda parte (archivos sin fila de más de
  una hora). Hace falta la misma imagen, sin usar hace más de una hora, justo en esos milisegundos.
- **Propone:** volver a preguntar por cada huella justo antes de borrarla, o trabar la fila
  (`for update`) mientras se borran sus archivos.

## 6. Reglas inventadas

### 11. Lo que no se guardó queda dicho en ese producto hasta la próxima foto · Mejora

- **Dónde:** `src/app/modules/catalog/photos/uploads.ts:96-123` (`photoFailures`, un mapa por
  producto que no se vacía) y `product/use-photo.ts:39`.
- **Qué dicen los documentos:** R8.4 y R8.8 dicen el texto; ninguna regla dice que siga a la vista al
  volver a ese producto horas después. Los otros datos de la ficha (`said.ts`) lo dicen para el
  producto que se ve.
- **Qué hace el código:** «No se pudo guardar. Probá de nuevo.» (o el de R8.4) se sigue viendo en la
  ficha de ese producto mientras la aplicación esté abierta, hasta que se elige otra foto.
- **Propone:** que se borre al elegir otro producto, como los otros avisos, o anotar la regla en
  `screens.md` si Carlos la quiere.

### Lo demás

Cerrar la foto entera al elegir otro producto, el `429 photo-uploading` y el motivo `cut` en la
auditoría no están en las reglas pero sí en el diseño aprobado. Una imagen pegada que no es JPEG, PNG
ni WebP (una GIF) dice el texto de R8.4, como cualquier archivo.

## 7. Simpleza y repetición

### 8. Una grande que pasa de 1 MB dice «No se pudo leer la foto» · Mejora

- **Dónde:** `src/server/platform/images/images.ts:24` y `:28-33`, y `routes/photo.ts:80` (guarda con
  tope de 1 MB).
- **Qué hace:** lo que devuelve el proceso y pasa de 1 MB se toma como `crashed`, y la ruta lo dice
  como `photo-unreadable`. El tope está en el diseño, pero con la grande en 2.048 px (el máximo de
  06 · R12.2) una foto con mucho detalle puede pasar de 1 MB en WebP calidad 78, y es una foto que se
  puede leer. La prueba `images.test.ts:70` lo muestra con 1.200 px y calidad 100.
- **Propone:** que el tope dependa del lado pedido (o subirlo a 2 o 3 MB), y medirlo con la peor foto
  en `pnpm perf` (5).

### 9. El original subido queda como la grande en memoria · Mejora

- **Dónde:** `src/app/modules/catalog/photos/uploads.ts:152` (`larges.put(…, file)`) y
  `src/app/platform/images/images.ts:23-32`.
- **Qué dice el diseño:** § 5 pide justamente esto («quien sube no la vuelve a bajar»), y § 9 dice
  «400 miniaturas y 20 grandes, menos de 7 MB».
- **Qué hace el código:** lo guardado es el archivo elegido, de hasta 20 MB (no la WebP de 150 KB):
  veinte subidas seguidas pueden dejar cientos de MB en `blob:`. Y `keep` pisa la dirección de una huella
  que ya estaba sin revocar la anterior (subir dos veces la misma imagen).
- **Propone:** guardar el original solo mientras se ve ese producto (o achicarlo en el navegador con
  un `canvas`), y revocar la dirección anterior en `keep`.

### 10. Una imagen que falló no se vuelve a pedir · Mejora

- **Dónde:** `src/app/platform/images/images.ts:60-68` (el efecto depende solo de `[cache, path]`) y
  `views/basic/catalog/Photo.tsx:23-30`.
- **Qué dice el diseño:** § 5: «Una que falló no se guarda: el próximo dibujo la vuelve a pedir».
- **Qué hace el código:** con `'failed'`, el componente no la vuelve a pedir hasta que cambia la huella
  o se vuelve a montar. La ficha muestra el lugar vacío (`product-photo-wait`) sin decir nada, también
  después de que vuelve la conexión (R8.9).
- **Propone:** volver a pedirla al reconectar (`useReconnect`) o al volver a dibujar con `'failed'`, y
  que el modelo diga si la imagen no llegó.

### 18. Repeticiones y código que sobra · Mejora

- `ascii()` y la mirada a `RIFF…WEBP` están dos veces: `platform/images/sniff.ts:169-177` y
  `images.ts:25-30`. `fits` podría usar `sniff(made.data) === 'webp'`.
- `sniffBytes` (`sniff.ts:8`) no lo usa nadie; el 16 que vale es `headBytes` de `receive.ts:5`.
- `once()` (`routes/photo.ts:71`) y `sampleParts()` (`images.ts:73`) son el mismo «un iterable de una
  parte».
- `store()` (`routes/photo.ts:76-82`) calcula el SHA-256 de cada WebP y `files.save` lo vuelve a
  calcular.
- `tally()` (`shared/search/built.ts:176-181`) devuelve siempre `true` para poder ir dentro de un `&&`
  con su efecto: se lee mejor como una sentencia aparte. Y `typoFrom` y `chunk` (`built.ts:31-32`)
  quedaron entre el tipo `Hit` y el comentario de `Partial`.
- `mb = 2 ** 20` en `routes/photo.ts:32` y `product/photo.ts:11`, y `2 ** 20` suelto en las listas: una
  constante común.

## 8. Documentación que quedó atrás

### 19. Lo que el código hace y `docs/` no dice, o dice distinto · Mejora

- `catalog-photo.md` § 3 (la tabla): con «Dados de baja», «una más (la cuenta sin foto)»; el código la
  hace en la misma consulta (`data/pages.ts`, `discontinuedCount`).
- § 5: «una que falló... el próximo dibujo la vuelve a pedir» (10); § 9: «pedida cuando la ficha se
  queda quieta 150 ms» (4); § 9: «menos de 7 MB» (9).
- Que el MB es de 1.048.576 bytes (7).
- `heapMb: 128` del proceso de las fotos (`settings.ts:31`) no está en el diseño ni en ADR-023.
- Lo que no se guardó queda por producto (11).
- `catalog.changed` vale para todo cambio de la ficha, no solo para la foto: lo dice
  `catalog-photo.md` § 5, pero [catalog-app.md](catalog-app.md), que es el diseño de la ficha, no lo
  nombra.
- `screens.md` de 07 (pantalla 1): con «Dados de baja» dice «12 dados de baja», sin «· 5 sin foto», que
  sí dicen R8.7 y el código.

## 9. Pantallas

No hay maqueta (los pasos 2 y 2b están en pausa): se compara con `screens.md` y con las capturas de
`tests/screens/references/`.

### 20. Diferencias visibles · Mejora (para Carlos)

- **El precio queda debajo del pliegue.** Con foto, en la computadora de 1366 × 768
  (`catalog-photo-desktop.png`) la ficha muestra la foto, los botones, el texto de arrastrar, la
  descripción y el código de barras; el precio de venta no se ve sin desplazarse. En el celular
  (`catalog-photo-product-phone.png`), lo mismo. Es lo que pide `screens.md` («Su foto» primera), pero
  el precio es lo que se mira en el mostrador: que Carlos decida si la foto va más chica o al costado.
- **En el celular, la miniatura achica la descripción** (`catalog-photo-list-phone.png`): «Clavo punta
  paris 2"» ocupa tres renglones.
- **En `catalog-photo-product-phone.png`** «Guardar el código» se ve encima de la barra de abajo. Puede
  ser la barra translúcida con algo debajo; no lo pude comprobar en un celular.
- Lo demás (el filtro «Sin foto», «· 1.208 sin foto», el lugar vacío de la miniatura, «Sin foto» en la
  ficha, «Sacar otra foto», el avance, la foto entera, el panel de Administración) está como dice
  `screens.md`.

## 10. La vista sin lógica (ADR-019)

### 14. Decisiones en las vistas · Mejora

- `src/app/views/basic/catalog/Product.tsx:197-207` (`dropProps`): la vista decide que solo en lo
  ancho la ficha recibe lo que se arrastra (`view.narrow ? {} : …`). **El modelo debería exponer**
  `view.product.acceptsDrop` (o dar `photoActions.drop`), como ya da `photoActions.hint`.
- `Photo.tsx:22` y `Products.tsx:94`: las dos vistas traducen `ImageState` a una dirección
  (`image !== null && typeof image === 'object' ? image.url : undefined`). **El modelo debería
  exponer** `useLarge`/`useThumb` que devuelvan `{ url } | { waiting } | { failed }` ya resuelto (o
  solo `url | undefined`), y el texto o la marca de «no llegó» (10).
- `Photo.tsx:72-91`: la etiqueta de la cámara viene del modelo (`actions.camera`), pero las de la
  galería y del archivo las elige la vista (`texts.gallery`, `texts.chooseFile`), y la vista decide cuál
  es el «primero» al que lleva «Foto» (`first`) y cuál abre la cámara (`capture`). **El modelo
  debería exponer** una lista de acciones `{ label, camera, keyTarget }` y la vista dibujarlas.
- `Photo.tsx:41` (`view.place.to === 'photo'`): compara el lugar como ya hacen `Barcode.tsx:46` y
  `Margin.tsx:41`; es la costumbre del módulo. Mejor `view.focusTo('photo')` o un número por lugar.
- `Photo.tsx:98`: `!view.product.enlarged || !lines?.photo` repite lo que `useEnlarged` ya resolvió
  (`enlarged` ya mira que haya foto). Basta `view.product.enlarged`.
- `views/basic/administration/Photos.tsx`: sin lógica.
- Ninguna vista importa algo que no sea un tipo desde `@ferrebress/shared` ni de otro módulo que no
  sea su `model.ts` (`pnpm imports` en verde).

## 11. Pruebas que no comprueban lo que nombran

### 12. Pruebas que no comprueban lo que nombran, y escenarios a medias · Mejora

- **E63** (`photo.test.ts:159`): se llama «403 sin leer el cuerpo», pero manda el cuerpo entero con
  `upload`, no con `held()` como la de E67: pasaría igual si se leyera. Tampoco mira que quede el
  rechazo en Quién hizo qué (R4.2).
- **E70** (`photo-ways.test.tsx:89`): «Foto», en «Otras cosas» de la ficha, lleva al botón; que «Enter» abra la elección lo prueba
  aparte el clic (`photo-sheet.test.tsx`, «el botón abre la caja»). En jsdom Enter no aprieta un botón,
  así que se acepta, pero la prueba de E70 debería decirlo.
- **E57 en la aplicación:** el diseño, § 11, pide «la ficha con "Deshacer", y pasados los 5 s, sin cómo
  volver»; ninguna prueba deja pasar los 5 s.
- **R8.1** («ninguna lista trae fotos ni las toca»): ninguna prueba aplica una lista sobre un producto
  con foto y mira que siga. `photo-care.test.ts:45` aplica una, pero no lo comprueba ahí.
- **R8.9** («sin conexión se ve la foto que ya se había visto»): `photo-sheet.test.tsx:129` mira que
  las acciones se apaguen, no que la foto siga a la vista.
- **06 · R12.4** (valen desde la foto siguiente): solo se prueba el tope del archivo; ninguna prueba
  cambia `photoLargePx` o `photoThumbPx` y mira el tamaño de la siguiente.
- **06 · E60:** la del servidor usa 1 MB y la de la aplicación se llama «06 · R12.1» con 5 MB; la de
  Administración que se llama E60 solo mira que se guarde el 10. Ninguna junta «el tope en 10 MB → una
  de 12 MB dice "hasta 10 MB"», que es el escenario; basta renombrar y usar sus números.

## Lo que se hizo con el paso 7

- **1:** las consultas se cuentan: subir una foto, 10; quitarla o «Deshacer», 7 (`queries.test.ts`).
- **2:** E67 con la subida retenida mientras otra persona quita la foto: `409 product-changed` con la
  de ahora, sin guardar ni auditar nada.
- **3:** queda para que Carlos lo vea (los cambios al diseño del paso 6 están en el diseño, § 5).
- **4:** la grande se pide recién cuando la ficha se queda quieta 150 ms, con su prueba.
- **5:** `photo.perf.ts` mide el proceso de verdad: la JPEG de 12 MP, 433 ms y 107 MB; la peor PNG
  (16 bits RGBA, 50 MP), 1.895 ms y 247 MB. El tope de 400 MB alcanza (diseño, § 9).
- **6:** cada producto tiene su `version`, que sube la base con cada cambio (migración `006-version`);
  la ficha y la lista aplican un renglón que llega solo si es más nuevo. `catalog.changed` sigue
  llevando cualquier cambio de la ficha (Carlos).
- **7:** Caddy corta en `31MiB`.
- **8:** ya no aplica: el tamaño lo fija el sistema (800 px y 60 KB como mucho).
- **9:** quien sube baja la grande del servidor, como cualquier otro: el archivo elegido no se guarda.
- **10:** una imagen que falló se vuelve a pedir cuando vuelve la conexión.
- **11:** lo que no se guardó se deja de decir al elegir otro producto, como los otros avisos.
- **12:** E57 deja pasar los 5 s; E63 retiene la subida y mira el `403` y la auditoría; E70 dice que
  Enter lo cubre el clic; R8.1 aplica una lista sobre un producto con foto; R8.9 mira que la foto siga
  a la vista; 06 · E60 usa sus números (10 MB y una de 12 MB). 06 · R12.4 ya no aplica: los tamaños
  no son ajustes.
- **13:** guardar una foto y la limpieza van de a uno.
- **14:** el modelo dice si la ficha recibe lo arrastrado (`acceptsDrop`), los botones de la foto (una
  lista con su texto, si abren la cámara y cuál es al que lleva «Foto») y la foto entera abierta, con su
  texto.
- **15:** las cabeceras dicen lo de ahora.
- **16:** lo de la foto está en `modules/catalog/photos/`; `NumberParts` y `NumberField`, en
  `administration/numbers/Numbers.tsx`, junto con los paneles de las listas y de las fotos, que son
  solo números.
- **17:** las pruebas buscan la foto por su rol y su nombre. `resetPhotos()` sigue vaciando los
  almacenes a mano, como los otros juegos de pruebas (`resetOffline()`).
- **18:** `fits` usa `sniff`; `sniffBytes` y `sampleParts` se fueron (queda `single` en
  `platform/storage/files.ts`); `megabyte` es una constante común; `tally` es una sentencia aparte.
  El SHA-256 doble de `store()` queda: es una vez por foto, y `files.save` nombra el archivo por lo que
  recibe, sin depender de quien lo llama.
- **19:** el diseño, la pantalla 1 del capítulo 07 y el diseño de la aplicación del catálogo
  (`catalog.changed`) dicen lo de ahora.
- **20:** queda para Carlos.

## Lo que se podría extraer a una librería

El módulo agregó o cambió lo siguiente no funcional:

| Parte | Dónde | ¿Sirve a otro proyecto? | Qué la ata a Ferrebress | Grupo | Cambio chico que la deja más fácil de extraer |
|---|---|---|---|---|---|
| El grupo de procesos hijos: entorno vacío, `oom_score_adj`, tope de memoria y del motor, plazo sin noticias, reemplazo del que muere, cola y cancelación | `src/server/platform/workers/` (`pool.ts`, `child.ts`) | Sí: cualquier servidor que abra archivos de afuera (imágenes, planillas, PDF) | Nada del negocio; los comentarios nombran ADR-021 y ADR-023. Su prueba vive en las listas (`price-lists/.../pool.test.ts`) | Base del servidor | Llevar una prueba propia a `platform/workers/`, con una entrada de mentira |
| Achicar imágenes en otro proceso: mirar los primeros bytes, solo tres lectores, `limitInputPixels`, girar, WebP sin metadatos, mirar lo que vuelve, la imagen de prueba al arrancar | `src/server/platform/images/` (`sniff.ts`, `job.ts`, `process.ts`, `images.ts`) | Sí: cualquier sistema que reciba fotos de personas | El comentario de `sniff.ts` habla del iPhone y del mensaje de R8.4; los tres formatos y el tope de 1 MB de salida están fijos | Base del servidor, o uno nuevo, «imágenes» | Recibir los formatos permitidos y el tope de salida como opciones, y sacar el `ascii` repetido (18) |
| Recibir un cuerpo a un temporal, sin guardarlo, con plazo sin datos y total y los primeros bytes aparte; el almacén por contenido con subcarpetas, `receive`, `clearReceived` y `list` con antigüedad | `src/server/platform/storage/receive.ts`, `files.ts` | Sí | `files.ts` nombra 08 · E63 en la cabecera; la hora de gracia de `list()` (`settled`) está fija | Base del servidor | Recibir `settled` como opción; `headBytes` como parámetro de `incoming` |
| Caminos de subida con parámetros | `src/server/platform/http.ts` | Sí (ya es de la base) | Nada | Base del servidor | Nada |
| El bloque de Caddy para un camino de subida con su tope | `deploy/Caddyfile` | Sí, como receta | El camino y el tope son del catálogo | Despliegue | Corregir `MB` por `MiB` (7) y dejar un comentario de receta |
| Imágenes autenticadas en memoria como `blob:`, con tope por guardado y la más vieja afuera | `src/app/platform/images/images.ts` | Sí: cualquier aplicación que muestre imágenes que piden la sesión | Nada del negocio; depende de `fetchFile` de la aplicación | Base de la aplicación | Volver a pedir las fallidas al reconectar (10) y revocar la dirección pisada (9) |
| Pegar archivos en cualquier lugar de la pantalla y dejar pasar el texto | `src/app/modules/catalog/product/use-paste.ts` | Sí | Vive en el módulo del catálogo, aunque no tiene nada de él | Base de la aplicación | Moverlo a `platform/` con su prueba |
| Un paso de «atrás» que recuerda la dirección | `src/app/platform/back-step.ts` | Sí | Nada | Base de la aplicación (o Marco) | Nada |
| Lo abierto encima que se espeja y se cierra con «atrás» | `src/app/modules/catalog/product/use-enlarged.ts` | Sí, como patrón | La clave `catalog.enlarged` y el `productId` | Marco | Recibir la clave y el esquema: un `useMirroredOverlay(key, schema)` |
| Una subida con su avance que sigue aunque se cierre la pantalla, de a una | `src/app/modules/catalog/photos/uploads.ts` | La parte de la cola y el avance, sí | Mezclada con los textos y la regla del producto («Le pusiste la foto a…», «Deshacer») | Base de la aplicación | Separar la cola (`sending`, de a una, el avance) de lo del catálogo |
| La imagen con su lugar reservado y la foto a pantalla completa | `src/app/views/basic/catalog/Photo.tsx` (`Image`, `Enlarged`) | Sí, como piezas | Toman `View` del catálogo y sus textos | Piezas visuales | Que reciban la dirección, el tamaño y los textos por props |
| Los números de un panel en partes con título | `src/app/views/basic/administration/Lists.tsx` (`NumberParts`) | Dentro de Ferrebress | Los nombres de los ajustes | Piezas visuales (de Administración) | Pasarla a su archivo (16) |
| El vocabulario ordenado con sus apariciones en un arreglo plano | `src/shared/search/vocabulary.ts` | Sí: cualquier búsqueda en memoria | Nada | Uno nuevo, «búsqueda» (con `built.ts`) | Nada: ya está aparte |
| Imágenes de prueba: de costado con EXIF y XMP, que dice ser enorme, con ruido | `src/server/testing/images.ts` | Sí | Nada | Calidad | Nada |

**Hoy no conviene extraer nada:** hay un solo proyecto y la constitución dice que se extrae cuando haya
un segundo. Lo más maduro es el grupo de procesos (ya lo usan las listas y las fotos) junto con
`platform/images/` y `receive.ts`; lo barato que conviene ahora es la prueba propia de
`platform/workers/`, sacar `use-paste.ts` del catálogo y corregir el `MB` de Caddy.
