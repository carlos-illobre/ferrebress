# Diseño técnico · 07 · Catálogo (`catalog`), parte b2b: la foto que la computadora le pide al celular

Implementa la parte b2b del [capítulo 07](../../chapters/07-catalog/rules.md): R8.12, con sus
escenarios E71 a E76, y lo que cambia de R8.3 y R8.11; las fotos para la computadora del
[capítulo 03](../../chapters/03-device-link/rules.md), R10.1 a R10.9, con E59 a E67. Las pantallas son
las de [07](../../chapters/07-catalog/screens.md) (la ficha) y
[03](../../chapters/03-device-link/screens.md) (pantalla 3). Se apoya en el vínculo
([device-link.md](device-link.md)), en el lector ([catalog-barcode.md](catalog-barcode.md), § 5), que es
el mismo patrón, y en la foto desde el mismo dispositivo ([catalog-photo.md](catalog-photo.md)).

Las revisiones: [diseño](catalog-photo-request-design-review.md) y
[seguridad](catalog-photo-request-security-review.md); qué se hizo con cada punto, en el § 14.

## 1. La idea técnica

- **Es el lector con otra respuesta.** El lector le pide al otro dispositivo un código por el espejo
  (`platform/scanner/`); el pedido de foto (`photoRequest`, glosario) le pide una imagen, con el mismo
  esquema: un valor espejado por lado (`mirrorByOwner`), un número por pedido (`nonce`), el pedido
  abierto en la memoria de quien lo pide y el estado del otro dispositivo (`otherDevice`). Es un
  servicio de la plataforma: no sabe de productos.
- **La imagen no viaja por el espejo** sino por la misma conexión del vínculo, como **un mensaje nuevo
  del protocolo, `file`, en partes de 44 KB**. El espejo guarda valores con nombre que se repiten en
  cada foto del espejo (`snapshot`); una imagen no es un valor. Y no es un tema del canal (como lo
  nombraba la tabla del § 14.1 de 03) porque así, con el directo, no pasa por el servidor. Lleva la
  misma confirmación que el espejo (§ 7 de 03): nada entra ni sale sin ella. Por el respaldo, el
  servidor la reenvía como cualquier lote, sin guardarla (R10.5).
- **El celular la achica antes de mandarla** (R10.3) a JPEG, con el lado más largo que pide la
  pantalla. El dibujo en un `canvas` no copia nada del archivo: sin ubicación ni modelo.
- **La computadora la recibe como un archivo elegido:** el pedido le entrega a la pantalla un `File`
  JPEG, y el catálogo lo sube con `startUpload` (diseño de la foto, § 5), con todo lo de b2a. El servidor
  no sabe que la foto vino del celular (R10.9).
- **Es la única excepción a «lo que llega del otro nunca escribe»** (diseño de 03, § 5.3), y está
  acotada (§ 9): solo una foto que esta computadora pidió, con un toque de la persona, por la conexión que
  espeja, con la confirmación al día y antes de que venza el pedido; y la subida lleva `X-Pairing`, así un
  vínculo que terminó (un celular cortado como perdido, Zócalo 03 · E39b) da 409 `pairing-ended` en el servidor.
- **Sacar la foto oculta la página del celular** (la cámara y, en Android, la galería son otra
  aplicación), y ocultarse corta el vínculo (R6.4). El pedido lo da por hecho: el celular avisa antes de
  abrir la cámara, la computadora sigue esperando, y la foto sale cuando vuelven a estar conectados.
- **Sin el vínculo, el pedido no existe** (ADR-020): la plataforma no importa nada de `device-link`;
  el vínculo llena los puntos de enganche. Sin él, la ficha no ofrece «Sacar con el celular».

## 2. Entidades

Ninguna. Nada se guarda: ni el pedido ni la imagen que viaja.

## 3. El servidor

- **Ninguna ruta nueva.** Por el respaldo, las partes van por `POST /api/device-link/relay`, como los
  parches. El contrato de `relay` acepta hasta 100 mensajes en un cuerpo de 64 KB (`bodyLimitBytes` y el
  de Caddy); esos topes no cambian, porque cuidan todas las rutas JSON. La parte de 44 KB está pensada para
  entrar en un lote (§ 4).
- **El tope de bytes del respaldo sube de 1 MB a 2 MB por minuto, por sesión**
  (`deviceLinkSettings.limits.relayKb`). Una foto de 1.200 px pesa de 150 a 250 KB, unos 330 KB en base64:
  con 2 MB entran unas cinco por minuto además del espejo. El de los mensajes (600 por minuto) alcanza:
  una foto son unos 8. **Una foto del tope no entra por el respaldo:** 1,9 MB son unos 2,5 MB en base64,
  más que los 2 MB de un minuto; el servidor contesta 429, el respaldo espera y reintenta tres veces, y la
  foto falla por silencio. Por el directo llega. Al catálogo no le pasa: pide 1.200 px.
- **El canal de la computadora y el «por lento»:** el respaldo del celular manda un lote por vez y
  espera la respuesta, pero la ruta `relay` contesta apenas publica, no cuando la computadora lo leyó.
  Con una computadora de bajada muy mala, se podrían juntar más de 256 KB
  (`realtimeSettings.maxPendingBytes`) y el canal se cerraría por lento; la foto fallaría y el pedido
  seguiría. Con las fotos de 1.200 px (unos 250 KB, cinco lotes) es poco probable. No está medido: se
  mide en el local si pasa, y la salida es que la ruta conteste cuando el canal tenga lugar.
- **La seguridad la sigue poniendo `members.ts`** en cada lote (diseño de 03, § 4.3), y la subida, la
  ruta de b2a con `X-Pairing`.
- **Con varias copias del servidor** el respaldo pasaría a `LISTEN/NOTIFY`, que acepta unos 8 KB por
  aviso: ni la foto del espejo ni estas partes entrarían. No pasa hoy; queda anotado en el diseño de 03.

## 4. La aplicación: el pedido de foto (Zócalo 03 · R10)

### Los números, en `platformSettings.photoRequest`

| Número | Valor | De dónde sale |
|---|---|---|
| `partBytes` | 45.056 (44 KB) | El mensaje entero entra en un lote del respaldo (61.440) |
| `maxParts` | 45 | 45 × 44 KB = 1,9 MB, el tope de lo armado |
| `quiet` | 20 s | Sin una parte nueva, la foto no llegó (R10.5) |
| `travelMax` | 2 min | Lo más que puede durar un envío, aunque lleguen partes |
| `waitMs` | 10 min | Lo que espera un pedido sin foto (R10.6), como el lector |
| `maxSide` | de 320 a 2.048 | Lo que puede pedir una pantalla; el catálogo pide 1.200 |
| `maxSourcePixels` | 50 MP | Una foto más grande no se abre en el celular |
| `quality` | 0,85, y baja de a 0,1 hasta 0,5 | Hasta que entre en 1,9 MB |
| `whatMax` | 160 | Lo que muestra el celular |

### El mensaje `file`, en `device-link/wire.ts`

```ts
file: z.strictObject({
  t: oneOf(['file']),
  nonce,                         // el del pedido
  attempt: count(1),             // el envío: cada reintento suma uno
  part: count(0),                // de 0 a of - 1
  of: count(1).check(z.maximum(photoRequest.maxParts)),
  data: base64Of(photoRequest.partBytes), // hasta 60.076 letras
}),
```

- **Entra en un lote:** el `file` más grande, con el sobre, son unos 60.150 bytes, debajo de los 61.440
  de `relayed.maxBytes`, y el lote, debajo de los 64 KB del cuerpo. Una prueba arma el más grande y lo
  comprueba.
- **Mandar y recibir, juntos en `device-link/runtime/files.ts`:** mandar parte los bytes y manda cada
  parte por la conexión que espeja, con `confirm.gate` como un parche; recibir es el manejador de `file`
  en `runtime/messages.ts`, que pasa por la misma puerta que el espejo (`intoMirror`: solo por la
  conexión que espeja y con la confirmación al día) y se lo da al punto de enganche. **Las partes de un
  `nonce` que nadie espera se tiran antes de la puerta**, así no se retienen mientras se confirma.
- **El orden:** por el directo, el canal es ordenado y confiable (`ordered: true` en `rtc.ts`); por el
  servidor, `relayed.ts` manda un lote por vez y el siguiente cuando contesta el anterior.
- **El diario** anota que salió o llegó una parte de un envío, sin `data` ni `nonce`.

### Lo que el vínculo arregla de paso, en código común

- **Lo que llega** se mide antes de `JSON.parse`: un texto de más de `maxMessageBytes` se tira y el
  diario anota `too-big` (`transport.ts`, `deliver`, por el directo y por el respaldo).
- **Lo retenido por la confirmación tiene tope** (`confirm.ts`, `held`): 128 mensajes
  (`deviceLinkSettings.confirm.heldMax`), las 45 partes de una foto con lugar para los parches; pasado,
  `onOverflow` cierra la conexión con `lost`.
- **Un 429 del respaldo no corta el vínculo enseguida:** `relayed.ts` espera el `Retry-After` y reenvía
  el mismo lote, hasta tres veces (`platformSettings.relayed.retries`); a la cuarta cierra con `lost`. La
  foto puede tardar más; si pasan los 20 s sin una parte, falla.
- **Al cerrar el respaldo no salen las partes pendientes:** solo los mensajes de control (el adiós, la
  pausa). Una foto cortada por ocultar la página no gasta datos que ya no sirven.
- **El dueño gana en su propio valor** (`mirror/by-owner.ts`): si la foto del espejo del otro trae un
  valor distinto en la clave de este lado, el dueño lo vuelve a escribir con un reloj más alto. Hoy, al
  reconectar, la foto del espejo de la computadora pisa el valor del celular, y lo que el celular escribió
  estando oculto no llegaría nunca. Le sirve también al lector.

### Los puntos de enganche, en `platform/peer/`

```ts
// other.ts: el estado del otro dispositivo, el mismo para el lector y para la foto
// (antes `scannerPeer`, en platform/scanner/peer.ts).
export const otherDevice = createStore<OtherDevice>({ kind: 'none' });

// files.ts: mandar y recibir archivos con el otro.
export type PeerFiles = {
  side: 'phone' | 'computer';                                       // el de este, según el vínculo
  send(nonce: string, attempt: number, bytes: Uint8Array): boolean; // false: sin conexión
  expect(nonce: string | null, listener?: (part: FilePart) => void): void;
  vouch(): Record<string, string>;  // las cabeceras del vínculo de ahora (`X-Pairing`)
};
export const peerFiles = createStore<PeerFiles | undefined>(undefined);
```

Los llena el vínculo mientras está vivo: `otherDevice` en `device-link/other/fill.ts` y `peerFiles` en
`device-link/other/files.ts`. **El lado sale del vínculo**, no del
navegador: pide la computadora del vínculo y saca la foto su celular. La computadora no muestra un pedido
que venga del celular, y el celular no acepta partes.

### El pedido, `platform/photo-request/`

Un servicio de la plataforma como el lector: `createPhotoRequest(deps)`, que no importa nada de la
aplicación, y `photo-request.ts`, el de Ferrebress, armado con `otherDevice`, `peerFiles`, el router, la
persona de la sesión y `platformSettings.photoRequest`. Arranca con la aplicación, una sola vez.

**Lo que se espeja,** con `mirrorByOwner` (claves `photo-request.computer` y `photo-request.phone`),
con **una sola forma estricta para los dos lados** (`shape.ts`); cada lado llena lo suyo y deja el resto
en nada, y lee del otro solo lo que le toca:

```ts
{ // Lo llena la computadora
  ask: { nonce, what, maxSide } | null,
  got: { nonce, attempt, parts, of } | null,   // el avance que ven los dos
  failed: { nonce, attempt } | null,
  // Lo llena el celular
  camera: nonce | null,                        // abrió la cámara o la galería
  cancel: nonce | null }
```

El `nonce` es el del espejo (`platform/mirror/nonce.ts`), el mismo del lector.

**En la computadora:**

- **Pedir:** `photoRequest.open({ what, maxSide }, onPhoto)` desde el modelo de una pantalla. `what` es
  el texto que muestra el celular; el servicio lo limpia con `cleanText` (`shared/text/clean.ts`: sin
  caracteres de control ni de dirección del texto) y lo recorta a 160 letras con «…». Un pedido abierto por dispositivo (R10.8): mientras hay uno,
  `photoRequest.busy` es verdadero y `open` no hace nada. Escribe `ask` y llama a
  `peerFiles.expect(nonce)`.
- **El pedido abierto vive en su memoria:** `{ nonce, onPhoto, openedAt, travel? }`. `travel` es el
  envío que está llegando: `{ attempt, of, parts, since, last }`.
- **Recibir:** una parte cuenta solo con ese `nonce`, con el otro conectado y antes de que venza el
  pedido. Una de un `attempt` más nuevo tira el envío anterior y empieza otro (libera la memoria y borra
  `failed`); una de un `attempt` más viejo o repetida no cuenta; una fuera de rango, con otro `of` que
  la primera del envío, con más de 45 partes o de más de 44 KB hace fallar el envío entero (el vínculo
  ya lo controla, pero otro que llene `peerFiles` no tiene por qué). La memoria que se reserva es la de las partes que
  llegaron, no la que dice `of`. Escribe `got` a cada parte.
- **Armar:** con las `of` partes, los bytes tienen que ser JPEG (`sniff`, abajo) y pesar menos de
  1,9 MB; si no, el envío falla. Bien armada, `onPhoto(new File([bytes], 'celular.jpg', { type:
  'image/jpeg' }), vouch)` y el pedido se cierra (`ask` en nada, `peerFiles.expect(null)`). `vouch` son
  las cabeceras del vínculo por el que llegó (`peerFiles.vouch()`, `X-Pairing`), tomadas al llegar: la
  subida las lleva aunque el vínculo se corte mientras se revisa la foto, y el servidor da 409 si ese
  vínculo ya terminó.
- **No llegó entera** (R10.5): se cierra la conexión, pasan 20 s sin una parte nueva o pasan 2 minutos
  desde la primera parte que llegó después de abrirse o del último fallo. Un `attempt` nuevo no reinicia
  los 2 minutos: un celular que cambia de envío sin terminar nunca falla igual. Tira lo que tenía, escribe `failed` y **deja `ask` como estaba**, salvo que la pantalla ya
  haya cambiado (abajo): entonces cierra el pedido.
- **Cerrar:** «Cancelar» o Esc en la computadora cierran el pedido y cortan la foto que esté llegando.
  Un `cancel` del celular con ese `nonce` lo trata como cambiar de pantalla: si no llega nada lo cierra;
  si ya está llegando, la foto termina (R10.7). **Cambiar de pantalla cierra el pedido que espera** (R10.7); si ya está llegando (`travel` puesto), la
  foto termina y llega a `onPhoto`, que la pantalla dejó registrado al pedirla (E73). Si esa foto falla,
  el pedido se cierra: ya no hay pantalla para la que reintentar. **Vence** a los 10 minutos sin envío;
  uno en camino no lo corta el vencimiento, solo los 2 minutos.
- **Cambiar la persona** (salir y entrar otra en la misma pestaña, Zócalo 01 · E11) cierra el pedido, como
  cambiar de pantalla, y no entrega nada.
- **Cambiar el lado** (el vínculo dice que este dispositivo es el otro) cierra el pedido propio y suelta
  el del otro, y el servicio vuelve a espejar del lado nuevo. El lado lo da `peerFiles.side`, que el
  vínculo llena con su estado `ready` (diseño de 03, § 8.3): con el espejo ya enganchado.

**En el celular:**

- **Al recibir un `ask`** de su computadora (el lado del vínculo), lo muestra (`asked`).
  Cambiar de pantalla en el celular no lo cierra: el pedido es de la computadora.
- **Antes de abrir la cámara o la galería** escribe `camera` con el `nonce`. Con la página oculta el
  vínculo se corta; al volver, se reconecta solo, y la foto del espejo trae el `ask` (y, por el arreglo del
  dueño, la computadora recibe `camera` aunque se haya escrito al ocultarse).
- **Con la foto elegida:** la mira, la achica y la **guarda en memoria hasta que `otherDevice` esté en
  `connected` con el pedido todavía abierto**; ahí la manda con un `attempt` nuevo. Si el pedido ya no
  está (se canceló o venció), la tira sin mandar (E64). Si se recargó la página (R10.2, E67), el `ask`
  vuelve con la foto del espejo y se muestra de nuevo; la foto sacada se perdió y hay que sacarla otra vez.
- **Mientras manda,** el avance sale del `got` de la computadora. **Decide solo que no llegó:** si se
  corta la conexión mientras manda, si `send` devuelve `false` o si pasan 20 s sin que `got` avance, dice
  «No llegó la foto. Probá de nuevo.» y sigue con el pedido abierto (E63), sin esperar el `failed` de la
  computadora, que con la conexión cortada no le llega. Un `failed` del envío de ahora dice lo mismo.
- **«Cancelar»** escribe `cancel` y cierra la hoja; una foto que ya sale termina igual (R10.7).
- **Con el lector abierto a la vez,** las dos hojas no se pisan: la última que se abrió queda encima, y
  cerrar una deja ver la otra.

### Achicar en el celular, `platform/images/`

- **`sniff`** pasa de `server/platform/images/sniff.ts` a `src/shared/` (constitución XII.3): las firmas
  de JPEG, PNG, WebP y HEIC, una sola vez para el servidor, el celular y el armado de la computadora.
- **`shrink.ts`, puro:** qué acepta (R10.4: HEIC dice «Ese formato no se puede usar: sacala con la
  cámara»; otra cosa, «Una foto JPEG, PNG o WebP»), las medidas de destino, el tope de píxeles de origen
  y el lazo de la calidad. Las medidas de origen salen de la cabecera del archivo, antes de abrirlo: más
  de 50 MP dice «La foto es demasiado grande». Si después de 0,5 sigue pasando 1,9 MB, «No se pudo
  achicar la foto». En todos los casos el pedido sigue abierto.
- **Las medidas de la cabecera** las lee `dimensions.ts` (JPEG, PNG y WebP), puro.
- **`canvas.ts`, el adaptador del navegador:** `createImageBitmap(file, { imageOrientation:
  'from-image' })`, `OffscreenCanvas` (o `canvas`) y `convertToBlob({ type: 'image/jpeg', quality })`;
  cierra el bitmap después de la última calidad. No pide decodificar ya achicado (`resizeWidth`): no
  respeta la orientación en todos los navegadores, y la memoria la cuida el tope de 50 MP. Si el navegador
  no la puede abrir, «No se pudo leer la foto». Va en la lista de ADR-005 de lo que solo habla con el
  navegador, y lo prueba una captura con una foto de 3.000 × 2.000 que llega de 1.200 × 800.
- **Base64,** una sola vez en `platform/bytes.ts` (a base64 y de base64, por tramos), que usan también
  las tres conversiones que hoy están repetidas; el esquema `base64Of(bytes)`, en `platform/schema.ts`.

### Qué ve cada lado, `platform/photo-request/view.ts` (puro)

| Estado | Cuándo | Qué muestra |
|---|---|---|
| `closed` | Nadie pidió | Nada |
| `asked` | El celular, con un pedido de su computadora | Una sola frase de título, «La computadora quiere una foto» + `what` («… de Martillo carpintero»); «Sacar la foto», «Elegir de la galería», «Cancelar» |
| `shrinking` | El celular, achicando | «Preparando la foto…» |
| `connecting` | El celular, con la foto lista y sin conexión con la computadora | «Conectando con la computadora…» y «Cancelar» |
| `sending` | Los dos, mientras viaja | «Mandando la foto… 40 %» (de `got`); en la computadora, con «Cancelar» |
| `failed` | Los dos, con el envío de ahora fallado | «No llegó la foto. Probá de nuevo.»; en el celular, además lo de `asked`; en la computadora, con «Cancelar» |
| `refused` | El celular, si la foto no sirve | El mensaje de R10.4 o del tamaño, y lo de `asked` |
| `remote` | La computadora, con su pedido y el celular conectado, o con el celular oculto después de `camera` | «Esperando la foto del celular…» y «Cancelar» |
| `waiting` | La computadora, vinculada sin conectar (sin `camera` de este pedido) | «Abrí Ferrebress en el celular» y «Cancelar»; el pedido sigue |
| `paused` | La computadora, con el espejo en pausa | «El espejo está en pausa», con «Reanudar» y «Cancelar» |
| `unlinked` | La computadora, sin celular vinculado | Que la foto se saca con el celular, «Vincular el celular» (cierra el pedido y abre el vínculo) y «Cerrar» |

- **La hoja es del marco,** como la del lector: su modelo (`frame/photo-request/use-photo-request.ts`)
  y sus textos (`frame/photo-request/texts.ts`), cortos a la vista y con lo que explica en su «?», iguales
  en los dos (Zócalo 00 · R3.2). Se
  monta una vez, en el marco.
- **En la computadora no es modal:** una franja sobre la pantalla, que deja usar la ficha y el teclado.
  Es una región del teclado (`data-region`, paquete `keyboard`): Esc con el foco adentro aprieta su
  `[data-close]`, sin que la vista escuche teclas.
- **La cámara es la propia del teléfono** (R10.2): «Sacar la foto» y «Elegir de la galería» son cada una
  un `PhotoPick` de `ui/` (el botón con su caja de archivo escondida), el mismo que usa la ficha en b2a,
  con el mismo `accept` (`photoAccept`: `image/jpeg,image/png,image/webp`, así la galería del iPhone
  entrega JPEG y no HEIC).

## 5. La aplicación: el catálogo (07 · R8.12)

| Archivo | Qué cambia |
|---|---|
| `photos/photo.ts` | `photoActions` recibe el `kind` del otro dispositivo como dato (sigue puro) y suma `fromPhone` en la computadora (`isPhone` falso), si hay vínculo (`kind` distinto de `none`) |
| `photos/use-photo.ts` | Apaga las acciones mientras viaja una foto; elegir un archivo cierra el pedido |
| `photos/use-phone-photo.ts` | «Sacar con el celular»: `photoRequest.open({ what: texts.fromPhoneWhat(descripción), maxSide: catalogSettings.photoRequestSide }, (file) => startUpload(…, file))` |
| `photos/uploads.ts` | `targetOf`: el producto al que va, de lo que muestra la ficha |
| `settings.ts` | `photoRequestSide: 1200` |
| `texts.ts` | «Sacar con el celular» y «de …» |

- **El producto al que va:** al llegar, si el producto sigue a la vista, el renglón de ahora (así
  `before` no choca por un cambio de los últimos 10 minutos); si no (E73), el de cuando se pidió, y el
  aviso lo nombra, como una subida de b2a.
- **Apagado** igual que las otras acciones (`canPhoto`: con conexión, con el permiso y sin otra subiendo)
  y mientras hay un pedido abierto (`photoRequest.busy`).
- **Elegir, arrastrar o pegar un archivo con un pedido abierto lo cierra:** la foto es la que se eligió.
  Y **mientras una foto del celular está llegando** (`photoRequest.traveling`), las otras acciones de
  foto están apagadas en todos los productos: así nunca llega cuando ya se está subiendo otra, que
  `startUpload` no subiría.
- **Elegir otro producto** cambia la dirección y cierra el pedido que espera (R8.12, E72).
- **La foto se acepta por su contenido:** `photoChecked` mira los primeros 16 bytes con `sniff`, no el
  nombre ni el tipo que dice el navegador, en las fotos de b2a y en las del celular.
- **Sin conexión con el servidor,** `canPhoto` ya es falso (R8.9, E74), aunque el vínculo esté directo.
  Una foto que llega con la conexión recién caída da «No se pudo guardar», como en b2a.

## 6. Las vistas

| Archivo | Qué muestra |
|---|---|
| `views/basic/frame/photo-request/PhotoRequest.tsx` | Nuevo: la hoja según la vista del pedido; en la computadora, una franja, y mientras se ve, la pantalla deja lugar abajo (`--strip-room`) para correr lo que tapa; en el celular, a pantalla completa, con un `PhotoPick` por cada forma de elegir que da el modelo (`picks`), y atrás la cancela |
| `views/basic/ui/photo-pick/PhotoPick.tsx` | Nuevo: un botón con su caja de archivo escondida, sacado de `Photo.tsx` |
| `views/basic/catalog/Photo.tsx` | «Sacar con el celular» al lado de «Elegir un archivo», si el modelo lo ofrece; usa `PhotoPick` |

La vista no decide nada: lo que se ofrece, los textos y el avance salen del modelo (ADR-019).

## 7. El teclado

- «Foto», en «Otras cosas» de la ficha, lleva a la foto; Tab, a «Sacar con el celular» (R8.11). Sin
  atajo propio.
- Con la franja de la computadora con el foco, Esc cancela el pedido (`data-region`, § 4).

## 8. Conexiones y lo que cambia en otros lugares

- `platform/scanner/peer.ts` → `platform/peer/other.ts` (`otherDevice`), y `device-link/other/fill.ts`
  lo llena para los dos servicios. El lector no cambia de comportamiento.
- `device-link/wire.ts` suma `file`; `runtime/messages.ts`, su manejador; `runtime/files.ts`, mandar y
  recibir; `other/files.ts`, llenar `peerFiles`. Un dispositivo con la versión anterior no espeja con este (R6.7).
- Código común: `transport.ts` (el tope al recibir), `confirm.ts` (el tope de lo retenido), `relayed.ts`
  (el 429 y el cierre), `mirror/by-owner.ts` (el dueño gana), `shared/images/sniff.ts`,
  `platform/bytes.ts`; `nonce.ts` pasa a `platform/mirror/`; el paquete `keyboard` suma `data-region`.
- `deviceLinkSettings.limits.relayKb`: de 1.024 a 2.048 KB por minuto.
- El diseño de 03 (§ 10.2, § 14.1 y § 18) y la arquitectura dicen lo de ahora: el servicio nuevo,
  `otherDevice`, el mensaje `file` y el tope del respaldo.

## 9. Seguridad

- **Qué datos toca:** una foto que saca la persona, que viaja entre sus dos dispositivos y termina en un
  producto. No se guarda en el camino: ni en el servidor (el respaldo la reenvía), ni en el celular (vive
  en memoria hasta mandarla). Sale sin metadatos (una prueba lo comprueba).
- **Quién:** los dos dispositivos de la misma persona, vinculados y confirmados (diseño de 03, § 7).
  Pedir y subir pide «Cambiar los datos de un producto» en la computadora; el servidor lo mira al subir.
- **La excepción a § 5.3, acotada:** lo que llega del otro escribe solo si es la foto de un pedido que
  abrió esta computadora con un toque, de ese `nonce`, por la conexión que espeja, con la confirmación al
  día, con el otro conectado y antes de que venza. **Lo que queda abierto:** un celular perdido que todavía
  espeja (Zócalo 03 · E39b, hasta 4 minutos) puede contestar un pedido abierto con cualquier JPEG; la persona la
  ve subir con «Deshacer», y si el vínculo ya terminó en el servidor, la subida da 409 por `X-Pairing`.
- **Lo que entra de afuera,** del otro dispositivo:
  - por el directo, un texto de más de 64 KB se tira antes de leerlo; lo retenido mientras se confirma
    tiene tope; las partes de un `nonce` que nadie espera se tiran antes;
  - cada parte se valida con `wire.ts`; las de otro envío, repetidas, fuera de rango o con otro `of` no
    cuentan;
  - el total tiene tope (45 partes, 1,9 MB), tiene que ser JPEG y la memoria es la de lo que llegó;
  - 2 minutos como mucho desde la primera parte, aunque cambie de envío, y uno nuevo libera el anterior;
  - lo armado se sube como un archivo elegido: el servidor hace todo lo de b2a (las firmas, el
    contenedor que achica, los topes);
  - `what` se limpia en la computadora y se muestra como texto; el celular descarta un `ask` que no
    cumple el esquema (hasta 160 letras, sin caracteres de control ni de dirección del texto).
- **En el celular:** se abre solo una foto de hasta 50 MP y se pide como mucho 2.048 px, así una imagen
  enorme no tumba la pestaña.
- **Abuso:** por el respaldo, los topes de 600 mensajes y 2 MB por minuto por sesión; pasarse demora la
  foto, no corta el vínculo.
- **Secretos:** ninguno nuevo.
- **La auditoría:** nada del pedido ni de lo que viaja (R10.9); ponerle la foto al producto se anota
  como siempre (07 · R5.1, E76).

## 10. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Catálogo»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

- **Achicar en el celular** una foto de 12 MP: menos de 1 s en un celular de gama media.
- **Mandar** 250 KB: por el directo, menos de 0,5 s en el Wi-Fi del local; por el servidor, unos 6
  lotes en orden, de 1 a 2 s según la conexión. Por el servidor gasta unos 330 KB de subida en el celular
  y otro tanto de bajada en la computadora, más la subida de la foto al guardarla: menos de 1 MB por foto,
  contra unos 15 MB sin achicar.
- **La memoria de la computadora:** lo que llega, hasta 1,9 MB, mientras dura el envío.
- **Nada corre de fondo:** sin un pedido no hay temporizadores.
- **Consultas:** ninguna nueva; subir la foto, las 10 de b2a.

## 11. Escenarios y pruebas

Las pruebas corren en happy-dom (ADR-005), con dos espejos y dos transportes de mentira conectados.

| Escenarios | Prueba |
|---|---|
| Zócalo 03 · E59, E60, E64 | Lo que ve cada lado, la foto que llega, el avance en los dos, cancelar en cada uno, la foto lista que se tira si el pedido se canceló |
| 03 · E61 | Por el respaldo de mentira, la foto llega entera en partes en orden; la ruta `relay` real reenvía los lotes sin guardar nada (el canal «por lento», sin medir: § 3) |
| Zócalo 03 · E62 | Una HEIC, un PDF, una de 60 MP: el mensaje, nada sale y el pedido sigue |
| Zócalo 03 · E63 | Cortar el transporte a la mitad, un silencio de 20 s, un envío de más de 2 minutos, uno que cambia de envío cada 15 s: el celular lo dice solo, la computadora escribe `failed`, el pedido sigue y la segunda vez llega |
| Zócalo 03 · E65 | Sin el celular abierto, la computadora espera; un celular nuevo, sobre un espejo nuevo, muestra el pedido al conectarse; a los 10 minutos vence, y uno en camino no |
| Zócalo 03 · E66 | `otherDevice` en `unlinked` y `paused` |
| Zócalo 03 · E67 | Al volver de la cámara, un celular nuevo, sobre un espejo nuevo, vuelve a mostrar el pedido y su foto llega |
| La cámara | Con el vínculo de verdad (`two-devices.ts`): `tabAway('hidden')` entre elegir y mandar, por el directo dormido y por el servidor: la computadora sigue en `remote`, el celular espera la conexión y manda |
| El dueño gana | La foto del espejo de la computadora con un valor viejo del celular: el celular lo vuelve a escribir (`by-owner.ts`) |
| Los topes | El `file` más grande entra en un lote y en el cuerpo; un 429 demora el lote sin cerrar; al cerrar, las partes no salen |
| 07 · E71 a E75 | La ficha con el pedido de mentira: «Sacar con el celular», la foto que llega se sube con el `before` de ahora (la foto cambió en el otro mientras esperaba), «Deshacer» vuelve a esa, elegir otro producto antes y después de que empiece a llegar, elegir, arrastrar o pegar un archivo con el pedido abierto, las acciones apagadas mientras llega, sin conexión y sin el permiso |
| 07 · E76 | La auditoría de la subida: la misma de b2a (ya probada) |
| Seguridad | Partes con otro `nonce`, de otro envío, repetidas, fuera de rango, con otro `of` o `of` de más, que no son JPEG, sin pedido, por una conexión que no espeja o sin confirmar, un texto de más de 64 KB por el directo, más retenidas que el tope: no llegan a la pantalla; un `ask` que viene del celular no se muestra en la computadora; `what` con HTML o con U+202E; cambiar la persona cierra el pedido; la subida con un vínculo terminado da 409; la foto sale sin EXIF; el diario no anota `data`; una parte de más de 44 KB |
| Capturas | La ficha con «Sacar con el celular»; la franja `unlinked`; con la computadora y el celular vinculados en dos marcos de una página (el espejo de verdad por un directo de mentira), la franja `remote`, la hoja `asked` y una foto de 3.000 × 2.000, con un EXIF que dice dónde se sacó, que llega achicada a 1.200 × 800 y sin el EXIF; y la ficha corrida hasta el final con la franja, sin que tape lo último. Los otros estados de la hoja los cubren las pruebas de la vista |

La de punta a punta con los dos dispositivos de verdad se justifica antes de escribirla: las de arriba
cubren el pedido con transportes de mentira, y el directo de verdad ya lo prueba el espejo.

## 12. Tareas

1. **Común:** `otherDevice`, `peerFiles`, `sniff` en `shared/`, `platform/bytes.ts`, el dueño gana en
   `by-owner.ts`, los topes de `transport.ts` y `confirm.ts`, el 429 y el cierre de `relayed.ts`, el tope
   de bytes del respaldo.
2. **El vínculo:** el mensaje `file`, mandar y recibir, llenar `peerFiles` (depende de 1).
3. **El pedido:** `platform/photo-request/` (crear, forma, vista), achicar, `PhotoPick`, la hoja del
   marco con sus textos y su vista (depende de 1).
4. **El catálogo:** «Sacar con el celular» en la ficha (depende de 3).
5. **Capturas y documentos:** el diseño de 03, la arquitectura y R8.12 (que cita E66 donde va E73)
   (depende de 2 a 4).

## 13. Lo que decidió Carlos

- Un solo módulo, y la foto pasa por la computadora, así el mismo servicio sirve a Compras y Tickets.
- La cámara propia del teléfono y la galería; el celular la achica.
- Elegir otro producto cierra el pedido; una foto en camino llega al producto para el que se pidió.
- Sin conexión con el servidor, «Sacar con el celular» apagado; sin atajo propio; nada a la auditoría.
- Si no llega, el pedido sigue abierto; Esc cancela; recargar la página vuelve a mostrar el pedido.
- El celular la manda a 1.200 px: el servidor guarda 800, y a 1.600 gastaría el doble de datos.
- Mientras el celular tiene la cámara abierta, la computadora sigue diciendo «Esperando la foto del
  celular…».
- Elegir, arrastrar o pegar un archivo con el pedido abierto lo cierra; mientras llega una foto del
  celular, las otras formas de poner una foto están apagadas.
- La auditoría no dice que la foto vino del celular.
- La foto desde el mismo dispositivo (b2a) mira el contenido del archivo, como esta, no su nombre.

## 14. Lo que se hizo con las revisiones

| Punto | Qué se hizo |
|---|---|
| Diseño 1, seguridad 1 | Partes de 44 KB, con su prueba; los topes de 64 KB no cambian (§ 4) |
| Diseño 2 | `camera`, la foto en memoria hasta reconectar, `connecting`, y su prueba (§ 4) |
| Diseño 3 | El dueño gana en `by-owner.ts` (§ 4) |
| Diseño 4, 15, seguridad 4 | `attempt` en cada parte; sin `sending`: la computadora sabe por las partes (§ 4) |
| Diseño 5 | El celular decide solo que no llegó (§ 4) |
| Diseño 6 | Cambiar de pantalla en el celular no cierra el pedido (§ 4) |
| Diseño 7, 21, seguridad 9 | `what` se limpia y se recorta en la computadora (§ 4, § 9) |
| Diseño 8, seguridad 7 | Un 429 espera, el cierre no manda las partes, el canal lento probado, «por sesión» (§ 3, § 4) |
| Diseño 9 | 1.200 px, que eligió Carlos; el tope del respaldo sube solo a 2 MB |
| Diseño 10 | Elegir un archivo cierra el pedido; mientras llega, las otras acciones apagadas; la franja no es modal (§ 5) |
| Diseño 11 | El `before` de ahora si el producto sigue a la vista (§ 5) |
| Diseño 12, seguridad 3 | Cambiar la persona cierra el pedido; un `failed` con la pantalla cambiada lo cierra; 2 minutos por envío (§ 4) |
| Diseño 13 | Los bordes del pedido, escritos (§ 4) |
| Diseño 14, seguridad 5 | Sin `place`; el lado sale del vínculo (§ 4) |
| Diseño 16 | Mandar y recibir juntos en `device-link/runtime/files.ts` (§ 4) |
| Diseño 17, seguridad 8 | `shrink.ts` puro y `canvas.ts` en ADR-005; los números en `platformSettings`; 2.048 px y 50 MP como mucho (§ 4) |
| Diseño 18 | `sniff` en `shared/`, usado también en b2a, como eligió Carlos |
| Diseño 19 | `platform/bytes.ts` y `base64Of` (§ 4) |
| Diseño 20 | `PhotoPick` en `ui/` (§ 6) |
| Diseño 22 | `photo.ts` recibe el `kind`; manda `isPhone` (§ 5) |
| Diseño 23 | La conexión caída y `LISTEN/NOTIFY`, escritos (§ 3, § 5) |
| Diseño 24 | Las citas corregidas; la tarea 5 corrige 03, la arquitectura y R8.12 |
| Seguridad 2 | La excepción escrita y acotada, `expect`, la prueba de 409 (§ 1, § 4, § 9) |
| Seguridad 6 | El tope antes de leer y el de lo retenido, en código común (§ 4) |

Las revisiones del código ([la del código](catalog-photo-request-code-review.md) y [la de
seguridad](catalog-photo-request-code-security-review.md)):

| Punto | Qué se hizo |
|---|---|
| Código 1, 2 | El estado `ready` del vínculo y el aviso de la cámara antes del adiós; las pruebas de la cámara con el vínculo de verdad (diseño de 03, § 5.2 y § 8.3) |
| Código 3, 6 | E65 y E67 con un celular nuevo; la foto sin EXIF; «Deshacer» y el `before` de ahora; arrastrar o pegar; el 409 de la subida (§ 11) |
| Código 4 | El lado sale del vínculo (§ 4) |
| Código 5 | El adiós por el servidor sale enseguida, después de lo que se juntaba (diseño de 03, § 5.2); a comprobar en un teléfono |
| Código 7, 17 | Los rechazos, «Vincular» que cierra, atrás que cancela y el lugar abajo de la franja, en R10.4, R10.6, R10.7 y la pantalla 3 de 03, como eligió Carlos |
| Código 8 a 12 | La calidad hasta 0,5; el «…»; una parte rara hace fallar el envío, escrito; sin `seen`; el tope de cada parte en el servicio (§ 4) |
| Código 13, 15, 16, 18 | Los comentarios; sin alias; `hasUnsafe` en `clean.ts`; el diario en el diseño de 03, § 15; las formas de elegir las da el modelo |
| Código 14 | `runtime/files.test.ts` queda: prueba las piezas que no se ven desde `runtime.files` |
| Seguridad 1 | La subida lleva el vínculo de cuando llegó la foto (`peerFiles.vouch`) |
| Seguridad 2 | El lado sale del vínculo, y dos lados con el mismo nombre ya no se rebotan (`adopting`) |
| Seguridad 3 | `base64Of` pide un largo múltiplo de 4: lo que no es base64 no pasa el esquema |
| Seguridad 4 | Los 2 minutos son del pedido, no del envío (§ 4) |
| Seguridad 5 | Sin medir (§ 3) |
| Seguridad 6 | Las pruebas de los ataques: el 409, un `ask` del celular, el envío que no termina, la parte grande, sin EXIF (§ 11) |
| Seguridad 10 | El diario sin `data` ni `nonce`; la prueba sin EXIF (§ 4, § 11) |
| Seguridad 11 | Que la auditoría diga «desde el celular»: Carlos eligió dejarla como R10.9 |
| Seguridad 12 | Las pruebas de ataque, en § 11 |

## 15. Lo que cambia con la 1.5 y la etapa c

- **Las vistas pasan a la 1.5** ([ADR-026](../adr/ADR-026-view-v15.md)): `PhotoRequest.tsx` a
  `views/v15/frame/` y `PhotoPick.tsx` a `views/v15/ui/`.
- **Un uso más del pedido de foto:** buscar con una foto en la computadora (07 · R15.1, E151):
  `photoRequest.open({ what: texts.photoSearchWhat, maxSide: 1200 }, onPhoto)` desde `usePhotoSearch`
  ([catalog-c.md](catalog-c.md), § 8), que manda la foto a `POST /api/catalog/photo-search` en lugar de
  subirla al producto. Sin celular vinculado, el modelo da `link-phone` y la vista dice «Vinculá el
  celular». El viaje y sus topes son los de siempre.
