# Diseño técnico · 07 · Catálogo (`catalog`), parte b2a: la foto del producto

Implementa la parte b2a del [capítulo 07](../../chapters/07-catalog/rules.md): R8.1 a R8.11, con sus
escenarios E56 a E70, y lo que trae en R3.4, R4.3 y R5.1; los topes de
[06](../../chapters/06-administration/rules.md) · R12 (E60, E61); y la excepción de las fotos en
[03](../../chapters/03-device-link/rules.md) · R6.2. Las pantallas son las de
[07](../../chapters/07-catalog/screens.md) y [06](../../chapters/06-administration/screens.md). Lo de
antes está en [catalog.md](catalog.md) (el servidor), [catalog-app.md](catalog-app.md) (las
pantallas) y [catalog-barcode.md](catalog-barcode.md) (el código de barras). Cómo se achica la foto:
[ADR-023](../adr/ADR-023-product-photos.md). Corregido con sus dos revisiones
([diseño](catalog-photo-design-review.md), [seguridad](catalog-photo-security-review.md)); lo que
decidió Carlos está en § 13.

## 1. La idea técnica

- **La foto es un dato más del producto,** como el código de barras: se cambia con la misma
  transacción, el mismo choque (R1.5) y el mismo «Deshacer» (diseño de 07, § 3). Lo distinto es que el
  valor es un archivo: **en el producto se guarda solo la huella de la foto** (su SHA-256) y el archivo
  va al almacén de las fotos, una vez por contenido.
- **El original nunca entra al almacén:** se recibe en un temporal con un nombre al azar, se achica en
  otro proceso (ADR-023) y se borra. Lo que se guarda y se sirve son las dos WebP que arma el servidor.
  Así subir un archivo igual a una foto ya guardada no la toca.
- **Subir y elegir son dos pasos del servidor en un pedido:** se recibe, se achica, se guardan las dos
  WebP y su fila, y recién entonces, en la transacción del cambio, el producto pasa a tener esa foto.
  Si el cambio no se guarda (choque, lista aplicándose, sin permiso), la foto queda sin producto y se
  borra sola a la hora.
- **«Quitar» y «Deshacer» no suben nada:** eligen una foto ya guardada (o ninguna) por su huella. Por
  eso una foto que deja de usarse no se borra enseguida: «Deshacer» la tiene que encontrar.
- **Las imágenes se piden aparte, por su huella,** cada dispositivo la suya (R8.9, 03 · R6.2), y la
  aplicación las tiene en memoria mientras está abierta: la misma huella es siempre la misma imagen.
  No se guardan en el dispositivo: sin «Trabajar sin conexión», el dispositivo no guarda nada del
  negocio (arquitectura, «Los datos»).

## 2. Entidades

### `catalog.product_photos` (migración `005-photos`)

| Columna | Tipo | Para qué |
|---|---|---|
| `sha256` | `bytea primary key` | La huella de la foto grande (la de la ficha) |
| `thumb_sha256` | `bytea not null` | La huella de la miniatura (la de la lista) |
| `width`, `height` | `integer not null` | Los de la grande, para dejar su lugar antes de que llegue |
| `unused_since` | `timestamptz`, nula | Desde cuándo ningún producto la usa; nula mientras uno la usa. La limpieza mira esta, no cuándo se guardó |

- **Índice:** `create index on catalog.product_photos (thumb_sha256)`, común (no `unique`): dos fotos
  grandes distintas pueden dar la misma miniatura. La limpieza no borra una miniatura que otra fila
  todavía nombra.
- **Las fechas las pone el servidor con su reloj** (`platform.clock`), como en las listas, no
  `now()` de la base: así las pruebas mueven el tiempo.

### `catalog.products`

| Columna | Tipo | Para qué |
|---|---|---|
| `photo` | `bytea`, nulo, `references catalog.product_photos (sha256)` | La foto de ahora (R8.1); nula, sin foto |

- **Índice:** `create index on catalog.products (photo) where photo is not null`, para saber rápido si
  una foto la usa algún producto. La clave foránea impide borrar una que se usa.
- Dos productos pueden tener la misma foto (la misma imagen subida dos veces): se guarda una vez.
- **La versión** (migración `006-version`): `version integer not null default 0`, que sube de a uno
  con cada cambio del producto (un `trigger` `before update`, cuando la fila cambia). Va en cada
  renglón y en la ficha, para que la aplicación sepa cuál de dos renglones del mismo producto es el
  más nuevo (§ 5). La pone la base, así ningún cambio (una lista aplicada, un margen, la foto) se la
  olvida.
- **Nombres:** el glosario dice «Foto del producto» → `productPhoto`; dentro del producto, la columna
  y el campo se llaman `photo`, y la tabla `product_photos`. «Miniatura» → `thumb`. «Foto» sola, en el
  espejo, sigue siendo `snapshot`: el glosario lo aclara.

### Los archivos

Una subcarpeta del almacén que ya existe: `files.under('photos')` (`platform/storage/files.ts`) da otro
`FileStore` en `FILES_PATH/photos`, con su propio `tmp/`. Sin variable, sin volumen nuevo y sin tocar
el Dockerfile (`mkdir` con `recursive` la crea como el dueño del proceso); `list()` del de las listas
no la ve, porque mira solo nombres de 64 letras hexadecimales. La pide el catálogo al registrarse, de
`platform.files`: la plataforma no nombra el negocio. Ahí mismo se conecta con el contenedor de las
fotos (`IMAGES_URL`; sin ella, solo en las pruebas, un proceso propio), achica la imagen de prueba (`CatalogOptions.checkImages`, que las pruebas apagan salvo las de las fotos) y
programa la limpieza.

`FileStore` suma `receive(chunks, max)`: deja lo que llega en `tmp/<uuid>`, contando los bytes, y
devuelve su camino y cómo borrarlo; nunca lo mueve al almacén. Al arrancar, el servidor vacía el
`tmp/` de las fotos (un original cortado por un reinicio puede tener la ubicación, R8.5). En las
pruebas, una carpeta temporal en el disco: el proceso de las fotos necesita un camino. `freeBytes()`
dice cuánto lugar queda en el disco del almacén (en memoria, sin fin).

## 3. El servidor

### API

Las formas y los errores, en `src/shared/contracts/catalog.ts`.

| Ruta | Qué hace | Consultas |
|---|---|---|
| `POST /api/catalog/products/:id/photo?before=<huella o none>&type=jpeg\|png\|webp` | Nueva. El cuerpo es la imagen, cruda (`application/octet-stream`, el camino de subida de `http.ts`). `type` es lo que dice ser el archivo (`File.type`): la aplicación no manda otra cosa (R8.4). Con «Cambiar los datos de un producto» (R8.2). **Antes de leer el cuerpo:** el permiso, el límite (20 por minuto por persona) y una sola subida a la vez por persona (`429`); el producto existe (`404`) y su foto es `before` (`409 product-changed` con la de ahora, sin gastar la subida); el proceso no está lleno (`503 photos-busy`); quedan 2 GB libres en el disco (`507 photos-no-space`); quien la sube no hizo caer el proceso 3 veces en los últimos 10 minutos (`429 too-many-attempts`, por 10 minutos); `Content-Length` no pasa el tope de 06 · R12.1 (`413 file-too-large` con `maxMb`, el mismo código que las listas). **Después:** recibe al temporal cortando en el tope, sin datos por 30 s o pasados 180 s en total; mira los primeros 16 bytes; lo achica; guarda; hace el cambio con `before` | 10: el producto con su foto y la fila de la foto, antes; abrir, el cambio con su foto (5) y confirmar |
| `POST /api/catalog/products/:id/photo/choose` | Nueva. `{ before: huella \| null, value: huella \| null }`: `null` es «Quitar la foto»; una huella, «Deshacer» hacia la de antes. La huella tiene que ser la de una grande que esté en `product_photos` (`400 photo-gone`), nunca la de una miniatura. Mismo permiso y mismas respuestas | 7: ver la foto, abrir, el cambio con su foto y confirmar |
| `GET /api/catalog/photos/:sha` | Nueva. La grande o la miniatura por su huella (64 letras hexadecimales; otra cosa, `404`). **Sin consultar la base:** en el almacén de las fotos solo hay WebP armadas por el servidor, así que se sirve lo que esté; se mira que el archivo exista antes de contestar, y `404` si no. Pide la sesión (R8.6) y su límite (1.000 por minuto por persona). `image/webp`, `Content-Disposition: inline`, `Cross-Origin-Resource-Policy: same-origin`; `nosniff` y `default-src 'none'` los pone la plataforma en `/api`; **esta ruta cambia el `no-store` por `Cache-Control: private, max-age=31536000, immutable`**: la foto se nombra por su huella y nunca cambia, sigue pidiendo la sesión para bajarla y lo guardado es de ese navegador (lo confirmó la revisión de seguridad: una foto de un producto no es un dato personal ni un importe) | Ninguna |
| `GET /api/catalog/products/:id` | La ficha suma `photo: { sha, thumb, width, height } \| null` | Ninguna más: una subconsulta en la misma |
| `GET /api/catalog/products` | Cada renglón suma `photo` (lo mismo). La página suma `noPhoto`, cuántos sin foto de todo el catálogo o de la marca (R8.7, como `noPrice`), y acepta `noPhoto=1`, que se combina con `brand` y con `show=noPrice` o `show=discontinued`. Con «Dados de baja», `discontinuedNoPhoto` | Ninguna más: con «Dados de baja», la cuenta sin foto va en la misma consulta que cuenta cuántos hay |

- **Qué dice cada error de la imagen:** los primeros bytes son de HEIC → `400 photo-heic`; no son los
  que dijo `type` (otra imagen, un PDF o un texto llamado `.jpg`, E60), o el proceso no la pudo abrir →
  `400 photo-unreadable`: el archivo dijo ser una imagen y no se puede leer (R8.4). La aplicación no
  manda lo que no dice ser una imagen aceptada: dice el texto de R8.4 sin subirlo.
- **La regla del cambio** se suma a `rules/changes.ts` como un `Change` más (`field: 'photo'`): choca
  si `before` no es la de ahora (comparada tal cual, con `null`), es `same` si no cambia, y escribe
  `{ kind: 'photo', photo }`. No lee el paso del redondeo: la foto no cambia el precio.
- **Las consultas del producto con su foto:** las columnas del producto (`columns`) suman la foto con
  una subconsulta a `product_photos` por la clave, la misma en `byIds`, `withSame`, `locked`, los dados
  de baja y el `returning` de `write`; `locked` traba con `for update of p`, solo el producto.
- **El orden al subir** (`routes/photo.ts`): lo de antes del cuerpo → recibir → los primeros bytes → el
  contenedor de las fotos → mirar lo que devolvió → **la sesión y el permiso otra vez** (achicarla
  lleva tiempo: si se cerró la sesión, `401 session-closed`; si se quitó el permiso, `403`; no se
  guarda nada) → **la fila primero** (`insert … on conflict (sha256) do
  update set unused_since = <ahora>`; la transacción del cambio la deja nula enseguida) → **los
  archivos después** → el cambio. Guardar la fila y los archivos y la limpieza van de a uno (`locked`):
  la limpieza nunca borra los archivos de una foto que se está volviendo a guardar. El temporal se borra en un `finally`: es un nombre al azar, nunca una
  huella.
- **La huella de `before` se compara otra vez al final,** en la transacción: la de antes de leer ahorra
  la subida; esta es la que vale (E67).
- **En la transacción del cambio** se pone `unused_since` nula en la foto nueva y, si ningún otro
  producto usa la de antes, la hora de ahora en la de antes. La fila de la foto nueva se traba
  (`for share`) antes de escribir el producto: la limpieza no la puede borrar en el medio.
- **La limpieza, cada hora** (con el trabajo de los archivos de las listas): `delete from
  product_photos where unused_since < <hace una hora> and not exists (un producto que la usa) returning
  sha256, thumb_sha256`, y recién después borra esos archivos (la miniatura, si ninguna fila la nombra
  todavía). Una hora alcanza de sobra para «Deshacer» (5 s) y para un cambio que todavía no terminó.
  Después, los archivos del almacén sin fila (`list()`, que ya saltea los de menos de una hora).
- **«La de antes no se recupera» (R8.2):** desde la aplicación, pasados los 5 s de «Deshacer», no hay
  cómo volver. La API la acepta una hora más (`choose`), solo a quien tiene el permiso: no da nada que
  no dé subir la misma imagen.
- **La búsqueda guardada** (`createSearches`) suma `noPhoto` a su clave, como la aplicación (§ 5).

### La búsqueda

`src/shared/search/`: cada producto del índice suma si tiene foto (`photo: boolean`). Se pone al día
por la cola de siempre (`ctx.changed`) solo cuando pasa de tener a no tener, o al revés: cambiar una
foto por otra no cambia el índice. `Query` suma `noPhoto` y `Found` suma `noPhoto`, contado como
`noPrice` (`countsIn`: todo el catálogo o la marca, sin lo buscado ni los filtros, R8.7). «Sin foto» y
«Sin precio» juntos dejan los que cumplen las dos. Con «Dados de baja» se busca en la base, como hoy,
con `photo is null` y una cuenta más (`discontinuedNoPhoto`).

### Los ajustes (06 · R12)

`src/shared/contracts/administration.ts` suma uno al grupo nuevo `photos`: `photoMaxMb` (de 1 a 30;
20), con su texto y su panel en Administración, como los de las listas. El catálogo lo lee con
`ctx.settings()` en cada subida (R12.2: vale para la foto siguiente). La aplicación lo conoce como
el tope del archivo de las listas, para controlar antes de subir. Los tamaños en que se guarda no
son ajustes (R12.3): están en `catalogSettings.photos`; la migración `003-photo-sizes` de
Administración borra las filas de los dos que hubo.

### La auditoría

- `products.photo-changed` en `src/shared/audit-log/products.ts`: el producto, `change: 'added' |
  'replaced' | 'removed'` y las dos huellas (`before`, `after`), que no se muestran (R5.1, E69). En
  Quién hizo qué: «Le puso la foto», «Le cambió la foto» y «Le quitó la foto».
- `products.photo-rejected`: quién, el producto, el motivo (`heic`, `unreadable`, `too-big`, `cut`) y la huella del original, una vez por ventana por persona, como los otros
  rechazos. Varias ilegibles seguidas es lo que deja quien prueba imágenes armadas.
- Cada vez que el proceso de las fotos muere o se pasa de tiempo o de memoria, el registro del
  servidor lo dice con la huella del original.

## 4. El contenedor de las fotos

- **El grupo de procesos pasa a la plataforma** (`src/server/platform/workers/`): arrancar sin entorno,
  `oom_score_adj`, el tope de memoria, un trabajo por proceso, la cola, el plazo y reemplazar al que
  muere, con la entrada del proceso y los topes como parámetros. Hoy está en
  `price-lists/reading/pool.ts`; las listas lo usan desde ahí sin cambiar lo que hacen.
- **`src/server/platform/images/`**, sin nada del negocio (ADR-023):
  - `sniff.ts` (puro): los primeros 16 bytes dicen `jpeg`, `png`, `webp`, `heic` (las marcas `ftyp`
    `heic`, `heix`, `hevc`, `hevx`, `heim`, `heis`, `mif1`, `msf1`) u `other` (también la AVIF).
  - `job.ts`: lo que hace el proceso, probado en el mismo proceso: abrir con los topes de ADR-023, mirar
    el formato, `rotate()`, armar cada salida (`resize` y `webp`, sin `withMetadata`) y devolverlas con
    su ancho y su alto.
  - `process.ts`: la entrada del proceso, de pocas líneas: `sharp.block` y `unblock`, `concurrency(1)`,
    `cache(false)`, y pasarle cada pedido a `job.ts`.
  - `images.ts`: el grupo de un proceso, con 2 esperando como mucho (el siguiente, `503`), el plazo de
    30 s y el tope de memoria (400 MB, que la peor PNG no pasa: § 9), y 128 MB para el motor de
    JavaScript del proceso (`heapMb`: las imágenes están en la memoria de libvips, fuera de él). Mira lo que vuelve
    (que empiece con `RIFF….WEBP`, pese menos de 1 MB y no pase del tamaño pedido).
  - `service.ts`: el servicio HTTP del contenedor (`GET /health`, `POST /shrink` con la imagen en el
    cuerpo y el trabajo en `X-Image-Job`, en base64url): valida el trabajo con `zod` y su tope de
    píxeles, `503` con la cola llena antes de recibir, recibe a su temporal con el tope de peso y de
    tiempo, achica con `images.ts` y devuelve las WebP en base64. `serve.ts` es su entrada, con los
    topes en variables `IMAGES_*`.
  - `remote.ts`: el cliente del servidor, con la misma forma que `images.ts` (`Shrinker`): manda el
    archivo, lleva su propia cuenta de los que esperan, corta pasado el plazo y mira lo que vuelve con
    lo mismo que `images.ts`; cualquier otra respuesta, o sin contestar, es `crashed`.
  - Al arrancar el servidor, achica una imagen de prueba (ADR-023).
- **El contenedor `images`** (`deploy/compose.yml`): la misma imagen que el servidor, con
  `node src/server/platform/images/serve.ts`; solo en la red interna `photos`, a la que llega el
  servidor (`IMAGES_URL: http://images:3100`); sin la configuración del servidor; `cap_drop: ALL`,
  `no-new-privileges`, `read_only` con `/tmp` en memoria de 100 MB, 768 MB de memoria y 64 procesos.
  El servidor arranca cuando el contenedor está sano.
- **Los dos tamaños de una foto de producto** (R8.5, los fija el sistema): la de la ficha, el lado
  más largo hasta 800 px, sin agrandar, con un peso tope de 60 KB: el proceso la achica una vez y
  prueba la calidad de 80 para abajo, de a 8, hasta 40; si ni así entra (una imagen con mucho
  detalle), la achica en la proporción que le falta y vuelve a probar, hasta 4 veces. Una foto común
  de celular queda de 800 px y unos 40 a 60 KB. La miniatura, 192 px de lado, recortada al centro
  (`fit: 'cover'`), calidad 70 (unos 6 a 9 KB).

## 5. La aplicación

### Las fotos en memoria, `platform/images/`

`useImage(path)` pide la imagen con `fetchFile` con el `cache` normal del navegador, así usa lo guardado entre sesiones y sin conexión (`platform/server/download.ts`, que ya pide un archivo
con las cabeceras de la aplicación: un `<img>` no las manda), la convierte en una dirección `blob:` y la
guarda en un mapa en memoria, con su tope (400 miniaturas y 20 grandes; al pasarse, suelta la más
vieja y la revoca). Devuelve `{ url } | 'loading' | 'failed'`. Una que falló no se guarda: se vuelve a
pedir cuando vuelve la conexión (cuando `online` pasa de no a sí), sin temporizador. Sin conexión, una
que ya estaba se sigue viendo. Quien sube baja la grande como cualquier otro, por su huella: la que
guardó el servidor pesa 60 KB como mucho, y el archivo elegido, hasta el tope de Administración (no
entra en el tope de 7 MB). Sin nada del catálogo.

### El catálogo

| Archivo | Qué cambia |
|---|---|
| `api.ts`, `schemas.ts` | Las dos rutas de cambio, la foto en el renglón y en la ficha (huellas de 64 letras hexadecimales: otra cosa no entra), `noPhoto` y `discontinuedNoPhoto` en la página |
| `photos/photo.ts` | Nuevo, sin tecnología: qué se ofrece según el permiso, el dispositivo y si tiene foto: la lista de botones que abren la elección, cada uno con su texto, si abre la cámara y si es al que lleva «Foto» («Sacar la foto» o «Sacar otra foto» y «Elegir de la galería» en el celular; «Elegir un archivo» en la computadora, que dice que se puede arrastrar o pegar), y «Quitar la foto»; el control antes de subir (tipo y tamaño de 06 · R12.1, con los textos de R8.4); el `type` que se manda; el texto de cada error; lo que dice mientras sube («Subiendo la foto… 40 %») |
| `photos/uploads.ts` | Nuevo: las subidas en curso, fuera de la ficha (un `createStore` del módulo), así una subida sigue aunque la ficha se cierre (en el celular, volver a la lista la desmonta). Una a la vez (R8.8). Al terminar, el renglón que vuelve pone al día ese producto; el aviso con «Deshacer» o el error dicen el nombre del producto si ya no es el que se ve («Le pusiste la foto a Martillo», E66). «Quitar la foto» y «Deshacer» (`choose`, con `saveChoice`) también viven acá, para que deshacer ande aunque la ficha de ese producto ya no esté. Lo que no se guardó queda dicho para ese producto hasta la próxima foto o hasta que se elige otro producto, como los otros avisos de la ficha |
| `photos/use-photo.ts` | Nuevo: elegir, arrastrar o pegar → `uploads.ts`; si la ficha recibe lo arrastrado (en la computadora); mirar el avance del producto que se ve; «Quitar la foto» → `uploads.ts`. Con choque, «Lo cambió otra persona recién», sin valor que decir, con la foto nueva a la vista (R1.5, E67) |
| `photos/use-photo-of.ts` | Nuevo: junta en la ficha la foto, pegar, la foto entera (la foto y su texto, o nada si no está abierta) y lo que vuelve de una subida (a la ficha si es el producto que se ve; si no, a la lista). La grande se pide recién cuando la ficha se queda quieta 150 ms (`useSettled`), como el resto de la ficha |
| `products/use-sheet.ts` | Nuevo: la ficha del elegido, sacada de `use-products.ts`, con `catalog.changed` (lo cambiado que se comparte entre los dos dispositivos) |
| `photos/use-paste.ts` | Nuevo: con un producto elegido y el permiso, escucha `paste` en el documento; si lo pegado trae una imagen (`clipboardData.files`), la sube y evita que se pegue el texto, también con el cursor en la búsqueda (R8.11, como lo eligió Carlos); si no, no hace nada |
| `product/lines.ts` | La foto va primera en la ficha (R8.6), con «Sin foto» |
| `products/lines.ts` | La miniatura de cada renglón (su huella), o el lugar vacío |
| `products/use-products.ts`, `pages.ts` | El filtro «Sin foto», espejado como `catalog.noPhoto` (`useMirrored`, un `boolean`), aparte de `catalog.show`, porque va con todos; en la clave de la búsqueda; la cuenta de arriba (`texts.ts`: «· 12 sin foto»; con «Dados de baja», «12 dados de baja · 5 sin foto») |
| `photos/use-enlarged.ts` | Nuevo: la foto a pantalla completa, espejada como `catalog.enlarged` (lo abierto encima se espeja, 03 · R6.2); Esc o «atrás» (`back-step.ts`) la cierra; elegir otro producto, también. El paso de «atrás» recuerda la dirección en que se abrió: si al cerrarse ya se fue a otro producto, no vuelve atrás (si no, volvería al de antes) |
| `shortcuts/products.ts` | «Foto», en «Otras cosas» de la ficha (Alt + . y su letra sola, Zócalo 00 · R2.14, R2.15), lleva al botón de la foto (R8.11). No tiene letra fija con Alt: la O es del modo en toda la aplicación (Zócalo 00 · R11.2) |

- **Lo que se espeja:** el filtro, la foto agrandada y el último producto cambiado desde este
  dispositivo (`catalog.changed`, el renglón que devolvió el servidor): el otro lo pone al día en su
  lista y, si lo tiene abierto, en su ficha. Así la foto nueva llega al otro dispositivo con su huella
  (E68); los renglones propios se distinguen de los que llegan para no volver a aplicarlos; **la imagen la pide cada dispositivo** (R8.9).
  `catalog.changed` lleva cualquier cambio de la ficha, no solo la foto. **Un renglón que llega se
  aplica solo si es más nuevo** que el que se ve (`version` mayor, § 2), en la ficha y en la lista: el
  espejo repite el último al reconectarse, y una respuesta vieja que llega tarde no pisa una nueva. El avance
  de una subida no se espeja: es de quien sube.
- **Sin conexión** (R8.9): las acciones de la foto se ven apagadas, como todo (R6.2), y pegar o
  arrastrar no hace nada.
- **Un producto dado de baja** se fotografía igual (R8.10): la ruta lo cambia como cualquier otro.

### Las vistas

- **El celular:** dos `<input type="file">` escondidos, con `accept="image/jpeg,image/png,image/webp"`;
  el de «Sacar la foto» con `capture="environment"` (abre la cámara del teléfono, R8.3), y el de la
  galería sin él. El botón los abre; el archivo elegido va al modelo.
- **La computadora:** «Elegir un archivo» con el mismo `<input>`, sin `capture`; la ficha entera
  recibe lo que se arrastra (como la pantalla de un proveedor, que ya recibe listas).
- **La miniatura** tiene su lugar fijo en el renglón, con o sin foto, así la lista no salta al llegar
  las imágenes; la grande deja su lugar con `width` y `height`.
- La vista no decide nada: lo que se ofrece, los textos y el avance salen del modelo (ADR-019).

## 6. El teclado

«Otras cosas» de la ficha suma «Foto» («Ir a la foto», con su letra sola, Zócalo 00 · R2.15) y «Quitar la foto», si
tiene una; `keymap.ts` suma, en Administración, Alt + F (el panel de las fotos).
Enter sobre el botón lo aprieta, como cualquier botón.
Ctrl + V no es un atajo: es el `paste` del navegador, que llega igual con el cursor en la búsqueda.

## 7. Conexiones y lo que cambia en otros lugares

- **`http.ts`:** `http.upload(path, …)` acepta caminos con parámetros (`/api/catalog/products/:id/photo`,
  comparados como los compara Hono); las demás rutas siguen con el tope de 64 KB y `application/json`.
  Es código común (constitución, «Trabajo en paralelo»): va en la tarea 1, con su prueba.
- **Caddy:** un bloque para `POST` con `path_regexp ^/api/catalog/products/[0-9a-f-]{36}/photo$` y
  `max_size 31MB` (apenas más que el máximo de 06 · R12.1); el resto de `/api/*` sigue en 64 KB.
- **La plataforma del servidor** suma `workers/` (el grupo de procesos, sacado de las listas),
  `images/` (ADR-023), `receive` y `under` en `storage/files.ts`, y `receive` de las listas
  (`price-lists/routes/upload.ts`) pasa a `platform/storage/receive.ts`, guardando los primeros 16
  bytes (hoy 8).
- **La plataforma de la aplicación** suma `images/` (`useImage`); `fetchFile` acepta
  `Content-Disposition: inline`.
- **Administración** suma el grupo `photos` con su ajuste (el tamaño máximo del archivo) y su panel.
- **La auditoría** suma las dos acciones y sus textos.
- **El glosario** suma «Miniatura» (`thumb`) y aclara que «Foto» del espejo (`snapshot`) no es una
  imagen.
- **La arquitectura** anota el grupo de procesos y el proceso de las fotos entre los servicios de la
  plataforma, la carpeta de las fotos en «Los datos» y, en «Escala», que con varias copias del
  servidor el almacén sería un bucket y el proceso bajaría el original a un temporal.
- **El plan de copias** (T107) tiene que incluir la carpeta de las fotos: si se pierde, la base nombra
  fotos que no están.
- [`mobile-data.md`](../mobile-data.md) ya anota las fotos que pide el celular que sigue a la
  computadora.
- Ninguna conexión en tiempo real nueva: la foto viaja como un dato más de la ficha.

## 8. Seguridad

- **Qué datos toca:** imágenes de productos. No son datos personales, salvo lo que el archivo trae
  escondido (la ubicación, el celular), que no se guarda (R8.5, E62) y no queda en el temporal después
  de un reinicio.
- **Quién puede:** poner, cambiar o quitar una foto pide `catalog.products` en el servidor (E63), que
  lo rechaza con `403` antes de leer el cuerpo y lo anota como rechazado. Ver una foto pide la sesión.
  Cambiar los topes pide «Cambiar los ajustes» (06 · R1.4).
- **Lo que entra de afuera:**
  - la imagen: tope de 06 · R12.1 (mirado en `Content-Length` y mientras llega), 30 s sin datos o 180 s
    en total y se corta; una sola subida a la vez por persona; los primeros bytes; el contenedor
    aparte, sin red ni claves, con solo tres lectores de imágenes y sus topes (ADR-023), que mira el
    trabajo y la imagen otra vez. **Lo que se guarda y se sirve
    es siempre una WebP nueva,** nunca lo que llegó, y el original nunca entra al almacén: subir un
    archivo igual a una foto guardada no la toca;
  - las huellas (`before`, `value`, el camino de `GET`): 64 letras hexadecimales con `zod` (el camino
    no sale de la carpeta: `checked` en `files.ts`); `choose` solo acepta la grande de una fila que
    existe;
  - lo pegado o arrastrado en la computadora: puede venir de cualquier página, y con el cursor en la
    búsqueda, una imagen copiada junto con un texto se pega como foto (lo eligió Carlos, § 13). Pasa
    por el mismo camino que un archivo elegido y queda «Deshacer»;
  - los topes de Administración: con sus rangos, en el servidor (E61).
- **Al servirla:** `image/webp` con `nosniff`, `default-src 'none'` y
  `Cross-Origin-Resource-Policy: same-origin`; la aplicación la muestra como `blob:` en un `<img>`,
  nunca como página.
- **Abuso:** 20 subidas por minuto por persona y una a la vez; el proceso, de a una foto y con 2
  esperando como mucho (`503` antes de leer el cuerpo); quien lo hace caer 3 veces en 10 minutos
  espera 10 minutos (`429`); `before` viejo, `409` antes de leer; 1.000 imágenes por minuto por persona
  al servirlas. El disco queda acotado: una foto por producto, de 70 KB como mucho, y las que no usa
  nadie se borran a la hora; con menos de 2 GB libres (el disco es el de la base) no se acepta
  ninguna (`507`, «No hay lugar para más fotos: avisale al administrador»).
- **Lo que tarda:** achicarla puede llevar segundos; antes de guardar se mira otra vez que la sesión
  siga abierta y que la persona tenga el permiso.
- **La auditoría** dice quién, qué pasó y las huellas, sin la imagen; los rechazos de la imagen, y el
  registro, las caídas del proceso.
- **Dependencias:** sharp 0.35.6 o más nueva y sus binarios de libvips, con su suma en el lockfile,
  sin guiones de instalación; se actualizan apenas sale un aviso (ADR-016).
- **Secretos:** ninguno nuevo; el contenedor no recibe ninguno.

## 9. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Catálogo»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

Se miden con `pnpm perf`.

- **Achicar una foto de 12 MP:** menos de 1 s en la máquina del servidor. Medido acá
  (`photo.perf.ts`, el proceso de verdad): una JPEG de 4.000 × 3.000, 433 ms y 107 MB de memoria como
  máximo. La peor PNG permitida, menos de 5 s y dentro del tope de memoria del proceso (400 MB): la
  PNG de 16 bits RGBA de 7.071 × 7.071 (50 MP), 1.895 ms y 247 MB. Entra: no hace falta bajar
  `limitInputPixels`.
- **Subir:** la foto se achica en el dispositivo a 1.600 px con `platform/images/shrink.ts` antes de subirla,
  como en `tickets` y `purchases` (unos 400 KB en lugar de 3 a 6 MB): menos de 1 s por el Wi-Fi del local,
  con su avance; el servidor sigue controlando el tipo y armando sus WebP. Lo mismo la foto pedida al
  celular ([catalog-photo-request.md](catalog-photo-request.md)).
- **La lista:** la página no suma consultas (la foto va en la misma); cada miniatura, un pedido
  sin consultas, de 6 a 9 KB; una página de 50, unos 400 KB la primera vez y nada al volver a verla.
- **La ficha:** una imagen de 60 KB como mucho, pedida cuando la ficha se queda quieta 150 ms, como el
  resto de la ficha (con ↓ apretada no se piden fotos una tras otra).
- **El disco:** unos 70 KB por producto con foto como mucho; con 3.500, unos 230 MB, y con 20.000,
  unos 1,4 GB.
- **La memoria de la aplicación:** 400 miniaturas y 20 grandes, menos de 7 MB (las grandes son las del
  servidor, de 60 KB como mucho; el archivo elegido no se guarda).
- **La versión del producto** (§ 2) se suma a cada cambio de un producto: recalcular los 100.000 por
  el redondeo pasa de 1,2 s a 1,7 a 1,8 s, dentro de los 5 s; aplicar una lista de 10.000 y
  recalcular 10.000 costos cambian menos que lo que varía de una medición a otra (`pnpm perf`).
- Las pruebas cuentan las consultas de las rutas nuevas, de la página y de la ficha.

## 10. Lo que queda por mirar en el celular del local

- **La cámara de Android con poca memoria:** con `capture`, el navegador abre la cámara como otra
  aplicación, y Android puede cerrar la pestaña; al volver, la página se recarga y la foto se pierde.
  No se puede probar acá: Carlos lo mira al probar el módulo (paso 8).
- **Que el navegador gire la foto que se muestra antes de subirla** según su EXIF (los de hoy lo
  hacen en un `<img>`).

## 11. Escenarios y pruebas

| Escenarios | Prueba |
|---|---|
| E56, E57, E58 | Las rutas: subir guarda y pone la foto; `choose` con la de antes («Deshacer») y con `null` («Quitar»); la ficha con «Deshacer», y pasados los 5 s, sin cómo volver; la limpieza borra la de antes pasada la hora desde que dejó de usarse, y no antes, aunque se haya guardado hace un año |
| E59 | El modelo: un `paste` con una imagen sube, también con texto copiado junto y el cursor en la búsqueda; uno con solo texto no hace nada; soltar un archivo sube |
| E60, E61 | El control en el modelo (no sube) y el servidor (`413` antes de leer y mientras llega, `photo-heic`, `photo-unreadable` con un texto o un PDF llamados `.jpg`); 06 · E60 con el tope en 10 MB, y E61 con los rangos |
| E62 | El proceso de verdad con una JPEG de costado con ubicación en EXIF y en XMP: sale derecha, y las dos salidas sin `exif`, `xmp`, `iptc` ni `icc` |
| E63 | La ruta sin el permiso: `403` sin leer el cuerpo, nada cambia, queda rechazado; la ficha sin acciones |
| E64 | `search` con `noPhoto` y `noPrice` juntos, y la cuenta por marca que no cambia con los filtros; «Dados de baja» con `noPhoto` y su cuenta |
| E65 | El modelo con la subida cortada: dice el error y la ficha sigue con la de antes |
| E66 | El modelo en el ancho del celular: volver a la lista y abrir otro mientras sube; la respuesta pone al día el renglón del primero y el aviso dice su nombre |
| E67 | La ruta con un `before` viejo: `409` antes de leer el cuerpo, y en la transacción si cambió mientras se achicaba |
| E68 | El modelo con dos espejos conectados (como las pruebas del espejo): el cambio en uno se ve en el otro, que pide la imagen; un renglón que llega con una versión que no es más nueva no pisa el que se ve. En el servidor, la versión sube con la foto, con «Deshacer» y con una lista aplicada, que deja la foto como estaba (R8.1) |
| E69 | La auditoría de las tres acciones, con las huellas guardadas y sin mostrarlas; su texto |
| E70 | «Foto» en «Otras cosas» de la ficha; la foto agrandada con Esc, con «atrás» y espejada (Enter sobre la foto es apretar su botón: lo cubre tocarla) |
| R8.10 | La ruta cambia la foto de un dado de baja |
| Seguridad | Subir como foto de B los bytes exactos de la grande y de la miniatura de A: las de A siguen; el temporal no queda en el disco, y al arrancar se vacía; la foto de antes de un producto viejo sigue para «Deshacer» con la limpieza corriendo enseguida; el proceso arranca sin variables de entorno; una SVG, una TIFF, una GIF y una AVIF con los primeros bytes de una PNG: `photo-unreadable` sin pasar por su lector; una imagen de 60.000 × 60.000 no se abre; el proceso que tarda o se pasa de memoria se termina y el siguiente anda; con la cola llena, `503` sin leer el cuerpo; una segunda subida a la vez de la misma persona, `429`; una recepción que gotea se corta a los 180 s; una ruta JSON del catálogo sigue con el tope de 64 KB; una huella que no es hexadecimal o que no está (`404`, `photo-gone`); `choose` con una miniatura, `photo-gone`; lo servido es WebP con `nosniff` y `same-origin` aunque lo subido fuera PNG; una foto que usa otro producto no se borra; `products.photo-rejected` una vez por ventana |
| R8.9 | Sin conexión, las acciones apagadas y la foto que ya se vio sigue a la vista; una que no llegó se vuelve a pedir al volver la conexión |
| Consultas | Subir una foto, 10; quitarla o «Deshacer», 7 |
| Capturas | La ficha con foto y sin foto, en la computadora y en el celular; la lista con miniaturas y con «Sin foto»; la foto agrandada; subiendo, con su avance; el panel de las fotos en Administración |

La cobertura de `process.ts` (la entrada del proceso, de pocas líneas) la da la prueba con el proceso
de verdad; la lógica está en `job.ts`, que se prueba en el mismo proceso, como los lectores de las
listas. Las de punta a punta (subir una foto de verdad, pasando por Caddy), si hacen falta, se le
justifican a Carlos antes de escribirlas.

## 12. Tareas

1. **Código común:** el grupo de procesos en `platform/workers/` (las listas lo usan desde ahí);
   `platform/images/` del servidor (ADR-023); `receive` en `platform/storage/`, y `receive` y `under`
   en `FileStore`; los caminos de subida con parámetros en `http.ts`; `photo` y `noPhoto` en
   `src/shared/search/`; `useImage` y `fetchFile` con `inline` en la aplicación.
2. **El servidor:** la migración, las tres rutas, el cambio de foto, la página y la ficha con la foto,
   «Sin foto» con «Dados de baja», la limpieza, vaciar el temporal al arrancar, la auditoría, los
   ajustes de 06 · R12, Caddy. Depende de 1.
3. **La aplicación:** el contrato, `photo.ts`, `uploads.ts`, `use-photo.ts`, `use-paste.ts`,
   `use-enlarged.ts`, el filtro y la cuenta, las miniaturas, el teclado, el panel de Administración y
   las vistas. Depende de 1 y 2.
4. Las capturas, los documentos (la arquitectura, el glosario, este diseño) y las revisiones (paso 7).

## 13. Lo que decidió Carlos

1. **Las imágenes las pide cada dispositivo,** también por la conexión directa: la excepción de las
   fotos en 03 · R6.2 y 07 · R8.9, anotada en `mobile-data.md` (unos 15 MB por cada 100 productos
   recorridos en espejo en el celular). Espejarlas habría ahorrado eso con unos 2 días más de código.
2. **Al pegar, la imagen gana:** con el cursor en la búsqueda y texto e imagen copiados juntos, se
   pega como foto (R8.11). El riesgo de cambiar la foto sin querer queda cubierto por «Deshacer».
3. **Las fotos se achican en un contenedor aparte,** sin red ni claves (ADR-023).
4. **El tope del archivo es un ajuste de Administración,** de 1 a 30 MB (06 · R12); el tamaño en que
   se guarda lo fija el sistema: 800 px y 60 KB como mucho, y la miniatura de 192.
5. **Con menos de 2 GB libres no se aceptan fotos,** y quien hace caer el proceso 3 veces en 10
   minutos espera 10 minutos.
6. **Los números de arriba cuentan como hoy,** todo el catálogo o la marca, sin los filtros (R8.7).

## 14. Lo que cambia con la 1.5 y la etapa c

- **Las vistas pasan a la 1.5** ([ADR-026](../adr/ADR-026-view-v15.md)): `Photo.tsx` a
  `views/v15/catalog/`, con el kit; los modelos no cambian.
- **Buscar con una foto** (07 · R15, [catalog-c.md](catalog-c.md), § 4) usa el proceso de las imágenes de
  § 4 con un trabajo más: `search-copy`, una sola salida WebP de 1.024 píxeles sin datos del archivo, que
  se devuelve en memoria y no se guarda en el almacén. Mismos topes y misma cola.
- **Unir:** la foto del que se descarta se borra con su producto (07 · R12.2), como al borrar una foto.

### Las tareas que suma

En la entrega que pasa el catálogo a la 1.5 (E1b), cada una con sus pruebas primero:

5. **La vista 1.5** de la foto (`views/v15/catalog/`, con el kit), con sus capturas en claro y oscuro, en el
   celular y la computadora. Depende del marco ([frame.md](frame.md), tarea 7).
6. **La foto se guarda en el navegador** (revisión de performance, F5): `GET /api/catalog/photos/:sha` sale con
   `Cache-Control: private, max-age=31536000, immutable` en vez del `no-store` de `/api` (la foto se nombra por
   su huella y nunca cambia; sigue pidiendo la sesión), y `useImage` la pide con `fetch` normal. Pruebas: la
   cabecera de la ruta; sin sesión sigue dando `401`; la segunda vez no viaja. Depende de 2.
7. **La foto se achica antes de subir** (revisión de performance, M10): a 1.600 px en el dispositivo con
   `platform/images/shrink.ts`, como `tickets` y `purchases`, también la que manda el celular vinculado
   ([catalog-photo-request.md](catalog-photo-request.md)); el servidor sigue mirando el tipo y armando sus
   WebP. Pruebas: una foto de 4.000 px sube de 1.600; una que ya es chica no se agranda. Depende de 3.
