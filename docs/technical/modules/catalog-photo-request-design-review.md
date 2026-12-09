# Revisión del diseño · 07 · Catálogo, parte b2b: la foto que la computadora le pide al celular

Revisa [catalog-photo-request.md](catalog-photo-request.md) contra la constitución, el
[capítulo 03](../../chapters/03-device-link/rules.md) (§ 10: R10.1 a R10.9, E59 a E67), el
[capítulo 07](../../chapters/07-catalog/rules.md) (R8.3, R8.11, R8.12, E71 a E76), las pantallas de
[03](../../chapters/03-device-link/screens.md) (pantalla 3) y [07](../../chapters/07-catalog/screens.md),
los diseños de los que se apoya ([device-link.md](device-link.md), [catalog-barcode.md](catalog-barcode.md)
§ 5, [catalog-photo.md](catalog-photo.md)), la [arquitectura](../architecture.md), ADR-005 y ADR-020, y el
código que el diseño supone: `app/platform/peer/` (`transport.ts`, `relayed.ts`, `direct.ts`, `rtc.ts`),
`app/platform/mirror/` (`registry.ts`, `by-owner.ts`), `app/platform/scanner/`,
`app/modules/device-link/` (`wire.ts`, `confirm.ts`, `runtime/messages.ts`, `runtime/mirror-port.ts`,
`runtime/links.ts`, `runtime/live.ts`, `machine/stay.ts`, `machine/arrive.ts`, `watch.ts`,
`scanner/peer.ts`, `settings.ts`), `app/modules/catalog/photos/` (`uploads.ts`, `photo.ts`,
`use-photo.ts`), `app/platform/settings.ts`, `server/modules/device-link/routes/meet.ts` y `settings.ts`,
`server/platform/settings.ts` y `http.ts`, `server/platform/images/sniff.ts`,
`shared/contracts/device-link.ts` y `vitest.config.ts`. No cambia el diseño.

**Gravedad:** **Frena** = frena la aprobación (una regla o un escenario que no se cumple como está
escrito, o algo que no anda con el código que existe). **Mejora** = se puede aprobar sin esto, pero
conviene.

Lo que no pude comprobar está dicho en su punto. No probé nada en un celular de verdad: lo que depende
del navegador del teléfono está marcado así.

## Resumen

| # | Punto | Gravedad |
|---|---|---|
| 1 | Una parte de 48 KB no entra en un mensaje: el transporte la rechaza en silencio, y por el servidor el cuerpo pasa los 64 KB | Frena |
| 2 | Al abrir la cámara el celular se oculta y el vínculo se corta: el diseño manda la foto como si siguieran conectados | Frena |
| 3 | La foto del espejo de la computadora pisa lo que el celular escribió en su valor mientras estaba oculto (`sending`, `cancel`) | Frena |
| 4 | Por el servidor, las partes llegan antes que `sending` (que se junta 150 ms), y «un `sending` nuevo empieza de cero» tira lo que llegó | Frena |
| 5 | El celular no se entera de que la foto no llegó (E63): `failed` lo escribe la computadora, y la conexión está cortada | Frena |
| 6 | En el celular, cambiar de pantalla (sigue a la computadora) puede cancelar la foto en camino, como hace el lector: E73 | Frena |
| 7 | `what` tiene tope de 120 letras y una descripción llega a 300: el celular descarta el pedido entero | Frena |
| 8 | Pasarse del tope de bytes del respaldo no frena la foto: corta todo el vínculo | Mejora (importante) |
| 9 | 1.600 px cuando el servidor guarda 800: cuatro veces los bytes, que es lo que obliga a subir el tope | Mejora (para Carlos) |
| 10 | Una foto que llega mientras sube otra se pierde sin aviso; la hoja no dice si deja elegir un archivo (E66) | Mejora (importante) |
| 11 | `before` de hasta 10 minutos atrás: un choque que no es tal | Mejora |
| 12 | Otra persona en la computadora con el pedido abierto | Mejora |
| 13 | Bordes del pedido: el vencimiento con la foto en camino, quién borra `failed`, `of` distinto entre partes, «Cancelar» en `failed` | Mejora |
| 14 | `place` no lo usa nadie | Mejora |
| 15 | `sending` repite `of`, y puede no hacer falta | Mejora |
| 16 | Partir y armar en dos módulos; dos `files.ts` en el vínculo; nombres que dejan de servir de índice | Mejora |
| 17 | `shrink.ts` y la cobertura; los números sin nombre en `settings` | Mejora |
| 18 | Las firmas de los archivos ya existen en el servidor; el celular de b2a mira otra cosa | Mejora |
| 19 | Base64 ya está escrito tres veces | Mejora |
| 20 | Las dos cajas de archivo ya existen en la ficha de b2a | Mejora |
| 21 | Seguridad: lo que falta | Mejora |
| 22 | Fronteras | Sin hallazgos que frenen |
| 23 | Sin conexión, hora y escala | Mejora |
| 24 | Textos del diseño que no coinciden con el código o con otros documentos | Mejora |

## 1. Escenarios sin cubrir

| Escenario | Cómo lo cubre el diseño | Estado |
|---|---|---|
| Zócalo 03 · E59 | `ask` en el valor de la computadora; vista `asked` en el celular, `remote` en la computadora | Cubierto, salvo el punto 7 (una descripción larga) |
| Zócalo 03 · E60 | El celular achica, escribe `sending`, manda con `peerFiles.send`; `got` da el avance; `onPhoto` y `ask` en nada | **No cubierto como está:** puntos 1, 2, 3 y 4 |
| 03 · E61 | Partes por `POST /api/device-link/relay`, en orden | **No cubierto como está:** puntos 1 y 4 |
| Zócalo 03 · E62 | `shrink.ts` mira las firmas; estado `refused` | Cubierto (punto 18 para no repetir) |
| Zócalo 03 · E63 | `failed` del que pide tras el corte o 20 s | **A medias:** el celular no se entera (punto 5) |
| Zócalo 03 · E64 | `ask` en nada o `cancel` con el `nonce` | Cubierto; el `cancel` escrito sin conexión se pierde (punto 3) |
| Zócalo 03 · E65 | `otherDevice` en `away`, vista `waiting`, vencimiento a los 10 minutos | Cubierto |
| Zócalo 03 · E66 | `otherDevice` en `unlinked`, vista `unlinked` | A medias: «deja elegir un archivo» depende de si la hoja tapa la ficha (punto 10) |
| Zócalo 03 · E67 | El `ask` vuelve con la foto del espejo | Cubierto (el pedido se vuelve a mostrar); lo que pasa después, punto 2 |
| 07 · E71 | `fromPhone` en `photoActions`, `startUpload(target, file)` | Cubierto si se resuelven 1 a 4 |
| 07 · E72 | La dirección cambia y cierra el pedido | Cubierto en la computadora |
| 07 · E73 | La foto en camino sigue y `startUpload` nombra el producto | **No cubierto como está:** punto 6; además punto 10 |
| 07 · E74 | `canPhoto` falso sin conexión | Cubierto |
| 07 · E75 | `photoActions` es `undefined` sin el permiso (comprobado en `use-photo.ts`) | Cubierto, si `fromPhone` va dentro de `photoActions` como dice el diseño |
| 07 · E76 | La subida de b2a anota | Cubierto |
| R10.2 «el pedido espera mientras la cámara está abierta» | No dice qué pasa con el vínculo mientras la cámara tapa la página | **No cubierto:** punto 2 |

### Punto 1 · Una parte de 48 KB no entra en un mensaje · Frena

- **Dónde:** § 1 («partes de hasta 48 KB (en base64, 64 KB: el tope de un mensaje)»), § 4 (el esquema
  `file`, `data: base64.check(z.maxLength(65_536))`).
- **Qué propone:** 48 KB de bytes por parte, que en base64 son 64 KB, el tope de un mensaje.
- **Qué veo en el código:**
  - `platform/peer/transport.ts`: el tope de 64 KB (`maxMessageBytes = 65_536`) vale para los dos
    transportes, como supone el diseño, pero se mide sobre **el mensaje entero serializado**, no sobre
    `data`. 48 KB = 49.152 bytes dan exactamente 65.536 letras de base64; con el sobre (`{"t":"file",
    "nonce":"…","part":0,"of":12,"data":"…"}`, unos 70 bytes) el mensaje pasa el tope. `send` devuelve
    `false` y `sendOn` (`runtime/mirror-port.ts`) solo lo anota en el diario: **toda parte llena se
    pierde en silencio**, y la foto termina en `failed` a los 20 s, siempre.
  - Por el servidor hay un tope más: `server/platform/settings.ts` pone `bodyLimitBytes: 64 * 1024` para
    todo `/api`, y el cuerpo de `relay` es `{"messages":[…]}`, unos 15 bytes más que el mensaje. Un
    mensaje que el transporte acepta (hasta 65.536) puede no entrar en el pedido: el servidor contesta
    413, `relayed.ts` recibe `false` y **cierra el transporte con `lost`**, o sea, corta el vínculo. El
    comentario de `relayed.ts` («Uno solo siempre entra») no es cierto en el borde; la foto del espejo no
    lo sufre porque `mirror-port.ts` deja 512 bytes de sobre (`envelopeBytes`).
  - El contrato de `relay` (`shared/contracts/device-link.ts`) no tiene tope por mensaje: lo que topea es
    el cuerpo entero. El § 3 dice otra cosa (punto 24).
- **Corrección:** el tamaño de la parte sale del tope y no se escribe a mano: `partBytes =
  floor((maxMessageBytes - envelopeBytes) / 4) * 3` (con los 512 de `mirror-port.ts`, 48.768 bytes →
  65.024 letras), el mismo número en el esquema de `wire.ts` (`maxLength` de `data`) y una prueba que
  mande una parte del tamaño máximo por el respaldo de mentira **con el tope de cuerpo del servidor**.
  Mover `envelopeBytes` a `transport.ts` para que lo usen la foto del espejo y las partes.

### Punto 2 · La cámara oculta la página y el vínculo se corta · Frena

- **Dónde:** § 4, «El celular, al recibir un `ask`» y «Si el teléfono recarga la página»; la tabla de
  vistas.
- **Qué propone:** con la foto elegida, el celular la achica, escribe `sending` y la manda con
  `peerFiles.send`, que devuelve `false` «sin conexión con el otro».
- **Qué veo:** la cámara del teléfono (`<input capture>`) y, en Android, también la galería, abren otra
  aplicación encima del navegador: la página pasa a oculta (eso mismo es lo que R10.2 prevé al hablar de
  la recarga). En el código, ocultarse corta el vínculo: `watch.ts` despacha `tabAway('hidden')` y
  `machine/stay.ts` (`onTabAway`) manda `bye`, se desuscribe, **desconecta el espejo** y cierra el
  transporte (por el directo lo deja dormido 5 minutos; por el servidor lo cierra). Entonces:
  - la computadora pasa a `waiting` (`otherDevice` en `away`) y su hoja dice «Abrí Ferrebress en el
    celular» mientras la persona está sacando la foto, en contra de R10.1 y R10.2;
  - al volver de la cámara, el celular tarda en reconectar (por el directo dormido, un saludo; por el
    servidor, presentarse de nuevo: `check`, señal, el intento directo de hasta 5 s y la foto del
    espejo). El evento `change` del `<input>` puede llegar **antes** de estar conectados: `peerFiles.send`
    devuelve `false` y el diseño no dice qué se hace con eso (¿se tira la foto?, ¿se espera?, ¿qué ve la
    persona?).
  No lo probé en un teléfono: que la cámara oculte la página es lo habitual en Chrome de Android, pero hay
  que confirmarlo en el del local (en iPhone la cámara es una hoja de la misma página y puede no
  ocultarla).
- **Corrección:** que el diseño diga, con su estado en la tabla de vistas:
  1. el celular **guarda en memoria la foto achicada y espera** a `otherDevice` en `connected` con el
     pedido todavía abierto (el `ask` que trae la foto del espejo al reconectar); recién ahí escribe
     `sending` y manda. Mientras tanto, «Preparando la foto…» o «Conectando con la computadora…». Si el
     pedido ya no está (se canceló o venció), la tira sin mandar (E64);
  2. qué ve la computadora mientras el celular está en la cámara. Opciones: (a) aceptar «Abrí Ferrebress
     en el celular» un momento (lo más simple, pero confunde y es lo que R10.1 no dice); (b) el celular
     escribe `camera: nonce` en su valor **antes** de abrir la cámara, y la computadora, con ese valor y
     `otherDevice` en `away`, dice «El celular está sacando la foto…» (recomendada: un campo más, sin
     tocar el vínculo); (c) que el vínculo no se corte al ocultarse por la cámara (toca la máquina de 03 y
     R6.4: no lo recomiendo);
  3. una prueba con `tabAway('hidden')` entre elegir y mandar, por el directo dormido y por el servidor.

### Punto 3 · La foto del espejo pisa el valor del celular · Frena

- **Dónde:** § 4, «Lo que se espeja» (`mirrorByOwner`, un valor por lado).
- **Qué propone:** cada lado escribe solo el suyo; ninguno pisa al otro.
- **Qué veo en el código:** al reconectar, la computadora manda la foto del espejo
  (`runtime/mirror-port.ts`, `sendSnapshot`), que lleva **todas** las claves registradas, también
  `photo-request.phone` con la copia que la computadora tenía, con un reloj más alto y `l: true`
  (`registry.ts`, `snapshot`). El celular la adopta y su propio valor queda con la copia vieja. `mirrorByOwner`
  (`by-owner.ts`) no se entera: no escucha su propia clave y guarda `last`, así que no vuelve a
  compartir lo suyo. Resultado, en el camino del punto 2: el `sending` o el `cancel` que el celular
  escribió estando oculto **no le llega nunca a la computadora**, y los dos quedan distintos hasta el
  próximo cambio. El lector tiene el mismo defecto, pero no se nota porque su respuesta solo sirve
  conectado; para la foto es el camino normal.
- **Corrección:** arreglarlo en `by-owner.ts` (es de la plataforma y les sirve al lector y a las
  subidas de listas): escuchar también la clave propia y, si llega del otro un valor distinto del que este
  lado comparte, volver a escribir el propio (el dueño gana en su clave). Otra opción: que la foto del
  espejo no lleve las claves `<key>.<lado del otro>`, pero eso necesita que el registro sepa de dueños.
  Con una prueba: el celular escribe con el espejo desconectado, reconecta, y la computadora ve lo
  escrito. Sumarlo a la tarea 1.

### Punto 4 · Las partes ganan a `sending` por el servidor · Frena

- **Dónde:** § 4, «No llegó entera» («Un `sending` nuevo del mismo pedido empieza de cero») y «Mandar».
- **Qué veo en el código:** por el respaldo, los cambios del espejo se juntan 150 ms antes de salir
  (`mirror-port.ts`, `coalesce(out, platformSettings.mirror.coalesceMs)`), y los mensajes del protocolo
  salen por el transporte, que junta solo 50 ms (`relayed.ts`). El celular escribe `sending` y enseguida
  manda las partes: a la computadora le llegan las primeras partes **antes** que `sending`. Si al ver un
  `sending` empieza de cero, tira lo que ya tenía y espera partes que no vienen: `failed` a los 20 s, en
  cada foto por el servidor (E61). Por el directo no pasa (no se junta).
  Además, un reintento del mismo pedido usa el mismo `nonce`: nada distingue las partes del primer
  intento de las del segundo.
- **Corrección:** cada envío lleva su número (`send`, 16 letras como el `nonce`) en cada parte; la parte
  0 de un número nuevo empieza a armar (como `createSnapAssembler` de `wire.ts`), y una parte de otro
  número que no es el último se descarta. `sending` deja de mandar sobre el armado: queda, si queda,
  para mostrar (punto 15).

### Punto 5 · El celular no se entera de que no llegó · Frena

- **Dónde:** § 4, «No llegó entera» y la fila `failed` («Los dos, con `failed` del pedido de ahora»).
- **Qué veo:** `failed` lo escribe quien pide, en su valor del espejo. Si la conexión se cortó (E63), ese
  valor no le llega al celular hasta reconectar, y entonces llega con la foto del espejo; mientras tanto
  el celular sigue en `sending` con el avance quieto. R10.5 y E63 piden que «los dos» lo digan.
- **Corrección:** el celular decide solo su `failed` local: si `otherDevice` deja `connected` mientras
  manda, o si `peerFiles.send` devuelve `false`, pasa a «No llegó la foto. Probá de nuevo.» con lo de
  `asked`, y borra su `sending`. Que el diseño diga también quién borra `failed` al reintentar (punto 13).

### Punto 6 · Cambiar de pantalla en el celular · Frena

- **Dónde:** § 4, «Cerrar» y § 5 (E73).
- **Qué propone:** «Cambiar de pantalla cierra el pedido (R10.7), salvo que ya esté llegando».
- **Qué veo:** lo dice solo de quien pide. En el lector (`platform/scanner/create.ts`, `start`), cambiar
  de dirección cierra el pedido propio **y el del otro** (`leaveTheirs`, que manda `cancel`). En E73 la
  computadora elige otro producto, la dirección cambia en los dos (el celular la sigue por el espejo) y,
  si el servicio copia al lector, el celular manda `cancel` con la foto en camino: la computadora cierra
  y la foto no llega a «Martillo».
- **Corrección:** decir que en el celular la dirección no cierra nada (R10.7 habla de la computadora): el
  pedido del otro se cierra solo cuando el otro pone `ask` en nada o cancela. Una prueba de E73 con los
  dos espejos y la dirección cambiando en los dos.

### Punto 7 · `what` de 120 letras y descripciones de 300 · Frena

- **Dónde:** § 4, «Pedir» (`what` «hasta 120 letras») y § 5 (`texts.photoOf(descripción)`).
- **Qué veo:** la descripción de un producto puede tener hasta 300 letras
  (`price-lists/migrations/002-lists.ts`, `char_length(description) <= 300`). Si `what` pasa de 120, el
  esquema estricto del valor lo rechaza **en el celular** (`registry.ts`, `receiveOne`: descarta el
  cambio entero), y el celular nunca muestra el pedido; la computadora queda en «Esperando la foto…».
  Si `open` valida antes, como el lector con `place`, no hace nada y el botón no responde.
- **Corrección:** el servicio recorta `what` a su tope con «…» al pedir (en un solo lugar, no en cada
  pantalla), y una prueba con una descripción de 300 letras.

## 2. Performance

**Cuántos pedidos tiene una foto**, por el servidor: unos 12 `POST /api/device-link/relay` del celular
(uno por parte, de a uno), las respuestas `got` de la computadora (otros pocos `relay`, juntados 150 ms),
lo que el canal entrega, y la subida de b2a (1 pedido, 10 consultas). Por el directo, solo la subida. La
ruta `relay` no consulta la base por lote según el código (`toOther` usa `members`, en memoria, salvo un
vínculo por vencer); no medí `sessions.require`.

### Punto 8 · Pasarse del tope de bytes corta el vínculo · Mejora (importante)

- **Dónde:** § 3 («El tope de bytes del respaldo sube de 1 MB a 3 MB»).
- **Qué veo:** la ruta cuenta un golpe del limitador por KB (`routes/meet.ts`) y contesta 429 al pasarse.
  En la aplicación, `relayed.ts` trata cualquier `false` como pérdida: `close('lost')`. O sea, pasarse no
  frena la foto: **corta el espejo entero** y el vínculo se vuelve a presentar. Con 3 MB por minuto entran
  4 a 5 fotos de 500 KB; sacarle fotos a productos uno atrás de otro (unos 15 a 20 s cada uno) más un
  reintento ya lo roza. El tope es **por sesión** (`sessionOf(c).id`), no por persona.
- **Corrección:** cualquiera de estas, dicha en el diseño: (a) que el respaldo trate el 429 esperando el
  `Retry-After` y reenviando, sin cerrar (lo más sano para el vínculo; toca `relayed.ts`); (b) que quien
  manda partes las espacie según un presupuesto de bytes; (c) achicar menos bytes (punto 9). Y escribir
  la consecuencia de pasarse en el § 3, con «por sesión».

### Punto 9 · 1.600 px cuando se guardan 800 · Mejora (para Carlos)

- **Dónde:** § 1, § 5 (`photoRequestSide: 1600`); R10.3 y R8.12 («para un producto, 1.600 píxeles»).
- **Qué veo:** R8.5 guarda la foto de la ficha en 800 px y 60 KB como mucho. Mandar 1.600 px son unas
  cuatro veces los píxeles, 300 a 500 KB contra 100 a 150 KB a 1.000 px, para que el servidor los tire.
  Es lo que hace subir el tope del respaldo (punto 8) y lo que más tarda por datos móviles.
- **Corrección:** como es una regla de Carlos, ofrecérsela: (a) 1.600, como está (margen si un día se
  guarda más grande); (b) unos 1.000 a 1.200 px, que dejan al servidor achicar con margen y reducen los
  bytes a la mitad o menos, sin subir el tope; (c) mandar exactamente 800 px (lo mínimo, pero el servidor
  achica dos veces y pierde calidad). Recomiendo la (b).

Otras notas: decodificar una foto de 108 MP (hay teléfonos así) son más de 400 MB de mapa de bits; el
diseño cuenta 12 MP. `createImageBitmap` acepta `resizeWidth`/`resizeHeight` y en Chrome decodifica ya
achicado: conviene usarlo, o poner un tope de píxeles de la foto de origen con su mensaje. No hay
consultas en bucles, ni temporizadores sin pedido (el de 20 s y el de 10 minutos corren con un pedido
abierto). Las metas tienen número.

## 3. Simpleza

### Punto 14 · `place` no lo usa nadie · Mejora

- **Dónde:** § 4, «Pedir» y lo que se espeja.
- **Qué veo:** el pedido abierto vive en memoria con su `onPhoto`; el celular no muestra `place` y el
  servicio no lo entiende. En el lector pasa lo mismo: `place` se valida y viaja, y nadie lo lee
  (`platform/scanner/create.ts`).
- **Corrección:** sacarlo de `open` y del valor espejado. Si se quiere para el diario, que no viaje.

### Punto 15 · `sending` repite `of` · Mejora

- **Dónde:** § 4, lo que se espeja.
- **Qué veo:** `of` viaja en cada parte y en `sending`. Con el punto 4 resuelto, la computadora sabe que
  la foto «ya está llegando» desde la primera parte, y el avance sale de `got`.
- **Corrección:** opciones: (a) sacar `sending` del espejo: la excepción de R10.7 cuenta desde la
  primera parte, y en el celular «Mandando…» es un estado local (la computadora diría «Esperando la
  foto…» durante el segundo de achicar); (b) dejar `sending: { nonce, send }` sin `of`, solo para que la
  computadora diga «Mandando… 0 %» antes de la primera parte. Recomiendo la (a) si a Carlos no le importa
  ese segundo.

### Punto 16 · Partir y armar en dos lugares; nombres · Mejora

- **Dónde:** § 4 (`device-link/runtime/files.ts` parte; `platform/photo-request/` arma;
  `device-link/photo/files.ts` llena el enganche) y § 8.
- **Qué veo:** el tamaño de la parte, el tope de 40 y la forma de armar son un mismo protocolo partido
  entre el vínculo y el servicio; cada lado tiene que repetir los números. En `device-link` quedan dos
  `files.ts` en carpetas distintas. Después del cambio de nombre, `device-link/scanner/peer.ts` llena
  `otherDevice` para los dos servicios: la carpeta `scanner/` deja de decir qué hay. `platform/peer/other.ts`
  no se lee como `otherDevice`.
- **Corrección:** un archivo puro de la plataforma, `platform/peer/chunks.ts`, que parte y arma (con sus
  topes, el número de envío y la memoria por parte llegada), usado por el vínculo al mandar y por el
  servicio al recibir. En el vínculo, un solo archivo para mandar y llenar `peerFiles`
  (`device-link/runtime/files.ts`), y `device-link/scanner/peer.ts` pasa a `device-link/other-device.ts`.
  En la plataforma, `platform/peer/other-device.ts`.

### Punto 17 · `shrink.ts`, la cobertura y los números · Mejora

- **Dónde:** § 4, «Achicar en el celular»; § 11 («un `canvas` de mentira en jsdom»).
- **Qué veo:** las pruebas corren en happy-dom (ADR-005), no en jsdom. La cobertura es del 100 % y la
  excepción es una lista corta de archivos que solo hablan con el navegador (`vitest.config.ts`): el
  dibujo en `canvas` es uno. Los números (48 KB, 40 partes, 1,9 MB, 20 s, calidad 0,85 y 0,5, de 320 a
  4.096 px) no tienen lugar dicho, salvo `photoRequest.waitMs`; en `wire.ts` el 40 está escrito a mano.
  Con `maxSide` de 4.096 y calidad 0,5 la foto puede pasar los 1,9 MB y el diseño no dice qué pasa.
- **Corrección:** partir en `platform/images/shrink.ts` (puro: medidas, el lazo de calidad, el tope) y un
  adaptador del `canvas` en la lista de ADR-005, probado en las capturas. Todos los números en
  `platformSettings.photoRequest`, con la regla de la que salen. Si después de 0,5 sigue grande:
  «No se pudo achicar la foto» y el pedido sigue.

## 4. Repetición

### Punto 18 · Las firmas · Mejora

- **Dónde:** § 4, «Qué acepta» («las mismas firmas del servidor») y «Armar» (`FF D8 FF`).
- **Qué veo:** las firmas están en `server/platform/images/sniff.ts`, que la aplicación no puede importar.
  Además, en b2a el celular decide por el tipo y el nombre del archivo (`photoChecked` en
  `catalog/photos/photo.ts`): el mismo teléfono tendría dos reglas para R8.4 según de dónde se pida la foto.
- **Corrección:** mover `sniff` a `src/shared/` (constitución XII.3) y usarlo en `shrink.ts`, en el armado
  de la computadora (`sniff(bytes) === 'jpeg'`) y, si Carlos quiere lo mismo en b2a, en `photoChecked`.

### Punto 19 · Base64 · Mejora

- **Qué veo:** ya hay tres conversiones a base64 (`platform/device/proof-key.ts`,
  `sign-in/offline/offline-kit.ts`, `sign-in/offline/enter.ts`), con `String.fromCharCode(...bytes)`, que
  con 48 KB de argumentos está cerca del tope de algunos navegadores. `wire.ts` no tiene un esquema
  `base64`.
- **Corrección:** una sola, `platform/bytes.ts` (a base64 y de base64, por tramos), que usen las cuatro, y
  el esquema `base64` en `platform/schema.ts`.

### Punto 20 · Las cajas de archivo · Mejora

- **Qué veo:** `views/basic/catalog/Photo.tsx` ya tiene las dos cajas escondidas, con `photoAccept` y
  `capture`. El diseño arma otras dos en la hoja y no dice su `accept` (en iPhone, con
  `image/jpeg,image/png,image/webp` la galería entrega JPEG en vez de HEIC, que es lo que pide R10.4).
- **Corrección:** una pieza de `ui/` para «Sacar la foto» y «Elegir de la galería», usada por la ficha y
  por la hoja, con el mismo `accept`.

## 5. Seguridad

### Punto 21 · Lo que falta · Mejora

Comprobado: la parte entra solo por la conexión que espeja y con la confirmación al día (`intoMirror` en
`runtime/messages.ts`, `confirm.gate`), solo con un pedido abierto y su `nonce`, y con el otro conectado,
como el lector; el servidor reenvía sin leer y mira el vínculo y la sesión del otro por lote; la subida
pasa por todo lo de b2a; nada nuevo a la auditoría (R10.9). Falta:

- **`what` imprimible:** el esquema dice «largo y letras»; que use el mismo control que el lector
  (`isPrintable`) o uno que deje afuera los caracteres de control y de dirección del texto, así no se
  disfraza lo que lee el celular.
- **Un celular perdido que todavía espeja** (E39b, hasta 4 minutos): puede contestar un pedido abierto con
  cualquier JPEG, y la persona la ve subir con «Deshacer». Está dentro de lo que el capítulo acepta; que el
  § 9 lo diga así, en vez de «nada se arma sin pedido», que no lo cubre.
- **Memoria en la computadora:** decir que un envío nuevo libera el anterior (punto 4), así un otro roto
  no junta varias fotos a medio armar.
- **Otra persona en la computadora:** punto 12.
- Secretos: ninguno nuevo, de acuerdo.

## 6. Fronteras

### Punto 22 · Sin hallazgos que frenen

La plataforma no importa nada del vínculo ni del catálogo (los dos enganches los llena `device-link`,
como `scannerPeer`), y el catálogo usa el servicio de la plataforma. Dos detalles:

- `photos/photo.ts` es puro («sin tecnología»): que reciba el `kind` del otro dispositivo como parámetro y
  no lea el store `otherDevice`.
- «En la computadora»: `photoActions` decide por `narrow` (el ancho), y el servicio por `isPhone` (el
  navegador). Una computadora con la ventana angosta ofrecería la cámara y no «Sacar con el celular».
  Que el diseño diga cuál manda (recomiendo `isPhone`, el mismo que usa el servicio).

## 7. Sin conexión, hora y escala

### Punto 23 · Mejora

- **Sin conexión:** el módulo no atiende clientes; sin servidor el botón se apaga (E74). Una foto que
  llega con la conexión recién caída da «No se pudo guardar», como b2a: está bien, pero no está escrito.
- **Hora:** solo cronómetros (20 s, 10 minutos); nada guarda una hora. Correcto.
- **Escala:** con varias copias del servidor, el respaldo pasa a `LISTEN/NOTIFY` (comentario de
  `server/platform/realtime/hub.ts`), que en PostgreSQL acepta unos 8 KB por aviso: los mensajes de 64 KB
  no entrarían. Ya pasa con la foto del espejo; este diseño lo vuelve el uso más pesado del respaldo.
  No frena hoy; que el § 10 o el diseño de 03 lo anote.

## 8. Mejoras y bordes

### Punto 10 · Una foto que llega mientras sube otra · Mejora (importante)

- **Dónde:** § 5 («apagado … mientras hay un pedido») y § 6 (la hoja «chica sobre la pantalla»).
- **Qué veo:** con el pedido esperando, la ficha sigue ofreciendo elegir, arrastrar o pegar (y E66 pide
  que se pueda elegir un archivo). Si la persona sube uno y en ese momento llega la del celular,
  `startUpload` sale sin hacer nada (`uploads.ts`: `if (sending.get()) return;`): la foto se pierde, y los
  dos ya dijeron que llegó. El diseño tampoco dice si la hoja de la computadora tapa la ficha o el
  teclado (es «una capa, como el lector»).
- **Corrección:** opciones: (a) elegir, arrastrar o pegar un archivo con un pedido abierto lo cierra
  (simple y claro); (b) la foto que llega mientras otra sube dice «No se pudo guardar. Probá de nuevo.»
  para su producto. Recomiendo la (a), y decir que la hoja de la computadora no es modal.

### Punto 11 · `before` de hasta 10 minutos · Mejora

- **Dónde:** § 5 («con el `target` de ese momento»).
- **Qué veo:** el pedido puede esperar 10 minutos; si en ese rato la foto del producto cambió (otra
  persona, o esta misma desde un archivo), la subida choca y dice «Lo cambió otra persona recién».
- **Corrección:** al llegar, si el producto sigue a la vista, tomar su renglón de ahora; si no (E73), el
  de cuando se pidió.

### Punto 12 · Otra persona en la computadora · Mejora

- **Qué veo:** si cambia la persona (E11), el espejo vuelve a sus valores iniciales (`reset`), pero el
  pedido sigue en la memoria del servicio y `mirrorByOwner` no vuelve a compartirlo (guarda `last`): la
  hoja le mostraría a Beto el pedido de Ana.
- **Corrección:** el pedido se cierra al cambiar la persona, como al cambiar de dirección.

### Punto 13 · Bordes del pedido · Mejora

- El vencimiento de 10 minutos con una foto en camino: decir que no la corta (como el cambio de pantalla).
- `failed`: quién lo borra al reintentar (la computadora, al llegar la primera parte de un envío nuevo).
- Una parte con un `of` distinto del de la primera del mismo envío: el envío entero es `failed`.
- En la computadora, `failed` sigue con «Cancelar» (la tabla solo lo dice del celular).
- El lector y el pedido de foto abiertos a la vez en el celular: cuál se ve encima.

### Punto 24 · Textos que no coinciden · Mejora

- § 4 cita `relayed.ts` («la foto en partes se perdería») como si hablara de la imagen: habla de la foto
  **del espejo**. El orden es cierto (un lote por vez, el siguiente cuando contesta el anterior; y el
  directo abre el canal con `ordered: true` en `rtc.ts`, confiable), pero la cita confunde las dos fotos.
- § 3: «el contrato de `relay` acepta cualquier mensaje de hasta 64 KB». El contrato no topea por
  mensaje; el tope es el del cuerpo del pedido (punto 1). Y el tope de bytes es «por sesión».
- § 1 cita el punto de extensión de 03 § 14.1 («un mensaje del protocolo»): ahí el manejador está en el
  mapa `handlers` de `runtime/messages.ts`, no de `runtime.ts`; y la misma tabla nombraba la foto del
  celular como un tema del canal. Conviene que el diseño diga por qué se eligió el mensaje y no el tema
  (no pasa por el servidor cuando hay directo), y que la tarea 5 corrija el diseño de 03 (§ 10.2 y § 18,
  1 MB) y la arquitectura (`scannerPeer` → `otherDevice`, el servicio nuevo).
- Fuera de este diseño: R8.12 termina con «con el aviso que lo nombra (E66)»; el escenario de b2b que lo
  prueba es E73.
