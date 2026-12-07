# Diseño técnico · 07 · Catálogo (`catalog`), parte b2b: la foto que la computadora le pide al celular

Implementa la parte b2b del [capítulo 07](../../chapters/07-catalog/rules.md): R8.12, con sus
escenarios E71 a E76, y lo que cambia de R8.3 y R8.11; las fotos para la computadora del
[capítulo 03](../../chapters/03-device-link/rules.md), R10.1 a R10.9, con E59 a E67. Las pantallas son
las de [07](../../chapters/07-catalog/screens.md) (la ficha) y
[03](../../chapters/03-device-link/screens.md) (pantalla 3). Se apoya en el vínculo
([device-link.md](device-link.md)), en el lector ([catalog-barcode.md](catalog-barcode.md), § 5), que es
el mismo patrón, y en la foto desde el mismo dispositivo ([catalog-photo.md](catalog-photo.md)).

## 1. La idea técnica

- **Es el lector con otra respuesta.** El lector le pide al otro dispositivo un código por el espejo
  (`platform/scanner/`); el pedido de foto (`photoRequest`, glosario) le pide una imagen, con el mismo
  esquema: un valor espejado por lado (`mirrorByOwner`), un número por pedido (`nonce`), el pedido
  abierto en la memoria de quien lo pide, el punto de enganche con el estado del otro y cerrar al
  cambiar de pantalla. Es un servicio de la plataforma: no sabe de productos.
- **La imagen no viaja por el espejo.** El espejo guarda valores con nombre, que se repiten en cada
  foto del espejo (`snapshot`) y tienen su tope; una imagen de 400 KB no es un valor. Viaja por la
  misma conexión del vínculo (el transporte, directo o por el servidor) como **un mensaje nuevo del
  protocolo, `file`, en partes de hasta 48 KB** (en base64, 64 KB: el tope de un mensaje). Es el punto
  de extensión previsto («un mensaje del protocolo del vínculo», diseño de 03, § 14.1), con la misma
  confirmación que el espejo (§ 7 de 03): nada entra ni sale sin ella. El servidor, por el respaldo,
  la reenvía como cualquier lote, sin guardarla (R10.5).
- **El celular la achica antes de mandarla** (R10.3): `createImageBitmap` (gira según el EXIF), un
  `canvas` del tamaño pedido y `toBlob('image/jpeg')`. El `canvas` no copia nada del archivo: sin
  ubicación ni modelo. Una foto de 12 MP de 5 MB sale en 1.600 px y unos 300 a 500 KB.
- **La computadora la recibe como un archivo elegido:** el pedido le entrega a la pantalla un `File`
  JPEG, y el catálogo lo sube con `startUpload` (diseño de la foto, § 5), con todo lo de b2a: el
  control de R8.4, el avance, «Deshacer», el choque y el aviso que nombra el producto. El servidor no
  cambia: no sabe que la foto vino del celular (R10.9).
- **Sin el vínculo, el pedido no existe** (ADR-020): la plataforma no importa nada de `device-link`;
  el vínculo llena dos puntos de enganche (el estado del otro y cómo mandarle un archivo). Sin él, la
  ficha no ofrece «Sacar con el celular».

## 2. Entidades

Ninguna. Nada se guarda: ni el pedido ni la imagen que viaja.

## 3. El servidor

- **Ninguna ruta nueva.** Por el respaldo, las partes van por `POST /api/device-link/relay`, como los
  parches.
- **El tope de bytes del respaldo sube de 1 MB a 3 MB por minuto y por persona**
  (`deviceLinkSettings.limits.relayKb`). Hoy una foto de 500 KB en base64 son unos 670 KB: con 1 MB no
  entran dos seguidas, y el espejo sigue mandando lo suyo. Con 3 MB entran cuatro fotos por minuto
  además del espejo. El de los mensajes (600 por minuto) alcanza: una foto son unos 12.
- **Lo que pasa por el servidor sigue sin leerse ni guardarse:** el contrato de `relay` acepta
  cualquier mensaje de hasta 64 KB, y la seguridad la pone `members.ts` en cada lote (diseño de 03,
  § 4.3).

## 4. La aplicación: el pedido de foto (03 · R10)

### El mensaje `file`, en `device-link/wire.ts`

```ts
file: z.strictObject({
  t: oneOf(['file']),
  nonce,                                   // el del pedido: 16 letras y números
  part: count(0),                          // de 0 a of - 1
  of: count(1).check(z.maximum(40)),       // 40 × 48 KB: 1,9 MB como mucho
  data: base64.check(z.maxLength(65_536)), // 48 KB en base64
}),
```

- **Mandar** (`runtime/files.ts`, nuevo): parte los bytes en pedazos de 48 KB y manda cada uno por la
  conexión que espeja, con `confirm.gate` como un parche. Por el directo salen seguidos (el canal de
  datos es ordenado y confiable); por el servidor, en lotes, de a uno por vez (`relayed.ts` ya los
  manda en orden: «la foto en partes se perdería»).
- **Recibir:** el manejador de `file` en `runtime/messages.ts` pasa por la misma puerta que el espejo
  (`intoMirror`: solo por la conexión que espeja y con la confirmación al día) y se lo da al punto de
  enganche de abajo. No arma nada: arma el pedido, que sabe qué `nonce` espera.

### El punto de enganche, `platform/peer/files.ts`

```ts
export type PeerFiles = {
  send(nonce: string, bytes: Uint8Array): boolean;           // false: sin conexión con el otro
  onPart(listener: (part: FilePart) => void): () => void;
};
export const peerFiles = createStore<PeerFiles | undefined>(undefined);
```

Lo llena el vínculo mientras está vivo (`device-link/photo/files.ts`), como llena `scannerPeer`. **El
estado del otro es el mismo para el lector y para la foto:** `scannerPeer` pasa a llamarse
`otherDevice` (`platform/peer/other.ts`), con el mismo `{ kind, link?, resume? }`, y los dos servicios
lo leen.

### El pedido, `platform/photo-request/`

Un servicio de la plataforma como el lector (`createPhotoRequest(deps)`, que no importa nada de la
aplicación, y `photo-request.ts`, el de Ferrebress, armado con `isPhone`, `otherDevice`, `peerFiles`,
el router y `platformSettings.photoRequest`). Arranca con la aplicación, una sola vez.

- **Pedir:** `photoRequest.open({ place, what, maxSide }, onPhoto)` desde el modelo de una pantalla.
  `place` lo elige la pantalla (`catalog.photo:<id>`) y no lo entiende el servicio; `what` es el texto
  que muestra el celular («de Martillo carpintero», hasta 120 letras); `maxSide`, el lado más largo
  (de 320 a 4.096 px; el catálogo pide 1.600). Un pedido abierto por dispositivo (R10.8): mientras
  hay uno, `open` no hace nada y la pantalla tiene su botón apagado (`photoRequest.busy`).
- **Lo que se espeja,** con `mirrorByOwner` (clave `photo-request`, un valor por lado, esquema
  estricto):
  `{ ask: { nonce, place, what, maxSide } | null, sending: { nonce, of } | null, got: { nonce, parts } | null, failed: nonce | null, cancel: nonce | null }`.
  - quien pide escribe `ask` y, mientras recibe, `got` (cuántas partes llegaron: es el avance que ven
    los dos, R10.3);
  - quien saca la foto escribe `sending` al empezar a mandar (cuántas partes son), `cancel` si cancela;
  - `failed` lo escribe quien pide, si la foto no llegó entera (R10.5).
- **El pedido abierto vive fuera del espejo,** en la memoria de quien lo pide: `{ nonce, place,
  onPhoto, parts }`. Una parte se usa solo si trae ese `nonce` y llega con el otro conectado
  (`otherDevice` en `connected`); una parte repetida o fuera de rango no cuenta.
- **Armar:** con las `of` partes, los bytes juntos tienen que empezar como JPEG (`FF D8 FF`) y pesar
  menos de 1,9 MB; si no, es `failed`. Bien armada, `onPhoto(new File([bytes], 'celular.jpg', { type:
  'image/jpeg' }))` y el pedido se cierra en los dos (`ask` en nada).
- **No llegó entera** (R10.5): si se cierra la conexión, o pasan 20 s sin una parte nueva con
  `sending` puesto, quien pide tira lo que tenía, escribe `failed` y **deja `ask` como estaba**: el
  celular dice «No llegó la foto. Probá de nuevo.» y sigue con el pedido abierto (E63). Un `sending`
  nuevo del mismo pedido empieza de cero.
- **Cerrar:** «Cancelar» o Esc en quien pide pone `ask` en nada; en el otro, `cancel` con ese `nonce`.
  **Cambiar de pantalla cierra el pedido** (R10.7), salvo que ya esté llegando (`sending` puesto): una
  foto en camino termina y llega a `onPhoto`, que la pantalla dejó registrado al pedirla (E73). Un
  pedido que espera vence a los `photoRequest.waitMs` (10 minutos, R10.6).
- **El celular, al recibir un `ask`:** lo muestra (`asked`) con «Sacar la foto», «Elegir de la
  galería» y «Cancelar». Con la foto elegida: la mira (§ abajo), la achica, escribe `sending` y la
  manda con `peerFiles.send`. Mientras manda, el avance sale del `got` del otro, así los dos dicen lo
  mismo.
- **Si el teléfono recarga la página** al volver de la cámara (R10.2, E67): el `ask` sigue en el
  valor de la computadora y llega con la foto del espejo; el celular lo vuelve a mostrar. Lo que no se
  guarda es la foto sacada: hay que sacarla otra vez.

### Achicar en el celular, `platform/images/shrink.ts`

- **Qué acepta** (R10.4): mira los primeros 16 bytes del archivo (las mismas firmas del servidor:
  JPEG, PNG, WebP; HEIC aparte). HEIC dice «Ese formato no se puede usar: sacala con la cámara»; otra
  cosa, «Una foto JPEG, PNG o WebP». El pedido sigue abierto.
- **Cómo:** `createImageBitmap(file, { imageOrientation: 'from-image' })`, el lado más largo a
  `maxSide` (una más chica no se agranda), `OffscreenCanvas` (o `canvas` donde no lo hay) y
  `convertToBlob({ type: 'image/jpeg', quality: 0.85 })`. Si pasa de 1,9 MB (no pasa con 1.600 px),
  baja la calidad de a 0,1 hasta 0,5. Si el navegador no la puede abrir, dice «No se pudo leer la foto».
- **Memoria:** una de 12 MP abierta son unos 48 MB, un rato; el bitmap se cierra (`close()`) apenas
  se dibuja.

### Qué ve cada lado, `platform/photo-request/view.ts` (puro)

| Estado | Cuándo | Qué muestra |
|---|---|---|
| `closed` | Nadie pidió | Nada |
| `asked` | El celular, con un pedido de la computadora | «La computadora quiere una foto» + `what`, «Sacar la foto», «Elegir de la galería», «Cancelar» |
| `shrinking` | El celular, achicando | «Preparando la foto…» |
| `sending` | Los dos, mientras viaja | «Mandando la foto… 40 %» (de `got`) |
| `failed` | Los dos, con `failed` del pedido de ahora | «No llegó la foto. Probá de nuevo.»; en el celular, además lo de `asked` |
| `refused` | El celular, si la foto no sirve | El mensaje de R10.4 y lo de `asked` |
| `remote` | La computadora, con su pedido y el celular conectado | «Esperando la foto del celular…» y «Cancelar» |
| `waiting` | La computadora, vinculada sin conectar | «Abrí Ferrebress en el celular» y «Cancelar»; el pedido sigue |
| `paused` | La computadora, con el espejo en pausa | «El espejo está en pausa», con «Reanudar» y «Cancelar» |
| `unlinked` | La computadora, sin celular vinculado | Que la foto se saca con el celular, «Vincular el celular» y «Cerrar» |

- **La hoja es del marco,** como la del lector: su modelo (`frame/photo-request/use-photo-request.ts`)
  y sus textos (`frame/photo-request/texts.ts`), largos en la computadora y cortos en el celular. Se
  monta una vez, en el marco.
- **La cámara es la propia del teléfono** (R10.2): dos `<input type="file">` en la vista, uno con
  `capture="environment"`; el archivo elegido va al modelo, como en b2a.

## 5. La aplicación: el catálogo (07 · R8.12)

| Archivo | Qué cambia |
|---|---|
| `photos/photo.ts` | `photoActions` suma `fromPhone`: en la computadora, si hay vínculo (`otherDevice` distinto de `none`) |
| `photos/use-photo.ts` | «Sacar con el celular»: `photoRequest.open({ place: 'catalog.photo:<id>', what: texts.photoOf(descripción), maxSide: 1600 }, (file) => startUpload(target, file))`, con el `target` de ese momento (el producto como se vio, con su foto para `before`). Apagado igual que las otras acciones (`canPhoto`: con conexión, con el permiso y sin otra subiendo) y mientras hay un pedido (`photoRequest.busy`) |
| `settings.ts` | `photoRequestSide: 1600` |
| `texts.ts` | «Sacar con el celular» |

- **Elegir otro producto** cambia la dirección y cierra el pedido (R8.12, E72); si ya llegaba, la foto
  va al producto del `target`, y el aviso lo nombra (E73), como una subida de b2a.
- **Sin conexión con el servidor,** `canPhoto` ya es falso (R8.9, E74), aunque el vínculo esté directo.

## 6. Las vistas

| Archivo | Qué muestra |
|---|---|
| `views/basic/frame/photo-request/PhotoRequest.tsx` | Nuevo: la hoja según la vista del pedido; en la computadora, chica sobre la pantalla; en el celular, a pantalla completa, con las dos cajas de archivo escondidas |
| `views/basic/catalog/Photo.tsx` | «Sacar con el celular» al lado de «Elegir un archivo», si el modelo lo ofrece |

La vista no decide nada: lo que se ofrece, los textos y el avance salen del modelo (ADR-019).

## 7. El teclado

- Alt + O lleva a la foto; Tab, a «Sacar con el celular» (R8.11). Sin atajo propio.
- Con la hoja abierta en la computadora, Esc cancela el pedido (es una capa, como el lector).

## 8. Conexiones y lo que cambia en otros lugares

- `platform/scanner/peer.ts` → `platform/peer/other.ts` (`otherDevice`), y `device-link/scanner/peer.ts`
  lo llena para los dos servicios. El lector no cambia de comportamiento.
- `device-link/wire.ts` suma `file`; `runtime/messages.ts`, su manejador; `runtime/files.ts`, mandar.
  Un dispositivo con la versión anterior no espeja con este (R6.7): no recibe partes que no conoce.
- `deviceLinkSettings.limits.relayKb`: de 1.024 a 3.072 KB por minuto.
- Ningún tema nuevo del canal: las partes por el respaldo van por el tema del vínculo, como los lotes.

## 9. Seguridad

- **Qué datos toca:** una foto que saca la persona, que viaja entre sus dos dispositivos y termina en
  un producto. No se guarda en el camino: ni en el servidor (el respaldo la reenvía), ni en el
  celular (vive en memoria hasta mandarla).
- **Quién:** los dos dispositivos de la misma persona, vinculados y confirmados (diseño de 03, § 7).
  Pedir y subir pide «Cambiar los datos de un producto» en la computadora; el servidor lo mira al
  subir, como siempre.
- **Lo que entra de afuera,** del otro dispositivo, que puede estar en manos de otro (un celular
  perdido que todavía espeja, 03 · E39b):
  - cada parte se valida con `wire.ts` (tamaños, `nonce`, base64) y entra solo por la conexión que
    espeja con la confirmación al día; una parte de otro pedido, repetida o fuera de rango no cuenta;
  - el total tiene tope (40 partes, 1,9 MB) y tiene que ser JPEG; la memoria que se reserva es la de
    las partes que llegaron, no la que dice `of`;
  - sin un pedido abierto, nada se arma: el celular no puede mandarle una foto a la computadora sin
    que la pida (y la pide la persona, con un toque);
  - lo armado se sube como un archivo elegido: el servidor hace todo lo de b2a (las firmas, el
    contenedor que achica, los topes);
  - `what` y `place` se validan con su esquema (largo y letras), y `what` se muestra como texto, nunca
    como HTML.
- **Abuso:** por el respaldo, los topes de 600 mensajes y 3 MB por minuto por persona; el de bytes
  sube, pero el servidor no hace nada con lo que pasa salvo reenviarlo.
- **Secretos:** ninguno nuevo.
- **La auditoría:** nada del pedido ni de lo que viaja (R10.9); ponerle la foto al producto se anota
  como siempre (07 · R5.1, E76).

## 10. Metas de performance

- **Achicar en el celular** una foto de 12 MP: menos de 1 s en un celular de gama media.
- **Mandar** 400 KB: por el directo, menos de 0,5 s en el Wi-Fi del local; por el servidor, unos 12
  lotes en orden, de 1 a 3 s según la conexión. Por el servidor gasta unos 540 KB de subida en el
  celular y otro tanto de bajada en la computadora, más la subida de la foto al guardarla: unos 1,5 MB
  por foto en total, contra unos 15 MB sin achicar.
- **La memoria de la computadora:** lo que llega, hasta 1,9 MB, mientras dura el pedido.
- **Nada corre de fondo:** sin un pedido no hay temporizadores; el plazo de 20 s corre solo mientras
  llega una foto.
- **Consultas:** ninguna nueva; subir la foto, las 10 de b2a.

## 11. Escenarios y pruebas

| Escenarios | Prueba |
|---|---|
| 03 · E59, E60, E64 | El pedido con dos espejos y dos transportes de mentira conectados: lo que ve cada lado, la foto que llega, el avance en los dos, cancelar en cada uno |
| 03 · E61 | Por el respaldo de mentira: una foto de 5 MB se achica (con un `canvas` de mentira en jsdom; achicar de verdad, en la de capturas) y llega entera en partes en orden; el servidor real reenvía los lotes sin guardar nada (prueba de la ruta `relay` con partes) |
| 03 · E62 | Una HEIC y un PDF elegidos: el mensaje, nada sale y el pedido sigue |
| 03 · E63 | Cortar el transporte a la mitad, y un silencio de 20 s: `failed` en los dos, el pedido sigue abierto, y la segunda vez llega |
| 03 · E65, E66 | `otherDevice` en `away`, `unlinked` y `paused`, como el lector; el pedido que vence a los 10 minutos |
| 03 · E67 | Un celular que se arma de nuevo (la página recargada) recibe la foto del espejo y vuelve a mostrar el pedido |
| 07 · E71 a E75 | La ficha con el pedido de mentira: «Sacar con el celular», la foto que llega se sube con `before`, «Deshacer», elegir otro producto antes y después de que empiece a llegar, sin conexión y sin el permiso |
| 07 · E76 | La auditoría de la subida: la misma de b2a (ya probada) |
| Seguridad | Partes con otro `nonce`, repetidas, fuera de rango, con `of` de más, que no son JPEG, sin pedido abierto, por una conexión que no espeja o sin confirmar: no llegan a la pantalla; `what` con HTML se muestra como texto |
| Capturas | La hoja en el celular (`asked`, `sending`, `failed`) y en la computadora (`remote`, `waiting`, `unlinked`); la ficha con «Sacar con el celular» |

La de punta a punta con los dos dispositivos de verdad (WebRTC entre dos navegadores) se justifica
antes de escribirla: las de arriba cubren el pedido con transportes de mentira, y el directo de verdad
ya lo prueba el espejo.

## 12. Tareas

1. **Común:** `otherDevice` (renombrar `scannerPeer`), `peerFiles`, `platform/images/shrink.ts`, el
   tope de bytes del respaldo.
2. **El vínculo:** el mensaje `file`, mandar y recibir, llenar `peerFiles` (depende de 1).
3. **El pedido:** `platform/photo-request/` (crear, forma, vista), la hoja del marco con sus textos y
   su vista (depende de 1).
4. **El catálogo:** «Sacar con el celular» en la ficha (depende de 3).
5. **Capturas y documentos** (depende de 2 a 4).

## 13. Lo que decidió Carlos

- Un solo módulo, y la foto pasa por la computadora, así el mismo servicio sirve a Compras y Tickets.
- La cámara propia del teléfono y la galería; el celular la achica a 1.600 px para un producto.
- Elegir otro producto cierra el pedido; una foto en camino llega al producto para el que se pidió.
- Sin conexión con el servidor, «Sacar con el celular» apagado; sin atajo propio; nada a la auditoría.
- Si no llega, el pedido sigue abierto; Esc cancela; recargar la página vuelve a mostrar el pedido.
