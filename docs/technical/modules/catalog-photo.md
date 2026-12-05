# Diseño técnico · 07 · Catálogo (`catalog`), parte b2a: la foto del producto

Implementa la parte b2a del [capítulo 07](../../chapters/07-catalog/rules.md): R8.1 a R8.11, con sus
escenarios E56 a E70, y lo que trae en R3.4, R4.3 y R5.1. Las pantallas son las de
[07](../../chapters/07-catalog/screens.md). Lo de antes está en [catalog.md](catalog.md) (el
servidor), [catalog-app.md](catalog-app.md) (las pantallas) y [catalog-barcode.md](catalog-barcode.md)
(el código de barras). Cómo se achica la foto: [ADR-023](../adr/ADR-023-product-photos.md).

## 1. La idea técnica

- **La foto es un dato más del producto,** como el código de barras: se cambia con la misma
  transacción, el mismo choque (R1.5) y el mismo «Deshacer» (diseño de 07, § 3). Lo distinto es que el
  valor es un archivo: **en el producto se guarda solo la huella de la foto** (su SHA-256) y el archivo
  va al almacén, una vez por contenido, como los archivos de las listas (`platform/storage/files.ts`).
- **Subir y elegir son dos pasos del servidor en un pedido:** el archivo llega como flujo, con su tope;
  el proceso de las fotos lo achica (ADR-023); las dos WebP se guardan; y recién entonces, en la
  transacción del cambio, el producto pasa a tener esa foto. Si el cambio no se guarda (choque, lista
  aplicándose, sin permiso), la foto queda sin producto y se borra sola.
- **«Quitar» y «Deshacer» no suben nada:** eligen una foto que ya está guardada (o ninguna) por su
  huella. Por eso una foto sin producto no se borra enseguida: «Deshacer» la tiene que encontrar.
- **Las fotos se piden aparte, por su huella,** y la aplicación las tiene en memoria mientras está
  abierta: la misma huella es siempre la misma imagen, así que no se vuelve a pedir. No se guardan en
  el dispositivo, como nada de lo que trae el servidor.

## 2. Entidades

### `catalog.product_photos` (migración `005-photos`)

| Columna | Tipo | Para qué |
|---|---|---|
| `sha256` | `bytea primary key` | La huella de la foto grande (la de la ficha) |
| `thumb_sha256` | `bytea not null` | La huella de la miniatura (la de la lista) |
| `width`, `height` | `integer not null` | Los de la grande, para dejar su lugar antes de que llegue |
| `bytes` | `integer not null` | Lo que ocupan las dos, para saber cuánto ocupa todo |
| `stored_at` | `timestamptz not null default now()` | Para no borrar una que «Deshacer» puede usar todavía |

- **Índice:** `unique (thumb_sha256)`, para servir la miniatura por su huella.

### `catalog.products`

| Columna | Tipo | Para qué |
|---|---|---|
| `photo` | `bytea`, nulo, `references catalog.product_photos (sha256)` | La foto de ahora (R8.1); nula, sin foto |

- **Índice:** `create index on catalog.products (photo) where photo is not null`, para que la limpieza
  encuentre rápido si una foto la usa algún producto. La clave foránea impide borrar una que se usa.
- Dos productos pueden tener la misma foto (la misma imagen subida dos veces): se guarda una vez.

### Los archivos

Un almacén propio, `diskFiles(PHOTOS_PATH)` (`/data/photos`, otro volumen del compose), aparte del de
las listas, así la limpieza de cada uno no ve los del otro. Los originales se reciben en su `tmp/` y se
borran al terminar, salga bien o mal.

## 3. El servidor

### API

Las formas y los errores, en `src/shared/contracts/catalog.ts`.

| Ruta | Qué hace | Consultas |
|---|---|---|
| `POST /api/catalog/products/:id/photo?before=<huella o none>` | Nueva. El cuerpo es la imagen, cruda (`application/octet-stream`, el camino de subida de `http.ts`, como las listas). Con «Cambiar los datos de un producto» (R8.2) y su límite de subidas (§ 8). Mira el permiso y que el producto exista antes de leer el cuerpo. Recibe hasta 20 MB (`413 photo-too-big`), mira los primeros bytes (`400 photo-format`; HEIC, `400 photo-heic`), lo achica (`400 photo-unreadable`; ocupado, `503 photos-busy`), guarda las dos y hace el cambio con `before`. Contesta como los otros cambios: el renglón, `409 product-changed`, `409 list-applying`, `404` | 1 para ver el producto antes; guardar la foto (1, `on conflict do nothing`); el cambio: 3, como el código; más abrir y confirmar |
| `POST /api/catalog/products/:id/photo/choose` | Nueva. `{ before: huella \| null, value: huella \| null }`: `null` es «Quitar la foto»; una huella, «Deshacer» hacia la de antes. La huella tiene que estar en `product_photos` (`400 photo-gone`). Mismo permiso y mismas respuestas | 4: ver la foto, y el cambio |
| `GET /api/catalog/photos/:sha` | Nueva. La grande o la miniatura, por su huella (64 letras hexadecimales; otra cosa, `404`), solo si está en `product_photos`. Pide solo la sesión (R8.6). `image/webp`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'` y `no-store` como toda la API | 1, por la clave o por el índice de la miniatura |
| `GET /api/catalog/products/:id` | La ficha suma `photo: { sha, thumb, width, height } \| null` | Ninguna más: un `left join` por la clave |
| `GET /api/catalog/products` | Cada renglón suma `photo` (lo mismo). La página suma `noPhoto` (cuántos sin foto, con lo buscado y los filtros) y acepta `noPhoto=1`, que se combina con `brand`, `show=noPrice` y `show=discontinued` (R8.7) | Ninguna más |

- **La regla del cambio** se suma a `rules/changes.ts` como un `Change` más (`field: 'photo'`): choca
  si `before` no es la de ahora (comparada tal cual, con `null`), es `same` si no cambia, y escribe
  `{ kind: 'photo', photo }`. No lee el paso del redondeo: la foto no cambia el precio.
- **El orden al subir** (`routes/photo.ts`): permiso y límite → el producto existe (si no, `404` sin
  leer el cuerpo) → recibir al `tmp/` contando los bytes y cortando sin datos por 30 s, como las listas
  → los primeros bytes → el proceso de las fotos → guardar las dos WebP y su fila → el cambio. El
  original se borra en un `finally`.
- **La huella de `before` se compara al final,** en la transacción: lo que tarda en achicarse (menos
  de 1 s) no deja ganar a nadie una carrera. Si alguien la cambió mientras tanto, `409 product-changed`
  con la de ahora (E67).
- **Las fotos sin producto se borran solas:** un trabajo cada hora, como el de los archivos de las
  listas, borra las filas de `product_photos` que ningún producto usa y que tienen más de una hora,
  y después sus dos archivos. Una hora alcanza de sobra para «Deshacer» (5 s) y para un cambio que
  todavía no terminó su transacción. Los archivos del almacén sin fila, también (`list()` de
  `FileStore`).

### La búsqueda

`src/shared/search/`: cada producto del índice suma si tiene foto (`photo: boolean`), que pone al día
la cola de siempre (`ctx.changed`) al cambiarla. `Query` suma `noPhoto` y `Found` suma `noPhoto`,
contado como `noPrice`: con lo buscado y la marca, antes de filtrar por «Sin foto» o «Sin precio», así
los números de arriba no dependen del filtro elegido. «Sin foto» y «Sin precio» juntos dejan los que
cumplen las dos. Con «Dados de baja» se busca en la base, como hoy, y suma `photo is null`.

### La auditoría

`products.photo-changed` en `src/shared/audit-log/products.ts`: el producto y `change: 'added' |
'replaced' | 'removed'`, sin la huella ni la imagen (R5.1, E69). En Quién hizo qué: «Le puso la foto»,
«Le cambió la foto» y «Le quitó la foto».

## 4. El proceso de las fotos, `src/server/platform/images/`

Sin nada del negocio (ADR-020): recibe un camino y devuelve imágenes; sirve igual para la factura de
compra (11) y la captura de un ticket (12).

- `sniff.ts` (puro): los primeros 16 bytes dicen `jpeg`, `png`, `webp`, `heic` (las marcas `ftyp`
  `heic`, `heix`, `mif1`, `msf1`, `avif`) u `other`.
- `worker.ts`: el proceso hijo, con sharp (`concurrency(1)`, `cache(false)`). Por cada pedido: abre con
  `limitInputPixels: 50_000_000` y `failOn: 'error'`, mira que `metadata().format` sea el que dijeron
  los primeros bytes, y arma las salidas que le piden: `rotate()` (según el EXIF), `resize` y `webp`.
  No llama a `withMetadata`: las WebP salen sin datos del archivo (R8.5, E62).
- `images.ts`: arranca el proceso, le manda los pedidos de a uno por `process.send`, corta a los 15 s
  (lo mata y arranca otro) y contesta `busy` con más de 4 esperando. Las salidas vuelven como
  `Buffer`: la grande pesa unos 150 KB.
- **Los dos tamaños de una foto de producto** (en `catalog/settings.ts`): la grande, hasta 1280 px del
  lado más largo, sin agrandar, WebP calidad 78 (unos 120 a 180 KB); la miniatura, 192 × 192
  recortada al centro (`fit: 'cover'`), calidad 70 (unos 6 a 9 KB), que alcanza para un renglón de
  96 px en una pantalla de densidad doble.
- **En las pruebas** corre el proceso de verdad, con imágenes armadas por sharp en la misma prueba: una
  de costado con EXIF de ubicación (E62), una PNG, una WebP, una HEIC (solo su cabecera), un texto
  con nombre `.jpg` y una que dice medir 60.000 × 60.000.

## 5. La aplicación

### Las fotos en memoria, `platform/images/`

`useImage(path)` pide la imagen con las cabeceras de la API (`platform/server/api.ts`; un `<img>` no
las manda, y sin ellas el servidor rechaza el pedido), la convierte en una dirección `blob:` y la
guarda en un mapa en memoria, con su tope (400 miniaturas y 20 grandes; al pasarse, suelta la más
vieja y la revoca). Devuelve `{ url } | 'loading' | 'failed'`. Sin conexión, una que ya estaba se sigue
viendo; una que no, `failed` (la vista deja el lugar vacío). Sin nada del catálogo.

### El catálogo

| Archivo | Qué cambia |
|---|---|
| `api.ts`, `schemas.ts` | Las dos rutas de cambio, la foto en el renglón y en la ficha (huellas de 64 letras hexadecimales: otra cosa no entra), `noPhoto` en la página |
| `product/photo.ts` | Nuevo, sin tecnología: qué se ofrece según el permiso, el dispositivo y si tiene foto («Sacar la foto» o «Sacar otra foto», «Elegir de la galería», «Quitar la foto»; en la computadora, «Elegir un archivo» y que se puede arrastrar o pegar); el control antes de subir (tipo y tamaño, con los textos de R8.4, para no gastar datos en lo que el servidor va a rechazar); el texto de cada error del servidor; lo que dice mientras sube («Subiendo la foto… 40 %») |
| `product/use-photo.ts` | Nuevo: elegir, arrastrar o pegar → `upload` (`platform/server/upload.ts`, con su avance) con `before`; el renglón que vuelve va como cualquier cambio (`said.ts`, «Deshacer» con `choose` hacia la de antes). La subida queda atada al producto para el que se eligió (E66): si se elige otro, sigue, y su respuesta pone al día ese renglón, no la ficha que se ve. Una sola subida a la vez por ficha (R8.8) |
| `product/use-paste.ts` | Nuevo: con un producto elegido y el permiso, escucha `paste` en el documento; si lo pegado trae una imagen (`clipboardData.files`), la sube y evita que se pegue como texto; si no, no hace nada (R8.11) |
| `product/lines.ts` | La foto va primera en la ficha (R8.6, screens), con «Sin foto» |
| `products/lines.ts` | La miniatura de cada renglón (su huella), o el lugar vacío |
| `products/use-products.ts`, `pages.ts` | El filtro «Sin foto», espejado como `catalog.noPhoto` (`useMirrored`, un `boolean`), aparte de `catalog.show`, porque va con todos; la cuenta de arriba (`texts.ts`: «· 12 sin foto») |
| `product/use-enlarged.ts` | Nuevo: la foto a pantalla completa, espejada como `catalog.enlarged` (lo abierto encima se espeja, 03 · R6.2); Esc o «atrás» (`back-step.ts`) la cierra; elegir otro producto, también |
| `shortcuts/products.ts`, `keymap.ts` | Alt + O lleva al botón de la foto (R8.11) |

- **Lo que se espeja:** el filtro y la foto agrandada. La foto nueva llega al otro dispositivo como
  cualquier cambio de la ficha (diseño de 07a2: el otro ve el cambio en su ficha), con su huella; **la
  imagen la pide cada dispositivo al servidor** (§ 10, 1). El avance de una subida no se espeja: es de
  quien sube.
- **Sin conexión** (R8.9): las acciones de la foto se ven apagadas, como todo (R6.2), y pegar o
  arrastrar no hace nada.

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

`keymap.ts` suma Alt + O («Ir a la foto»). Enter sobre el botón lo aprieta, como cualquier botón.
Ctrl + V no es un atajo: es el `paste` del navegador, que llega igual con el cursor en la búsqueda.

## 7. Conexiones y lo que cambia en otros lugares

- **La plataforma del servidor** suma `images/` (ADR-023) y su variable `PHOTOS_PATH`; el compose, el
  volumen `photos` y la variable; `server.Dockerfile`, nada: sharp se instala con las dependencias.
- **La plataforma de la aplicación** suma `images/` (`useImage`).
- **`http.ts`:** el camino de subida acepta también `POST /api/catalog/products/:id/photo` (hoy solo el
  de las listas). Cada módulo dice sus caminos de subida en su `index.ts`, así `http.ts` no los nombra.
- **La auditoría** suma la acción y sus textos.
- **El glosario** ya tiene «Foto del producto» como `productPhoto`; suma «Miniatura» (`thumb`).
- **La arquitectura** anota el proceso de las fotos entre los servicios de la plataforma.
- Ninguna conexión en tiempo real nueva: la foto viaja como un dato más de la ficha.

## 8. Seguridad

- **Qué datos toca:** imágenes de productos. No son datos personales, salvo lo que el archivo trae
  escondido (la ubicación, el celular), que no se guarda (R8.5, E62).
- **Quién puede:** poner, cambiar o quitar una foto pide `catalog.products` en el servidor (E63), que
  lo rechaza con `403` antes de leer el cuerpo y lo anota como rechazado. Ver una foto pide la sesión.
- **Lo que entra de afuera:**
  - la imagen: se recibe con tope (20 MB, cortando mientras llega) y sin datos por 30 s se corta; se
    miran los primeros bytes; se abre en otro proceso, con tope de píxeles, de formato y de tiempo
    (ADR-023); **lo que se guarda y se sirve es siempre una WebP nueva**, nunca lo que llegó, así un
    archivo que es imagen y otra cosa a la vez no llega a ningún navegador;
  - las huellas (`before`, `value`, el camino de `GET`): 64 letras hexadecimales con `zod`; una huella
    que no está en `product_photos` no se elige ni se sirve, así no se pide un archivo cualquiera del
    disco ni se elige una foto que no existe;
  - lo pegado o arrastrado en la computadora: puede venir de cualquier página; pasa por el mismo
    camino que un archivo elegido.
- **Al servirla:** `image/webp` con `nosniff` y `default-src 'none'`; la aplicación la muestra como
  `blob:` en un `<img>`, nunca como página.
- **Abuso:** el límite de subidas por persona (20 por minuto) y el de cambios del catálogo; el
  proceso, de a una foto y con 4 esperando como mucho (`503`), así nadie llena la memoria. El disco
  queda acotado: una foto por producto, y las que no usa nadie se borran a la hora.
- **La auditoría** dice quién y qué pasó, sin la imagen.
- **Dependencias:** sharp y sus binarios de libvips, con su suma en el lockfile; se actualizan como
  las demás (ADR-016).
- **Secretos:** ninguno nuevo.

## 9. Metas de performance

- **Achicar una foto de 12 MP:** menos de 1 s en la máquina del servidor (sharp abre la JPEG ya
  achicada). Una PNG de 50 MP, menos de 5 s.
- **Subir:** una foto de celular de 3 a 6 MB, por el Wi-Fi del local, de 1 a 3 s, con su avance.
- **La lista:** las miniaturas, de 6 a 9 KB cada una; una página de 50, unos 400 KB la primera vez y
  nada al volver a verla. La página misma no suma consultas: la foto sale del `left join` que ya está.
- **La ficha:** una imagen de unos 150 KB, pedida cuando la ficha se queda quieta 150 ms, como el
  resto de la ficha (con ↓ apretada no se piden fotos una tras otra).
- **El disco:** unos 170 KB por producto con foto; con 20.000 fotos, unos 3,5 GB.
- **El proceso:** unos 60 MB quieto; menos de 300 MB con la foto más grande permitida.
- **La memoria de la aplicación:** 400 miniaturas y 20 grandes, menos de 7 MB.
- Las pruebas cuentan las consultas de las rutas nuevas, de la página y de la ficha.

## 10. Lo que Carlos tiene que decidir al aprobar

1. **Las imágenes no viajan por el espejo:** cada dispositivo pide la foto al servidor. 03 · R6.2 dice
   que por la conexión directa el otro no repite los pedidos; las imágenes serían la excepción, porque
   el espejo tiene un tope de 64 KB por valor y una página de miniaturas pesa unos 400 KB. El costo:
   el celular baja las miniaturas que ya bajó la computadora (por el Wi-Fi del local, casi siempre).
2. **Las fotos no se guardan en el dispositivo,** solo en la memoria mientras la aplicación está
   abierta: al volver a abrirla se bajan de nuevo. Guardarlas en el navegador ahorraría datos, pero
   sin «Trabajar sin conexión» el dispositivo no guarda nada del negocio (arquitectura, «Dónde se
   guardan los datos»).
3. **Los tamaños:** la grande hasta 1280 px y la miniatura de 192 px. Más grande se ve mejor a
   pantalla completa en la computadora, y ocupa y gasta más.

## 11. Escenarios y pruebas

| Escenarios | Prueba |
|---|---|
| E56, E57, E58 | Las rutas: subir guarda y pone la foto; `choose` con la de antes («Deshacer») y con `null` («Quitar»); la ficha con «Deshacer»; la limpieza borra la de antes pasada la hora y no antes |
| E59 | El modelo: un `paste` con una imagen sube; uno con texto no hace nada; soltar un archivo sube |
| E60, E61 | El control en el modelo (no sube) y el servidor (`413`, `photo-format`, `photo-heic`, `photo-unreadable` con un texto llamado `.jpg`) |
| E62 | El proceso de verdad con una JPEG de costado con EXIF de ubicación: sale derecha y sin EXIF |
| E63 | La ruta sin el permiso: `403` sin leer el cuerpo, nada cambia, queda rechazado; la ficha sin acciones |
| E64 | `search` con `noPhoto` y `noPrice` juntos, y la cuenta; «Dados de baja» con `noPhoto` |
| E65 | El modelo con la subida cortada: dice el error y la ficha sigue con la de antes |
| E66 | El modelo: elegir otro producto mientras sube; la respuesta pone al día el renglón del primero |
| E67 | La ruta con un `before` viejo: `409` con la de ahora |
| E68 | El modelo con dos espejos conectados (como las pruebas del espejo): el cambio en uno se ve en el otro |
| E69 | La auditoría de las tres acciones y su texto |
| E70 | Alt + O; la foto agrandada con Esc, con «atrás» y espejada |
| Seguridad | Una huella que no es hexadecimal o que no existe (`400`, `404`); el original no queda en el disco; una imagen de 60.000 × 60.000 no se abre; el proceso que tarda se mata y el siguiente anda; con 4 esperando, `503`; lo servido tiene `nosniff` y es WebP aunque lo subido fuera PNG; una foto que usa otro producto no se borra |
| Capturas | La ficha con foto y sin foto, en la computadora y en el celular; la lista con miniaturas y con «Sin foto»; la foto agrandada; subiendo, con su avance |

Las de punta a punta (subir una foto de verdad, con el proceso), si hacen falta, se le justifican a
Carlos antes de escribirlas.

## 12. Tareas

1. **Código común:** `photo` y `noPhoto` en `src/shared/search/`; el proceso de las fotos
   (`platform/images/` del servidor, con sharp, ADR-023); `useImage` (`platform/images/` de la
   aplicación); los caminos de subida que dice cada módulo en `http.ts`.
2. **El servidor:** la migración, las tres rutas, el cambio de foto, la página y la ficha con la foto,
   «Sin foto» en la base para «Dados de baja», la limpieza, la auditoría, `PHOTOS_PATH` y el compose.
   Depende de 1.
3. **La aplicación:** el contrato, `photo.ts`, `use-photo.ts`, `use-paste.ts`, `use-enlarged.ts`, el
   filtro y la cuenta, las miniaturas, el teclado y las vistas. Depende de 1 y 2.
4. Las capturas, los documentos (la arquitectura, el glosario, este diseño) y las revisiones (paso 7).
