# Revisión de seguridad del diseño · 07 · Catálogo (`catalog`), parte b2a: la foto del producto

## Paso 4: el diseño

Se revisó [catalog-photo.md](catalog-photo.md) y [ADR-023](../adr/ADR-023-product-photos.md) contra la
constitución, las reglas de [07](../../chapters/07-catalog/rules.md) (R8.1 a R8.11, E56 a E70, y R4.2,
R4.3, R5.1) y la arquitectura. Del código en el que el diseño se apoya se leyó:
`src/server/platform/http.ts` (el camino de subida), `src/server/platform/storage/files.ts`,
`src/server/modules/price-lists/routes/upload.ts`, `routes/lists.ts`, `files/cleanup.ts` y
`reading/pool.ts` y `process.ts` (el proceso lector, el modelo más cercano al de las fotos),
`src/server/modules/catalog/routes/changes.ts` y `settings.ts`, `src/app/platform/server/upload.ts`,
`deploy/Caddyfile`, `deploy/compose.yml` y `deploy/server.Dockerfile`. De sharp se consultaron sus avisos
de seguridad y su documentación (ver «Fuentes»).

Gravedad:

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar datos personales.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**Un punto frena** (1): tal como está escrito, el original se recibe en el mismo almacén por contenido
que las fotos guardadas y «se borra en un `finally`». Si los bytes del original son los de una WebP que
ya está guardada (la de otro producto, bajada desde la ficha y subida a otro), ese borrado se lleva el
archivo de la otra foto: el otro producto queda con su foto rota para siempre, sin auditoría ni
«Deshacer». Es fácil de provocar a propósito y probable sin querer.

Lo demás está bien encaminado: el permiso y el producto se miran antes de leer el cuerpo, el origen y
`application/octet-stream` frenan los pedidos desde otros sitios, lo que se sirve es siempre una WebP
nueva con `nosniff` y `default-src 'none'`, las huellas se validan con su forma antes de tocar el disco
y la imagen se abre en otro proceso con tope de píxeles y de tiempo. Pero el aislamiento promete más de
lo que da (punto 3): el proceso de las fotos corre con el mismo usuario, en el mismo contenedor y con el
mismo tope de memoria que el servidor; protege la disponibilidad de un cuelgue, no los secretos ni los
datos de una falla de libvips. Y la limpieza de las fotos sin producto mira la fecha equivocada (punto 2):
puede borrar la foto de antes dentro de los 5 s del «Deshacer».

| # | Punto | Gravedad |
|---|---|---|
| 1 | El original comparte el almacén por contenido con las fotos: borrarlo borra la foto de otro producto | **Frena** |
| 2 | La limpieza mira `stored_at`, no desde cuándo la foto no se usa; y su carrera con una subida | Mejora (importante) |
| 3 | El proceso de las fotos: sin entorno vacío, sin tope de memoria propio, mismo usuario y contenedor | Mejora (importante) |
| 4 | Los decodificadores de libvips: una lista de los permitidos y una versión mínima de sharp | Mejora (importante) |
| 5 | Pegar: la imagen gana sobre el texto; una página puede poner una imagen en el portapapeles | Mejora (importante) |
| 6 | El camino de subida con `:id`: `http.ts`, Caddy y el Dockerfile no lo dejan pasar como dice § 7 | Mejora |
| 7 | Abuso: recepción sin plazo total, sin tope de subidas a la vez, la cola y `before` mirados tarde | Mejora |
| 8 | La memoria de una PNG de 50 MP dentro del tope de 1 GB del contenedor | Mejora |
| 9 | La auditoría: sin la huella, y sin los rechazos ni las caídas del proceso | Mejora |
| 10 | Servir la foto: archivo que falta, límite de pedidos, lo que devuelve el proceso | Mejora (menor) |
| 11 | `choose`: cualquier huella guardada durante una hora, y la regla dice «no se recupera» | Mejora (menor) |
| 12 | Datos personales: el original con la ubicación tras un corte, y la prueba de E62 | Mejora (menor) |
| 13 | Faltan pruebas que intenten algunos ataques | Mejora |

Sin hallazgos en: entrar sin permiso (la ruta pasa por `sessions.require`, el permiso
`catalog.products` y el límite antes de leer el cuerpo, como las listas), ver lo ajeno (las fotos son
del negocio y R8.6 las deja ver con la sesión; una huella de 256 bits no se adivina), pedidos desde otro
sitio (el `POST` exige el origen exacto y un `Content-Type` que obliga a una consulta previa que el
servidor no autoriza; el `GET` exige las cabeceras de la aplicación, que otro sitio no puede mandar sin
CORS), XSS por la imagen (se sirve WebP re-armada, como `blob:` en un `<img>`; `img-src` ya admite
`blob:`), meter la página en otra (Caddy ya manda `frame-ancestors 'none'`), sin conexión (R8.9: no se
sube nada; no hay nada que el servidor tenga que creerle al dispositivo) y secretos (ninguno nuevo; la
variable `PHOTOS_PATH` va en el compose, como `FILES_PATH`, bien).

## Los puntos

### 1. El original comparte el almacén por contenido con las fotos — Frena

**Dónde:** § 2, «Los archivos» («Los originales se reciben en su `tmp/` y se borran al terminar»); § 3,
«El orden al subir» («recibir al `tmp/` contando los bytes … El original se borra en un `finally`»);
`src/server/platform/storage/files.ts`, `save` (líneas 59 a 76) y
`src/server/modules/price-lists/routes/upload.ts`, `receive`.

El camino que el diseño nombra para recibir («como las listas») es `FileStore.save`, que escribe en
`tmp/<uuid>` y al terminar **lo renombra a `<dir>/<sha256 del contenido>`**, el mismo lugar y el mismo
nombre que usan las dos WebP guardadas (`diskFiles(PHOTOS_PATH)`). Las listas se cuidan de esto:
`receive` solo borra si `used(sha)` dice que ninguna otra lista lo tiene. El diseño de la foto dice «el
original se borra en un `finally`», sin esa condición.

El ataque, paso a paso (o el descuido, que es lo mismo):

1. Alguien con «Cambiar los datos de un producto» abre la ficha de «Martillo», que tiene foto. La
   aplicación la muestra como `blob:`; con el botón derecho, «Guardar imagen como…», el navegador guarda
   **exactamente** los bytes de la WebP grande, cuyo nombre en el servidor es su SHA-256, `X`. (También
   la puede bajar con `GET /api/catalog/photos/X`.)
2. Elige «Martillo grande» y sube ese archivo como su foto («es el mismo martillo»). WebP es un formato
   aceptado.
3. El servidor lo recibe con `save`: `rename(tmp/…, <dir>/X)` pisa la foto de «Martillo» con el mismo
   contenido (todavía no pasa nada).
4. El proceso lo achica y arma una WebP nueva, `Y` (al volver a comprimir, otros bytes), que se guarda y
   queda en «Martillo grande».
5. El `finally` borra el original: `remove(X)`. **Se borra el archivo de la foto de «Martillo»**, que
   sigue teniendo su fila en `product_photos` y su `products.photo = X`.
6. Desde ahí, la ficha de «Martillo» pide `X` y el servidor no tiene el archivo: la foto queda rota en
   todos los dispositivos, para siempre, sin que nadie la haya cambiado. No queda nada en Quién hizo qué
   (el cambio auditado fue el de «Martillo grande») y no hay «Deshacer». Con la miniatura (`thumb`) pasa
   lo mismo: subir la miniatura bajada borra la de la lista.

Lo mismo pasa si los bytes del original coinciden con cualquier archivo del almacén. Aunque se copiara el
`used` de las listas, tendría que mirar las dos columnas (`sha256` y `thumb_sha256`), y quedaría la
carrera con una subida que todavía no creó su fila.

**Qué cambiar en el diseño:** que el original **nunca** entre en el espacio de nombres por contenido.
Dos maneras, de menos a más trabajo:

- Un método de recepción aparte en la plataforma, por ejemplo `FileStore.receiveTemporary(chunks, max)`
  que deja el archivo en `tmp/<uuid>` con su tamaño y devuelve ese camino (sin `rename`), y un `discard`
  que solo borra dentro de `tmp/`. El `finally` borra ese camino, nunca una huella. Unas 20 líneas y su
  prueba.
- O un almacén separado para lo que llega (`/data/photos-incoming`, otro `diskFiles`), con la misma
  regla.

Y sumar la prueba: «subir como foto de B los bytes exactos de la grande y de la miniatura de A deja
intactas las de A» (§ 11, «Seguridad»). Costo: medio día.

### 2. La limpieza mira `stored_at`, y su carrera con una subida — Mejora (importante)

**Dónde:** § 2 (`stored_at`, «Para no borrar una que «Deshacer» puede usar todavía»); § 3, «Las fotos
sin producto se borran solas»; la tabla de la API («guardar la foto (1, `on conflict do nothing`)»).

`stored_at` dice cuándo se guardó la foto por primera vez, no desde cuándo nadie la usa. Con «borrar las
que ningún producto usa y que tienen más de una hora»:

1. «Martillo» tiene su foto `P` desde hace un año (`stored_at` de hace un año).
2. Alguien le pone otra foto, `Q`. `P` queda sin producto, con un `stored_at` de hace un año.
3. Si el trabajo de cada hora corre en los 5 s siguientes, `P` cumple las dos condiciones y se borra:
   «Deshacer» contesta `photo-gone` y la foto de antes se perdió (contra R8.2 y E57). Con «Quitar la
   foto», igual. Es poco probable en cada cambio (5 s de cada hora), pero pasa sin que nadie lo busque.

Además, `on conflict do nothing` no renueva la fecha cuando se vuelve a subir el mismo contenido, y el
orden «guardar los archivos → la fila → el cambio» contra «borrar las filas → sus archivos» deja una
carrera: la limpieza borra la fila vieja de `X` (sin producto) → la subida inserta otra vez la fila `X` y
hace el cambio → la limpieza borra los archivos de `X` → el producto queda con una fila sin archivos.

**Qué cambiar en el diseño:**

- Una columna `unused_since timestamptz` (nula mientras algún producto la usa) que el cambio pone en la
  misma transacción a la foto que deja (si ningún otro producto la usa) y vuelve a nula a la que elige;
  la limpieza borra las que tienen `unused_since` de más de una hora. O, más simple, que el cambio haga
  `update product_photos set stored_at = now()` de la foto que deja. Una consulta más por cambio.
- La subida, **primero** la fila (`on conflict (sha256) do update set stored_at = now()`) y **después**
  los archivos; la limpieza, en una sentencia `delete … where … returning sha256, thumb_sha256` y recién
  con lo devuelto borra los archivos. Así una fila que alguien acaba de tocar no se borra, y un archivo
  sin fila más nuevo que una hora no se toca (`list()` ya lo respeta).
- La prueba: «la de antes de un producto de hace un año sigue estando para “Deshacer” aunque la
  limpieza corra enseguida». Costo: medio día.

### 3. El proceso de las fotos promete más aislamiento del que da — Mejora (importante)

**Dónde:** ADR-023, «Decisión» y la tabla («En otro proceso, una falla … tira ese proceso y no el
servidor»); § 4, `images.ts`; `deploy/compose.yml` (`mem_limit: 1g`).

Lo que el diseño no dice, y el proceso lector de las listas sí hace (`reading/pool.ts`, `process.ts`):

- **`env: {}` al arrancarlo.** Con `fork` sin `env`, el hijo hereda todo el `.env`: la clave de la base y
  los demás secretos del servidor. Una imagen armada contra un decodificador (libjpeg-turbo, libspng,
  libwebp: el caso de CVE-2023-4863, una WebP que se explotó en la calle) que logre ejecutar código en el
  hijo los tiene a mano.
- **`oom_score_adj = 1000` y un tope de RSS.** El hijo vive en el mismo grupo de memoria que el
  servidor (`mem_limit: 1g`). Si una imagen lo infla, el kernel mata al proceso con más puntaje: sin el
  ajuste puede ser el servidor, con las ventas (justo lo que el ADR dice evitar). Con los dos lectores de
  listas ya en `1000`, hoy el elegido sería un lector de listas, que no tiene la culpa.
- **`serialization: 'advanced'`.** Con la de omisión (JSON), cada `Buffer` de 150 KB viaja como un
  arreglo de números de unos 600 KB.

Y aunque se hagan las tres cosas, el hijo sigue siendo el usuario `node` del mismo contenedor: puede
leer y escribir `/data/audit`, `/data/files` y `/data/photos`, abrir conexiones a la base por la red
interna y, en Linux, leer `/proc/<pid del servidor>/environ` de un proceso del mismo usuario (no lo
comprobé en la máquina). El modelo de permisos de Node (`--permission`) no sirve: no limita el código
nativo de un `--allow-addons`. Para llegar a esto hace falta una falla de ejecución de código en libvips
o sus bibliotecas: sharp publicó tres avisos altos en 2026 (punto 4), y la imagen la puede elegir alguien
de afuera (la página del fabricante, punto 5).

**Qué cambiar en el diseño:**

- En `images.ts`, como el lector: `env: {}`, `serialization: 'advanced'`, `stdio` sin entrada; en el
  hijo, `oom_score_adj = 1000` y un tope de RSS mirado cada 100 ms (sharp trabaja fuera del hilo de
  JavaScript, así que el temporizador corre), con su número en `settings`. Costo: una hora; es copiar.
- Decirlo en el ADR tal cual: el proceso aparte protege la disponibilidad; contra una falla de ejecución
  de código protegen tener sharp al día (punto 4) y la lista de decodificadores.
- Si Carlos quiere cerrar el resto: un contenedor `images` aparte en el compose, sin `.env`, sin red
  (`network_mode: none`), `read_only`, `cap_drop: [ALL]`, `pids_limit` y su propio `mem_limit`
  (512 MB), que lee y escribe por un volumen compartido solo de entrada y salida y recibe los pedidos por
  un socket Unix en ese volumen. Costo: uno o dos días y un servicio más que desplegar; serviría también
  para la factura (11) y el ticket (12).

### 4. Los decodificadores de libvips y la versión de sharp — Mejora (importante)

**Dónde:** ADR-023 («Lo que mira antes de abrirla»); § 4, `worker.ts`; § 8, «Dependencias».

El sharp ya armado trae libvips con muchos más decodificadores que los tres que se aceptan: GIF, TIFF,
el formato propio de libvips, SVG (librsvg), HEIF y AVIF (libheif), entre otros. En 2026, los avisos de
sharp fueron justamente por esos: GHSA-f88m-g3jw-g9cj (GIF, TIFF y VIPS; corregido en 0.35.0),
GHSA-rgj7-g3m4-5g8c (libheif, desbordamiento de memoria con posible ejecución de código; 0.35.4) y
GHSA-wq5f-xc86-pv6w (librsvg; 0.35.5). La versión de hoy es la 0.35.6 (2026-11-28).

El diseño los deja afuera mirando los primeros bytes y comparando con `metadata().format`. Está bien,
pero `metadata()` **ya corre el decodificador que libvips eligió**: la comparación llega después de que
el código atacado se ejecutó. No pude armar un archivo que empiece como JPEG, PNG o WebP y que libvips
mande a otro decodificador, así que no lo doy como ataque; pero sharp tiene la forma de hacerlo
estructural y cuesta dos líneas.

**Qué cambiar en el diseño:**

- En `worker.ts`, al arrancar y antes de abrir nada:
  `sharp.block({ operation: ['VipsForeignLoad'] })` y
  `sharp.unblock({ operation: ['VipsForeignLoadJpegFile', 'VipsForeignLoadPngFile', 'VipsForeignLoadWebpFile'] })`
  (la lista permitida que muestra la documentación de sharp). Con eso, HEIC, AVIF, SVG, GIF y TIFF no
  llegan a su código aunque la cabecera mienta. Una prueba: una SVG o una TIFF con los primeros bytes de
  una PNG dan `photo-unreadable` sin abrirse.
- Fijar **sharp 0.35.6 o más nueva** en el ADR, con la razón (los tres avisos), y que `pnpm audit
  --prod` frene una alta (ya lo hace ADR-016).
- `failOn: 'error'` es **más permisivo** que el de omisión de sharp (`'warning'`): acepta archivos con
  advertencias del decodificador. Si se eligió para no rechazar fotos de celular algo rotas, dejarlo
  escrito; si no, usar el de omisión.
- Decir explícito `pages: 1` (solo el primer cuadro) y que no se usa `unlimited: true` (sharp limita por
  omisión los bloques de texto de las PNG, que son una bomba de descompresión dentro de los datos del
  archivo).

### 5. Pegar: la imagen gana sobre el texto — Mejora (importante)

**Dónde:** § 5, `product/use-paste.ts` («si lo pegado trae una imagen (`clipboardData.files`), la sube y
evita que se pegue como texto»); R8.11 («un texto copiado se pega como siempre, donde está el cursor»).

El portapapeles trae muchas veces texto **e** imagen juntos, y el diseño elige la imagen:

1. Una página cualquiera (la de un proveedor, o una armada para esto) tiene un botón «Copiar código»
   que, con el toque, hace `navigator.clipboard.write([new ClipboardItem({ 'text/plain': …,
   'image/png': … })])`: el texto que la persona quiere y una imagen elegida por la página.
2. La persona, en Ferrebress con «Martillo» elegido y el cursor en la búsqueda, aprieta Ctrl + V para
   buscar ese código.
3. `use-paste.ts` ve una imagen en `clipboardData.files`, la sube como foto de «Martillo» y no pega el
   texto. Desde afuera, sin cuenta, la página cambió la foto de un producto (hay «Deshacer» 5 s, si la
   persona se da cuenta) y además logró que el servidor abra una imagen elegida por ella (punto 3).

Sin nadie malicioso pasa lo mismo: copiar celdas de una planilla (Excel o LibreOffice ponen también una
imagen de las celdas en el portapapeles) y pegarlas en la búsqueda le cambia la foto al producto elegido.
No lo comprobé en cada navegador.

**Qué cambiar en el diseño:** si el foco está en un campo de texto y lo pegado trae `text/plain` (o
`text/html`), se deja pegar el texto y no se sube nada; se sube solo si no hay texto o si el foco no está
en un campo que se escribe. Escenario y prueba en el modelo: «un pegado con texto e imagen en la
búsqueda pega el texto». Costo: una hora. Es un cambio de cómo se lee R8.11: conviene que Carlos lo vea.

### 6. El camino de subida con `:id` no pasa por donde § 7 dice — Mejora

**Dónde:** § 7 («`http.ts`: el camino de subida acepta también `POST /api/catalog/products/:id/photo`»;
«`server.Dockerfile`, nada»); `http.ts`, líneas 90 a 92; `deploy/Caddyfile`, `@upload` y `handle
/api/*`; `deploy/server.Dockerfile`, línea 26.

- `isUpload` compara `uploads.has(c.req.path)`: el camino real (`/api/catalog/products/<uuid>/photo`)
  nunca es igual al patrón con `:id`. Si se arregla con un prefijo (`startsWith('/api/catalog/products/')`)
  o un comodín amplio, **todas** las rutas JSON del catálogo pierden el tope de 64 KB y el control de
  `application/json`, y un `c.req.json()` puede leer un cuerpo enorme en memoria. Tiene que ser el método
  `POST` y una expresión anclada con el UUID: `^/api/catalog/products/[0-9a-f-]{36}/photo$`.
- Caddy corta en 64 KB todo `/api/*` salvo `/api/price-lists/lists`. Hace falta un `@photoUpload` con
  `method POST` y `path_regexp ^/api/catalog/products/[0-9a-fA-F-]{36}/photo$` y `request_body max_size
  21MB`, sin agrandar el de `/api/*`.
- El Dockerfile crea y le da al usuario `node` solo `/data/audit` y `/data/files`: un volumen nuevo en
  `/data/photos` se monta del dueño `root` y el servidor no puede escribir. Hay que sumarlo al `mkdir` y
  al `chown` (no resolverlo con permisos abiertos ni corriendo como `root`).

Una prueba de `http.ts`: el `PATCH` o `POST` JSON de `/api/catalog/products/:id/unit` sigue rechazando
más de 64 KB con el camino de la foto registrado. Costo: una hora.

### 7. Abuso del disco y del proceso — Mejora

**Dónde:** § 3 (el orden al subir), § 8 («Abuso»), `routes/upload.ts` (solo un plazo sin datos).

Alguien con el permiso (o con su sesión robada):

1. **Recepciones colgadas.** La recepción solo se corta por 30 s sin datos; no tiene un plazo total.
   Manda 19,9 MB y después un byte cada 25 s: la subida queda abierta para siempre, y el temporal
   renueva su fecha con cada escritura, así que el barrido de `tmp/` de más de una hora tampoco lo borra.
   Con 20 por minuto, en una hora son 1.200 subidas abiertas y unos 24 GB en el disco de la máquina, el
   mismo de PostgreSQL: se cae todo.
2. **Fotos sin producto a pedido.** `before` se compara al final, después de achicar y guardar: con un
   `before` falso a propósito, cada pedido gasta CPU, guarda dos WebP y contesta `409`. Poco disco
   (170 KB cada una, se borran a la hora), pero gasta el proceso.
3. **La cola llena para todos.** El `503` se decide después de recibir los 20 MB, y la cola es común:
   una persona con imágenes que tardan los 15 s llena el proceso y las demás reciben `photos-busy`.
4. **El tope del almacén.** No hay uno: 20 por minuto a productos distintos son unos 5 GB por día de
   fotos en uso, que la limpieza no borra.

**Qué cambiar en el diseño:**

- Un plazo total de recepción (por ejemplo 120 s para 20 MB, holgado para el Wi-Fi del local; el móvil
  lento queda al borde: medirlo), y una sola subida de foto a la vez por persona en el servidor (R8.8 ya
  lo pide en la aplicación), con `429` a la segunda.
- Antes de leer el cuerpo: comparar `before` con la de ahora en la consulta que ya mira que el producto
  exista (`409` sin leer nada; la comparación final en la transacción sigue) y mirar la cola (`503` sin
  leer nada).
- En la cola, como mucho un trabajo esperando por persona.
- Un tope del almacén de fotos (la suma de `bytes`, con su número en `settings`) que rechaza subir con
  un error claro, o al menos un aviso en el registro al pasar un umbral. Costo: medio día entre todo.

(El plazo total y el tope de subidas a la vez también le faltan a las listas; queda para su capítulo.)

### 8. La memoria de una PNG de 50 MP — Mejora

**Dónde:** § 9 («El proceso: … menos de 300 MB con la foto más grande permitida»); ADR-023
(`limitInputPixels: 50_000_000`); `compose.yml` (`mem_limit: 1g`).

Una PNG no se abre achicada como una JPEG. 50 MP en RGBA de 16 bits son 400 MB sin comprimir, y `rotate()`
según el EXIF (las PNG pueden traer `eXIf`) pide la imagen entera en memoria. Una PNG así de colores
lisos entra en 20 MB. Con los dos lectores de listas (hasta 384 MB cada uno) y el servidor en el mismo
gigabyte, una foto armada así puede hacer saltar el tope del contenedor (punto 3). No lo medí.

**Qué cambiar en el diseño:** medir la peor (PNG 16 bits RGBA con orientación 6 a 50 MP) y fijar el tope
de RSS del hijo con ese número; si no entra, bajar `limitInputPixels` para las PNG (las fotos de celular
son JPEG) o abrir con `sequentialRead` y girar después de achicar. Y que § 9 diga el número medido.

### 9. La auditoría — Mejora

**Dónde:** § 3, «La auditoría» («sin la huella ni la imagen»); § 8.

- **Sin la huella** no se puede saber después qué imagen se puso: si aparece una foto ofensiva o un
  archivo que hizo caer el proceso, Quién hizo qué dice quién «le cambió la foto» pero no cuál. La huella
  no es la imagen ni un dato personal; R5.1 pide «el valor de antes y el de después», y E69 no la
  prohíbe. Propongo guardar las dos huellas (antes y después) en el evento y no mostrarlas en el texto.
- **Los rechazos de la imagen** (`photo-format`, `photo-heic`, `photo-unreadable`) y **las caídas o
  vencimientos del proceso** no quedan en ningún lado. Una persona que prueba imágenes armadas contra
  libvips deja justo eso: varias ilegibles seguidas y un proceso muerto. Propongo anotar en Quién hizo qué
  `products.photo-rejected` (quién, qué producto, el motivo y la huella del original), una vez por
  ventana como los otros rechazos, y en el registro del servidor cada muerte del proceso con la huella.

Costo: una hora.

### 10. Servir la foto — Mejora (menor)

**Dónde:** § 3, `GET /api/catalog/photos/:sha`.

- Si la fila está y el archivo no (el punto 1 o el 2), un `createReadStream` que falla después de mandar
  el `200` corta la respuesta a medias. Mirar que el archivo exista antes de contestar, y `404` si no.
- La ruta no tiene límite de pedidos (§ 3 solo dice la sesión). Una página pide 50 miniaturas de una vez,
  así que el de 120 por minuto de las fichas no sirve; propongo uno propio por persona (por ejemplo, 1.000
  por minuto) para que un script con una sesión no lea el disco sin parar.
- Lo que devuelve el hijo se toma como cierto. Con el punto 3 sin contenedor aparte no cambia mucho, pero
  es barato mirar que cada salida empiece con `RIFF….WEBP`, pese menos de 1 MB y que `width` y `height`
  no pasen de 1280.
- Sumar `Cross-Origin-Resource-Policy: same-origin` a la respuesta: no cuesta nada y cubre si algún día
  el `GET` deja de pedir las cabeceras de la aplicación.

### 11. `choose` con cualquier huella guardada — Mejora (menor)

**Dónde:** § 3, `POST …/photo/choose`; R8.2 («Pasado eso, la foto de antes se borra y no se recupera»).

`choose` acepta cualquier huella que esté en `product_photos`, durante una hora después de que deja de
usarse (con el punto 2 arreglado). Con el permiso no da nada que no se pueda hacer subiendo la imagen, así
que no es un ataque; pero el servidor deja recuperar durante una hora lo que la regla dice que no se
recupera, y deja poner en un producto la foto de otro. Que el diseño lo diga como decisión (o que Carlos
ajuste la regla) y que `choose` busque solo por `sha256` (la grande), nunca por `thumb_sha256`.

### 12. Datos personales — Mejora (menor)

**Dónde:** § 2 y § 8; E62.

- El original, con la ubicación y el modelo del celular, queda en `tmp/` si el servidor se corta entre
  recibirlo y el `finally` (un reinicio, el tope de memoria). El barrido de `list()` lo borra después de
  una hora, y solo si corre la limpieza. Propongo vaciar `tmp/` del almacén de fotos al arrancar
  (nada de ahí sirve después de un reinicio).
- La prueba de E62 mira el EXIF. Los celulares también guardan la ubicación en XMP, y las PNG en
  bloques de texto: la prueba tiene que comprobar sobre las dos salidas que `metadata()` no trae `exif`,
  `xmp`, `iptc` ni `icc`, y armar la entrada con ubicación en EXIF y en XMP.

### 13. Pruebas que faltan en § 11 — Mejora

Además de las que el diseño ya nombra, que cada riesgo tenga la suya, que intente el ataque y falle:

- Subir como foto de B los bytes exactos de la grande y de la miniatura de A: las de A siguen (punto 1).
- La foto de antes de un producto viejo sigue para «Deshacer» con la limpieza corriendo enseguida
  (punto 2).
- El hijo arranca sin variables de entorno (`process.env` vacío) (punto 3).
- Una SVG, una TIFF y una AVIF con los primeros bytes cambiados por los de una PNG: `photo-unreadable`
  sin pasar por su decodificador (punto 4).
- Un pegado con texto e imagen con el foco en la búsqueda pega el texto (punto 5).
- Una ruta JSON del catálogo sigue con el tope de 64 KB (punto 6).
- Una recepción que gotea pasa el plazo total y se corta; una segunda subida a la vez de la misma persona
  da `429`; con la cola llena, `503` sin leer el cuerpo; con `before` viejo, `409` sin leer el cuerpo
  (punto 7).
- La salida de E62 sin `xmp` ni `icc` (punto 12).

## Dependencias

- **sharp** 0.35.6 (la última, 2026-11-28; un solo mantenedor, con procedencia de npm firmada en sharp y
  en sus binarios). Trae tres dependencias chicas (`@img/colour`, `detect-libc`, `semver`) y, por
  plataforma, dos paquetes opcionales con los binarios: `@img/sharp-linuxmusl-<arq>` (unos 330 KB) y
  `@img/sharp-libvips-linuxmusl-<arq>` (unos 19 MB sin comprimir, libvips con sus bibliotecas). No corre
  un script al instalarse, así que pnpm 10 no necesita permitirle uno.
- **Avisos de 2026:** los tres del punto 4, todos corregidos en 0.35.5 o antes. Las condiciones de
  ejecución de código que describen son para Linux con glibc y un Node armado como PIE; la imagen del
  servidor es Alpine (musl): no pude comprobar si ahí aplica, así que se toman como si aplicaran.
- **Las pruebas no usan el mismo binario** que la máquina, como dice el ADR («Las pruebas usan la
  misma»): en la computadora y en GitHub se baja el de glibc; en el contenedor, el de musl, que puede ser
  de otra arquitectura. Corregir la frase, y si Carlos quiere, correr las pruebas del proceso de las
  fotos una vez dentro de la imagen del servidor.
- La cadena de suministro: los binarios vienen del registro con su suma en el lockfile, bien. El
  Dockerfile instala pnpm 10.15.0; desde la 10.16 pnpm tiene `minimumReleaseAge`, que deja esperar unos
  días antes de aceptar una versión recién publicada (el modo de los robos de cuentas de npm de 2025).
  Es una decisión de todo el repositorio, no de este módulo.

## El despliegue

Lo que hay que sumar está en el punto 6 (Caddy, `http.ts` y el Dockerfile) y en el 3 (el tope de memoria
compartido). El volumen `photos` no tiene respaldo, como los demás volúmenes: si el disco se pierde, se
pierden las fotos. No es de seguridad, pero es un dato del negocio que se carga a mano: conviene decirlo
en el diseño.

## Fuentes

- [GHSA-f88m-g3jw-g9cj, sharp: libvips (GIF, TIFF, VIPS)](https://github.com/lovell/sharp/security/advisories/GHSA-f88m-g3jw-g9cj)
- [GHSA-rgj7-g3m4-5g8c, sharp: libheif](https://osv.dev/GHSA-rgj7-g3m4-5g8c)
- [GHSA-wq5f-xc86-pv6w, sharp: librsvg](https://osv.dev/GHSA-wq5f-xc86-pv6w)
- [sharp: `block` y `unblock`](https://sharp.pixelplumbing.com/api-utility)
- [Caddy: los comparadores de caminos](https://caddyserver.com/docs/caddyfile/matchers)
- [sharp en el registro de npm](https://registry.npmjs.org/sharp)
