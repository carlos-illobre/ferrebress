# Revisión del diseño · 07 · Catálogo, parte b2a: la foto del producto

Revisa [catalog-photo.md](catalog-photo.md) y [ADR-023](../adr/ADR-023-product-photos.md) contra la
constitución, el [capítulo 07](../../chapters/07-catalog/rules.md) (R8.1 a R8.11, E56 a E70, y lo que
toca de R1.5, R3.4, R4.3 y R5.1), sus [pantallas](../../chapters/07-catalog/screens.md), 03 · R6.2, el
diseño de 07 ([catalog.md](catalog.md), [catalog-app.md](catalog-app.md),
[catalog-barcode.md](catalog-barcode.md)), el de 03 ([device-link.md](device-link.md), § 5),
[mobile-data.md](../mobile-data.md), la [arquitectura](../architecture.md) y el código que el diseño
supone que existe (`server/platform/http.ts`, `server/platform/storage/files.ts`,
`server/modules/price-lists/routes/upload.ts` y `reading/pool.ts`, `server/modules/catalog/`,
`shared/search/`, `app/platform/server/`, `app/platform/mirror/`, `deploy/Caddyfile`,
`deploy/server.Dockerfile`, `deploy/compose.yml`). No cambia el diseño.

**Gravedad:** **Frena** = frena la aprobación (una regla que no se cumple, algo que no se puede
construir o desplegar como está escrito, o un riesgo de seguridad sin cubrir). **Mejora** = se puede
aprobar sin esto, pero conviene.

Lo que no pude comprobar está dicho en su punto.

## Resumen

| # | Punto | Gravedad |
|---|---|---|
| 1 | E60: un texto con nombre «.jpg» da `photo-format` y no «No se pudo leer la foto» | Frena |
| 2 | E66 en el celular: la subida vive en un gancho de la ficha, que se desmonta al volver a la lista; y no dice dónde van el «Deshacer» o el error de una subida de otro producto | Frena |
| 3 | Los números de arriba: el diseño dice lo contrario de R8.7, «con lo buscado» no es lo que hace el código, y falta «Dados de baja» con «Sin foto» | Frena |
| 4 | Las imágenes fuera del espejo contradicen 03 · R6.2 (una regla), el porqué no se sostiene y no están en `mobile-data.md` | Frena |
| 5 | Borrar «el original» por su huella puede borrar la foto guardada de otro producto | Frena |
| 6 | `http.ts` no reconoce un camino de subida con `:id`, y el diseño describe un cambio que ya está hecho | Frena |
| 7 | Caddy corta todo cuerpo de `/api` en 64 KB salvo el de las listas: la subida de la foto no llega | Frena |
| 8 | El proceso de las fotos: sin decir que arranca sin el entorno (la clave de la base) ni su tope de memoria | Frena |
| 9 | El volumen nuevo: el Dockerfile sí cambia (si no, el servidor no puede escribir), y no dice cómo llega el almacén al módulo | Frena (se resuelve con 10) |
| 10 | `PHOTOS_PATH` y un volumen nuevo, cuando alcanza una subcarpeta del almacén que ya existe | Mejora |
| 11 | Cada miniatura es un pedido y una consulta: una página son 51 pedidos y 51 consultas | Mejora (importante) |
| 12 | «El `left join` que ya está» no existe; `for update` con `left join` falla en PostgreSQL | Mejora |
| 13 | El `409` y el «ocupado» se dicen después de subir hasta 20 MB | Mejora |
| 14 | Quien sube la foto la vuelve a bajar enseguida | Mejora |
| 15 | La búsqueda guardada y la clave de la lista en la aplicación no incluyen «Sin foto» | Mejora (es un error si se olvida) |
| 16 | `bytes` no lo usa nadie; `unique (thumb_sha256)` agrega una falla posible | Mejora |
| 17 | La limpieza y una foto repetida: `on conflict do nothing` deja la fecha vieja | Mejora |
| 18 | `receive` de las listas se repite: tiene que pasar a la plataforma (y mira 8 bytes, no 16) | Mejora (importante) |
| 19 | El proceso hijo repite el grupo de procesos lectores de las listas | Mejora |
| 20 | `useImage` repite `fetchFile` | Mejora |
| 21 | El límite de `GET /api/catalog/photos/:sha` no está dicho | Mejora |
| 22 | Detalles del proceso: AVIF como HEIC, marcas HEIC que faltan, `Buffer` por IPC, cerrarlo al apagar | Mejora |
| 23 | La cobertura de `worker.ts`, que corre en otro proceso | Mejora |
| 24 | `stored_at` con la hora de la base y no con el reloj del servidor | Mejora |
| 25 | R1.5 para la foto: qué dice «ahora dice <valor>» | Mejora |
| 26 | R8.2 «la de antes se borra y no se recupera»: queda una hora y la API la puede volver a poner | Mejora |
| 27 | Una imagen que falló no se vuelve a pedir; R8.10 sin prueba | Mejora |
| 28 | Escala y copias: el volumen local, `pathOf` y el plan de copias | Mejora |
| 29 | Los 20 MB y los tamaños: ¿números del negocio (XIII)? | Mejora: pregunta para Carlos |
| 30 | Nombres: `photo` frente a `productPhoto` del glosario; «Foto» ya es `snapshot` | Mejora |
| 31 | Lo que no pude comprobar: cómo se llega a la foto con el teclado y la cámara de Android que recarga la página | Para mirar |

### Consultas de cada pedido

| Pedido | Lo que dice el diseño | Lo que cuento | Comentario |
|---|---|---|---|
| Subir (`POST …/photo`) | 1 + 1 + 3, más abrir y confirmar | 5, más abrir y confirmar, más 1 de la cola del índice | Coincide. Ver 13: se puede ahorrar la subida entera en un `409` |
| Elegir (`POST …/photo/choose`) | 4 | 4, más abrir y confirmar, más 1 de la cola | Coincide |
| Una foto (`GET /api/catalog/photos/:sha`) | 1 | 1 y la lectura del archivo | Ver 11: se puede dejar en 0 |
| La lista (`GET /api/catalog/products`) | «Ninguna más» | 1 (con un `left join` nuevo), **más 50 pedidos de miniaturas con 1 consulta cada uno** | Ver 11 y 12 |
| La ficha (`GET /api/catalog/products/:id`) | Ninguna más | 1 o 2, más 1 pedido de la grande con 1 consulta | Bien |
| La limpieza (cada hora) | No lo dice | 1 `delete … returning`, 1 para saber las huellas conocidas, y un borrado de archivo por cada una | Que no repita el `for` con una consulta por archivo de `price-lists/files/cleanup.ts` |

## 1. Escenarios sin cubrir

### 1. E60: un texto con nombre «.jpg» (§ 3, API y § 11) · Frena

**Qué propone:** el servidor mira los primeros bytes (`400 photo-format`) y, si el proceso no la puede
abrir, `400 photo-unreadable`. La tabla de pruebas dice «`photo-unreadable` con un texto llamado
`.jpg`».

**Qué veo:** un texto no empieza con la marca de una JPEG: `sniff.ts` devuelve `other` y el servidor
contesta `photo-format`, que dice «Una foto JPEG, PNG o WebP de hasta 20 MB». E60 y R8.4 piden «No se
pudo leer la foto» para «un archivo que dice ser una imagen». El cuerpo llega crudo, sin nombre ni
tipo: el servidor no sabe qué dijo ser. La prueba del § 11 no puede pasar con el orden del § 3.

**Qué cambiar:** decir quién decide. Dos opciones: (a) la aplicación manda el tipo que dice el archivo
(`?type=jpeg|png|webp`, de `File.type`) y el servidor contesta `photo-unreadable` si los primeros bytes
no coinciden con lo que dijo; (b) la aplicación traduce: si `File.type` era una imagen aceptada y el
servidor dice `photo-format`, muestra «No se pudo leer la foto». La (a) deja la regla en el servidor
y sirve igual para una prueba de la API.

### 2. E66 en el celular, y dónde se dice lo que pasó con la subida de otro producto (§ 5) · Frena

**Qué propone:** `product/use-photo.ts`, un gancho de la ficha, con la subida «atada al producto para
el que se eligió»; si se elige otro, «sigue, y su respuesta pone al día ese renglón, no la ficha que se
ve».

**Qué veo:**

- En el celular, elegir otro producto es volver a la lista (la ficha ocupa la pantalla y se
  desmonta) y abrir otra. Un `XMLHttpRequest` que vive en el estado de un gancho de la ficha queda
  huérfano: su respuesta llega a un componente que ya no existe y nadie pone al día el renglón. No lo
  probé en el celular, pero el modelo de hoy (`use-product.ts`) vive dentro de la ficha.
- No dice qué pasa con el aviso de esa subida: ¿aparece «Le pusiste la foto a Martillo» con
  «Deshacer» sobre la ficha de otro producto (R1.4: un solo aviso, el último reemplaza)? ¿Y si la
  subida de Martillo falla, se corta o choca (`409`) cuando ya se ve otra ficha? R8.8 dice que «dice
  No se pudo guardar», en la ficha.

**Qué cambiar:** la subida en curso vive fuera de la ficha, en un almacén del módulo (`createStore`
de `platform/store.ts`, por producto), y la ficha solo lo mira; decir qué se muestra cuando termina
para un producto que no es el que se ve (propuesta: el aviso con el nombre del producto y «Deshacer»,
como cualquier cambio, y el error también con el nombre), y la prueba de E66 en el ancho del celular.

### 3. Los números de arriba con «Sin foto» (§ 3, «La búsqueda») · Frena

**Qué propone:** `noPhoto` «contado como `noPrice`: con lo buscado y la marca, antes de filtrar por
Sin foto o Sin precio, así los números de arriba no dependen del filtro elegido». Con «Dados de baja»,
la consulta «suma `photo is null`».

**Qué veo:**

- R8.7 dice «Arriba se suma cuántos están sin foto … **con la marca y los filtros elegidos**». El
  diseño elige lo contrario sin decir que es una lectura de la regla. Es una regla: o el diseño la
  cumple, o el analista le pregunta a Carlos y se reescribe R8.7.
- «Con lo buscado» no es lo que hace el código: `searchBuilt` (`shared/search/built.ts`) cuenta
  `total` y `noPrice` con `countsIn`, que mira solo la marca, no lo escrito (E16: «de todo el catálogo
  o de la marca»). Si `noPhoto` se cuenta «con lo buscado», los tres números de arriba no hablan de lo
  mismo.
- Con «Dados de baja» y «Sin foto», no dice qué número de «sin foto» va arriba: hoy esa página toma
  `total` y `noPrice` del índice (los activos) y `discontinuedTotal` de la base. ¿«12 dados de baja · 5
  sin foto», contando en la base? Eso es una consulta más (`discontinuedCount` con `photo is null`).

**Qué cambiar:** que el analista cierre R8.7 con Carlos (con filtro o sin filtro; con «Dados de
baja»), y el diseño diga de dónde sale cada número y con cuántas consultas.

### 4. Las imágenes fuera del espejo, y los datos del celular (§ 5 y § 10.1) · Frena

**Qué propone:** cada dispositivo pide la imagen al servidor, como excepción a 03 · R6.2, «porque el
espejo tiene un tope de 64 KB por valor y una página de miniaturas pesa unos 400 KB». Lo deja para que
Carlos lo decida al aprobar.

**Qué veo:**

- 03 · R6.2 es una regla («Por la conexión directa, el otro no repite lo que se pide al servidor»). El
  diseño no puede hacerle una excepción: hace falta un cambio de regla (en 03 o en 07 · R8.9), escrito
  en el capítulo, no una decisión al aprobar el diseño (constitución, I: el orden de autoridad).
- El porqué no se sostiene para las miniaturas: el tope es **por valor**, y cada miniatura pesa de 6
  a 9 KB (unos 12 KB en base64). `useMirroredQuery` (`platform/mirror/query.ts`) ya hace `forward`: por
  el directo pide el que manda y el otro recibe por el Wi-Fi, y si a los 3 s no llegó, pide él. Una
  clave por miniatura (`q:catalog.thumb:<huella>`) entra de sobra. La grande (unos 150 KB) sí pasa el
  tope; se puede partir, o achicar la grande del celular.
- En el celular que sigue a la computadora, cada producto que la computadora recorre con ↓ abre la
  ficha en el celular, que baja la grande (unos 150 KB) sin que nadie lo toque; y cada búsqueda, hasta
  unos 400 KB de miniaturas. Son pedidos que la aplicación hace sola: la constitución (III) pide
  anotarlos antes en [mobile-data.md](../mobile-data.md), con lo que pesan, y que Carlos los apruebe.
  El diseño no lo nombra. «Casi siempre por el Wi-Fi» no está medido.

**Qué cambiar:** ofrecerle a Carlos las dos opciones con números (por ejemplo, una hora de uso en
espejo recorriendo 100 productos: unos 15 MB en el celular sin espejar las imágenes, contra casi nada
espejándolas por el directo), sumar la fila a `mobile-data.md` y, si elige la excepción, que el
analista la escriba en la regla. La opción que cumple la regla como está: las miniaturas por
`useMirroredQuery` en `forward`; la grande, pedida por cada uno solo si es el que manda o si no llegó.

## 2. Seguridad, y lo que no se puede construir o desplegar como está escrito

### 5. Borrar «el original» por su huella (§ 2, «Los archivos»; § 3, «El orden al subir») · Frena

**Qué propone:** «Los originales se reciben en su `tmp/` y se borran al terminar, salga bien o mal»,
en un `finally`, en el almacén de las fotos.

**Qué veo:** `FileStore` no tiene cómo recibir algo en `tmp/` y dejarlo ahí: `save()` escribe en
`tmp/`, calcula la huella y **lo mueve al almacén con el nombre de su huella** (`rename(temporary,
pathOf(sha256))`). El original queda en el mismo lugar que las WebP. Borrarlo después por su huella
(`remove(sha)`) borra lo que tenga esa huella. Si alguien sube como foto un archivo idéntico a una WebP
ya guardada (la grande que sirve `GET /api/catalog/photos/:sha` se puede guardar desde el navegador y
arrastrar a otra ficha), `save()` la pisa con el mismo contenido y el `finally` **borra la foto que
usan otros productos**; su fila sigue y la imagen da `404`. Lo puede hacer sin querer cualquiera con
«Cambiar los datos de un producto», y a propósito también. Las listas ya se cuidan de esto
(`receive` en `price-lists/routes/upload.ts`: borra solo si ninguna lista lo usa); el diseño no.

**Qué cambiar:** que el original nunca entre al almacén por su huella. Opciones: (a) sumar a
`FileStore` un `receive(chunks, max)` que deja el archivo en `tmp/` con un nombre al azar y devuelve
su camino y cómo borrarlo (el `list()` de hoy ya borra los de `tmp/` de más de una hora); (b) un
archivo temporal del sistema, fuera del almacén. Con cualquiera, en las pruebas el almacén en memoria
no tiene camino (`pathOf` devuelve `null`) y el proceso de las fotos necesita uno: decir que las
pruebas usan una carpeta temporal en el disco.

### 6. El camino de subida en `http.ts` (§ 7) · Frena

**Qué propone:** «el camino de subida acepta también `POST /api/catalog/products/:id/photo` (hoy solo
el de las listas). Cada módulo dice sus caminos de subida en su `index.ts`, así `http.ts` no los
nombra». La tarea 1 lo repite.

**Qué veo:** eso ya existe: `http.upload(path, …)` lo llama cada módulo y `http.ts` no nombra ningún
camino. Lo que no existe es lo que hace falta: `createHttp` guarda los caminos en un `Set` y los
compara con `c.req.path` **tal cual** (`uploads.has(c.req.path)`). Un camino con `:id` nunca coincide:
el pedido pasa por el tope de 64 KB (`bodyLimit`) y por el control de `Content-Type: application/json`,
y la subida se rechaza con `400`.

**Qué cambiar:** decir el cambio real en la plataforma: que `upload` acepte caminos con parámetros
(compararlos como los compara Hono, o guardar una expresión por camino), con su prueba en
`http.test.ts`. Es código común con dueño (constitución, «Trabajo en paralelo»): va en la tarea 1.

### 7. Caddy corta la subida (§ 7) · Frena

**Qué veo:** `deploy/Caddyfile` deja pasar un cuerpo grande solo a `POST /api/price-lists/lists`
(`max_size 100MB`); todo lo demás de `/api/*` tiene `max_size 64KB`. Una foto de 3 a 6 MB nunca llega
al servidor. El diseño no nombra a Caddy. Las pruebas unitarias no pasan por Caddy: se vería recién en
el ambiente de pruebas.

**Qué cambiar:** sumar al § 7 el bloque de Caddy para `POST /api/catalog/products/*/photo` (con
`path_regexp` para no abrir otros caminos), con un tope apenas mayor que 20 MB, y su prueba de punta a
punta o de configuración (`itest`, si existe una de paridad de Caddy).

### 8. El proceso de las fotos sin el entorno ni el tope de memoria (§ 4 y ADR-023) · Frena

**Qué propone:** «el proceso hijo, con sharp»; corta a los 15 s; dice «menos de 300 MB con la foto
más grande permitida».

**Qué veo:** el proceso que abre imágenes armadas por cualquiera es justo el que el ADR dice que puede
fallar. `fork` le pasa por omisión todo el entorno del servidor: `DATABASE_URL` con su clave, el
cliente de Google. Los procesos lectores de las listas arrancan con `env: {}`, tope de memoria del
proceso entero (miran el `rss`), `oom_score_adj` en 1000 para que muera él y no el servidor
(`price-lists/reading/pool.ts` y `process.ts`). El diseño y el ADR no dicen nada de eso: los «300 MB»
son una meta, no un tope.

**Qué cambiar:** decir en el § 4 y en el ADR: sin variables de entorno, tope de memoria del proceso
(libvips usa memoria fuera del motor de JavaScript: mirar el `rss`, no `--max-old-space-size`),
`oom_score_adj`, y que un proceso que pasa el tope se mata y la foto dice «No se pudo leer la foto».
Mejor todavía, el mismo grupo de procesos que las listas (19).

### 9. El volumen nuevo y cómo llega el almacén al módulo (§ 2 y § 7) · Frena (se resuelve con 10)

**Qué propone:** `diskFiles(PHOTOS_PATH)` en `/data/photos`, «otro volumen del compose»;
«`server.Dockerfile`, nada».

**Qué veo:**

- El Dockerfile crea y le da a `node` las carpetas de los volúmenes (`mkdir -p /data/audit /data/files
  && chown node …`). Un volumen con nombre montado en una carpeta que no existe en la imagen queda de
  `root`, y el servidor corre como `node`: no puede escribir. Hay que sumar `/data/photos`.
- `Platform` tiene un solo `files` (el de las listas, `app.ts`). El diseño no dice quién arma el
  segundo almacén ni cómo le llega al catálogo. Ponerlo en `Platform` como `photos` mete un nombre del
  negocio en la plataforma.

**Qué cambiar:** ver 10; si se queda con un volumen aparte, decir el cambio del Dockerfile, que el
almacén lo arma `app.ts` o `server/modules.ts` y le llega al catálogo por `CatalogOptions`, y la
variable en el `.env` de cada ambiente.

### 10. Una subcarpeta en vez de `PHOTOS_PATH` · Mejora

`diskFiles(join(FILES_PATH, 'photos'))` alcanza: `list()` del almacén de las listas filtra por nombres
de 64 letras hexadecimales y por archivos, así que no ve la subcarpeta, y cada almacén tiene su
`tmp/`. Sin variable nueva, sin volumen nuevo y sin tocar el Dockerfile (`mkdir` con `recursive` la
crea con el dueño del proceso). Las copias (28) siguen siendo un solo volumen. Para que la plataforma no
nombre el negocio, `Platform` puede dar `files.under('photos')` o el catálogo arma el suyo con
`openFiles` y la carpeta.

### 21. El límite de `GET /api/catalog/photos/:sha` · Mejora

No dice cuál. Si usa el de lecturas del catálogo (120 por minuto por persona), una página de 50
miniaturas y bajar dos páginas más lo pasa y la lista queda con lugares vacíos. Si no tiene, cualquier
sesión puede pedir sin freno (cada pedido, una consulta y un archivo). Decir uno propio, holgado (por
ejemplo 600 por minuto por persona), en `catalog/settings.ts`.

### 22. Detalles del proceso (§ 4) · Mejora

- `sniff.ts` pone `avif` entre las marcas HEIC: una AVIF diría «sacala con la cámara», que no es
  cierto. Va como `other`. Faltan marcas HEIC que usan algunos celulares (`hevc`, `hevx`, `heim`,
  `heis`).
- «Las salidas vuelven como `Buffer`»: con la serialización por omisión de `process.send` (JSON), un
  `Buffer` de 150 KB viaja como un arreglo de números de unos 500 KB. Decir `serialization:
  'advanced'`, como los lectores.
- Al apagar el servidor, el proceso de las fotos se cierra (`platform.onClose`).
- `photo-too-big` repite `file-too-large` de las listas (con `maxMb`): se puede usar el mismo código.
- La plataforma (`createHttp`) y Caddy ya ponen `nosniff` y `default-src 'none'` en `/api`; que el
  diseño lo diga en vez de dar a entender que la ruta los pone.

### 17. La limpieza y una foto repetida (§ 3) · Mejora

La fila se guarda con `on conflict do nothing`. Si la misma imagen se sube de nuevo después de una
hora sin producto, la fila vieja conserva su `stored_at` vencido: la limpieza puede borrarla entre el
`insert` y la transacción del cambio, y el cambio falla por la clave foránea (`500`), o borrar los
archivos de una fila que se acaba de volver a crear. Con `on conflict (sha256) do update set stored_at =
<ahora>` no pasa. Que la limpieza borre las filas con `delete … returning` y recién después los
archivos que devolvió.

### 16. Columnas de más (§ 2) · Mejora

- `bytes` («para saber cuánto ocupa todo»): ninguna regla ni pantalla lo pide (constitución, V: la base
  lo más chica posible). Si hace falta saber cuánto ocupa, se mira el volumen.
- `unique (thumb_sha256)`: dos fotos grandes distintas pueden dar la misma miniatura (la misma imagen en
  dos tamaños, recortada y comprimida). Con el `unique`, la segunda no entra (con `on conflict do
  nothing` sin columna, ni siquiera da error) y el cambio falla por la clave foránea; y la limpieza de
  una borraría la miniatura de la otra. Basta un índice común, y que la limpieza no borre una miniatura
  que otra fila todavía nombra.

## 3. Performance

### 11. Cada miniatura, un pedido y una consulta (§ 3 y § 9) · Mejora (importante)

**Qué propone:** «La página misma no suma consultas»; cada foto, `GET /api/catalog/photos/:sha` con 1
consulta para ver que esté en `product_photos`.

**Qué veo:** la página no suma consultas, pero **mostrarla** suma 50 pedidos y 50 consultas. Con 100
personas, cada página que alguien abre son 51 consultas. Cada pedido lleva además sus cabeceras (las de
la aplicación y `X-Ferrebress`): unos 50 KB por página solo de cabeceras en el celular. La constitución
(XII.2) pide una cantidad fija de consultas por pedido, que se cumple, pero el espíritu es no consultar
por cada renglón.

**Qué cambiar, con opciones:**

1. Servir sin consultar: si el original nunca entra al almacén (5), en el almacén de las fotos solo hay
   WebP armadas por el servidor; la huella de 64 letras hexadecimales ya impide salir de la carpeta
   (`checked` en `files.ts`). Servir lo que esté, y `404` si no. Cero consultas. Una foto sin producto
   se puede ver hasta que la limpieza la borre: no es un dato de nadie.
2. Las huellas conocidas en memoria (unos 40.000 × 32 bytes con 20.000 fotos), puestas al día al
   guardar y al limpiar. Cero consultas, pero otra cosa en memoria para la escala.
3. Las 50 miniaturas en un solo pedido (`GET /api/catalog/thumbs?sha=…`). Un pedido por página, pero
   en JSON con base64 pesa un tercio más.

La 1 es la más simple.

### 12. «El `left join` que ya está» (§ 3 y § 9) · Mejora

Hoy no hay ningún `join`: `byIds`, `withSame` y `locked` leen solo `catalog.products`, y `changesData.write`
devuelve las columnas con `returning`. Para la miniatura, el ancho y el alto hace falta:

- en `byIds` y `withSame`, el `left join` nuevo;
- en `locked`, que con un `left join` y `for update` falla en PostgreSQL («FOR UPDATE cannot be applied to
  the nullable side of an outer join»): `for update of products`;
- en `write`, que con `returning` no puede hacer `join`: una subconsulta en el `returning`, o que la ruta
  ya tenga los datos de la foto (los acaba de guardar o los leyó en «ver la foto»).

Sigue siendo 1 consulta por pedido, pero conviene decirlo para que `columns` no se rompa en los cinco
lugares que lo usan.

### 13. El `409` y el «ocupado», después de subir hasta 20 MB (§ 3) · Mejora

La consulta que ve si el producto existe, antes de leer el cuerpo, puede comparar también `before`: si
otro ya la cambió, `409` con la de ahora sin que el celular gaste de 3 a 6 MB. Igual con el proceso:
si ya hay 4 esperando, `503` antes de leer. Y, como las listas, mirar `Content-Length` para el `413`
sin leer. La comparación de `before` en la transacción sigue siendo la que vale (E67).

### 14. Quien sube la vuelve a bajar · Mejora

Después de subir, la aplicación recibe la huella nueva y pide la grande y la miniatura al servidor:
unos 160 KB más en el celular que acaba de sacar la foto. Puede mostrar el archivo que eligió (`URL.
createObjectURL(file)`) para esa huella hasta que se cambie de producto. No está girado si el
navegador no respeta el EXIF; los navegadores de hoy lo respetan en un `<img>` (`image-orientation:
from-image`), pero no lo comprobé en el celular del local.

### 15. «Sin foto» en la búsqueda guardada y en la clave de la lista · Mejora (es un error si se olvida)

`createSearches` (`routes/products.ts`) guarda la última búsqueda con la clave `[q, brand, show]`, y la
aplicación arma la suya igual (`use-products.ts`). Si `noPhoto` no entra en las dos claves, la página
2 con «Sin foto» sale de la búsqueda sin el filtro. Decirlo en el § 3 y en la tabla del § 5.

También: un cambio de una foto por otra no cambia lo que guarda el índice (`photo: boolean`); poner el
producto en la cola es una consulta de más. Se puede poner solo si pasa de tener a no tener, o al revés.

## 4. Simpleza

Los puntos 10 (una subcarpeta en vez de un volumen y una variable) y 16 (columnas de más). Lo demás está
bien partido: dos rutas de cambio porque una lleva un archivo y la otra no; el proceso de las fotos
sin nada del negocio; `photo.ts` sin tecnología y los ganchos aparte.

## 5. Repetición

### 18. `receive` de las listas (§ 3, «El orden al subir») · Mejora (importante)

El diseño dice «recibir al `tmp/` contando los bytes y cortando sin datos por 30 s, como las listas».
Eso es `receive` y `body` de `price-lists/routes/upload.ts`, dentro del módulo de las listas: el catálogo
no lo puede importar (`pnpm imports`: entre módulos solo por la fachada). Escrito de nuevo, `pnpm
repeated` lo marca. Tiene que pasar a la plataforma (junto con 5 y 6, en la tarea 1). Ojo: hoy guarda
los primeros **8** bytes; `sniff.ts` necesita 16 (la marca `ftyp` de HEIC está en los bytes 8 a 11).

### 19. El proceso hijo repite el grupo de los lectores · Mejora

`images.ts` («arranca el proceso, le manda los pedidos de a uno, corta a los 15 s, lo mata y arranca
otro, ocupado con más de 4») es lo mismo que `price-lists/reading/pool.ts` con otro trabajo: arrancar
sin entorno, una tarea por proceso, la cola, el plazo, reemplazar al que muere. Un grupo de procesos en
la plataforma (`platform/workers/`), con la entrada y los topes como parámetros, sirve a los dos y a la
factura de compra y el ticket que nombra el ADR. Si no se hace ahora, que el ADR diga por qué.

### 20. `useImage` y `fetchFile` · Mejora

`platform/server/download.ts` (`fetchFile`) ya pide un archivo con las cabeceras de la aplicación y lo
devuelve como `Blob`, leyendo los errores como cualquier pedido. Exige `Content-Disposition`; la
foto puede mandarlo (`inline`) o `fetchFile` puede no exigirlo. `useImage` lo usa en vez de repetir el
pedido.

## 6. Fronteras

- El proceso de las fotos, en `server/platform/images/`, no conoce el catálogo, y los tamaños salen de
  `catalog/settings.ts`: bien.
- `receive` (18) y el almacén (9, 10): hoy cruzarían la frontera; resuelto como se propone, no.
- `rules/changes.ts` suma la foto sin tecnología: bien. La regla «la huella está en
  `product_photos`» queda en la ruta, que es donde está la base: bien.

### 23. La cobertura de `worker.ts` · Mejora

`worker.ts` corre en otro proceso: su cobertura no se cuenta. La constitución (VII) deja fuera solo lo
que habla con el hardware del navegador; los lectores de las listas resolvieron lo mismo dejando la
entrada mínima (`process.ts`) y la lógica en un archivo que se prueba en el mismo proceso (`job.ts`).
Decir lo mismo acá: la lógica de abrir, mirar el formato, girar y achicar, en un archivo que la prueba
llama directo; la entrada del proceso, de pocas líneas, en la lista corta de lo que se prueba de punta a
punta o con el proceso de verdad.

## 7. Sin conexión, hora y escala

- **Sin conexión:** R8.9 está cubierto (las acciones apagadas, la imagen que ya estaba sigue en
  memoria). Para 15b no hay que rehacer nada: una imagen por su huella no cambia nunca y se puede
  guardar en IndexedDB tal cual cuando el dispositivo habilite trabajar sin conexión.
- **Los datos del celular:** punto 4.

### 24. `stored_at` con la hora de la base · Mejora

`default now()` es la hora de PostgreSQL, no la del reloj del servidor (`platform.clock`), que es el que
cambian las pruebas. La limpieza compara con «hace una hora»: si una usa la base y la otra el reloj,
la prueba de «la limpieza borra la de antes pasada la hora y no antes» (E57) no se puede armar sin
esperar una hora. Que la ponga el servidor con su reloj, como las listas.

### 28. Escala y copias · Mejora

- Con varias copias del servidor, el almacén tendría que ser un bucket (la arquitectura ya lo dice de
  las listas) y el proceso de las fotos necesita un camino (`pathOf`): con un bucket, bajar el original
  a un temporal. Sumarlo a «Escala» de la arquitectura, que el diseño ya va a tocar.
- Las fotos son del negocio (las listas guardadas son un respaldo): el plan de copias (T107) tiene que
  incluir su carpeta. Si se pierde, la base nombra fotos que no están. Anotarlo en el diseño y en la
  tarea del plan.
- Con 100 personas: el punto 11 es lo que más pesa. Un proceso con 4 esperando alcanza para las fotos
  que se sacan en un día.

## 8. Escenarios y reglas: lo menor

### 25. R1.5 para la foto · Mejora

R1.5 dice «Lo cambió otra persona recién: ahora dice <valor>». Para la foto no hay valor que decir.
`valueText` de `product/changes.ts` necesita su caso: propuesta, «Lo cambió otra persona recién» y la
foto nueva a la vista (E67 no pide más). Decirlo en el § 5.

### 26. «La foto de antes se borra y no se recupera» (R8.2, E57) · Mejora

La de antes queda una hora y `choose` la vuelve a poner con un pedido armado a mano. Desde la
aplicación no se puede (el «Deshacer» dura 5 s), así que E57 se cumple para quien la usa. Que el diseño
lo diga como decisión (la hora cubre una transacción que todavía no terminó), y que la prueba de E57
mire la aplicación: pasados los 5 s, no hay cómo volver.

### 27. Una imagen que falló, y R8.10 · Mejora

`useImage` devuelve `failed` y la vista deja el lugar vacío. No dice si se vuelve a pedir: después de un
corte, «Reintentar» trae la lista de nuevo pero las imágenes que fallaron quedarían vacías hasta volver
a abrir la aplicación. Propuesta: no guardar las fallidas, así el próximo dibujo las vuelve a pedir
(sin temporizador). R8.10 (fotografiar un dado de baja) no tiene prueba en el § 11: el cambio de un dado
de baja pasa por `docsOf` como `gone`; una prueba de la ruta lo cubre.

### 29. Los 20 MB y los tamaños (constitución, XIII) · Mejora: pregunta para Carlos

XIII dice que ningún tamaño del negocio queda fijo en el código. El tope del archivo de las listas es un
ajuste de Administración (`maxFileMb`); el de la foto queda fijo, y su texto lo nombra. Puede ser un
tope técnico (protege la memoria y el disco), pero entonces el diseño lo dice y por qué es distinto del
de las listas. Lo mismo con 1280 px y 192 px, que el § 10.3 le hace decidir a Carlos: si los decide él,
son del negocio.

### 30. Nombres · Mejora

El glosario dice «Foto del producto» → `productPhoto`; el diseño usa `photo` (columna, ruta, campo) y
`product_photos`. Dentro del producto `photo` se entiende, pero el glosario tiene que decir las dos (o el
diseño usar la del glosario). Además «Foto» ya es `snapshot` en el glosario (la del espejo): conviene
que la fila nueva lo aclare, porque en el código del espejo «foto» no es una imagen. «Miniatura» →
`thumb`, como dice el § 7.

## 9. Lo que no pude comprobar

### 31. Para mirar

- **Llegar a la foto con el teclado:** es «Foto», en «Otras cosas» de la ficha (R8.11), sin letra fija
  con Alt: Alt O es del modo en toda la aplicación (Zócalo 00 · R11.2). No comprobé que la letra sola de «Foto»
  no se repita con las demás opciones de ese menú (Zócalo 00 · R2.15).
- **La cámara de Android:** con `capture`, el navegador abre la cámara como otra aplicación; en un
  celular con poca memoria Android puede cerrar la pestaña y, al volver, la página se recarga y la foto
  se pierde. No lo pude probar: vale mirarlo en el celular del local antes de cerrar el módulo.
- **sharp en la imagen del servidor:** no comprobé que `pnpm install --prod` en Alpine traiga el
  binario `linuxmusl` de sharp con pnpm 10 (que no corre los guiones de instalación salvo que se
  permitan). Una prueba de que el contenedor abre una JPEG lo despeja.
- **Los tiempos de sharp** (menos de 1 s una foto de 12 MP, menos de 5 s una PNG de 50 MP) y la memoria
  del proceso: son estimaciones; el diseño no dice que `pnpm perf` las mida.
