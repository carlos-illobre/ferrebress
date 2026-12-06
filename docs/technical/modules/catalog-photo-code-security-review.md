# Revisión de seguridad del código · 07 · Catálogo (`catalog`), parte b2a: la foto del producto

## Paso 7: el código

Se revisó el código de los commits `a5095a2` (el código común), `55626a5` y `44a53c3` (el servidor),
`e5023ee` (la aplicación) y `0df41cf` (capturas y documentos), es decir `git diff ea24905..0df41cf`,
contra el diseño aprobado ([catalog-photo.md](catalog-photo.md), § 8), [ADR-023](../adr/ADR-023-product-photos.md)
y la revisión de seguridad del diseño ([catalog-photo-security-review.md](catalog-photo-security-review.md)),
con las reglas de [07 · R8](../../chapters/07-catalog/rules.md) (E56 a E70) y 06 · R12.

Se leyó: `routes/photo.ts`, `routes/changes.ts`, `rules/changes.ts`, `data/photos.ts`, `data/pages.ts`,
`data/changes.ts`, `photo-cleanup.ts`, la migración `005-photos`, `index.ts` (`startPhotos`), `settings.ts`
del catálogo; en la plataforma, `images/` (`sniff.ts`, `job.ts`, `process.ts`, `images.ts`), `workers/`
(`pool.ts`, `child.ts`), `storage/files.ts` y `storage/receive.ts`, `http.ts`; los contratos
(`catalog.ts`, `administration.ts`, `errors.ts`) y la auditoría (`products.ts`); `deploy/Caddyfile`,
`deploy/compose.yml` y `deploy/server.Dockerfile`; en la aplicación, `platform/images/images.ts`,
`platform/server/upload.ts` y `download.ts`, `catalog/photos/` (`images.ts`, `uploads.ts`),
`catalog/product/` (`photo.ts`, `use-photo.ts`, `use-paste.ts`, `use-photo-of.ts`, `use-enlarged.ts`),
`products/use-sheet.ts`, `api.ts` y `schemas.ts` (lo que llega por el espejo).

Lo que se corrió:

- Las pruebas de la plataforma de imágenes y del almacén (`src/server/platform/images`,
  `src/server/platform/storage`: 70 pasan, 1 de rendimiento de otra cosa se saltea) y las de las rutas
  de la foto (`photo.test.ts`, `photo-care.test.ts`, `photo-boot.test.ts`: 16 pasan, contra la base).
- `pnpm audit --prod`: «No known vulnerabilities found». sharp 0.35.6 es la última publicada
  (2026-11-28); libvips 1.3.5 en los binarios.
- `caddy adapt` con la imagen de Caddy del despliegue (la misma huella que `web.Dockerfile`): el bloque
  `@photo` queda **antes** de `handle /api/*`, así la foto tiene su tope de 31 MB y el resto de `/api`
  sigue en 64 KB (el orden no era obvio: Caddy ordena por largo del camino y `path_regexp` no cuenta;
  queda primero porque está escrito antes).
- Una medición con el proceso de verdad (una prueba armada aparte y borrada): la peor PNG que pide el
  diseño (16 bits RGBA, 7.071 × 7.071 = 50 MP, de costado, unos 600 KB de archivo) se achica dentro del
  tope de 400 MB, en unos 3,7 s en esta máquina (x64, glibc).
- Que un proceso del mismo usuario lee el entorno de otro (`/proc/<pid>/environ`), en esta máquina con
  un usuario sin privilegios (punto 1).

Gravedad:

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar datos personales.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**No encontré nada que frene.** Lo que pidió la revisión del paso 4 está hecho, con su prueba, salvo dos
cosas que Carlos decidió con su costo (el proceso aparte en vez de un contenedor, y que al pegar gane la
imagen) y el tope del almacén, que el diseño no tomó (punto 3). El punto que frenaba (el original que
borraba la foto de otro producto) está cerrado: lo recibido va a `tmp/<uuid>`, nunca al espacio por
contenido, y una prueba sube como foto de otro los bytes exactos de la grande y la miniatura de uno y
mira que sigan.

Lo sólido: la ruta mira la sesión, el permiso, el límite, una subida a la vez por persona, el producto,
`before`, la cola y `Content-Length` antes de leer un byte; el cuerpo se corta por tope, por 30 s sin
datos y por 180 s en total; el proceso hijo arranca sin entorno, con `oom_score_adj` 1000 y tope de
memoria, y solo con los lectores de JPEG, PNG y WebP (una SVG, una TIFF, una GIF y una AVIF que dicen ser
PNG no llegan a su lector, probado); lo que vuelve se mira (WebP, menos de 1 MB, del tamaño pedido); lo
que se sirve es siempre una WebP armada por el servidor, con `nosniff`, `same-origin` y
`default-src 'none'`; las huellas son 64 letras hexadecimales en el contrato y otra vez en el almacén;
`choose` solo acepta la grande de una fila que existe; la salida no trae EXIF, XMP, IPTC ni ICC (probado
con la ubicación en EXIF y en XMP); el temporal se borra siempre y se vacía al arrancar.

| # | Punto | Gravedad |
|---|---|---|
| 1 | Lo que queda del aislamiento: el proceso de las fotos puede leer el entorno del servidor, con la clave de la base | Mejora (importante; riesgo aceptado, que hay que escribir como es) |
| 2 | La carrera entre la limpieza y una subida de la misma foto deja un producto con la foto rota | Mejora (menor) |
| 3 | Abuso con el permiso: el disco sin tope y el proceso de las fotos ocupado por una persona | Mejora |
| 4 | Un permiso quitado (o una cuenta dada de baja) durante una subida larga no frena el cambio | Mejora (menor) |
| 5 | La auditoría de los rechazos: uno por minuto, sin cuántos ni las otras huellas; la caída del proceso se anota como «no se pudo abrir» | Mejora (menor) |
| 6 | La aplicación guarda en memoria el original subido, de hasta 30 MB y con la ubicación, como si fuera la grande | Mejora (menor) |
| 7 | Faltan pruebas que intenten algunos de los ataques | Mejora |

## Los puntos

### 1. El proceso de las fotos puede leer el entorno del servidor — Mejora (importante; riesgo aceptado)

**Dónde:** `src/server/platform/workers/pool.ts`, líneas 31 a 37 (`fork` con `env: {}`); `child.ts`;
`deploy/server.Dockerfile` (`USER node`, `CMD ["node", "src/server/main.ts"]`: el servidor es el proceso
1 del contenedor); `deploy/compose.yml` (`env_file: .env`); diseño, § 8 («Secretos: ninguno nuevo; el
proceso no recibe ninguno»); ADR-023, «Consecuencias».

`env: {}` está hecho y probado (`images.test.ts` lee `/proc/<pid>/environ` del hijo y solo encuentra las
dos variables del canal). Pero el hijo es el mismo usuario `node`, en el mismo contenedor, y Linux deja
que un proceso lea `/proc/<pid>/environ` de otro del mismo usuario: lo comprobé en esta máquina con dos
procesos de un usuario sin privilegios; `cap_drop: [ALL]` y `no-new-privileges` no lo cambian (la
lectura del entorno no pide capacidades entre procesos del mismo usuario). No lo pude comprobar dentro
del contenedor de la máquina.

El ataque, paso a paso:

1. Alguien con «Cambiar los datos de un producto» (o una página de afuera, por el pegado que eligió
   Carlos: R8.11) hace llegar una JPEG, PNG o WebP armada contra una falla todavía desconocida de
   libjpeg-turbo, libspng o libwebp que ejecute código (el tipo de CVE-2023-4863).
2. El código corre en el hijo. Lee `/proc/1/environ`: ahí está todo el `.env`, con la clave de
   PostgreSQL.
3. Abre una conexión a `db:5432` por la red interna (el hijo tiene red) y lee o cambia cualquier tabla;
   o lee y borra `/data/audit` y `/data/files`, que son del mismo usuario.

Es lo que el paso 4 (punto 3) anticipó y lo que Carlos eligió con su costo (ADR-023: el proceso
reforzado y no el contenedor aparte). No frena: hace falta una falla de ejecución de código en los tres
lectores que quedan, con sharp al día. Lo que falta es que los documentos lo digan como es: § 8 dice
«el proceso no recibe ninguno», que es cierto, pero se lee como «no los tiene a mano», y no es así.

**Propuesta:**

- En § 8 y en ADR-023, «Consecuencias»: «el hijo no recibe las claves, pero las puede leer del proceso
  del servidor (`/proc/1/environ`) y llega a la base por la red: contra una falla que ejecute código no
  protege el proceso aparte, protegen sharp al día y los tres lectores». Costo: diez minutos.
- Lo que cierra esto es el paso siguiente que ya nombra el ADR (el contenedor `images` sin `.env`, sin
  red, `read_only`, con otro usuario). No hay un arreglo barato dentro del mismo contenedor: borrar la
  variable de `process.env` no la borra de `/proc/1/environ`, y cambiar de usuario pide `CAP_SETUID`,
  que el compose saca.

### 2. La carrera entre la limpieza y una subida de la misma foto — Mejora (menor)

**Dónde:** `src/server/modules/catalog/photo-cleanup.ts`, líneas 18 a 24; `data/photos.ts`,
`removeUnused` (líneas 45 a 54); `routes/photo.ts`, `store` (líneas 76 a 82).

La fila primero y los archivos después, y el `delete … returning` de la limpieza, cierran la carrera que
señaló el paso 4 en la base. Queda una en los archivos, porque la limpieza decide qué archivos borrar y
los borra en dos pasos separados, sin nada que la ordene con una subida:

1. «Martillo» tuvo la foto `X` y se la cambiaron hace más de una hora: la fila de `X` tiene
   `unused_since` vieja.
2. Corre la limpieza: `delete … returning` borra la fila de `X`, y `named([X, miniatura])` dice que
   ninguna fila los nombra.
3. En ese momento alguien vuelve a subir la misma imagen a «Martillo» (la misma original con los mismos
   ajustes da la misma WebP, y la misma huella `X`): `save` inserta la fila otra vez, `files.save`
   escribe los dos archivos y el cambio deja a «Martillo» con `X`.
4. La limpieza sigue con su lista y hace `files.remove(X)` y el de la miniatura: «Martillo» queda con una
   foto cuya fila existe y cuyo archivo no. Todos los dispositivos ven la foto rota; la limpieza no la
   arregla nunca (la fila tiene un producto).

Lo mismo con el segundo paso de la limpieza (`list()` → `named()` → `remove()`). La ventana es de
milisegundos (o más, si la limpieza borra muchos archivos, con un `await` por cada uno) y quien la
provoca solo daña su propia subida: no es un ataque a otro. Pero el resultado no se arregla solo.

**Propuesta:** un candado en memoria del módulo (el servidor es uno) que tome `store` en la subida y cada
vuelta de la limpieza (una cadena de promesas, `photoWrites`); o, sin candado, que la limpieza mire otra
vez, justo antes de cada `remove`, que ninguna fila nombre ese archivo (achica la ventana, no la cierra).
Con el candado, una prueba que corra la limpieza y la subida de la misma imagen a la vez y mire que la
foto se sirve. Costo: una hora.

### 3. Abuso con el permiso: el disco y el proceso — Mejora

**Dónde:** `routes/photo.ts` (sin control de espacio); `catalog/settings.ts` (`photoUploads: 20 por
minuto`, `images.waiting: 2`); `platform/images/images.ts` (`busy`); diseño, § 8 («El disco queda
acotado: una foto por producto»); paso 4, punto 7.

Alguien con «Cambiar los datos de un producto» (un empleado, o quien tenga su sesión):

- **El disco.** «Una foto por producto» acota la cantidad, no el tamaño. Con el ajuste de la grande en
  2.048 px (06 · R12, lo puede poner Administración) y fotos con mucho detalle, cada producto guarda
  hasta 1 MB de grande más la miniatura. A 20 por minuto a productos distintos, en un día son 28.800
  fotos: con 20.000 productos, hasta unos 20 GB que la limpieza no borra (se usan), contra los 3,5 GB
  que calcula § 9. El volumen es el mismo disco de PostgreSQL; si se llena, se cae todo, no solo las
  fotos. Queda en Quién hizo qué (un `photo-changed` por foto), pero nada lo frena antes.
- **El proceso.** Hay un solo proceso, con 2 esperando para todos. Una PNG de 600 KB armada como la de
  la medición le cuesta unos 4 s; una armada para tardar, hasta los 30 s del plazo, y después se lo
  mata y se arranca otro. Una persona sube de a una y lo tiene ocupado sin parar: las fotos de los demás
  esperan hasta 30 s cada una. Tres personas (o tres cuentas) llenan la cola y los demás reciben
  `photos-busy`. Cada imagen que vence el plazo queda como `unreadable`, una vez por minuto (punto 5).

No frena: es alguien con el permiso, queda anotado y no ve ni cambia nada que no pueda cambiar.

**Propuesta:**

- Antes de recibir, mirar el espacio libre del disco del almacén (`statfs`) y rechazar con `503` (o un
  código nuevo con su texto) por debajo de un mínimo (por ejemplo, 5 GB o el 10 %), con un aviso en el
  registro. Es más simple que sumar los `bytes` (que la tabla no guarda) y protege también a la base.
  Costo: dos horas con la prueba.
- Contar por persona las imágenes que vencen el plazo o se pasan de memoria (`crashed`) y, pasadas 3 en
  10 minutos, contestarle `429` a esa persona por un rato. Costo: una hora.

### 4. Un permiso quitado durante una subida larga no frena el cambio — Mejora (menor)

**Dónde:** `routes/photo.ts`, `registerPhotoRoutes` (el permiso se mira una vez, al entrar) y `shrunk`
(`changed(...)` al final, sin volver a mirar); `routes/changes.ts`, `changed`.

Las demás rutas de cambio duran milisegundos; esta puede durar 180 s de recepción, más la cola (hasta 2
imágenes de 30 s) y el achique: unos 4 minutos.

1. Un empleado sabe que le van a sacar el permiso (o dar de baja la cuenta). Empieza a subir a
   «Martillo» una imagen ofensiva, mandándola de a poco para que tarde 170 s.
2. Carlos le saca «Cambiar los datos de un producto», o lo da de baja, y su sesión se cierra.
3. El pedido ya pasó `sessions.require` y `permissions.require`: termina de llegar, se achica, y
   `changed` pone la foto. Queda anotado a su nombre, con «Deshacer» solo para él, que ya no está.

**Propuesta:** antes de `changed` en `shrunk`, volver a mirar que la sesión siga abierta y con
`catalog.products` (lo que ya hacen `sessions.require` y `permissions.require`, llamado otra vez; o un
`Refused(403)`). Con la prueba: quitar el permiso mientras una subida está retenida y ver `403` y la
foto como estaba. Costo: una hora.

### 5. La auditoría de los rechazos — Mejora (menor)

**Dónde:** `routes/photo.ts`, `rejected` (líneas 36 a 50, `ctx.recordOnce` con la clave
`photo-rejected:<persona>`); `platform/guards.ts`, `recordOnce` (líneas 85 a 87); `rejectedAuditWindow`
de un minuto.

- Se anota el **primer** rechazo de cada minuto por persona y los demás se pierden, sin contar cuántos
  fueron y sin sus huellas. Quien prueba imágenes armadas contra libvips manda varias por minuto: en Quién
  hizo qué queda una («no se pudo abrir», con la huella de la primera) y no se sabe que fueron diez ni
  cuál hizo caer el proceso. `request.rejected` de la plataforma sí dice `repeatedBefore`.
- Una imagen que mató el proceso (plazo, memoria o caída) se anota como `unreadable`, igual que un PDF
  llamado `.jpg`. El registro del servidor sí lo distingue (`console.error` con la huella y `crashed`),
  pero el registro se pierde a los 30 MB (`max-size 10m`, 3 archivos) y Quién hizo qué no.

**Propuesta:** contar los rechazos de la ventana y anotar `repeatedBefore` en el siguiente, como
`request.rejected`; y un motivo propio, `crashed` («hizo fallar al proceso de las fotos»), que no se
agrupe con los demás (anotarlo siempre: no pasa más de una vez cada 30 s por persona). Costo: una hora.

### 6. La aplicación guarda el original subido como la grande — Mejora (menor)

**Dónde:** `src/app/modules/catalog/photos/uploads.ts`, línea 81 (`larges.put(catalogApi.image(after),
file)`); `photos/images.ts` (`createImageCache(20)`); diseño, § 9 («400 miniaturas y 20 grandes, menos
de 7 MB»).

Después de subir, la aplicación guarda bajo la huella de la WebP del servidor **el archivo original**,
no la WebP. Dos efectos:

- **La memoria.** Cada original puede pesar hasta `photoMaxMb` (20 MB, hasta 30). Con 20 grandes en el
  guardado, una persona que carga fotos de un lote en el celular junta hasta 400 MB de imágenes en la
  pestaña (y el navegador las decodifica al mostrarlas). En un Android con poca memoria eso hace que el
  sistema cierre la pestaña (§ 10 ya teme eso por la cámara). No es un ataque de otro: es el uso normal
  de cargar fotos.
- **Lo que se ve no es lo que se guardó.** En el dispositivo que la subió, la ficha muestra el original,
  con su EXIF y la ubicación; «Guardar imagen como…» en esa ficha baja el original con la ubicación,
  no la foto limpia que guardó el servidor. No sale de la persona que la sacó, por eso no frena; pero
  R8.5 dice que la foto se guarda sin esos datos, y en ese dispositivo «la foto del producto» los trae.

**Propuesta:** no guardar el original: dejar que la grande se pida como cualquier otra (un pedido de
unos 150 KB), o guardar el original solo si pesa menos de, por ejemplo, 1 MB. Costo: minutos, más
ajustar la prueba que mira que no se vuelva a bajar.

### 7. Faltan pruebas que intenten algunos ataques — Mejora

Las de § 11, «Seguridad», están casi todas (detalle abajo). Faltan:

- Los límites de la foto: la subida número 21 del minuto da `429` sin leer el cuerpo, y la lectura
  1.001 de imágenes también (`photoUploads`, `photoReads`: ninguna prueba los nombra).
- El corte a los 180 s **en la ruta** (está en `receive.test.ts`, con 60 ms; la ruta solo prueba el de
  sin datos): con `receive.totalMs` bajo, una subida que gotea da `bad-request`, queda `cut` y no deja
  temporal.
- La carrera del punto 2 y el permiso del punto 4, con lo que se proponga.
- Que la ruta de la foto rechace un `Content-Type` que no es `application/octet-stream` y un `Origin`
  ajeno (la plataforma lo prueba con un camino de mentira; con el camino real del catálogo, cuesta una
  línea).

### Lo que se hizo con el paso 7

- **1:** las fotos se achican en el contenedor `images`, sin la configuración del servidor, solo en una
  red interna sin salida y con el disco de solo lectura (ADR-023). El contenedor valida otra vez el
  trabajo, el peso y el tiempo, y el servidor sigue mirando lo que vuelve.
- **2:** guardar una foto y la limpieza van de a uno: la limpieza no borra los archivos de una foto que
  se está volviendo a guardar.
- **3:** con menos de 2 GB libres no se acepta ninguna foto (`507`); quien hace caer el proceso 3 veces
  en 10 minutos espera 10 minutos (`429`). Además, lo guardado ya no pasa de 800 px y 60 KB, y el
  original nunca se guarda (07 · R8.5). El aviso por correo al acercarse al límite queda en el plan
  (T143). El tope de Caddy va en MiB, como lo cuenta el servidor.
- **4:** antes de guardar se miran otra vez la sesión (`401`) y el permiso (`403`).
- **5 a 7:** van con las correcciones de la aplicación y las pruebas.

## Lo que pidió la revisión del paso 4, en el código

| Paso 4 | En el código | Prueba |
|---|---|---|
| 1. El original no entra al almacén por contenido | `FileStore.receive` en `tmp/<uuid>`, `remove` del camino, nunca de una huella | `photo-care.test.ts` («bytes exactos de la grande y la miniatura»), `files.test.ts` |
| 2. `unused_since`, la fila primero, `delete … returning` | Hecho (`data/photos.ts`, `store`, `hold … for share`) | `photo-care.test.ts` (la de antes vieja sigue para «Deshacer») · queda la carrera de archivos (punto 2) |
| 3. `env: {}`, `serialization: 'advanced'`, sin entrada, `oom_score_adj`, tope de RSS | Hecho (`pool.ts`, `child.ts`) · lo del mismo usuario, aceptado (punto 1) | `images.test.ts` (entorno, plazo, memoria) |
| 4. Solo tres lectores, sharp ≥ 0.35.6, `failOn` de omisión, `pages: 1` | Hecho (`job.ts`, `process.ts`; `sequentialRead`) | `job.test.ts` (SVG, TIFF, GIF y AVIF con cabecera de PNG; 60.000 × 60.000) |
| 5. Pegar: el texto gana | Carlos eligió que gane la imagen (§ 13.2): queda «Deshacer» | E59 en la aplicación |
| 6. `http.ts`, Caddy y el Dockerfile | `pattern` con un tramo por parámetro y solo `POST`; `@photo` con `path_regexp` y 31 MB, antes de `/api/*` (comprobado con `caddy adapt`); la carpeta `photos` dentro de `/data/files` | `http.test.ts` (vecinos en 64 KB) |
| 7. Plazo total, una a la vez, `before` y la cola antes del cuerpo | Hecho · el tope del almacén, no (punto 3) | `photo-care.test.ts` (`429`, `503`), `photo.test.ts` (E67), `receive.test.ts` |
| 8. La memoria de la PNG de 50 MP | `sequentialRead` y tope de 400 MB | Medido en esta revisión: entra, unos 3,7 s |
| 9. La auditoría con las huellas y los rechazos | Hecho · uno por minuto sin cuántos (punto 5) | `photo.test.ts` (E69, E60), `products.test.ts` |
| 10. Servir: archivo que falta, límite, mirar la salida, CORP | Hecho | `photo.test.ts`, `images.test.ts` · el límite sin prueba (punto 7) |
| 11. `choose` solo con la grande | Hecho (`hold` busca por `sha256`) | `photo.test.ts` |
| 12. Vaciar el temporal al arrancar; E62 con XMP | Hecho (`clearReceived`, `sideways` con EXIF y XMP) | `photo-boot.test.ts`, `job.test.ts`, `photo.test.ts` |

## Lo que miré y no encontré nada

- **Entrar sin permiso:** las dos rutas de cambio pasan por `sessions.require`, `catalog.products` y su
  límite; la de las imágenes, por la sesión y su límite (R8.6). `routes-permissions.test.ts` lista las
  tres y prueba `401` y `403` para cada una. El `403` de la subida llega antes de leer el cuerpo (E63).
- **Ver o cambiar lo ajeno:** las fotos son del negocio; `choose` deja poner en un producto la foto de
  otro o una sin usar de la última hora, como dice § 3 (no da nada que no dé subirla). Una huella de 256
  bits no se adivina, y saber si una existe no dice nada.
- **Caminos de archivos:** la huella pasa por `photoSha` en la ruta y por `checked` en `files.ts`;
  `under` solo acepta letras; el temporal es un UUID del servidor y es lo único que recibe el hijo. Las
  fotos (`/data/files/photos`) y las listas (`/data/files`) no se ven entre sí: `list()` solo mira nombres
  de 64 letras hexadecimales, y la ruta de las imágenes solo lee de la carpeta de las fotos.
- **Archivos maliciosos:** formatos disfrazados (los primeros bytes, `type`, el lector bloqueado y
  `metadata().format`), bombas de píxeles (`limitInputPixels`), texto de PNG (el tope de omisión de sharp,
  sin `unlimited`), animaciones (`pages: 1`), políglotas (se sirve una WebP nueva, nunca lo recibido).
- **Encabezados al servir:** `image/webp`, `inline`, `nosniff`, `same-origin`, `no-store` (la
  plataforma) y `default-src 'none'; frame-ancestors 'none'` (Caddy, `/api/*`); el `GET` pide las
  cabeceras de la aplicación, que otro sitio no puede mandar. La aplicación la muestra como `blob:` en un
  `<img>` (`img-src` ya admite `blob:`).
- **Pedidos desde otro sitio:** el `POST` crudo exige el origen exacto y `application/octet-stream`
  (consulta previa que el servidor no autoriza); `choose` es JSON con el mismo control.
- **SQL:** todas las consultas nuevas van con parámetros (`sql` de Kysely, `decode(…, 'hex')` sobre un
  valor ya validado); `noPhoto` es un literal `'1'` en el contrato.
- **Lo que llega por el espejo:** la foto del renglón cambiado (`catalog.changed`) se valida con las
  huellas en hexadecimal y un tamaño de 1 a 4.096; `catalog.enlarged` es un UUID; `catalog.noPhoto`, un
  booleano. Un renglón cambiado con otra foto solo cambia lo que se ve en el otro dispositivo de la misma
  persona; si se actúa sobre él, el servidor contesta `409` con la de verdad.
- **Datos personales:** la salida sin metadatos (probado); el original se borra en el `finally`, en el
  corte y al arrancar; en Quién hizo qué y en el registro solo van huellas. El `.env` no llega al hijo
  (lo que sí le llega, en el punto 1).
- **Ajustes de Administración:** los tres con su rango en el contrato, validados en el servidor (06 ·
  E61); el tope del archivo se lee en cada subida, antes de recibir.
- **Sin conexión:** no se sube nada sin conexión (R8.9); no hay nada que el servidor tenga que creerle al
  dispositivo.
- **Pegar y arrastrar:** el riesgo que señaló el paso 4 (punto 5) quedó como decisión de Carlos (§ 13.2),
  con «Deshacer»; la imagen pasa por el mismo control que un archivo elegido.

## Dependencias

- **sharp 0.35.6** (la última, 2026-11-28), con libvips 1.3.5 en `@img/sharp-libvips-linuxmusl-<arq>`
  para la máquina y `linux-<arq>` (glibc) para las pruebas. Sin guion de instalación (`scripts.install`
  no existe), con sus sumas en el lockfile. Trae `@img/colour`, `detect-libc` y `semver`.
- **Avisos:** los de 2026 (GHSA-f88m-g3jw-g9cj, GHSA-rgj7-g3m4-5g8c, GHSA-wq5f-xc86-pv6w) están
  corregidos en 0.35.5 o antes; no encontré uno posterior a 0.35.6. `pnpm audit --prod` no da ninguno.
  Los lectores de esos avisos (GIF, TIFF, VIPS, HEIF, SVG) además quedan bloqueados.
- Al arrancar, el servidor achica una PNG de prueba con el binario de la máquina (`checkImages`): un
  binario de musl que no anda se ve en el arranque.

## El despliegue

- Caddy: `@photo` con `POST`, `path_regexp` anclado y en minúsculas (un UUID en mayúsculas cae en
  `/api/*` y se corta en 64 KB: no abre nada) y 31 MB; queda antes de `/api/*` (comprobado con `caddy
  adapt`). Si alguien agrega más adelante otro `handle` con `path_regexp` o mueve el bloque, el orden
  depende de dónde está escrito: conviene un comentario en el `Caddyfile` que lo diga.
- El Dockerfile no cambió: la carpeta `photos` se crea dentro de `/data/files`, del usuario `node`.
- El volumen `list-files` dice «un respaldo que se borra solo» y ahora guarda también las fotos, que no
  se borran solas; el plan de copias (T107) tiene que incluirlo (§ 7 ya lo dice). No es de seguridad.
- El tope de memoria del contenedor (1 GB) lo comparten el servidor, los dos lectores de listas y el
  proceso de las fotos (hasta 400 MB): si se pasa, el núcleo mata a un hijo (`oom_score_adj` 1000), no
  al servidor.

## Lo que no pude comprobar

- El punto 1 dentro del contenedor de la máquina (lo comprobé en Linux, fuera de Docker).
- Si una foto real con mucho detalle, con la grande en 2.048 px, pasa el tope de 1 MB de la salida: el
  ruido puro pesa 1,07 MB a 1.280 px y 2,7 MB a 2.048 px con calidad 78, y se rechaza como «no se pudo
  leer». Una foto de verdad pesa bastante menos que el ruido, pero no la medí. No es de seguridad: si
  pasa, una foto buena se rechaza.
- El comportamiento en Alpine (musl) y en ARM: las pruebas corrieron con el binario de glibc en x64.

## Fuentes

- [GHSA-f88m-g3jw-g9cj, sharp: libvips (GIF, TIFF, VIPS)](https://github.com/lovell/sharp/security/advisories/GHSA-f88m-g3jw-g9cj)
- [GHSA-rgj7-g3m4-5g8c, sharp: libheif](https://osv.dev/GHSA-rgj7-g3m4-5g8c)
- [GHSA-wq5f-xc86-pv6w, sharp: librsvg](https://osv.dev/GHSA-wq5f-xc86-pv6w)
- [sharp en el registro de npm](https://registry.npmjs.org/sharp)
- [Caddy: cómo ordena los `handle` (`sortRoutes`)](https://github.com/caddyserver/caddy/blob/master/caddyconfig/httpcaddyfile/directives.go)
