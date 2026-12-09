# Revisión de seguridad del código · 07 · Catálogo (`catalog`), parte b2b: la foto que la computadora le pide al celular

## Paso 7: el código

Se revisó el código de los commits `eda72c5` (lo común del vínculo), `1da97db` (los archivos por el
vínculo), `5828256` (el servicio, achicar en el celular y la hoja del marco), `804f9af` (la ficha),
`a2fe84c` (capturas) y `e99c33b` (documentos), es decir `git diff f441b3f..e99c33b`, contra el diseño
([catalog-photo-request.md](catalog-photo-request.md), § 9), la revisión de seguridad del diseño
([catalog-photo-request-security-review.md](catalog-photo-request-security-review.md)) y las reglas de
[Zócalo 03 · R10](../../chapters/03-device-link/rules.md) y [07 · R8.12](../../chapters/07-catalog/rules.md).

Se leyó: en `src/app/platform/`, `photo-request/` (`shape.ts`, `create.ts`, `computer.ts`, `phone.ts`,
`local.ts`, `photo-request.ts`, `view.ts`), `images/` (`shrink.ts`, `dimensions.ts`, `canvas.ts`),
`peer/` (`files.ts`, `other.ts`, `transport.ts`, `direct.ts`, `relayed.ts`), `mirror/by-owner.ts` y
`nonce.ts`, `bytes.ts`, `schema.ts`, `settings.ts`, `device/device.ts` y `device/proof-key.ts`,
`server/retry.ts` y `server/upload.ts`; en `src/app/modules/device-link/`, `wire.ts`, `confirm.ts`,
`runtime.ts`, `runtime/files.ts`, `runtime/messages.ts`, `runtime/links.ts`, `runtime/live.ts`,
`other/files.ts`, `start.ts`, `watch.ts` y `settings.ts`; en el catálogo, `photos/` (`photo.ts`,
`uploads.ts`, `use-photo.ts`, `use-phone-photo.ts`); `sign-in/offline/enter.ts` (el cambio de base64);
las vistas `PhotoRequest.tsx` y `PhotoPick.tsx`; `src/shared/images/sniff.ts` y
`src/shared/contracts/pairing.ts`; en el servidor, `modules/device-link/` (`settings.ts`, `guard.ts`,
`routes/meet.ts`), `platform/device.ts`, `platform/realtime/channel.ts` y `admission.ts`, y
`modules/catalog/routes/photo.ts`; y las pruebas nuevas.

Lo que se corrió:

- Las pruebas del módulo (`platform/photo-request`, `platform/images`, `platform/peer`,
  `device-link/files.test.ts`, `device-link/runtime/files.test.ts`, `catalog/photos`): 16 archivos,
  98 pasan.
- `pnpm audit --prod`: «No known vulnerabilities found». No hay dependencias nuevas.
- Una prueba armada aparte y borrada al terminar (no quedó en el repositorio): dos espejos conectados con
  `mirrorByOwner` y **el mismo lado** en los dos. Con un valor distinto en uno, en 200 ms se mandaron los
  5.000 parches que la prueba dejaba pasar antes de cortar: el lazo del punto 2 existe.
- En Node, `atob('A')` y `atob('AAAAA')` tiran `InvalidCharacterError` (punto 3).

Gravedad:

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar datos personales.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**No encontré nada que frene.** Lo que pidió la revisión del paso 4 está hecho: las partes de 44 KB
entran en un lote (y una prueba del servidor pasa diez por la ruta `relay` real); lo que llega se mide
antes de `JSON.parse`, por el directo y por el respaldo, y lo retenido mientras se confirma tiene tope
(128), las dos cosas con su prueba; el pedido vive en la memoria de la computadora, una parte se tira
antes de la confirmación si no es del `nonce` que se espera, y cuenta solo con el otro conectado, del
envío de ahora, sin repetir y dentro de rango; lo armado tiene que ser JPEG; el lado de los archivos
sale del vínculo (`isComputerHere`, `pairing.side`); cambiar la persona cierra el pedido; `what` se limpia
en la computadora y el celular descarta uno fuera de esquema (sin control, formato, uso privado ni
sustitutos); la hoja muestra todo como texto; el diario no anota `data` ni `nonce`.

Lo que más importa:

- **La segunda barrera contra el celular perdido (`X-Pairing` → 409) no se sostiene** si el celular corta
  la conexión justo después de mandar la última parte: la subida sale sin la cabecera y el servidor no
  mira el vínculo. Y la prueba que el diseño prometía para ese 409 no está (punto 1).
- **El pedido de foto decide el lado por el navegador** (`isPhone()`), no por el vínculo como dice el
  diseño; con el «dueño gana» nuevo, dos lados que se creen iguales entran en un lazo de parches sin fin
  que satura el vínculo. Le pasa también a las listas de precios (punto 2).

| # | Punto | Gravedad |
|---|---|---|
| 1 | `X-Pairing` depende del estado al subir: un celular perdido que corta después de la última parte sube sin el 409; falta la prueba | Mejora (importante) |
| 2 | El lado sale del navegador, no del vínculo; con el «dueño gana», dos lados iguales hacen un lazo sin fin | Mejora (importante) |
| 3 | Un `file` con `data` que pasa el esquema y no es base64 tira dentro de la confirmación y se pierden los mensajes retenidos | Mejora (menor) |
| 4 | Un envío que no termina nunca: cada `attempt` nuevo reinicia los 2 minutos | Mejora (menor) |
| 5 | El canal de la computadora «por lento» con el respaldo: la ruta contesta antes de entregar | Mejora (menor; no comprobado) |
| 6 | Faltan pruebas que intenten algunos de los ataques del § 9 y § 11 | Mejora |

## Los puntos

### 1. `X-Pairing` depende del estado al subir — Mejora (importante)

**Dónde:** `src/app/platform/photo-request/computer.ts`, líneas 318 a 324 (`arrive` llama a `onPhoto`);
`src/app/modules/catalog/photos/use-phone-photo.ts`, líneas 29 a 32 (`startUpload`);
`src/app/modules/catalog/photos/uploads.ts`, línea 104 (antes de subir, `await photoMaxMb()`, que es un
pedido a `/api/administration`); `src/app/modules/device-link/watch.ts`, líneas 63 a 69 (la cabecera se
suma solo si el estado es `direct` o `relayed` **en el momento de armar el pedido**);
`src/server/modules/device-link/guard.ts`, líneas 51 a 54 (sin la cabecera, el servidor no mira el
vínculo). Diseño, § 1 y § 9 («si el vínculo ya terminó en el servidor, la subida da 409 por `X-Pairing`»).

El ataque, paso a paso (el de Zócalo 03 · E39b):

1. A una persona le roban el celular desbloqueado, con Ferrebress abierto y el vínculo «Directo».
2. La persona, en la computadora, abre «Sacar con el celular» para un producto (o ya estaba abierto).
3. Un Administrador corta el celular como perdido. Por el directo, la computadora sigue aceptando lo del
   celular hasta que vence su confirmación (hasta 4 minutos).
4. El ladrón toca «Elegir de la galería», elige cualquier imagen y, apenas sale, cierra la pestaña (o
   el celular manda el adiós al ocultarse: no hace falta nada raro).
5. En la computadora, la última parte llega con el otro «conectado»: `arrive` llama a `onPhoto`, que
   empieza `startUpload`. Antes de mandar la foto, `startUpload` espera la lectura del archivo y un
   pedido entero al servidor (`photoMaxMb`). En ese tiempo llega el cierre del canal: `peerGone` pasa el
   vínculo a `waiting`.
6. Cuando se arma el `POST` de la foto, el estado ya no es `direct`: `watch.ts` no suma `X-Pairing`, el
   servidor no compara el vínculo y **la foto queda puesta con la sesión de la persona**, y la auditoría
   dice que fue ella.

Lo comprobé leyendo el código (el orden de los `await` y la condición de `watch.ts`); no lo corrí de
punta a punta. El riesgo de base (un celular perdido que todavía espeja contesta un pedido abierto) está
aceptado en el § 9, con «Deshacer» a la vista; lo que no se cumple es la barrera que el § 9 da como
cierre una vez que el servidor ya sabe que el vínculo terminó. Y la prueba «la subida con un vínculo
terminado da 409» del § 11 no está: ni `photo-from-phone.test.tsx` ni las de la plataforma miran la
cabecera.

**Propuesta:** que la foto llegue con el vínculo con el que llegó. `deliverFile` (o `arrive`) toma el
`pairing.id` de ese momento y `onPhoto` lo recibe junto al archivo; `startUpload` acepta una cabecera
extra y la manda siempre (`X-Pairing: <id>`), esté como esté el estado al subir. Así el servidor
contesta 409 si el vínculo terminó, aunque la conexión se haya cortado en el medio. Y la prueba: el
celular manda la última parte, cierra el transporte, el servidor de mentira dice que el vínculo terminó,
y la subida tiene que dar `pairing-ended` sin cambiar la foto. **Costo:** unas 20 líneas y una prueba.

### 2. El lado sale del navegador, no del vínculo; con el «dueño gana», un lazo sin fin — Mejora (importante)

**Dónde:** `src/app/platform/photo-request/photo-request.ts`, línea 206 (`phone: isPhone`);
`create.ts`, líneas 104 a 108 (los lados del espejo según `deps.phone()`) y 77, 86;
`computer.ts`, línea 238; `src/app/platform/device/device.ts`, líneas 44 a 47 (`isPhone` lee el
navegador en cada llamada); `src/app/platform/mirror/by-owner.ts`, líneas 51 a 53 (el «dueño gana»);
`src/app/modules/price-lists/uploads/mirror.ts`, línea 69 (el mismo patrón). En el servidor, el lado del
vínculo sale de `session.isPhone`, que se fijó **al entrar** (`src/server/platform/device.ts`, línea 29,
con `User-Agent` y `Sec-CH-UA-Mobile`). Diseño, § 4: «El lado sale del vínculo, no del navegador».

Los archivos sí usan el lado del vínculo (`isComputerHere`, `peerFiles.side`), pero el pedido (quién pide,
qué clave del espejo es «la mía») usa `isPhone()`. Si el navegador cambia de clase después de entrar, los
dos dispositivos se creen el mismo lado. El caso común: en Chrome para Android, «Sitio de escritorio»
cambia el `User-Agent` y `Sec-CH-UA-Mobile` de ese sitio; el celular entró como celular (el vínculo lo
tiene como `phone`) y después `isPhone()` da falso.

Lo que pasa, paso a paso:

1. Los dos registran `photo-request.computer` como suya. La computadora abre un pedido y escribe `ask`.
2. Al celular le llega un valor distinto en «su» clave: el «dueño gana» lo vuelve a escribir con un
   reloj más alto. A la computadora le pasa lo mismo con lo que vuelve. Y así sin fin.
3. Comprobado con una prueba aparte (borrada): 5.000 parches en 200 ms, cortados por la prueba. Por el
   directo, el vínculo se satura y los dos se calientan; por el respaldo, el tope de 600 mensajes por
   minuto da 429, `relayed.ts` reintenta tres veces y corta con `lost`; al reconectar, la foto del espejo
   lo vuelve a empezar.
4. Además, el celular nunca ve el pedido (lee `photo-request.phone`, que nadie llena), y si fuera la
   computadora la que da «celular», aceptaría un `ask` del celular y lo mostraría.

No se puede ver ni cambiar nada ajeno: es disponibilidad del vínculo, y un celular malicioso puede
forzarlo a propósito (escribir la clave de la computadora) sin ganar nada más de lo que ya puede. Pero
el diseño dice que esto no depende del navegador, y el lazo llega también a las listas de precios.

**Propuesta:** que `photo-request.ts` tome el lado de `peerFiles.get()?.side` (el del vínculo; sin
vínculo, no hay pedido) en vez de `isPhone`, y lo mismo `watchUploads`; y que `mirrorByOwner` vuelva a
escribir lo suyo **una vez por foto del espejo** (al `adopt`), no ante cada parche, así dos lados mal
nombrados no pueden hacer un lazo. Una prueba con los dos lados iguales que mire que los parches se
cuentan con los dedos. **Costo:** unas líneas en dos archivos y en `by-owner.ts`, y dos pruebas.

### 3. Un `file` con `data` que no es base64 tira dentro de la confirmación — Mejora (menor)

**Dónde:** `src/app/platform/schema.ts`, `base64Of` (la expresión `^[A-Za-z0-9+/]+={0,2}$` no exige un
largo múltiplo de 4); `src/app/platform/bytes.ts`, `fromBase64` (`atob` tira con un texto mal formado);
`src/app/modules/device-link/runtime/files.ts`, línea 116 (`deliverFile`); `confirm.ts`, `release`
(líneas 116 a 121: `for (const next of waiting) next();` sin protección).

El ataque: un celular vinculado y confirmado (perdido, dentro de sus 4 minutos, o con un programa
armado a mano) conoce el `nonce` del pedido (lo ve en `ask`) y manda
`{ t: 'file', nonce, attempt: 1, part: 0, of: 1, data: 'A' }`. Pasa `wire.ts`, pasa `wantedFile` y queda
retenido si la confirmación se está renovando. Al confirmarse, `release` corre lo retenido en orden: el
`atob` tira, el `for` se corta y **los parches que venían detrás se pierden sin aviso** (el espejo queda
distinto en los dos lados hasta la próxima foto del espejo). Si no estaba retenido, el error lo ataja la
fila de `enqueue` y solo se anota.

No abre nada ajeno; solo puede hacerlo el celular de la misma persona.

**Propuesta:** en `base64Of`, exigir el largo múltiplo de 4 (`z.refine((t) => t.length % 4 === 0)`), y en
`release` correr cada uno con su `try` (o `deliverFile` atrapa y tira la parte). Una prueba en
`wire.test.ts` con `data: 'A'`. **Costo:** dos líneas y una prueba.

### 4. Un envío que no termina nunca — Mejora (menor)

**Dónde:** `src/app/platform/photo-request/computer.ts`, líneas 271 a 285 (`startTravel` arma un reloj de
2 minutos nuevo por cada `attempt` más alto; `attempt` admite hasta `Number.MAX_SAFE_INTEGER`, `shape.ts`
línea 20 y `wire.ts`); `use-photo.ts` (con `traveling`, todas las acciones de foto apagadas).

El ataque: el celular manda una parte de un envío nuevo (`attempt + 1`) cada 15 s, siempre con `of: 45`.
Cada una tira el envío anterior y reinicia los 2 minutos y los 20 s; nunca se completa ni falla. El
pedido no vence (`leave` solo marca `left` con un envío en camino), la franja dice «Mandando la foto…» y
**las otras formas de poner una foto están apagadas en todos los productos** mientras dure. La memoria no
crece (cada envío libera el anterior). Lo corta la persona con «Cancelar», y por el directo lo corta la
confirmación si el vínculo terminó.

El diseño dice «un envío dura 2 minutos como mucho»; la prueba de E63 mira un envío que gotea con el
mismo `attempt`, no uno que cambia de `attempt`.

**Propuesta:** contar los 2 minutos desde la primera parte del pedido que estaba llegando, no por envío,
o un tope de envíos por pedido (por ejemplo, 5); pasado, `failed` y, si la pantalla cambió, cerrar. Una
prueba que cambie de `attempt` cada 15 s. **Costo:** unas líneas y una prueba.

### 5. El canal de la computadora «por lento» con el respaldo — Mejora (menor; no comprobado)

**Dónde:** diseño, § 3 («en el canal no se juntan más de dos partes»); `src/server/modules/device-link/
routes/meet.ts`, línea 65 (`publish` y contesta enseguida); `src/server/platform/realtime/channel.ts`,
líneas 36 a 46 (más de 256 KB sin escribir cierran el canal con `slow`).

La cuenta del diseño supone que el celular espera a que la computadora reciba; pero la ruta `relay`
contesta 200 apenas publica, no cuando la computadora lo leyó. Un celular con buena subida y una
computadora con mala bajada pueden juntar más de 256 KB en el canal (cuatro lotes de 60 KB), y el
servidor cierra el canal de la computadora: se corta el respaldo de todo el vínculo, no solo la foto.
No es un ataque (lo puede provocar el celular de la misma persona, que ya puede cortar el vínculo de
otras formas) y **no lo pude comprobar**: no sé cuándo resuelve `stream.write` en el flujo del canal, y la
prueba de `meet.test.ts` lo mira con un oyente en el mismo proceso, que nunca es lento.

**Propuesta:** medirlo con una bajada lenta de verdad (la prueba de captura con red limitada) antes de
cambiar algo; si pasa, que `relayed.ts` espere un poco entre lotes de partes, o que la computadora avise
el avance (`got`) y el celular no mande más de dos partes adelante. **Costo:** una medición; el arreglo,
si hace falta, unas líneas.

### 6. Faltan pruebas que intenten algunos ataques — Mejora

Las que están y sirven: partes de otro `nonce`, de otro envío, repetidas, fuera de rango, con otro `of`,
que no son JPEG y sin el otro conectado (`sides.test.ts`); sin pedido, de otro pedido, en el celular y
desde la computadora (`files.test.ts`); el tope de lo retenido y el de 64 KB por los dos caminos; `what`
con HTML y U+202E, recortado; otra persona cierra el pedido; el diario sin el contenido de la parte; el
`file` más grande en un lote.

Las que faltan, de las que el § 11 nombra o de los puntos de arriba:

- La subida con un vínculo terminado da 409 (punto 1), con el corte justo después de la última parte.
- Que la foto sale sin metadatos: la captura mira solo que llegue de 1.200 × 800. Lo cuida el navegador
  (el `canvas` no copia EXIF) y, de nuevo, el servidor (b2a lo prueba), así que el riesgo es chico; pero el
  § 9 dice «una prueba lo comprueba». Alcanza con mandar en la captura una JPEG con ubicación en EXIF y
  mirar que lo subido no tenga el segmento `APP1`.
- Un `ask` que llega en la clave del celular no se muestra en la computadora (hoy está cubierto por cómo
  está armado `receiveFromPhone`, pero sin prueba).
- Dos lados iguales no hacen un lazo (punto 2); `data` mal formada (punto 3); un envío que cambia de
  `attempt` (punto 4).

**Costo:** unas seis pruebas, la mayoría con lo que ya arma `testing/photo-sides.ts`.

## Lo que miré y no encontré nada

- **Entrar sin permiso:** no hay rutas ni sesiones nuevas; el `nonce` sale de `crypto.getRandomValues`
  (16 letras; el `% 36` deja un sesgo chico, sin importancia: el celular lo ve en `ask` y no protege nada
  por ser secreto). El cambio de base64 en `sign-in/offline/enter.ts` y `proof-key.ts` da lo mismo que
  antes (las mismas sustituciones).
- **Permisos:** «Sacar con el celular» solo con el permiso, con conexión y sin otra subida; la subida es la
  de b2a y el servidor mira sesión, permiso y `before`; cambiar la persona cierra el pedido sin entregar.
- **Lo que entra de afuera:** cada parte pasa `wire.ts` (estricto, con topes), lo armado pasa `sniff`, y el
  servidor hace todo lo de b2a. Lo armado puede pesar hasta 2.027.565 bytes (45 × 45.057, no los 1,9 MB
  que dice el § 4), sin consecuencia: el servidor acepta más.
- **En el celular:** la medida se lee de la cabecera antes de abrir; si no se encuentra en los primeros
  512 KB, se rechaza («No se pudo leer la foto»): falla cerrado. Una imagen armada para engañar a esa
  lectura solo tumbaría la pestaña del propio celular de quien la elige.
- **La aplicación en el navegador:** la hoja y la franja muestran `what` como texto (Preact), sin
  `innerHTML`; `PhotoPick` no pide permisos nuevos; la política de contenido no cambia.
- **Datos personales y secretos:** nada se guarda; el servidor reenvía sin leer; el diario anota cuántas
  partes, nunca su contenido ni el pedido. Ningún secreto nuevo.
- **Sin conexión:** «Sacar con el celular» apagado sin servidor (E74).
- **Auditoría:** la de b2a, sin cambios (R10.9, como decidió Carlos).
- **Despliegue:** sin cambios en Caddy, puertos ni contenedores; `relayKb` sube a 2 MB por minuto por
  sesión, con su prueba.
- **Dependencias:** ninguna nueva; `pnpm audit --prod` sin fallas conocidas.

## Lo que no pude comprobar

- El punto 1 de punta a punta con dos navegadores: lo afirmo por el orden de los `await` y la condición
  de `watch.ts`, no por haberlo visto pasar.
- El punto 5: cuándo resuelve `stream.write` en el canal del servidor con un cliente de bajada lenta.
- Que Chrome y Safari no copien EXIF al `canvas`: es lo que hacen hoy, pero no lo miré con una foto de
  verdad.
