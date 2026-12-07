# Revisión de seguridad del diseño · 07 · Catálogo (`catalog`), parte b2b: la foto que la computadora le pide al celular

## Paso 4: el diseño

Se revisó [catalog-photo-request.md](catalog-photo-request.md) contra la constitución, las reglas de
[03](../../chapters/03-device-link/rules.md) (R10.1 a R10.9, E59 a E67, y E39b) y de
[07](../../chapters/07-catalog/rules.md) (R8.3, R8.4, R8.11, R8.12, E71 a E76), el diseño del vínculo
([device-link.md](device-link.md), § 5.3, § 7 y § 14.1) y las revisiones de seguridad del lector
([catalog-barcode-security-review.md](catalog-barcode-security-review.md)) y de la foto de b2a
([catalog-photo-code-security-review.md](catalog-photo-code-security-review.md)). Del código que el
diseño reutiliza se leyó: `src/app/modules/device-link/wire.ts`, `runtime/messages.ts`, `confirm.ts`,
`watch.ts`, `journal.ts`, `scanner/peer.ts` y `settings.ts`; `src/app/platform/peer/` (`transport.ts`,
`relayed.ts`, `direct.ts`, `rtc.ts`), `src/app/platform/scanner/` (`create.ts`, `shape.ts`,
`scanner.ts`, `peer.ts`), `src/app/platform/mirror/by-owner.ts`, `src/app/platform/settings.ts`,
`src/app/platform/server/api.ts` y `upload.ts`, `src/app/modules/catalog/photos/uploads.ts`; en el
servidor, `src/server/modules/device-link/` (`settings.ts`, `members.ts`, `guard.ts`, `routes/meet.ts`),
`src/server/platform/http.ts`, `settings.ts`, `guards.ts`, `limits/rate-limit.ts`,
`realtime/channel.ts` y `admission.ts`, `src/shared/contracts/device-link.ts` y `pairing.ts`; y
`deploy/Caddyfile`.

Gravedad:

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar datos personales.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**No encontré nada que frene.** El diseño toma lo que aprendió el lector: el pedido abierto vive en la
memoria de quien pide, una parte se usa solo con ese `nonce`, con el otro conectado, por la conexión que
espeja y con la confirmación al día; sin pedido abierto no se arma nada; lo armado se sube por la ruta de
siempre, con la sesión, el permiso, el `before` (que choca si otra persona cambió la foto mientras se
esperaba) y la auditoría de b2a; el servidor no lee ni guarda lo que pasa por el respaldo, y el `canvas`
del celular deja afuera la ubicación y el modelo. Tampoco hay rutas, secretos, dependencias ni cambios
de despliegue nuevos.

Lo que más importa:

- **La parte de 48 KB no entra** ni en un mensaje (64 KB con el sobre) ni en un lote del respaldo
  (60 KB) ni en el cuerpo que deja pasar Caddy (64 KB): como está, la foto no viaja, y por el respaldo
  puede cortar el vínculo entero. La corrección es achicar la parte, **no** subir los topes de 64 KB, que
  cuidan todas las rutas JSON (punto 1).
- **Es una excepción a «lo que llega del otro nunca escribe»** (diseño de 03, § 5.3): la foto que llega
  del celular dispara una subida con la sesión de la computadora. Está aprobada por la regla, pero tiene
  que quedar escrita como excepción, acotada y probada; la cabecera `X-Pairing` ya da una segunda
  barrera contra el celular cortado como perdido (E39b), que el diseño no nombra ni prueba (punto 2).
- **El pedido puede sobrevivir** más allá de lo que dice la regla: después de un `failed` con la pantalla
  cambiada, al salir y entrar otra persona en la misma pestaña, y sin un tope absoluto (punto 3).
- **Los reintentos usan el mismo `nonce`:** las partes de dos intentos se pueden mezclar, y el espejo no
  manda un `sending` igual al anterior (punto 4).

| # | Punto | Gravedad |
|---|---|---|
| 1 | La parte de 48 KB no entra en el mensaje, el lote ni el cuerpo; no subir los topes de 64 KB | Mejora (importante) |
| 2 | La foto que llega escribe con la sesión de la computadora: excepción a § 5.3 sin escribir; `X-Pairing` como segunda barrera, sin prueba | Mejora (importante) |
| 3 | El pedido que sobrevive: `failed` con la pantalla cambiada, cambio de persona en la pestaña, sin tope absoluto | Mejora (importante) |
| 4 | Reintentos con el mismo `nonce`: partes mezcladas, `sending` que no se vuelve a espejar, `of` de la parte contra el de `sending` | Mejora |
| 5 | Quién acepta qué: `ask` solo en el celular, `file` solo en quien pidió, los lados por el vínculo, `place` sin espejar | Mejora (menor) |
| 6 | Lo que llega por el directo no tiene tope antes de `JSON.parse`, y lo retenido por la confirmación tampoco | Mejora (menor) |
| 7 | El respaldo a 3 MB por minuto: un 429 a mitad de foto corta el vínculo, cerrar manda todo en paralelo, el oyente lento | Mejora |
| 8 | `maxSide` de hasta 4.096 y las imágenes que explotan al abrirse, en el celular | Mejora (menor) |
| 9 | El esquema de `what`: definirlo, recortar en la computadora y sin caracteres de control ni de dirección | Mejora (menor) |
| 10 | Que nada de la foto ni del `nonce` vaya al diario, y probar que no salen metadatos | Mejora (menor) |
| 11 | La auditoría no dice que la foto vino del celular | Mejora (menor, decide Carlos) |
| 12 | Faltan en § 11 las pruebas que intentan cada ataque | Mejora |

## Los puntos

### 1. La parte de 48 KB no entra en el mensaje, el lote ni el cuerpo — Mejora (importante)

**Dónde:** § 1 («partes de hasta 48 KB (en base64, 64 KB: el tope de un mensaje)»), § 3 («el contrato de
`relay` acepta cualquier mensaje de hasta 64 KB») y § 4, el esquema de `file`
(`data: base64.check(z.maxLength(65_536))`).

Las cuentas, con el código de hoy:

- 48 KB son 49.152 bytes; en base64, **65.536 caracteres**. El mensaje entero
  (`{"t":"file","nonce":"…16…","part":39,"of":40,"data":"…"}`) suma unos 70 más: **65.610 bytes**.
- `transport.ts` rechaza al mandar todo mensaje de más de `maxMessageBytes` (65.536): `send` devuelve
  `false` y **la parte no sale nunca**, ni por el directo ni por el servidor. A los 20 s, `failed`.
- Por el servidor hay dos topes más chicos: el lote de `relayed.ts` (`platformSettings.relayed.maxBytes`,
  61.440 bytes; «uno solo siempre entra», así que un mensaje más grande sale solo) y el cuerpo de
  `/api/*`: `bodyLimitBytes` (65.536) en el servidor y `max_size 64KB` en Caddy, que con go-humanize son
  64.000 bytes (no lo comprobé en su código; en cualquier caso manda el más chico). El cuerpo es el
  mensaje más `{"messages":[…]}`.

Qué pasa si alguien «lo arregla» ajustando un número: con una parte de 47 KB el mensaje pasa
`transport.ts` (64.250 bytes), sale solo en un lote y Caddy lo corta con 413; `relayed.ts` recibe
`false`, **cierra el transporte con `lost` y el vínculo entero se cae** (el espejo, el lector), a cada
foto. Y la tentación de subir `bodyLimitBytes` o el `max_size` de Caddy para que entre abre **todas** las
rutas JSON a cuerpos más grandes: más memoria por pedido sin sesión, más trabajo de `JSON.parse` antes de
cualquier límite.

**Propuesta:** dejar los topes de 64 KB como están y achicar la parte para que el mensaje entero quepa en
el lote del respaldo: **44 KB (45.056 bytes) dan 60.076 caracteres de base64 y unos 60.150 bytes con el
sobre**, debajo de 61.440. En el esquema, `data` hasta 60.076 (o 60.000 con partes de 45.000 bytes) y
`of` hasta 45, así sigue entrando 1,9 MB. Con el tamaño de la parte con nombre en `platformSettings`, al
lado de `relayed.maxBytes`, y una prueba que arme el `file` más grande posible y compruebe que
`bytesOf(JSON.stringify(m)) <= relayed.maxBytes` y que el lote cabe en `bodyLimitBytes` y en los 64.000 de
Caddy. Corregir en § 3 la frase del contrato de `relay`: acepta hasta 100 mensajes en un cuerpo de
64 KB, no «cualquier mensaje de hasta 64 KB». **Costo:** cambiar dos números y una prueba.

### 2. La foto que llega escribe con la sesión de la computadora — Mejora (importante)

**Dónde:** § 4 («Armar»: `onPhoto(new File(…))`), § 5 (`startUpload(target, file)`), § 9 («Quién»); y el
diseño de 03, § 5.3: «Lo que cambia algo (un POST) lo hace solo el dispositivo donde se tocó […] así un
cambio que llega del otro nunca escribe».

La regla lo pide (R10.3, R8.12: la foto se sube al llegar), así que no es un error; pero es **la primera
vez que algo que llega del otro dispositivo termina en un POST**, y el diseño no lo dice. Lo que hoy lo
hace seguro está repartido: el toque en la computadora abre el pedido, el `nonce` vive en su memoria, se
usa una vez y solo con el otro conectado. Si eso no queda escrito como la condición de la excepción, el
punto de enganche `peerFiles` (que es de la plataforma y lo van a usar Compras y Tickets) se puede
generalizar a «el otro manda un archivo y se guarda».

El ataque que queda, paso a paso (el de E39b):

1. Una persona tiene el celular vinculado «Directo». Se lo roban desbloqueado, con Ferrebress abierto.
2. La persona, desde la computadora, pide «Sacar con el celular» para «Martillo carpintero» (no sabe del
   robo), o ya había un pedido abierto.
3. Un Administrador corta el celular como perdido. El vínculo termina en el servidor, pero por el directo
   la computadora sigue aceptando lo del celular hasta que vence su confirmación (`confirm.maxAgeMs`, 4
   minutos).
4. El ladrón toca «Elegir de la galería» y manda una imagen cualquiera. Llega con el `nonce` correcto y
   con el otro «conectado»: la computadora la sube con la sesión de la persona, y la auditoría dice que
   ella le puso esa foto al producto.

Lo que lo frena hoy, sin que el diseño lo diga: mientras la computadora espeja, `watch.ts` le suma
`X-Pairing` a toda escritura, también a la subida (`upload.ts` usa `requestHeaders(path, true)`); el
servidor (`guard.ts`, `stillPaired`) ve que el vínculo ya no existe y contesta 409 `pairing-ended`. Es una
buena segunda barrera, pero depende de un detalle de otro módulo, y nadie la prueba para este camino.

**Propuesta:**

- En § 4 y en la Seguridad, escribir la excepción y sus condiciones: «una foto que llega del otro se sube
  solo para un pedido abierto con un toque en este dispositivo, con su `nonce`, una vez, con el otro
  conectado y dentro del plazo del pedido; la subida lleva `X-Pairing`, así un vínculo que terminó la
  rechaza en el servidor». Y una línea en `device-link.md`, § 5.3 y § 14.1 («Un mensaje del protocolo»),
  que la nombre como la única excepción.
- Que `peerFiles` no entregue partes a cualquiera: `expect(nonce)` desde el pedido, y el vínculo tira sin
  guardar ni pasar las partes de un `nonce` que nadie espera (hoy el diseño lo hace en el pedido; mejor
  tirarlas lo antes posible, ver también el punto 6).
- La prueba del punto 12: «celular cortado como perdido con un pedido abierto y la foto en camino: la foto
  no queda puesta y el servidor contesta `pairing-ended`».

**Costo:** texto y una prueba del servidor con la subida y la cabecera; `expect` son unas líneas.

### 3. El pedido que sobrevive — Mejora (importante)

**Dónde:** § 4, «No llegó entera» («deja `ask` como estaba») y «Cerrar» («Cambiar de pantalla cierra el
pedido, salvo que ya esté llegando»; «Un pedido que espera vence a los `photoRequest.waitMs`»).

Tres caminos por los que el pedido queda abierto más de lo que dicen R10.6 y R10.7:

**a. `failed` después de cambiar de pantalla.**

1. En la computadora, ficha de «Martillo», «Sacar con el celular». El celular empieza a mandar
   (`sending` puesto).
2. La persona se va a otra pantalla (Vender): el pedido sigue, porque «ya está llegando» (E73).
3. Se corta la conexión: `failed`, y el diseño deja `ask` como estaba. Ya no está «llegando», pero
   nadie vuelve a mirar si la pantalla cambió: el pedido queda abierto en una pantalla que no lo muestra,
   con `onPhoto` apuntando a «Martillo», y el botón de la ficha apagado (`busy`).
4. Diez minutos después, alguien con el celular (la persona sin darse cuenta, o el que lo tiene en la mano)
   toca «Sacar la foto» en el pedido que sigue a pantalla completa: la foto se sube a «Martillo» mientras
   en la computadora se está vendiendo. El aviso con «Deshacer» dura 5 s y puede pasar desapercibido.

Además, ¿el plazo de 10 minutos corre mientras hay un `failed`? El diseño dice «un pedido que espera»; con
`sending` puesto o después de un `failed`, no queda claro.

**b. Otra persona en la misma pestaña.** Salir no recarga la página (`router.ts`; solo `update.ts` llama a
`location.reload`): el servicio del pedido sigue en memoria.

1. La persona A pide una foto y el celular empieza a mandar. A sale de la sesión: la pantalla cambia a la
   entrada, pero el pedido sigue (está «llegando»). El transporte se cierra con el adiós `signout`:
   `failed`, y `ask` queda.
2. La persona B entra en esa misma pestaña y tiene su propio celular vinculado. Al espejar, el valor
   `photo-request.computer` todavía tiene el `ask` de A: el celular de B dice «La computadora quiere una
   foto de Martillo carpintero».
3. Si B la saca, la computadora la sube con la sesión de B a «Martillo» (el `target` que vio A). El
   servidor mira el permiso de B, así que no cambia nada que B no pueda cambiar; pero es un pedido de otra
   persona que pasa de una sesión a otra.

**c. Sin tope absoluto.** El plazo de 20 s se reinicia con cada parte. Un celular que manda `sending` con
`of: 40` y una parte cada 19 s mantiene el pedido 12 minutos y medio, y con un `sending` nuevo (punto 4),
sin fin: la computadora no puede pedir otra foto (R10.8) hasta que alguien toque «Cancelar».

**Propuesta:**

- Al pasar a `failed`, si la pantalla ya cambió, el pedido se cierra en los dos (como R10.7 sin la
  excepción, que solo vale mientras llega).
- Cerrar el pedido sin excepción, y tirar lo que llegó, cuando cambia la persona o se cierra la sesión
  (el mismo `who` que usa `watch.ts`), y cuando el vínculo pasa a `unlinked` o `none`.
- Un tope absoluto desde que se abre (por ejemplo, los mismos 10 minutos de `waitMs`, contando también
  mientras llega y después de un `failed`), con nombre en `platformSettings.photoRequest`.

**Costo:** unas líneas en `platform/photo-request/` y tres pruebas.

### 4. Reintentos con el mismo `nonce` — Mejora

**Dónde:** § 4, «Lo que se espeja» y «No llegó entera» («Un `sending` nuevo del mismo pedido empieza de
cero»; «una parte repetida o fuera de rango no cuenta»).

- **El espejo no manda un valor igual al anterior.** `mirrorByOwner` (`by-owner.ts`, `shareNow`) compara el
  JSON con el último y, si es el mismo, no sale. Si el celular reintenta la misma foto, escribe otra vez
  `sending: { nonce, of: 12 }`, idéntico: la computadora **no se entera** de que es un `sending` nuevo y
  no puede «empezar de cero». Lo mismo con `failed: nonce` la segunda vez.
- **Las partes de dos intentos se mezclan.** El primer intento se corta; algunas de sus partes siguen en
  camino (en la cola de `relayed.ts`, retenidas por `confirm.gate`, o en el canal). El celular reintenta
  con otra foto (la persona sacó otra), con el mismo `nonce`. A la computadora le llegan la parte 3 de la
  primera y después la 3 de la segunda, que «repetida, no cuenta»: arma una imagen con pedazos de dos
  fotos. Empieza con `FF D8 FF`, pasa el control de § 4 y se sube; el servidor la decodifica (o no) y, si
  puede, guarda una foto rota en el producto.
- **`of` en dos lugares.** Cada parte trae `of` y `sending` también. Si no coinciden (un celular con un
  error, o uno que manda `of: 40` en las partes y `of: 2` en `sending`), el diseño no dice cuál manda.
- **El orden entre el espejo y las partes.** Por el respaldo el espejo junta los cambios 150 ms
  (`mirror.coalesceMs`) y las partes no: la parte 0 puede llegar antes que el `sending`. El diseño no
  dice si una parte sin `sending` se guarda o se tira.

**Propuesta:** un número por intento: `sending: { nonce, attempt, of }` con `attempt` al azar (8 letras),
el mismo `attempt` en cada mensaje `file` y en `failed`. La computadora guarda solo las partes del
`attempt` de ahora; un `attempt` nuevo tira lo anterior; una parte con `of` distinto al de `sending` no
cuenta. Y decir qué pasa con una parte que llega antes de su `sending` (guardarla, si el `nonce` es el del
pedido, hasta el tope de partes; o tirarla y dejar que el plazo la dé por perdida). **Costo:** un campo en
el esquema y en el mensaje, y dos pruebas.

### 5. Quién acepta qué — Mejora (menor)

**Dónde:** § 4, «Lo que se espeja» y la tabla de estados; `platform/scanner/scanner.ts`, `phone: isPhone`.

- El diseño dice qué escribe cada lado, pero no qué ignora cada uno. Un celular modificado (o con otra
  versión) que escribe `ask` en su valor: la computadora no tiene que mostrar nada ni ofrecer mandar. Y
  una computadora que manda `file` al celular: el celular no tiene pedido propio y lo tiene que tirar.
- Los lados salen de `isPhone`, que lee el navegador; el vínculo ya sabe de qué lado es cada uno
  (`PairingView.side`, que pone el servidor). Una tableta o un navegador con otra marca de dispositivo
  puede creerse del lado que no es: los dos escriben la misma clave y el pedido no funciona, o se ofrece
  en el lado equivocado.
- `place` viaja en el valor espejado y el celular no lo usa: es de la pantalla de la computadora, que ya lo
  tiene en memoria. Como en el lector (revisión de b1, punto 1), lo que se decide se decide con lo de la
  memoria, nunca con lo espejado.

**Propuesta:** escribir en § 4 que la computadora solo lee del celular `sending`, `cancel` y las partes, y
el celular solo lee de la computadora `ask`, `got` y `failed`; que el lado sale del vínculo cuando hay uno;
y sacar `place` del valor espejado. **Costo:** bajo.

### 6. Lo que llega por el directo no tiene tope antes de `JSON.parse` — Mejora (menor)

**Dónde:** § 9 («cada parte se valida con `wire.ts` (tamaños…)»); `transport.ts`, `deliver`; `rtc.ts`,
`wrap`; `confirm.ts`, `gate` (`held`).

El tope de 64 KB de `transport.ts` se mira **solo al mandar**. Lo que llega por el canal de datos se pasa a
`JSON.parse` entero y recién después `wire.ts` mira el largo de `data`. Y mientras la confirmación no está
fresca, `confirm.gate` guarda en `held` cada mensaje que llega, sin tope, hasta que el servidor contesta.

1. Un celular vinculado con la aplicación modificada (lo tiene que controlar alguien con la sesión de la
   persona, o uno robado en los 4 minutos de E39b) manda por el directo mensajes de varios MB, o miles de
   partes de 64 KB con un `nonce` cualquiera, justo cuando la confirmación venció.
2. La computadora los parsea todos y los retiene en `held` hasta que vuelve el `check`. Si el servidor
   tarda, la pestaña de la computadora se pone lenta o se cae.

No pude comprobar qué hace Chrome con un mensaje entrante más grande que el `max-message-size` que
anuncia; por eso no doy por hecho que el navegador lo corte. Es anterior a este módulo (03), pero `file`
es el primer mensaje que lleva datos grandes a propósito.

**Propuesta:** en `deliver`, tirar (y anotar en el diario, sin contenido) todo texto de más de
`maxMessageBytes` antes de `JSON.parse`; tirar las partes `file` de un `nonce` que nadie espera antes de
la puerta de la confirmación (punto 2, `expect`); y un tope de mensajes retenidos en `held` (por ejemplo,
las 45 partes de una foto más los parches de un lote), pasado el cual se cierra la conexión con `lost`.
**Costo:** unas líneas en la plataforma y en `confirm.ts`, y dos pruebas; es una tarea de código común
(constitución, «Trabajo en paralelo»).

### 7. El respaldo a 3 MB por minuto — Mejora

**Dónde:** § 3 («El tope de bytes del respaldo sube de 1 MB a 3 MB por minuto y por persona»), § 9
(«Abuso»); `routes/meet.ts`, `relay`; `relayed.ts`; `realtime/channel.ts`.

Subir el tope está bien: es por sesión, el servidor solo reenvía, el cuerpo sigue en 64 KB y nadie puede
gastarle el tope a otro (la clave es la sesión de quien manda). Lo que falta decir:

- **Es por sesión, no por persona** (`device-link:relay-kb:<sesión>`): el celular y la computadora tienen 3 MB
  cada uno. Corregir el texto.
- **Un 429 a mitad de foto corta el vínculo.** `relayed.ts` trata cualquier `false` de `send` como
  conexión perdida y cierra el transporte. Cinco fotos seguidas en un minuto (o una foto con el espejo
  mandando mucho) llegan al tope, el lote siguiente da 429 y se cae el respaldo entero por un minuto, el
  lector incluido. No es un ataque de otro, pero un celular modificado puede hacerlo a voluntad contra su
  propio vínculo.
- **Cerrar manda todo en paralelo.** Al cerrar, `relayed.ts` saca lo que quedaba «sin esperar
  respuesta», todos los lotes a la vez. Si el celular oculta la pestaña a mitad de una foto (el adiós
  `hidden`), salen hasta 40 POST de 60 KB juntos: unos 2,4 MB de datos móviles y del tope, para una foto
  que la computadora ya va a dar por fallada (se cerró la conexión).
- **El oyente lento.** El servidor contesta el lote en cuanto lo publica, no cuando la computadora lo
  recibió; el canal de la computadora se cierra como lento con 256 KB sin escribir
  (`realtimeSettings.maxPendingBytes`). Cuatro partes sin leer cierran el canal, con todos sus temas. A
  3 MB por minuto (unos 51 KB/s) en una notebook con internet que va y viene, puede pasar.

**Propuesta:** al cerrar, no sacar las partes `file` pendientes (solo los mensajes de control: el adiós, la
pausa); con un 429, que el pedido pase a `failed` y el respaldo espere el `Retry-After` en vez de cerrarse
(o, si eso es mucho para esta parte, decirlo en el diseño como límite conocido); y comprobar en la prueba
de la ruta `relay` con partes que una foto de 1,9 MB pasa por el canal sin cerrarlo por lento con el
`maxPendingBytes` de hoy. **Costo:** unas líneas en `relayed.ts` (código común) y dos pruebas.

### 8. `maxSide` de hasta 4.096 y las imágenes que explotan al abrirse — Mejora (menor)

**Dónde:** § 4, «Pedir» (`maxSide` de 320 a 4.096) y «Achicar en el celular».

- `maxSide` lo pone la computadora y el celular lo obedece. Con 4.096, el `canvas` es de 4.096 × 3.072
  (unos 50 MB) además del bitmap de 48 MB: en el Android con poca memoria que menciona R10.2, la pestaña se
  cae. Y con 4.096 una JPEG a calidad 0,5 puede seguir pasando de 1,9 MB: el diseño no dice qué pasa
  entonces (¿se manda igual y la computadora la rechaza?).
- `createImageBitmap(file)` decodifica la imagen entera antes de achicarla. Una PNG de 30.000 × 30.000 de
  pocos KB (las hay, y llegan por mensajería a la galería) pide varios GB al abrirse. La elige la persona,
  así que el daño es su propia pestaña; no pude comprobar dónde corta Chrome en Android.

**Propuesta:** el tope de `maxSide` en 2.048 (o el que necesiten Compras y Tickets, con nombre en
`platformSettings.photoRequest`); si después de bajar la calidad a 0,5 sigue pasando de 1,9 MB, no mandar
y decir «No se pudo leer la foto»; y leer el ancho y el alto de la cabecera (los 16 bytes del diseño no
alcanzan: hace falta el IHDR de PNG, el SOF de JPEG, el VP8 de WebP) antes de abrirla, y no abrir una de
más de, por ejemplo, 50 MP. **Costo:** bajo el tope; la lectura de las medidas, unas 40 líneas y sus
pruebas.

### 9. El esquema de `what` — Mejora (menor)

**Dónde:** § 4, «Pedir» («hasta 120 letras») y § 9 («largo y letras»).

`what` sale de la descripción del producto, que muchas veces viene de la lista de un proveedor. Se muestra
como texto, así que no hay inyección de HTML; pero «letras» no está definido:

- si el esquema es estricto con letras y números, una descripción con `"`, `½`, `Ø`, `×` o `/` hace que el
  valor entero de la computadora no pase el esquema en el celular, y **el pedido no aparece** (el espejo lo
  descarta sin avisar);
- si es libre, una descripción con caracteres que dan vuelta el texto (U+202E) o saltos de línea muestra
  en el celular otra cosa que lo que se pidió.

**Propuesta:** el esquema de `what`: de 1 a 120 caracteres, sin caracteres de control (`\p{Cc}`) ni los de
dirección (U+202A a U+202E, U+2066 a U+2069), sin saltos de línea; cualquier otra letra o signo, sí. Y que
la computadora arme `what` recortando la descripción a lo que entra y sacando esos caracteres, así nunca
manda algo que el otro descarta. **Costo:** bajo.

### 10. El diario y los metadatos — Mejora (menor)

**Dónde:** § 4 («Recibir»); `journal.ts` (se guarda en el dispositivo y sobrevive a recargar); § 1 («El
`canvas` no copia nada del archivo»).

- El diario anota lo que se descarta. Para `file`, que anote solo el tipo, `part` y `of`; nunca `data` ni el
  `nonce`. El diseño no lo dice y el diario queda guardado en el dispositivo.
- Que la foto que sale del celular no lleve la ubicación es una promesa útil también para Compras y
  Tickets (sus fotos pueden no pasar por el achicador del servidor de b2a). Merece una prueba.

**Propuesta:** una línea en § 4 sobre el diario; y en la prueba de capturas (donde se achica de verdad),
comprobar que los bytes que salen no tienen un segmento APP1 `Exif`. **Costo:** bajo.

### 11. La auditoría no dice que la foto vino del celular — Mejora (menor, decide Carlos)

**Dónde:** § 9, «La auditoría»; R10.9 («como si se hubiera elegido en la computadora»).

Con el ataque del punto 2 (si la segunda barrera fallara), lo único que queda es una fila que dice que la
persona de la computadora puso la foto. Saber que vino del celular ayudaría a entender un caso así. La
regla dice expresamente que se anota igual que si se hubiera elegido en la computadora, así que cambiarlo es
un cambio de regla: **se le ofrece a Carlos**, no se cambia acá. **Costo:** un dato sin personas
(`via: 'phone'`) en el evento de la foto, si Carlos lo quiere.

### 12. Faltan en § 11 las pruebas que intentan cada ataque — Mejora

La fila «Seguridad» de § 11 está bien. Le faltan, por lo de arriba:

- el mensaje `file` más grande posible cabe en un lote del respaldo y en el cuerpo de 64 KB (punto 1);
- un celular cortado como perdido con un pedido abierto y la foto en camino: no queda puesta, el servidor
  contesta `pairing-ended` (punto 2);
- `failed` después de cambiar de pantalla cierra el pedido en los dos; salir de la sesión lo cierra aunque
  esté llegando; otra persona que entra en la pestaña no ve el pedido de la anterior; el tope absoluto con
  partes cada 19 s (punto 3);
- dos intentos con el mismo `nonce`: no se mezclan partes; una parte con `of` distinto al de `sending` no
  cuenta (punto 4);
- la computadora no muestra un `ask` del celular; el celular tira un `file` (punto 5);
- un mensaje de más de 64 KB por el directo no llega a `JSON.parse`; el tope de `held` (punto 6);
- al cerrar el respaldo a mitad de una foto no salen las partes que quedaban; un 429 a mitad de foto deja
  `failed` (punto 7);
- un `maxSide` fuera de rango y un `what` con U+202E no pasan el esquema (puntos 8 y 9).

**Costo:** son pruebas unitarias con los transportes de mentira que el diseño ya prevé, salvo la del punto
2, que es del servidor.

## Lo que miré y no encontré nada

- **Entrar sin permiso:** no hay rutas ni sesiones nuevas. Por el respaldo, cada lote pasa por
  `toOther` (vínculo de la sesión, el otro escuchando, su sesión abierta): un dispositivo sin vínculo o con
  otra persona no puede mandar partes (E38, E39).
- **Permisos:** subir la foto pide «Cambiar los datos de un producto» en el servidor, con la sesión de la
  computadora al momento de subir; un permiso quitado durante los 10 minutos de espera hace que el
  servidor la rechace. El `before` del `target` hace que choque si otra persona cambió la foto mientras se
  esperaba (R1.5).
- **Ver lo ajeno:** lo único del otro lado que ve el celular es `what` (la descripción de un producto),
  salvo el caso del punto 3b.
- **Inyección:** el servidor no lee lo que reenvía; la computadora sube un `File` con nombre y tipo fijos
  (`celular.jpg`, `image/jpeg`), y el servidor hace todo lo de b2a (firmas, el contenedor que achica). Sin
  SQL ni rutas de archivo nuevas.
- **La aplicación en el navegador:** la política de contenido no cambia (`img-src` ya admite `blob:`);
  `what` se muestra como texto; las dos cajas de archivo no necesitan permisos nuevos (la cámara propia del
  teléfono no usa `getUserMedia`).
- **Sin conexión:** «Sacar con el celular» está apagado sin servidor (E74), así que los 30 minutos que la
  confirmación aguanta sin internet no abren nada.
- **Secretos y despliegue:** ninguno nuevo; `relayKb` es un número del código, no del `.env`. Caddy y los
  topes de 64 KB no cambian (y no tienen que cambiar, punto 1).
- **Dependencias:** ninguna nueva (`createImageBitmap`, `OffscreenCanvas` y `canvas` son del navegador).

## Lo que no pude comprobar

- Qué hace Chrome (Android y escritorio) con un mensaje entrante del canal de datos más grande que el
  `max-message-size` que anuncia (punto 6).
- Dónde corta Chrome en Android la decodificación de una imagen enorme con `createImageBitmap` (punto 8).
- Que `max_size 64KB` de Caddy sean 64.000 bytes: Caddy lo lee con `humanize.ParseBytes`; que «KB» sea de
  1.000 es lo que recuerdo de go-humanize, no lo leí en su código (punto 1; no cambia la propuesta).

## Fuentes

- [Caddy, `request_body`](https://caddyserver.com/docs/caddyfile/directives/request_body)
- [Caddy 2.6.2, `requestbody/caddyfile.go` (usa `humanize.ParseBytes`)](https://sources.debian.org/src/caddy/2.6.2-14/modules/caddyhttp/requestbody/caddyfile.go)
