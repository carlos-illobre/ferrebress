# Revisión del diseño · 07 · Catálogo, parte b1: el código de barras

Revisa [catalog-barcode.md](catalog-barcode.md) contra la constitución, el
[capítulo 07](../../chapters/07-catalog/rules.md) (R7.1 a R7.7, E39 a E50), el
[capítulo 03](../../chapters/03-device-link/rules.md) (R9.1 a R9.8, E47 a E55, pantalla 2), 08 · R7.3,
ADR-017, ADR-019, ADR-020 y ADR-022, y contra el código que el diseño dice que reutiliza. No cambia el
diseño.

**Gravedad:** **Frena** = frena la aprobación (una regla que no se cumple, algo que no se puede
construir como está escrito o que no se podría reconstruir solo con el documento). **Mejora** = se
puede aprobar sin esto, pero conviene.

Lo que no pude comprobar está dicho en su punto.

## Resumen

| # | Punto | Gravedad |
|---|---|---|
| 1 | El valor espejado `reader` lo escriben los dos lados: el registro LWW deja pasar un código después de cerrar (E55) | Frena |
| 2 | `useReader` dos veces en la misma pantalla: el espejo no deja registrar la misma clave dos veces | Frena |
| 3 | El catálogo importa la fachada del vínculo, que es una capa enchufable (ADR-020) | Frena |
| 4 | `byCode` depende de los filtros: con un filtro puesto, escanear dice «Ningún producto» y ofrece cargarlo | Frena |
| 5 | Con «Dados de baja», `byCode` «sale de la misma consulta», pero esa consulta no busca códigos de barras | Frena |
| 6 | E48 («se busca solo al volver»): el diseño dice que la búsqueda ya lo hace y no lo encontré | Frena |
| 7 | ZXing: `decodeOnce` reintenta solo y no se apaga; el cuadro cada 250 ms y la doble lectura de Code 39 no salen así | Frena |
| 8 | Faltan estados del lector: qué ve la computadora cuando escanea el celular, y dónde y cómo se apaga la cámara al ocultarse | Frena |
| 9 | Los nombres `reader`/`Reader` chocan con el glosario (`reader` es el lector de planillas; el lector de códigos es `scanner`) | Frena |
| 10 | Las formas UPC-A y EAN-13 en el vocabulario ensucian la búsqueda por palabras empezadas | Mejora |
| 11 | `byCode` cuenta los códigos del proveedor y `sameBarcode` no: la ficha y la búsqueda no dicen lo mismo | Mejora |
| 12 | El modo de cargarlo: sin decir qué pasa con 409, 403 o una lista que se aplica, ni que se dispara en la acción | Mejora (casi frena) |
| 13 | Cargar a mano el mismo código que trae la lista da `same` y no queda «a mano» | Mejora: pregunta para Carlos |
| 14 | «Deshacer» a la lista manda el valor viejo en lugar de tomar `barcode_from_list` | Mejora |
| 15 | La ficha no se pone al día si otro cambió el código (`newer` no lo mira) | Mejora |
| 16 | `sameBarcode` hasta 3 sin decir «y N más»; una consulta de más que puede ir en la misma | Mejora |
| 17 | El cambio de código lee el paso del redondeo y recalcula el precio sin necesidad | Mejora |
| 18 | Lo leído espera los 150 ms de lo tipeado | Mejora |
| 19 | La migración: `barcode_from_list` no necesita tandas | Mejora |
| 20 | Un lector por USB escribe en la caja que tenga el cursor, también en la del margen | Mejora |
| 21 | Lo que no se puede reconstruir solo con el documento | Frena (se resuelve al precisar 1 a 9) |

## 1. Escenarios sin cubrir

### 1.1 El valor espejado `reader`, escrito por los dos lados (§ 5, «El pedido») · Frena

**Qué propone:** un solo valor `{ place, by, nonce, code }`. Lo escribe el que pide, lo completa el
celular con `code` y lo borra cualquiera de los dos al cerrar. «Solo el lado `by` llama a `onCode`,
una vez por `nonce`».

**Qué veo:** el espejo (`platform/mirror/registry.ts`) es un registro LWW por clave con reloj de
Lamport: dos escrituras a la vez sobre la misma clave no se ordenan por lo que pasó, sino por el reloj.
Si la computadora cierra (`null`) mientras el celular escribe el código, gana el reloj más alto. Si
gana el celular, el valor vuelve a la computadora con su `by` y su `nonce`, y por la regla del diseño
la computadora llama a `onCode`. Así no se cumple E55 («lo que el celular lea después no llega»).
Además, al cambiar de pantalla se hace `release` de la clave. Un parche del otro que llega después
queda en la bandeja de entrada 10 s y **se aplica al registrarse la misma clave en la pantalla
siguiente**, si esa pantalla también usa el lector.

**Qué falta:** decir que el lado que pide guarda **en un estado local, no espejado**, el `nonce` del
pedido abierto, que lo borra al cerrar, y que solo usa un código con ese `nonce`. Mejor todavía, y ya
existe: `platform/mirror/by-owner.ts` (`mirrorByOwner`) está hecho para esto («los dos nunca escriben
el mismo y ninguno pisa al otro»). Con un valor por lado (el pedido, escrito solo por quien pide, y lo
leído con su `nonce`, escrito solo por quien lee), ninguna escritura pisa otra y E55 sale sin carreras.
Las pruebas de § 10 tienen que incluir la carrera de cerrar y leer a la vez.

### 1.2 `useReader(place, onCode)` dos veces en una pantalla (§ 4 y § 5) · Frena

**Qué propone:** `use-products.ts` usa el lector para la búsqueda y `use-product.ts` para la caja del
código. El valor «se registra con la pantalla».

**Qué veo:** `useProduct` se llama dentro de `useProducts`: en la computadora, la lista y la ficha están
montadas a la vez. Dos `useReader` registran dos veces la clave `reader`, y `mirror.register` tira
«El valor «reader» ya está registrado». En el celular, la lista está montada aunque se vea la ficha
(«la lista queda montada siempre»). Igual hace falta decir quién registra la clave.

**Qué falta:** un solo registro por pantalla (por ejemplo, `useScanner()` en `useProducts`, que
devuelve `open(place)` y reparte lo leído según `place`), o una clave por lugar
(`scanner.catalog.search`, `scanner.catalog.barcode`). El documento tiene que decir cuál.

### 1.3 `byCode` y los filtros (§ 3, «La búsqueda»; § 4) · Frena

**Qué propone:** `byCode` es el largo del primer grupo del índice.

**Qué veo:** `searchBuilt` (`src/shared/search/built.ts`) cuenta solo los de la marca elegida y, con
«Sin precio», deja fuera a los que tienen precio, también del grupo del código entero. Con la marca
«Bremen» o «Sin precio» puestos, escanear el código de un producto con precio da `byCode` 0. La
pantalla dice entonces «Ningún producto tiene el código …» y ofrece «Cargarlo a un producto». Eso es
falso, y lleva a cargar el mismo código en otro producto (R7.5, E45). R7.5 dice «si un solo producto lo
tiene», sin filtros.

**Opciones:** (a) leer un código saca los filtros (lo más simple, y R7.5 lo deja escrito en la
búsqueda igual); (b) `byCode` se calcula sin filtros y la página se muestra con ellos; (c) con
filtros puestos, el aviso de 0 dice «con estos filtros» y ofrece sacarlos. Prefiero (a), pero cambia lo
que ve la persona: se le pregunta a Carlos.

### 1.4 `byCode` con «Dados de baja» (§ 3, «La búsqueda») · Frena

**Qué propone:** «Con «Dados de baja» se busca en la base, como hoy, y `byCode` sale de la misma
consulta.»

**Qué veo:** `discontinued()` (`data/pages.ts`) busca palabras empezadas en
`search_key || brand_key || lower(supplier_code)`. **No mira `barcode`** y no tiene un grupo de «código
entero» del que salga un número. Hoy un dado de baja no se encuentra por su código de barras, y
`byCode` no sale de ningún lado.

**Qué falta:** decir si un dado de baja se busca por su código de barras (con «Dados de baja»). Si se
busca, cómo: `barcode_key = $1` por el índice nuevo, como consulta aparte o dentro de la misma, y su
cuenta. Esto se cruza con la pregunta 2 de § 12.

### 1.5 E48: «se busca solo cuando vuelve» (§ 4, «Sin conexión») · Frena

**Qué propone:** «la búsqueda ya funciona así».

**Qué veo:** no lo encontré. `useMirroredQuery` (`platform/mirror/query.ts`) pide al cambiar sus
dependencias o con `invalidate` («Reintentar»), y no vuelve a pedir cuando vuelve la conexión. El
catálogo no usa `useReconnect`. Puede estar en otra parte que no revisé, así que no lo doy por
cumplido ni por roto: el diseño tiene que nombrar el mecanismo. Si es `useReconnect`, ese pedido de
prueba con un temporizador ya debería figurar en [mobile-data.md](../mobile-data.md) (constitución,
III); si se suma para el catálogo, se anota ahí. También hay que decir que la marca de «leído» queda
hasta que llega la página, para que al volver se abra la ficha (R7.5 sobre E48).

### 1.6 La cámara: ZXing, el ritmo y Code 39 (§ 5, «La cámara») · Frena

**Qué propone:** un cuadro cada 250 ms; Code 39 se toma cuando «dos cuadros seguidos leen lo mismo»;
la cámara se apaga al cerrar, al leer, al cambiar de pantalla y al ocultarse la pestaña.

**Qué veo** (en `@zxing/library` 0.23 y `scanner.ts`):

- `decodeOnce(video)` reintenta solo por defecto (`retryIfNotFound = true`) hasta encontrar algo. El
  `tick` de hoy espera esa promesa, así que con ZXing no hay «un cuadro cada 250 ms»: hay un bucle de
  ZXing. Además, `stop()` apaga las pistas pero no hace `reset()` del lector, que puede seguir
  intentando sobre un video parado.
- Con ese bucle, «dos cuadros seguidos» no se pueden contar: lo que cuenta son dos resultados
  seguidos, sin saber cuántos cuadros hubo en el medio.
- Nada en `scanner.ts` ni en `Camera.tsx` apaga la cámara al ocultarse la pestaña, y el diseño no dice
  dónde va (¿la plataforma con `visibilitychange`?) ni qué pasa con el pedido (¿sigue en `asked`?, ¿se
  cierra en los dos?).

**Qué falta:** decir qué llamada de ZXing se usa para un solo intento por cuadro
(`decodeOnce(video, false, false)` en cada `tick`, o el modo continuo con su `reset()` al parar), cómo
se apaga y dónde se maneja la pestaña oculta. Con eso, la doble lectura de Code 39 y su prueba quedan
definidas.

### 1.7 Estados del lector que faltan (§ 5, tabla) · Frena

- **La computadora cuando el celular vinculado abre el lector:** la tabla no lo dice. R6.2 pide
  espejar «lo abierto encima», y la pantalla 2 de 03 solo describe el pedido de la computadora. ¿La
  computadora muestra «Leyendo con el celular…»? ¿Puede tipear? ¿Y si cierra?
- **El celular sin vincular:** `camera`, se entiende, pero conviene decirlo.
- **Pestaña oculta y espejo en pausa:** el primero en 1.6; el segundo ya está como pregunta 3 de § 12.
- **Qué entra y qué sale de `ReaderView`:** el estado del vínculo que lee (`useLinkView`), los
  textos y las acciones (`openCamera`, `type`, `submit`, `close`, `link`). Sin eso, la vista y sus
  pruebas no se pueden escribir solo con el documento.

### 1.8 Escenarios que sí están cubiertos

Los cubren las rutas, las tablas y las pruebas que nombra el diseño: E39, E40, E41, E42, E43 (salvo
1.3 y 11), E44, E46 (salvo 12), E47 (salvo 20), E49, E50, y Zócalo 03 · E47 a E54 (salvo lo dicho en 1.1 y
1.6).

## 2. Performance

Consultas por pedido, contadas con el código de hoy:

| Pedido | Consultas | Comentario |
|---|---|---|
| `POST …/barcode` | `stepForShare`, `set_config`, `one … for update`, `update` (4), más abrir y confirmar; después, `docsOf` por la cola del índice | Bien. Ver 17: el paso no hace falta |
| `GET …/products/:id` | `one`, `sameBarcode` y, con «Ver costos», `costSourceOf` | Ver 16: `sameBarcode` puede ir en la misma |
| `GET …/products` | Ninguna más | Bien. El grupo del código entero ya se calcula |
| La migración | Tandas de 1000 | Ver 19 |

- **10. Las formas del código en el vocabulario** (§ 2, «Cuándo dos códigos son el mismo») · Mejora.
  Meter «0» + el UPC-A en el vocabulario `codes` lo suma también a la búsqueda por palabras empezadas
  (`markPrefix` recorre `codes`). Escribir «07» trae todos los UPC-A que empiezan con 7, y el
  vocabulario crece con una entrada por cada código de 12 o 13 números. Es más simple igualar **solo
  en la búsqueda exacta** (`grouper`: buscar `codeOf(text)` y su otra forma en `exactly`) y guardar en
  `barcode_key` la forma de 13. Así el índice no cambia y la regla queda igual. UPC-E (8 números,
  comprimido) tiene el mismo problema con UPC-A y no está; vale sumarlo a la pregunta 1 de § 12.
- **17. El cambio de código recalcula el precio** (§ 3) · Mejora. Reusa `changeIn`, que lee
  `stepForShare` y llama a `pricesOf` aunque el código no cambia el precio. Son una consulta y una
  escritura de `raw_cents`/`sale_cents` de más. Se ahorran si el cambio dice si toca el precio.
- **18. Lo leído espera 150 ms** (§ 4) · Mejora. Lo leído entra entero de una vez y pasa por
  `useSettled` como lo tipeado. Si se pide en el momento, quedan 150 ms más de margen para la meta de
  1 s de § 9.
- **19. La migración** (§ 2) · Mejora. `barcode_from_list = barcode` es una sola sentencia SQL; en
  tandas, solo `barcode_key`, que necesita `codeOf` en TypeScript.
- **Metas:** tienen número (1 s, 5 ms, 2 ms, 30 s, 2 KB). No pude comprobar «menos de 1 s de la cámara
  a la ficha» por el directo con el celular siguiendo (§ 1.3 de ADR-017: el que sigue espera la página
  del que manda hasta 3 s). Conviene decir cómo se mide.
- No hay temporizadores nuevos que consulten la red, salvo lo que se resuelva en 1.5.

## 3. Simpleza

- **El registro del lector** (1.1 y 1.2): con `mirrorByOwner` y un registro por pantalla sale más
  simple que un valor compartido con `by` y `nonce` que hay que defender.
- **`barcode_key` como columna:** se justifica (la clave sale de `codeOf` en TypeScript y no se puede
  repetir en SQL), pero son tres lugares que la escriben (la migración, las listas y el cambio). Hay
  que decirlo en el comentario de la columna y en el de `codeForms`: cambiar la regla de las formas
  pide una migración que vuelva a calcularla.
- **9. Los nombres** · Frena. El glosario dice que «Lector» (de planillas) es `reader` y que «Lector»
  (el celular que lee códigos para la computadora) es `scanner`. El diseño usa `reader/`, `useReader`,
  `ReaderView`, `Reader.tsx` y la clave `reader` para el segundo. Eso va contra la constitución (X) y
  confunde con `price-lists` (`price-lists-reader.ts`, `autoReader`). Tiene que ser `scanner`, o se
  cambia el glosario con Carlos.

## 4. Repetición

- **`mirrorByOwner`** ya resuelve «cada lado escribe lo suyo» (1.1): el diseño no lo usa y arma otra
  forma de lo mismo.
- **El filtro de lo leído:** hoy `Camera.tsx` recibe `read(text)`, que decide si el texto sirve. El
  diseño filtra por formato en `scanner.ts` y además «hasta 64 caracteres imprimibles» sin decir
  dónde. Tiene que quedar en un solo lugar (en la plataforma, con los formatos), y `Camera.tsx` sin esa
  decisión (ADR-019: la vista no tiene lógica).
- **«Deshacer» y el choque:** bien, reusa `Change`, `writeOf`, la ruta y la auditoría de los otros
  cambios.

## 5. Seguridad

- **Permisos:** `catalog.products` en la ruta, `403` anotado como rechazado (E49). Bien.
- **Lo que entra:** el código con `^[A-Za-z0-9]{4,32}$` y `zod`. Bien. Lo leído, hasta 64 caracteres
  imprimibles, sin decir dónde se valida (ver 4). El valor espejado, con esquema estricto y `place` de
  una lista cerrada; la lista no está en el documento.
- **«Un lado solo usa un código para un pedido suyo»:** solo es cierto si el `nonce` abierto vive en un
  estado local (1.1). Como está escrito, el otro dispositivo, que tiene la misma sesión, conoce el
  `nonce` y puede reabrir el valor con un código. Bajo riesgo porque es la misma persona, pero la
  garantía que promete § 8 no se cumple.
- **La cámara:** «se apaga al ocultarse la pestaña» sin decir cómo (1.6).
- **Auditoría:** `products.barcode-changed` con los dos códigos; lo leído no se anota (R9.8). Bien.
- **Secretos:** ninguno. Bien.
- **Límites:** los de los cambios y la búsqueda. Bien.
- **20. Un lector por USB en otra caja** · Mejora. «Escribe en la caja que tenga el cursor y aprieta
  Enter»: con el cursor en «Otro margen», un código interno de 4 dígitos (Code 128 o 39) se guarda
  como margen. Los EAN no pasan (más de 10.000). Es un borde, pero conviene que el diseño lo diga y
  decida si se acepta.

## 6. Fronteras

- **3. El catálogo importa `device-link/index.ts`** (§ 5, «El pedido») · Frena. ADR-020 hace del vínculo
  y el espejo una capa enchufable: «el centro del código no conoce las capas», «nadie la importa a mano», y sin la
  capa cada punto «hace lo de siempre». Hoy ningún módulo del centro del código importa `device-link` (lo busqué
  en `src/app/modules/`). Con `useReader` desde ahí, sacar el vínculo rompe el catálogo, y el lector
  del celular sin vincular (que no necesita el vínculo) queda atado a él. Propuesta: el lector (la
  cámara, la caja para tipear y el pedido como valor espejado) es un servicio de la plataforma
  (`platform/scanner/`, sin negocio, como el espejo). El vínculo engancha en un punto con nombre lo
  único suyo: los estados `remote`, `waiting`, `unlinked` y la acción «Vincular el celular». Sin la
  capa, la computadora ve solo la caja para tipear.
- **Las reglas sin tecnología:** `product/barcode.ts`, `products/assign.ts`, `reader/view.ts` y
  `codeForms` en `src/shared/search/words.ts`. Bien.
- No veo ciclos: `price-lists` no cambia y el catálogo decide qué guarda.

## 7. Sin conexión, hora y escala

- **Sin conexión:** R7.7 se limita a dejar escrito lo leído (falta el mecanismo, 1.5). `codeForms` y
  `byCode` en `src/shared/search/` sirven para buscar en el celular con 15b sin rehacerlos. Bien. Cargar
  un código sin conexión no se puede (R6.2), así que no hay comandos que encolar.
- **Hora:** el cambio no lleva fechas; la auditoría pone la del servidor. Bien.
- **Escala:** `sameBarcode` por índice y con tope; `byCode` sale del recorrido que ya existe. No veo
  nada que no escale a 100 personas. Varias pestañas de la computadora: `by` dice «la computadora» y
  R6.4 espeja la última usada. Conviene decir que un pedido de una pestaña que deja de espejarse se
  cierra (la foto de la otra lo borra).

## 8. Mejoras y huecos menores

- **11. `byCode` y `sameBarcode` no miran lo mismo** · Mejora. `byCode` cuenta el grupo del código
  entero, que incluye el código del proveedor. `sameBarcode` mira solo `barcode_key`. Si el código de
  barras de un producto es el código de proveedor de otro, escanearlo muestra los dos, pero la ficha no
  dice «También lo tiene…». Hay que decidir si está bien (R7.4 habla del código de barras) y dejarlo
  escrito.
- **12. El modo de cargarlo** (§ 4) · Mejora, casi frena. Falta decir:
  - qué pasa con `409 product-changed`, `409 list-applying`, `403` y un error de red: ¿sale del modo o
    se queda?;
  - que elegir un producto que ya tiene otro código lo reemplaza sin avisar (R7.5 no lo prohíbe, pero
    «Deshacer» es lo único que lo salva);
  - que el cambio se manda en la **acción** de elegir y no al cambiar el producto elegido. El elegido
    va en la dirección espejada, y si se dispara por el cambio de estado, el otro lado manda el mismo
    cambio otra vez. El diseño dice «lo hace solo quien elige», pero no cómo.
- **13. El mismo código que la lista, cargado a mano** · Mejora, pregunta para Carlos. `writeOf` da
  `same` si el valor no cambia, así que `barcode_manual` sigue en falso y la próxima lista lo puede
  cambiar. Para quien lo escaneó, «lo cargué a mano» (R7.3). El IVA hoy hace lo mismo. Opciones: dejarlo
  así, o que `same` solo valga si tampoco cambia `manual`.
- **14. «Deshacer» a la lista** · Mejora. Manda `{ value: el de antes, manual: false }`. Si en esos 5 s
  se aplicó una lista con otro código, el producto queda con el viejo como si fuera «de la lista»,
  hasta la próxima. Con `manual: false`, el servidor puede poner `barcode = barcode_from_list`, que
  para eso se guarda. El IVA tiene el mismo borde.
- **15. La ficha y otro que cambió el código** · Mejora. `newer()` (`product/use-product.ts`) compara
  el precio, el margen, la unidad, el IVA y el costo, no `barcode`: el renglón de la lista no se pone al
  día con el código nuevo. Hay que sumarlo, y el texto de R1.5 con `null` («ahora dice Sin código»).
- **16. `sameBarcode`** · Mejora. Con más de 3 no dice cuántos más; conviene «y 2 más» o la cuenta.
  Puede ir como subconsulta en la misma lectura de `one`, y la ficha queda en las consultas de hoy.
- **Las listas sin columna de código de barras** (08 · R7.3, fuera de b1): una lista que un mes no trae
  la columna pone `barcode = null` en todos los productos de la lista que no están a mano. No es de
  este diseño, pero b1 lo vuelve visible. Lo anoto como pregunta para Carlos.
- No pude comprobar si la vista previa de una lista (08 · R4.9, «qué cambia») muestra como cambio el
  código de los productos cargados a mano.

## 9. Lo que no se podría reconstruir solo con el documento (21) · Frena

Con 1.1, 1.2, 1.5, 1.6, 1.7 y 9 resueltos, el resto alcanza. Además:

- la lista cerrada de `place`;
- de qué lado vive la marca de «leído» y que no se espeja (se deduce, pero no se dice);
- si el aviso «Ningún producto tiene el código …» se espeja (R6.2 dice que se espeja todo lo que se
  ve);
- los textos nuevos, largos y cortos: solo se nombran algunos;
- qué hace Enter en la búsqueda cuando hay una fila marcada con ↓ y el texto es un código de un solo
  producto (la navegación de ADR-019 también usa Enter en el combobox).
