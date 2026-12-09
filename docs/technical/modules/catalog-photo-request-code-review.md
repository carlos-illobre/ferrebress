# Revisión del código · 07 · Catálogo, parte b2b: la foto que la computadora le pide al celular

Revisa el código de los commits `eda72c5` (lo común del vínculo), `1da97db` (los archivos por el
vínculo), `5828256` (el servicio, achicar y la hoja del marco), `804f9af` (la ficha), `a2fe84c` (capturas)
y `e99c33b` (documentos), es decir `git diff f441b3f..e99c33b`, contra el
[capítulo 03](../../chapters/03-device-link/rules.md) (R10.1 a R10.9, E59 a E67), el
[capítulo 07](../../chapters/07-catalog/rules.md) (R8.12, E71 a E76, y lo que toca de R8.3 y R8.11), las
pantallas de los dos capítulos (03, pantalla 3; 07, la ficha: sin maqueta, por su funcionalidad), el
[diseño técnico](catalog-photo-request.md) con sus revisiones
([diseño](catalog-photo-request-design-review.md) y [seguridad](catalog-photo-request-security-review.md)),
el [diseño del vínculo](device-link.md) y la constitución. No cambia el código.

**Gravedad:** **Frena** = frena el cierre del módulo (una regla o un escenario sin cumplir o sin una
prueba que lo compruebe, algo que contradice el diseño aprobado o que solo está en el código).
**Mejora** = se puede cerrar sin esto, pero conviene.

**Lo que corrí:** las unitarias de `platform/photo-request/`, `platform/images/`, `platform/peer/`,
`platform/mirror/by-owner.test.ts`, `device-link/` (`files.test.ts`, `runtime/files.test.ts`,
`wire.test.ts`, `confirm.test.ts`), `catalog/photos/`, `frame/photo-request/`,
`views/basic/frame/photo-request/` y `packages/keyboard`: 27 archivos, 163 pruebas, pasan. También
`pnpm headers`, `pnpm imports` (sin violaciones) y `pnpm repeated` (0 repeticiones). Miré las tres
capturas de referencia nuevas. **No corrí** `meet.test.ts` del servidor, `pnpm screens`, las de punta a
punta ni nada en un teléfono: lo que depende de eso está dicho como no comprobado. El punto 1 lo saqué
leyendo el orden en que corre el código, no de una prueba que falle.

## Resumen

| # | Punto | Gravedad |
|---|---|---|
| 1 | Al volver de la cámara, la foto guardada sale antes de que el espejo esté enganchado: `send` da `false`, el celular dice «No llegó la foto» y la tira | Frena |
| 2 | La prueba de «la cámara» del § 11 no usa el vínculo de verdad (`tabAway('hidden')`, directo dormido y servidor): por eso no ve el punto 1 | Frena |
| 3 | E65 y E67 sin una prueba que los compruebe; una prueba de E65 se llama E66 | Frena (barato) |
| 4 | El lado sale del navegador (`isPhone`), no del vínculo; `peerFiles.side` no lo lee nadie | Frena (barato) |
| 5 | Por el servidor, `camera` se junta 150 ms y al ocultarse se tira: la computadora puede decir «Abrí Ferrebress en el celular» con la cámara abierta | Mejora (importante, a comprobar en un teléfono) |
| 6 | Pruebas del § 11 que faltan o comprueban menos de lo que nombran | Mejora (importante) |
| 7 | Reglas que solo están en el diseño o en el código: los tres rechazos nuevos y «Vincular el celular» que cierra el pedido | Mejora (para Carlos) |
| 8 | La calidad baja hasta 0,55, no hasta 0,5 | Mejora |
| 9 | `what` se recorta sin «…» | Mejora |
| 10 | Una parte con otro `of` o fuera de rango hace fallar el envío entero; el diseño dice «no cuenta» | Mejora (decidir y escribir) |
| 11 | `seen` se espeja y nadie lo lee | Mejora |
| 12 | El tope de 1,9 MB de lo armado vive en `wire.ts`, no en el servicio | Mejora (menor) |
| 13 | Comentarios de cabecera y carpetas | Mejora (menor) |
| 14 | Pruebas que miran por dentro | Mejora (menor) |
| 15 | Simpleza y repetición | Mejora (menor) |
| 16 | Documentación que quedó atrás | Mejora |
| 17 | Pantallas: la franja tapa el precio de la ficha | Mejora (para Carlos) |
| 18 | La vista: las dos formas de elegir las arma la vista | Mejora (menor) |

## 1. Escenarios

| Escenario | Dónde se prueba | Comentario |
|---|---|---|
| Zócalo 03 · E59 | `photo-request.test.ts:22`, `PhotoRequest.test.tsx:42` y `:75`, `tests/screens/photo-request.spec.ts:134` | |
| Zócalo 03 · E60 | `photo-request.test.ts:22`, `device-link/files.test.ts:33`, captura `:134` (3.000 × 2.000 llega en 1.200 × 800) | Sin pasar por la cámara: ver 1 y 2 |
| 03 · E61 | `device-link/files.test.ts:52`, `server/.../meet.test.ts:100`, `wire.test.ts:51` | «El canal no se cierra por lento» con 10 partes de a una: ver 6 |
| Zócalo 03 · E62 | `photo-request.test.ts:60`, `shrink.test.ts:80`, `PhotoRequest.test.tsx:75` | |
| Zócalo 03 · E63 | `photo-request.test.ts:101` y `:118`, `sides.test.ts:79` y `:128` | |
| Zócalo 03 · E64 | `photo-request.test.ts:76`, `PhotoRequest.test.tsx:75` | |
| Zócalo 03 · E65 | Ninguna la nombra; la segunda mitad está en `photo-request.test.ts:165`, llamada «E66» | Ver 3 |
| Zócalo 03 · E66 | `PhotoRequest.test.tsx:63`, captura `:33` | |
| Zócalo 03 · E67 | `photo-request.test.ts:199` | No comprueba lo que nombra: ver 3 |
| 07 · E71 | `photo-from-phone.test.tsx:59`, captura `:134` | Sin «Deshacer» ni «se ve en los dos»: ver 6 |
| 07 · E72 | `photo-from-phone.test.tsx:71`, `photo-request.test.ts:139` | |
| 07 · E73 | `photo-from-phone.test.tsx:80`, `photo-request.test.ts:139` | |
| 07 · E74 | `photo-from-phone.test.tsx:108` | |
| 07 · E75 | `photo-from-phone.test.tsx:118` | |
| 07 · E76 | La de b2a (la subida es la misma) | Como dice el diseño |
| R8.12, elegir un archivo lo cierra | `photo-from-phone.test.tsx:99` | Arrastrar y pegar, sin prueba: ver 6 |
| R10.8 | `photo-request.test.ts:48` | |

### 1. Al volver de la cámara la foto no sale · Frena

- **Dónde:** `src/app/modules/device-link/runtime.ts:25-26` (`state.set(next.state)` y después los
  comandos), `machine/types.ts:89-103` (`connected`: `attachMirror` es un comando), `other/fill.ts:110`
  (`otherDevice` se llena al suscribirse al estado), `platform/photo-request/create.ts:37` y `:49`,
  `phone.ts:100-121` (`otherChanged` → `trySend`) y `device-link/runtime/files.ts:28`
  (`sendFile` devuelve `false` sin `mirror.port()`).
- **Qué dicen los documentos:** el diseño, § 4, «En el celular»: la foto achicada se guarda en memoria
  «hasta que `otherDevice` esté en `connected` con el pedido todavía abierto; ahí la manda». R10.6: «la
  foto sale cuando los dos vuelven a conectarse». Es el camino normal de «Sacar la foto» en Android.
- **Qué hace el código:** al reconectar, el paso de la máquina hace `state.set({ kind: 'direct' | 'relayed' })`
  y recién después corre `attachMirror` (que promueve la conexión, arranca la confirmación y engancha
  el espejo). `state.set` avisa en el momento: `fillOtherDevice` pone `otherDevice` en `connected`, el
  pedido llama a `otherChanged` → `trySend` → `peerFiles.send` → `sendFile`, que mira
  `live.deps.mirror.port()`. El espejo se desenganchó al ocultarse (`detachMirror`) y todavía no se volvió
  a enganchar: `sendFile` devuelve `false`, `trySend` llama a `failed`, que **borra los bytes**
  (`phone.ts:46`). El celular dice «No llegó la foto. Probá de nuevo.» y la persona tiene que sacarla
  otra vez; la segunda vez la página se vuelve a ocultar y pasa lo mismo. Con la foto elegida sin ocultar
  la página (la captura, la galería en un iPhone) no pasa, porque ya estaban conectados.
  No lo vi fallar: lo deduzco del orden del código. Ninguna prueba recorre este camino con el vínculo de
  verdad (punto 2).
- **Qué conviene hacer:** que la foto salga después de enganchado el espejo. Opciones: (a) que
  `fillOtherDevice` y `fillPeerFiles` miren el estado después de correr los comandos (un aviso al final de
  `advance`), así `connected` quiere decir «se puede mandar», para el lector también; (b) que
  `trySend` no tire la foto si `send` da `false` sin haber mandado nada: vuelve a `connecting` y reintenta
  en el próximo cambio de `peerFiles` u `otherDevice`. Recomiendo la (a), y además que un `false` de
  «todavía no» no borre los bytes. Con la prueba del punto 2.

### 2. «La cámara» se prueba con un vínculo de mentira · Frena

- **Dónde:** `src/app/platform/photo-request/photo-request.test.ts:182`, con `testing/photo-sides.ts`
  (`hide()` y `back()` desenganchan los espejos y ponen `otherDevice` a mano).
- **Qué dicen los documentos:** el diseño, § 11, fila «La cámara»: «`tabAway('hidden')` entre elegir y
  mandar, por el directo dormido y por el servidor: la computadora sigue en `remote`, el celular espera la
  conexión y manda». Es lo que resolvía el punto 2 de la revisión del diseño.
- **Qué hace el código:** la prueba usa dos servicios con un cable de mentira, donde `otherDevice` y el
  espejo cambian en el orden que elige la prueba, no en el de la máquina del vínculo. Ninguna prueba
  despacha `tabAway('hidden')` con un pedido abierto (`grep tabAway` en las de `device-link/` y
  `photo-request/`).
- **Qué conviene hacer:** la prueba con `testing/two-devices.ts` (como `device-link/files.test.ts`), el
  servicio de verdad en los dos y los dos transportes: pedir, `openingCamera`, `tabAway('hidden')` en el
  celular, elegir, volver, y que llegue. Habría encontrado el punto 1.

### 3. E65 y E67 sin una prueba que los compruebe · Frena (barato)

- **Dónde:** `photo-request.test.ts:199` («E67») y `:165` («E66: vence a los 10 minutos»).
- **Qué dicen los documentos:** E67: «el teléfono recarga la página al volver de la cámara, **entonces**
  el pedido se vuelve a mostrar en el celular». E65: «Abrí Ferrebress en el celular»; «cuando se lo abre,
  el celular muestra el pedido»; «pasados 10 minutos sin abrirlo, el pedido se cierra». E66 es «sin
  celular vinculado».
- **Qué hace la prueba:** la de E67 hace `phone.stop()` y no arma otro celular: `back()` reconecta los
  espejos y la prueba solo mira que **la computadora** siga en `remote`. Si el celular nuevo no mostrara
  el pedido (por ejemplo, porque `done` o la forma lo descartan), pasaría igual. E65 no la nombra
  ninguna: la espera en `waiting` está en la de la cámara (`:186`), el vencimiento en la que se llama
  «E66», y que el celular que se abre muestre el pedido, en ninguna.
- **Qué conviene hacer:** en `photo-sides.ts`, una forma de armar un celular nuevo sobre un espejo nuevo;
  E67 y E65 con eso, mirando `view('phone')` en `asked` con su `what`. Renombrar la de `:165` a E65.

### 4. El lado sale del navegador · Frena (barato)

- **Dónde:** `src/app/platform/photo-request/photo-request.ts:2` y `:16` (`phone: isPhone`); `create.ts:37`,
  `:46` y `:64`; `computer.ts:84`; `platform/peer/files.ts:17` (`side`), que llena
  `device-link/other/files.ts:13` y no lee nadie más.
- **Qué dicen los documentos:** el diseño, § 4: «**El lado sale del vínculo**, no del navegador: pide la
  computadora del vínculo y saca la foto su celular»; § 14, «Diseño 14, seguridad 5: el lado sale del
  vínculo». La revisión de seguridad, punto 5: una tableta o un navegador que dice otra cosa «puede
  creerse del lado que no es: los dos escriben la misma clave».
- **Qué hace el código:** el servicio decide si es el celular con `isPhone()` (lo que dice el navegador),
  y con eso elige las claves del espejo y qué hace con cada cambio. El vínculo sí usa su lado al mandar y
  recibir partes (`isComputerHere`), así que una tableta que se cree celular muestra un pedido de nadie y
  no puede mandar; pero no es lo que el diseño aprobó, y el comentario de cabecera lo dice al revés que el
  diseño.
- **Qué conviene hacer:** `phone: () => peerFiles.get()?.side === 'phone'` y que el servicio vuelva a
  armar el espejo cuando cambia el lado (o que lo lea al arrancar con vínculo). El lector tiene el mismo
  `isPhone`: el diseño no lo pidió para él, se puede dejar.

## 2. Lo que no se ve en las pruebas

### 5. `camera` por el servidor se puede perder · Mejora (importante, a comprobar en un teléfono)

- **Dónde:** `platform/photo-request/phone.ts:124-126` (`openingCamera`),
  `views/basic/ui/photo-pick/PhotoPick.tsx:128-131` (avisa y abre en el mismo toque),
  `platform/mirror/coalesce.ts:25-28` (`stop` tira lo que esperaba), `device-link/runtime/mirror-port.ts`
  (`detachMirror` lo llama).
- **Qué dicen los documentos:** R10.6 y la pantalla 3 de 03: con la cámara abierta, la computadora «sigue
  diciendo "Esperando la foto del celular…"». El diseño, § 4: «Antes de abrir la cámara o la galería
  escribe `camera`».
- **Qué hace el código:** por el servidor, el cambio de `camera` espera 150 ms para juntarse con otros. Si
  la cámara oculta la página antes (es probable en un Android rápido), `tabAway('hidden')` desengancha el
  espejo y `coalesce.stop()` lo tira. La computadora ve al celular `away` sin `camera`: «Abrí Ferrebress en
  el celular» mientras la persona está sacando la foto. Recién al volver le llega `camera`, por el arreglo
  del dueño. Por el directo sale enseguida, salvo que la confirmación lo retenga. No lo probé en un
  teléfono.
- **Qué conviene hacer:** que el `bye` de ocultarse mande antes lo que esperaba (un `flush` en vez de
  `stop` al desenganchar por `hidden`), o que la computadora, con el celular `away` después de un `seen`
  de este pedido de hace pocos segundos, diga «Esperando la foto del celular…». La primera es más
  general (le sirve a cualquier cambio justo antes de ocultarse).

### 6. Pruebas del § 11 que faltan o comprueban menos · Mejora (importante)

- **«La foto sale sin EXIF»** (§ 9: «una prueba lo comprueba»; § 11, Seguridad): no hay. La captura usa
  una foto hecha en un `canvas`, que no trae metadatos. Una JPEG con EXIF (ubicación) en la captura, y
  mirar que lo subido no lo tenga.
- **«La subida con un vínculo terminado da 409»** (§ 11, Seguridad; revisión de seguridad, punto 2): no
  hay una para la ruta de la foto; `meet.test.ts:195` prueba la cabecera con otra escritura.
- **«La foto más grande no cierra el canal por lento»** (§ 3, § 11): `meet.test.ts:100` manda 10 partes
  y espera cada respuesta antes de la siguiente, con el oyente leyendo; no hay presión. Con 45 partes y un
  oyente que no lee entre lotes, como dice el § 3.
- **07 · E71:** `photo-from-phone.test.tsx:59` mira que se suba al producto, pero no «Deshacer» ni que se
  vea en los dos; y nada prueba que la subida lleve el `before` del renglón de ahora (§ 5, «así `before`
  no choca»), que es lo que cambia `use-phone-photo.ts:30-31`.
- **R8.12:** arrastrar o pegar con el pedido abierto (`use-photo.ts:58`, mismo `put`) y «apagado mientras
  otra foto sube», sin prueba.
- **Las dos hojas a la vez** (§ 4: «Con el lector abierto a la vez, … la última que se abrió queda
  encima»): sin prueba. En `Frame.tsx` la del pedido se monta después del lector: queda siempre encima,
  no la última abierta. No lo comprobé en pantalla.

### 7. Reglas que solo están en el diseño o en el código · Mejora (para Carlos)

- **Los rechazos nuevos** (`frame/photo-request/texts.ts`, `refused`): «La foto es demasiado grande» (más
  de 50 MP), «No se pudo leer la foto» y «No se pudo achicar la foto». R10.4 solo nombra la HEIC y «Una
  foto JPEG, PNG o WebP». El diseño los fija, pero lo que ve la persona es regla: van en R10.4 y en la
  pantalla 3 de 03, con el visto de Carlos.
- **«Vincular el celular» cierra el pedido** (`use-photo-request.ts:47-53`: «el pedido se cierra, para no
  quedar debajo»). Ni R10.6, ni la pantalla 3, ni el diseño lo dicen.
- **Atrás en la hoja del celular cancela el pedido** (`PhotoRequest.tsx:66`, `onClose={model.close}`).
  Es razonable (como «Cancelar»), pero la pantalla 3 no lo dice.

### 8. La calidad baja hasta 0,55 · Mejora

- **Dónde:** `platform/images/shrink.ts:52`; `platform/settings.ts` (`quality: { start: 0.85, step: 0.1,
  min: 0.5 }`); `shrink.test.ts:68` y `:77`.
- **Documentos:** diseño, § 4: «0,85, y baja de a 0,1 hasta 0,5»; «si después de 0,5 sigue pasando 1,9 MB,
  "No se pudo achicar la foto"».
- **Código:** prueba 0,85, 0,75, 0,65 y 0,55; 0,45 ya está debajo del mínimo y corta. La prueba se llama
  «hasta 0,5» y espera `[85, 75, 65, 55]`.
- **Hacer:** que el último intento sea el mínimo (`Math.max(q, min)` en la última vuelta) o que el diseño
  y la configuración digan 0,55. Lo primero es lo que se aprobó.

### 9. `what` sin «…» · Mejora

- **Dónde:** `platform/photo-request/computer.ts:83` (`cleanText(ask.what, whatMax)`).
- **Documentos:** diseño, § 4: «lo recorta a 160 letras con "…"».
- **Código:** `cleanText` corta sin «…»; la prueba (`photo-request.test.ts:57`) mira solo el largo.
- **Hacer:** sumar «…» al cortar (159 letras y «…»), o sacarlo del diseño.

### 10. Una parte rara hace fallar todo el envío · Mejora (decidir y escribir)

- **Dónde:** `platform/photo-request/computer.ts:138`.
- **Documentos:** diseño, § 4, «Recibir»: «una de un `attempt` más viejo, repetida, fuera de rango o con
  otro `of` que la primera del envío no cuenta (la última hace fallar el envío)».
- **Código:** las viejas y repetidas no cuentan; una con otro `of` o fuera de rango **hace fallar** el
  envío enseguida. Es más estricto (y razonable: viene de un celular roto o malicioso), pero no es lo que
  dice el texto, que además es ambiguo («la última»).
- **Hacer:** escribir en el diseño lo que hace el código.

### 11. `seen` no lo lee nadie · Mejora

- **Dónde:** `platform/photo-request/shape.ts:26`, `phone.ts:61` y `:75`.
- **Documentos:** diseño, § 4: `seen: nonce | null, // lo mostró`.
- **Código:** el celular lo escribe y la computadora no lo usa para nada (`receiveFromPhone` mira
  `cancel` y `camera`). Es el mismo caso que `place`, que la revisión del diseño (punto 14) hizo sacar.
- **Hacer:** sacarlo, o usarlo para el punto 5 (la segunda opción).

### 12. El tope de lo armado vive en `wire.ts` · Mejora (menor)

- **Dónde:** `platform/photo-request/computer.ts:164-167`.
- **Documentos:** diseño, § 4, «Armar»: «los bytes tienen que ser JPEG y pesar menos de 1,9 MB; si no, el
  envío falla».
- **Código:** no mide: confía en que cada parte trae a lo sumo 44 KB porque así lo valida `wire.ts` del
  vínculo. `peerFiles` es un punto de enganche de la plataforma; otro que lo llene (Compras, una prueba)
  no tiene por qué cumplirlo. `travel.of` sí está topeado por `wire.ts` y por el `of` de `got`.
- **Hacer:** que `receivePart` descarte una parte de más de `partBytes`; es una línea.

## 3. Seguridad (§ 9 del diseño)

| Punto | Estado |
|---|---|
| Texto de más de 64 KB tirado antes de leerlo, por los dos transportes | Hecho (`transport.ts`, `deliver`), con prueba (`peer.test.ts:47`, `files.test.ts:111`) |
| Lo retenido por la confirmación, con tope (128) y corte | Hecho (`confirm.ts`, `hold`; `runtime.ts`, `onOverflow`), con prueba |
| Partes de un `nonce` que nadie espera, tiradas antes de la puerta | Hecho (`wantedFile`), con prueba |
| Cada parte con `wire.ts`; de otro envío, repetidas, fuera de rango, otro `of` | Hecho; ver 10 |
| Total con tope, JPEG, memoria de lo llegado | Hecho; el tope, ver 12 |
| Dos minutos por envío; uno nuevo libera el anterior | Hecho, con prueba |
| Lo armado se sube como archivo elegido | Hecho |
| `what` limpio en la computadora; el celular descarta uno sin forma | Hecho (falta el «…», punto 9); el `unsafe` de `shape.ts` está copiado, ver 15 |
| 50 MP y 2.048 px en el celular | Hecho, con prueba |
| 429: espera y reintenta, no corta | Hecho (`relayed.ts`), con prueba |
| El diario sin `data` ni `nonce` | Hecho, con prueba |
| El lado sale del vínculo | **No**: punto 4 |
| Cambiar la persona cierra el pedido | Hecho, con prueba |
| `X-Pairing` en la subida (409 con el vínculo terminado) | Lo da el código de 03; sin prueba para este camino (punto 6) |
| Sin metadatos | Por cómo se dibuja, sí; sin prueba (punto 6) |
| El `nonce` | `newNonce` usa `byte % 36`: un sesgo chico (los cuatro primeros símbolos salen un poco más). Viene del lector, movido sin cambios; quedan unos 82 bits. Mejora menor: `crypto.randomUUID` o rechazar los bytes de 252 en adelante |

## 4. El resto

### 13. Comentarios de cabecera y carpetas · Mejora (menor)

- `platform/photo-request/photo-request.ts:2`: «el celular se reconoce por el navegador»: cierto hoy,
  contrario al diseño; cambia con el punto 4.
- `platform/peer/files.ts:16-17`: dice para qué es `side`, que no usa nadie (punto 4).
- `catalog/photos/use-phone-photo.ts:18-19`: un comentario de más de 140 letras en un renglón, que
  empieza con «Sin producto que se pueda tocar, nada» y sigue con otra idea; partirlo.
- `platform/settings.ts:34-35`: un comentario del espejo repetido antes del de `direct` (no es de este
  módulo, pero quedó en el bloque que se tocó).
- Las carpetas nuevas (`platform/photo-request/` con 7 archivos, `device-link/other/`) agrupan bien. Sin
  hallazgos.

### 14. Pruebas que miran por dentro · Mejora (menor)

- `device-link/runtime/files.test.ts` arma un `Live` a mano y llama a `sendFile` y `deliverFile`: se rompe
  si cambia la forma de `Live`. Lo mismo se puede probar desde `runtime.files` con `two-devices.ts`, como
  `device-link/files.test.ts`.
- `photo-from-phone.test.tsx` llena `peerFiles` con un enganche de mentira: es la frontera pública del
  servicio, está bien. Lo demás usa el servicio, la vista o el modelo desde afuera.

### 15. Simpleza y repetición · Mejora (menor)

- Alias que no suman: `leaveScreen = leave`, `failTravel = fail` (`computer.ts:76`, `:115`),
  `dropTheirs = drop` (`phone.ts:146`); exportar las funciones con su nombre.
- `targetOf` (`uploads.ts`) copia tres campos de un objeto que ya tiene esa forma.
- `shape.ts:14` copia la expresión `unsafe` de `shared/text/clean.ts`: si una cambia, el celular puede
  rechazar un `what` que la computadora limpió (el punto 7 de la revisión del diseño). Exportarla de
  `clean.ts`.
- `count` está en `shape.ts:12` y en `wire.ts`; `base64Of` (`schema.ts`) vuelve a calcular lo que hace
  `base64Length` (`bytes.ts`); `ascii` está en `sniff.ts` y en `dimensions.ts`.
- `pnpm repeated` no encuentra repeticiones.

### 16. Documentación que quedó atrás · Mejora

- Las anotaciones nuevas del diario (`file-sent`, `too-big`, `held-overflow`, `ignored` con
  `file-unexpected`, `not-sent` con `t: 'file'`) no están en el § 15 de [device-link.md](device-link.md).
- Lo de los puntos 7 a 10 (rechazos, «Vincular» que cierra, la calidad, el «…», la parte rara).
- El orden «estado, después comandos» (punto 1) es justo lo que otro agente necesitaría saber para usar
  `otherDevice`: el § 4 dice que `connected` alcanza para mandar.

### 17. Pantallas · Mejora (para Carlos)

No hay maqueta (en pausa; la pantalla 3 de 03 y la ficha de 07 se especifican por su funcionalidad).
Lo que dice cada una está. En la captura `photo-request-waiting-desktop.png`, la franja de la computadora
queda encima de la ficha y tapa el precio de lista y el margen; se puede seguir usando la ficha, pero lo
que tapa no se ve hasta cerrarla. Opciones para Carlos: dejarla así, correrla arriba de la lista (no de
la ficha) o hacerle lugar al pie de la ficha. En el celular (`photo-request-sheet-phone.png`), la hoja es
como dice la pantalla 3. No vi la computadora con el pedido llegando ni el celular en `failed` o
`refused` en una captura (los cubren las pruebas de la vista, como dice el § 11).

### 18. La vista · Mejora (menor)

- `views/basic/frame/photo-request/PhotoRequest.tsx:20-41`: la vista decide que hay dos formas de elegir,
  cuál abre la cámara, su orden y su aspecto, y que las dos avisan `openingCamera`. En la ficha (b2a) eso
  lo da el modelo (`photoActions(...).picks`). Que `usePhotoRequest` devuelva `picks: PhotoPick[]` (con
  `camera` y el texto) y `onOpen`, y la vista las recorra.
- Lo demás lee lo que el modelo ya resolvió (`open`, `phone`, `says`, `alert`, `picks`, `resume`, `link`,
  `closeLabel`; en la ficha, `fromPhone` y `canAskPhone`). `Photo.tsx` importa `photoAccept` y los textos
  del `model.ts` del catálogo. Sin otras decisiones.

## Lo que se podría extraer a una librería

El módulo sumó bastante no funcional. Cada parte:

| Parte | Dónde | ¿Sirve a otro proyecto? | Qué la ata a Ferrebress | Grupo | Cambio chico |
|---|---|---|---|---|---|
| Pedir algo al otro dispositivo (el servicio) | `platform/photo-request/create.ts`, `computer.ts`, `phone.ts`, `shape.ts`, `view.ts` | Sí: cualquier aplicación con dos dispositivos vinculados que necesite un archivo del otro | Los lados se llaman `phone` y `computer`; el archivo armado se llama `celular.jpg`; acepta solo JPEG; lee `platformSettings.photoRequest` | Marco (o uno nuevo, «dispositivos vinculados») | Recibir los números y el nombre del archivo en `deps`; lados `asker`/`taker` |
| Los puntos de enganche | `platform/peer/other.ts`, `files.ts` | Sí | Los comentarios hablan de celular y computadora | Marco | — |
| Partes por el vínculo | `device-link/runtime/files.ts`, `wire.ts` (`file`) | Sí, junto con el vínculo | Toma los números de `photoRequest` | Marco (con el vínculo) | Un `fileSettings` propio, no el de la foto |
| Achicar en el navegador | `platform/images/shrink.ts`, `dimensions.ts`, `canvas.ts` | Sí, mucho: achicar antes de subir es común | `shrink.ts` lee `platformSettings.photoRequest` (tope, calidad, 50 MP) | Base de la aplicación | Pasar los topes como parámetro de `shrinkPhoto` |
| Firmas de imágenes | `shared/images/sniff.ts` | Sí | El comentario cita R8.4 y R10.4 | Base (compartida) | — |
| Base64 por tramos | `platform/bytes.ts`, `base64Of` en `schema.ts` | Sí | Nada | Base de la aplicación | — |
| El respaldo que reintenta con 429 y tira lo descartable al cerrar | `platform/peer/relayed.ts` | Sí | Nada | Marco | — |
| Tope antes de leer, tope de lo retenido | `platform/peer/transport.ts`, `device-link/confirm.ts` | Sí, con el vínculo | `heldMax` vive en `deviceLinkSettings` | Marco | — |
| El dueño gana en su valor | `platform/mirror/by-owner.ts` | Sí, con el espejo | Nada | Marco | — |
| Esc en una región que no es capa | `packages/keyboard` (`data-region`) | Sí; ya es un paquete | Nada | Teclado y accesibilidad | — |
| El botón con su caja de archivo | `views/basic/ui/photo-pick/PhotoPick.tsx` | Sí | Nada | Piezas visuales | — |

Hoy no conviene extraer nada: lo más útil (el servicio y achicar) todavía lee la configuración de
Ferrebress y tiene el punto 1 abierto; conviene primero pasarle los números como parámetros y que se
asiente con un segundo uso (Compras o Tickets).
