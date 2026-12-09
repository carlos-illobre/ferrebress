# Revisión del diseño · 07 · Catálogo, a2: las pantallas (`catalog-app.md`)

Paso 4 de la constitución. Revisa [catalog-app.md](catalog-app.md) contra las
[pantallas](../../chapters/07-catalog/screens.md), los escenarios E21, E22 y E29 a E36 (y lo que se ve de
E02, E04, E09, E17 y E23) de las [reglas](../../chapters/07-catalog/rules.md), la constitución,
ADR-019 y el código que ya existe: el servidor de a1 (`src/server/modules/catalog/`,
`src/shared/contracts/catalog.ts`, `src/shared/search/`), el espejo (`src/app/platform/mirror/`), el
teclado (`packages/keyboard/`, `src/app/keyboard/`), el marco (`src/app/modules/frame/`), la dirección
(`src/app/platform/router.ts`) y las pantallas de Listas de 08 como ejemplo.

**Lo que no pude comprobar:** no corrí nada (ni pruebas ni `pnpm perf`); los bytes son una cuenta con
un renglón armado a mano, no una medición; no medí cuánto tarda armar la lista de marcas con 100.000
productos.

Cada punto dice dónde, qué propone el diseño, qué veo y qué propongo. **F** frena la aprobación;
**M** es una mejora.

## Lo que frena la aprobación

### F1. ↑ ↓, «/» y Esc ya son de la navegación, y el modelo no sabe qué está marcado

**Dónde:** § 3 (`products/use-products.ts`: «moverse con ↑ ↓»; `shortcuts/`: «/», Esc…); E34, E35.

**Qué ve el diseño:** los atajos de Productos incluyen «/» y Esc, y el modelo mueve el elegido con ↑ ↓.

**Qué veo:**

- `packages/keyboard` (navegación) ya maneja ↑ ↓, Enter, Esc y «/» en toda la aplicación, y
  `keyboard/navigation/keymap.ts` dice que «no se configuran». ↑ ↓ mueven una **marca** (una clase en
  el HTML) por todos los `data-mark` de la capa, también con el cursor en una caja (`onArrow`): pueden
  caer en un filtro o en un botón de la ficha antes que en el primer producto (E35).
- ADR-019: «lo marcado vive en la capa»; el modelo no se entera. Para que «la ficha muestra el
  elegido» (pantalla 1, teclado), alguien tiene que pasarle la marca al modelo, y la vista no puede
  escuchar teclas (`tools/checks/view-logic.ts`).
- Si `shortcuts/` declara `ArrowDown`, corren las dos capas con la misma tecla: la de los atajos no
  frena a la navegación (`startNavigation` no mira `defaultPrevented`). Se mueven la marca **y** el
  elegido.
- «/» y Esc como atajos repiten lo que ya hacen `data-slash` y `data-clear`.

**Qué propongo:** «/» y Esc con las marcas de siempre (`data-slash`, `data-clear`), sin atajos. Para
↑ ↓ hay que elegir una de dos, y las dos tocan código común (`packages/keyboard`), que es una tarea
aparte con su dueño (constitución, «Trabajo en paralelo»):

- a) una regla de navegación nueva para el combobox: la caja con `aria-controls` hacia una lista
  `listbox`, donde ↑ ↓ mueven `aria-selected` sin sacar el cursor de la caja, y tocan la opción como un
  clic (el clic elige el producto); o
- b) comandos `catalog-products.next` y `.previous` en el mapa, y que la navegación no mueva la marca
  si un atajo ya usó la tecla.

La a) sigue ADR-019 (la navegación se arma con los roles) y sirve para cualquier buscador con lista. El
diseño tiene que decir cuál elige y sumar esa tarea al plan.

### F2. Mayús + 1 a 5 cambia el margen mientras se escribe en la búsqueda

**Dónde:** § 3 (`shortcuts/`); pantalla 2, teclado.

**Qué veo:** la capa de los atajos corre aunque el cursor esté en una caja y arma la combinación con
la tecla física (`comboOf`: `Shift+2`). En el teclado latinoamericano y en el español, Mayús + 2 es
`"`, Mayús + 4 es `$` y Mayús + 5 es `%`. En una ferretería se busca «caño 1/2"»: al escribir la
comilla, el producto elegido pasa al margen rápido 2 y se guarda. Hay «Deshacer», pero quien escribe
está mirando la caja y no lo ve. Lo mismo pasa en la caja del margen (Alt + M).

**Qué propongo:** que Mayús + 1 a 5 no valga con el cursor en una caja con texto (necesita un cambio
en `packages/keyboard`, porque el comando solo recibe el modelo), o usar otra tecla. Mayús + 1 a 5
está en las pantallas que aprobó Carlos, así que cambiar la tecla se le pregunta a él, con esta
desventaja.

### F3. En el celular, abrir la ficha desmonta la lista: «atrás» no vuelve «a donde estaba»

**Dónde:** § 1 («en el celular, solo la ficha»), § 4 (`Slot.tsx`, `Products.tsx`, `Product.tsx`).

**Qué veo:** si `/catalog/products/:id` dibuja solo `Product.tsx` en el celular, `Products.tsx` se
desmonta, y con él:

- `useMirrored` suelta `catalog.q`, `catalog.brand` y `catalog.show` (`release`); al volver se
  registran con su valor inicial (`''`), y la lista sale sin lo buscado;
- se pierden las páginas que ya se habían traído y el lugar de la lista. La pantalla pide «"atrás"
  vuelve a la lista, a donde estaba»;
- con la computadora vinculada, el celular vuelve con `q = ''` y la computadora sigue con «torn»: el
  espejo no vuelve a mandar lo que ya tenía (la foto solo sale al conectarse), y quedan distintos.
  E21 falla después del primer «atrás».

El diseño tampoco dice cómo sabe que es «el celular»: por el ancho (`useNarrow`, 900 px) o por el
dispositivo (`isPhone`). ADR-002 y la constitución (III) piden una sola versión de cada pantalla
acomodada por el CSS.

**Qué propongo:** un solo componente para `/catalog` y `/catalog/products/:id` que deje la lista
montada siempre y la oculte por CSS en lo angosto mientras se ve la ficha. Así se conservan lo
buscado, las páginas y el lugar sin más código. Y que diga que la disposición es por el ancho, y que
«Así se calcula» arranca abierto o plegado según el mismo criterio.

### F4. Las páginas y lo cambiado viajan enteros por el espejo, y pasados los 64 KB se pierden

**Dónde:** § 1 (lista con `useMirroredQuery`, página siguiente con `more()`, lo cambiado se queda en
su lugar), § 5 (datos del celular).

**Qué veo:** el único modo de sumar páginas que da `useMirroredQuery` es `update`, como en Listas
(`price-lists/supplier/browse.ts`). Pero `update` llama a `setData` sin `auto` (`query.ts`), y eso
tiene tres efectos:

- **Viaja todo lo acumulado, no la página nueva.** Va también por el servidor (`relayed`), aunque ahí
  la regla de `query.ts` es «todo es `refetch`: reenviar gasta más que pedirlo». Una página pesa unos
  16 KB sin comprimir (§ «Consultas y bytes»), y la segunda manda 32 KB, la tercera 48 KB…
- **Desde la cuarta o quinta página, el valor pasa de `maxValueBytes` (64 KB)** y el espejo lo descarta
  (`too-large`): el otro dispositivo se queda con la lista vieja, sin aviso.
- **E31 lo multiplica:** cada margen puesto desde la ficha cambia un renglón de la lista con `update`
  y vuelve a mandar la lista entera. En la tarea típica de «Sin precio» (ponerle margen a 50 productos
  seguidos) eso son 50 × hasta 64 KB, entre 1 y 3 MB de datos del celular «por el servidor».

Además, nada evita que una página siguiente que llega después de una búsqueda nueva se sume a la
lista nueva. `useMirroredQuery` protege su propio pedido, no el de `more()`, y «una sola a la vez» no
alcanza.

El diseño tampoco dice qué modo usa cada pedido (`forward` o `refetch`).

**Qué propongo:**

- La primera página, con `useMirroredQuery` en modo `forward` (es la misma para los dos dispositivos:
  son de la misma persona y tienen los mismos permisos).
- Las páginas siguientes, en estado local del dispositivo (`// local:`, como `older` en
  `useLists`), cada una con la búsqueda que la pidió, descartada si ya no es la de ahora
  (`useLatest` de la plataforma o una clave de búsqueda), y sin repetir productos (por `id`).
- Lo cambiado desde la ficha, en un mapa local `id → ProductRow` que se aplica al mostrar.
- Decir que el otro dispositivo ve el cambio en su ficha porque se le actualiza el producto, que pesa
  unos cientos de bytes.

### F5. Con «Sin precio», la página siguiente saltea productos (E31 y E30)

**Dónde:** § 1 (E30 y E31) y § 2 (lo que cambia en el servidor), contra
`routes/products.ts` (`createSearches`).

**Qué veo:** el servidor guarda el resultado de la última búsqueda de cada sesión **un minuto desde el
último pedido de la lista**, y `after` es una posición dentro de ese resultado. Si pasó el minuto,
vuelve a buscar y usa la misma posición sobre el resultado nuevo. Con «Sin precio» se trabaja así: 50
renglones a la vista, se les pone margen uno por uno (más de un minuto, sin pedir la lista), y al
llegar al final sale `after=50`. Pero la búsqueda nueva ya no trae los que tienen precio, así que
**se saltean tantos productos como márgenes se pusieron** y nadie se entera. Lo mismo pasa con
cualquier filtro si en ese minuto se aplicó una lista que agregó o sacó productos antes de esa
posición (corren o repiten renglones).

**Qué propongo:** sumarlo a § 2. Que `after` lleve también el `id` del último renglón, y que el
servidor, si la búsqueda guardada se perdió, siga desde ese `id` en la búsqueda nueva. Con el
resultado en memoria es un `indexOf`, sin consultas. Si ese producto ya no está, que siga desde su
clave de orden. Además, la aplicación descarta los repetidos por `id` (F4). Y una prueba con «Sin
precio», el reloj adelantado más de un minuto y márgenes puestos.

### F6. El precio nuevo «en menos de 100 ms» y las metas de performance

**Dónde:** § 3 («Un cambio… Con lo que contesta: 200: el producto nuevo en la ficha»); no hay
sección de metas.

**Qué veo:**

- R2.7 y la pantalla 2 piden que el precio nuevo se vea en menos de 100 ms. El diseño lo muestra
  cuando contesta el servidor: 4 consultas más la ida y vuelta, y en el celular con datos móviles eso
  pasa de 100 ms seguro.
- La constitución (paso 3) pide metas de consultas, milisegundos y bytes. El diseño no tiene sección
  de metas: no dice cuánto tarda en verse la lista después de la última letra, ni cuánto la ficha
  después de elegir.
- La espera de 200 ms antes de buscar es más larga que la de 150 ms de la búsqueda del manual
  (`modules/manual/settings.ts`), y la constitución (II) dice «buscar responde en menos de 100 ms». La
  pantalla pide la espera, pero el diseño no dice por qué 200 ni cuánto tarda en total.

**Qué propongo:**

- Que el precio y «Así se calcula» se pongan enseguida al elegir el margen, calculados con `salePrice`
  y el `cost` y el `stepCents` que ya tiene la ficha; que la respuesta los confirme; y que, si el
  cambio no se guarda, vuelvan al de antes (la pantalla ya pide «con el valor de antes»).
- Una sección de metas: lista visible a menos de X ms de la última letra (la espera más el pedido),
  ficha en menos de Y ms, el precio nuevo en menos de 100 ms (sin red), consultas por pedido (abajo)
  y bytes.

### F7. La respuesta de un cambio no es un `Product`: la ficha pierde lo que no trae

**Dónde:** § 3 («`200`: el producto nuevo en la ficha y en la lista»; «`409 product-changed`: el
producto de ahora»), contra `routes/changes.ts`.

**Qué veo:** los tres cambios, el «mismo valor» y el `409` contestan un `ProductRow`, que no trae
`stepCents`, `supplier`, `basis` ni `raw`, ni los dos campos nuevos de § 2 (`quickMargins` y
`discontinuedSince`). Si «el producto nuevo» reemplaza al de la ficha, en el primer cambio
desaparecen el proveedor, la lista, «Así se calcula» y los márgenes rápidos. Quien reconstruya el
módulo leyendo solo el diseño lo programa así.

**Qué propongo:** que diga que la ficha junta el renglón que llega con lo que ya tenía
(`{ ...product, ...row }`) y vuelve a calcular la cuenta del precio con `salePrice`. Con eso, `raw`
del servidor ni hace falta. La otra opción es que el servidor conteste un `Product`, pero cuesta la
consulta de `costSourceOf` en cada cambio.

### F8. «Deshacer» después de otro cambio, o desde el otro dispositivo, dice «otra persona»

**Dónde:** § 3 («Deshacer… manda otro cambio con `before` igual al nuevo»).

**Qué veo:**

- Se pone 80 %, enseguida 100 %, y se toca el «Deshacer» del 80 % (los dos avisos duran 5 s). Sale con
  `before: 80` y el servidor tiene 100: `409` y «Lo cambió otra persona recién», pero fue la misma.
- Lo mismo con el celular y la computadora vinculados, que son de la misma persona (Zócalo 03 · R1.1): un
  cambio desde cada uno da «otra persona».

**Qué propongo:** que un cambio nuevo del mismo dato saque el «Deshacer» anterior (un solo
«Deshacer» por dato, el último). Y que el diseño diga qué texto sale cuando el choque viene del otro
dispositivo, o que lo deje anotado como pregunta para Carlos.

### F9. Marcas y números de arriba con «Dados de baja»

**Dónde:** § 2 (`GET /api/catalog/brands?q=`), § 3 (`products/lines.ts`), contra
`shared/search/index.ts` (`brands()`) y `routes/products.ts` (`discontinued`).

**Qué veo:**

- Las marcas salen del índice, que tiene solo los que no están dados de baja. Con «Dados de baja», una
  marca que solo tienen productos dados de baja no aparece en las sugerencias. Pasa en E27 si Bremen
  es solo del gancho dado de baja (R1.6: «busca… por marca»). El diseño no dice si la caja acepta una
  marca escrita que no se sugirió.
- Con «Dados de baja», `total` y `noPrice` son los de los productos que siguen (`ctx.index.search`):
  arriba diría «30 productos · 4 sin precio» sobre una lista de dados de baja. Ni la pantalla ni el
  diseño dicen qué se ve ahí.

**Qué propongo:** que las marcas con «Dados de baja» salgan también de la base (una consulta por
`brand_key` de los dados de baja, con su tope de 20), o que la caja acepte cualquier marca escrita.
Y que `lines.ts` diga qué muestra arriba con ese filtro. Si la pantalla no lo dice, se le pregunta a
Carlos.

### F10. «Dado de baja desde la lista del…» sin lista o sin fecha

**Dónde:** § 2 (`Product.discontinuedSince`, por `items.discontinued_list_id`).

**Qué veo:**

- Dar de baja a un proveedor deja `discontinued_list_id = null` (`price-lists/data/items.ts`,
  `discontinueAll`), y la fecha de una lista puede ser `null` (`listDate: string | null` en
  `CostBasis`). En esos casos no hay fecha que mostrar, y el diseño no dice qué texto va.
- Además, es una consulta más para cualquiera, y con «Ver costos» la ficha de un dado de baja llega a 3
  consultas. `costSourceOf` ya lee `price_lists.items` del producto.

**Qué propongo:** el texto para cuando no hay lista o no hay fecha («Dado de baja: su proveedor se
dio de baja», o lo que diga Carlos). Y juntar las dos lecturas en una sola función de `price-lists`
(el artículo del producto, haya o no venido en la última lista, con la fecha si la tiene), que
devuelva por un lado lo que ve cualquiera y por otro lo de «Ver costos». Así queda en 2 consultas como
mucho.

### F11. ↑ ↓ en la computadora: una dirección y un pedido de ficha por tecla

**Dónde:** § 1 («el producto elegido va en la dirección»), contra `router.ts` y el límite `reads`.

**Qué veo:**

- `navigate` agrega una entrada al historial salvo con `replace`. Si cada ↑ ↓ navega, «atrás» en la
  computadora recorre los productos de a uno. La dirección que llega del otro dispositivo también
  entra con `pushState` (`mirror/route.ts`), así que el historial del celular se llena con cada flecha
  de la computadora.
- Cada producto elegido pide la ficha (1 a 3 consultas). Con la flecha apretada, la repetición del
  teclado manda unos 30 por segundo y en 4 segundos se pasa el límite de 120 por minuto por persona
  (`limits.reads`). Ese límite lo comparten la computadora, el celular vinculado (que pide lo suyo por
  el servidor) y las sugerencias de marcas. Después, la ficha y las marcas contestan `429`.

**Qué propongo:**

- En la computadora, cambiar de producto con `replace`. En el celular, elegir uno con `push`, para
  que «atrás» vuelva a la lista.
- Mostrar en la ficha, apenas se elige, lo que ya trae el renglón (descripción, marca, códigos,
  precio, unidad, IVA, margen), y pedir el resto recién cuando el elegido se queda quieto (la misma
  espera que la búsqueda).
- Decir qué ve la ficha con un `429`.

### F12. Lo último que se vio, dónde vive y qué pasa al perder «Ver costos»

**Dónde:** § 1 («`useMirroredQuery`, que sin conexión da lo último que se vio»), § 6. La revisión de
seguridad de a1 (punto 15) lo dejó para a2.

**Qué veo:**

- `useMirroredQuery` guarda lo último solo mientras la pantalla está montada. Las pantallas de 08 usan
  además `useLastSeen` (memoria de la pestaña, por persona, con la hora) para que, al abrir sin
  conexión, se vea lo último en gris con su hora. El diseño no lo nombra, y E22 lo necesita si se
  abre Catálogo ya sin conexión.
- No dice que nada se guarda en el dispositivo (ni `localStorage` ni IndexedDB). No dice qué pasa con
  los costos y márgenes que ya se están mostrando si a la persona le quitan «Ver costos» con la
  pantalla abierta: los permisos llegan solos (Zócalo 02 · R7.8), pero la lista y la ficha siguen
  mostrándolos hasta el próximo pedido.

**Qué propongo:** que diga que lo último que se vio vive en memoria, con `useLastSeen`; que los
pedidos de la lista y de la ficha dependan de si la persona ve los costos (cambia el permiso → se
descarta lo que había y se pide de nuevo); y una prueba de eso.

### F13. Las fronteras: direcciones de Listas, la cuenta del costo y una sola pantalla para los atajos

**Dónde:** § 1, § 3 («`pages.ts` de los dos módulos»), § 4 (`Slot.tsx`), § 8 (tarea 2).

**Qué veo:**

- `.dependency-cruiser.cjs` (`entre-modulos-solo-la-fachada`) deja que un módulo de la aplicación
  importe de otro solo su `index.ts`. La ficha necesita `openSupplier` y `openReview` de
  `price-lists` (hoy en `pages.ts`, exportados solo por `model.ts`). El estado vacío necesita abrir
  Listas. «La cuenta del costo» necesita las líneas que ya arma `stepsLines`
  (`price-lists/review/rules.ts`). El diseño no dice que `price-lists/index.ts` las exporta.
- Hoy `pageOf` de `price-lists` manda cualquier dirección de `/catalog` a Listas, y `openSuppliers`
  navega a `/catalog`. El diseño no dice quién decide qué dirección es de quién (propuesta:
  `catalog/pages.ts` reconoce `/catalog` y `/catalog/products/:id` y le deja el resto a
  `price-lists`), ni que `openSuppliers` pasa a `/catalog/suppliers` en sus tres usos (`review.ts`,
  `actions.ts`, `supplier.ts`).
- En la computadora, la lista y la ficha son la misma capa, pero `topScreen()` devuelve una sola
  pantalla, la última anunciada. Si `use-products` y `use-product` se anuncian cada uno con
  `useScreen`, gana la que se montó última: o anda «/» o anda Mayús + 1 a 5, no los dos. Tiene que
  haber un solo nombre de pantalla (`catalog-products`) con un modelo que junte los dos, o el diseño
  tiene que decir cómo se reparten.

**Qué propongo:** escribir las tres cosas en § 3 y § 8, con los archivos de `price-lists` que cambian
y sus pruebas.

## Mejoras

### M1. Lo que ya existe y se volvería a escribir

- **Las líneas de la cuenta del costo:** `stepsLines(basis)` ya está en `price-lists/review/rules.ts`
  y la usa también la pantalla de un proveedor. El diseño dice «con `stepsOf` (08)», o sea, volver a
  armar las líneas. Mejor exportar `stepsLines` (por `price-lists/index.ts`, o moverla a
  `src/shared/pricing/`).
- **Guardar al elegir, con el valor que se vio, «Deshacer» y el choque:** está en Administración
  (`saving.ts`) y en Listas (`supplier/fields.ts`), y sería la tercera copia, con los mismos 5 s en tres
  `settings.ts`. Conviene una pieza de la plataforma que reciba cómo mandar, cómo deshacer y los
  textos (con `manual` en el IVA como algo de quien la usa). Es código común: tarea aparte.
- **Esperar a que se deje de escribir:** el manual lo hace con su propio `setTimeout` (150 ms) y el
  diseño lo pide dos veces (la lista y las marcas). Un hook de la plataforma (`useSettled(value, ms)`)
  sirve para las tres.
- **Que una respuesta vieja no pise a una nueva:** ya está `useLatest` en la plataforma. Que el diseño
  la nombre para las marcas y las páginas.

### M2. Falta `settings.ts` en la tabla de archivos

**Dónde:** § 3. La espera de 200 ms, los 5 s de «Deshacer» y cuántos renglones antes del final se
pide la página siguiente son tiempos y topes técnicos. Según la constitución (XII) van en el
`settings.ts` del módulo, cada uno con la regla de donde sale.

### M3. Las marcas se recalculan enteras después de cada cambio

**Dónde:** § 2 (`GET /api/catalog/brands?q=`, «0 consultas»), contra `shared/search/index.ts`.

`replace` pone `brands = undefined` con cualquier cambio, también un margen. El primer pedido de
marcas después de eso recorre los 100.000 productos, les pasa `searchKey` y ordena. No lo medí: puede
tardar decenas de milisegundos en el hilo único del servidor, una vez por cada margen puesto en la
tarea de E31. Propongo que las marcas solo se recalculen si cambió alguna marca. Para `q`, conviene un
arreglo ya ordenado por `searchKey` con búsqueda binaria del prefijo, y una meta medida en `pnpm perf`.

### M4. «Dados de baja» letra por letra recorre la tabla

**Dónde:** a1, `data/pages.ts` (`discontinued`); a2 lo expone a la búsqueda mientras se escribe.

Cada palabra es una expresión regular sobre un texto armado en la consulta. El índice
`(discontinued, search_key)` sirve para el orden, no para filtrar: con una palabra rara se leen todos
los dados de baja, y esos crecen con los años. Con la espera alcanza hoy, pero conviene una meta («con
N dados de baja, menos de X ms») y una prueba de performance. Si no la cumple, un índice de trigramas
sobre ese texto.

### M5. Qué dice arriba con algo escrito, y cómo se sabe que el catálogo está vacío

**Dónde:** § 3 (`products/lines.ts`).

`total` y `noPrice` son los de todo el catálogo (o de la marca), no los de lo encontrado
(`searchBuilt` cuenta antes de mirar las palabras): con «torn» escrito, arriba sigue «100.000
productos». Está bien según la pantalla, pero `lines.ts` tiene que decirlo. Y también cómo distingue
los dos estados vacíos: «catálogo vacío» es `total === 0` sin marca; «sin resultados», lo demás.
Después de poner márgenes con «Sin precio», el «4 sin precio» queda viejo hasta la próxima búsqueda:
que diga si se descuenta en el momento o no.

### M6. El modo de cada pedido espejado y lo que pide el otro dispositivo

**Dónde:** § 1 y § 5.

Por el servidor, cada búsqueda en la computadora hace que el celular pida la suya (`refetch`):
duplica las consultas y gasta del límite por persona. Por el directo, en modo `forward`, no. Que el
diseño diga el modo de la lista, de la ficha y de las marcas (propuesta: `forward` las dos primeras;
las marcas, sin espejo, porque son del que escribe). Y que § 5 cuente ese costo como parte de «los
cambios» del espejo en [mobile-data.md](../mobile-data.md).

### M7. Detalles del teclado

- **F1 sin «Ver costos»:** el comando no hace nada, devuelve `false`, el atajo no frena la tecla y el
  navegador abre su ayuda. Mejor que F1 siempre se quede con la tecla en esta pantalla.
- **Falta `retry` (Alt + R):** todas las pantallas lo tienen para «Reintentar» sin conexión; Productos
  también lo necesita (E22).
- **«/» desde la caja del margen:** la navegación no lo toma dentro de una caja, y E34 dice «desde
  cualquier lugar». La caja del margen solo acepta números, así que se puede tomar ahí.
- **Esc en la caja del margen «vuelve a la búsqueda»:** con la navegación de hoy es un formulario con
  un botón `data-close` que lleve el cursor a la búsqueda. Que lo diga.
- **Las pestañas Productos · Listas:** que sean un `tablist` (ADR-019) y digan si se ven también en
  la pantalla de un proveedor y en «Ver qué cambia».

### M8. Un producto que no existe

**Dónde:** § 1. Con `/catalog/products/:id` de un producto que ya no está, o que llegó del otro
dispositivo, el servidor contesta `404`. Que la ficha diga qué muestra (y en la computadora, que
vuelva a «Elegí un producto»). `pages.ts` valida el UUID antes de pedir.

### M9. La ficha trae un producto más nuevo que su renglón

**Dónde:** § 1 (E31). Si al abrir la ficha llega el producto cambiado por otra persona, el renglón de
la lista sigue viejo. Que la ficha también ponga al día su renglón: es el mismo mapa de F4.

### M10. Márgenes rápidos: a quién y con qué paso

**Dónde:** § 2 (`Product.quickMargins`, «con Ver costos»).

Solo los usa quien tiene «Cambiar márgenes» (E32); alcanza con mandarlos a esa persona. Las
respuestas de un cambio no traen `stepCents`: si el redondeo cambió mientras la ficha estaba abierta,
los precios de los márgenes rápidos salen con el paso viejo. Es raro, pero se arregla sumando
`stepCents` a la respuesta de un cambio.

### M11. Lo que viene en 15b (sin conexión)

**Dónde:** § 3. Buscar sin conexión llega con 15b (R3.3) usando el mismo índice de `shared/search/`.
Que `use-products.ts` pida las páginas a una sola función de `api.ts` (lo buscado, los filtros,
`after` → `ProductsPage`), así 15b la cambia por el índice local sin tocar el modelo.

### M12. Lo que pide la constitución en el diseño

- **Seguridad:** faltan dos renglones, «secretos: ninguno» y «auditoría: nada nuevo; los cambios ya
  se anotan en a1». Y lo de F12.
- **Tareas:** no dicen de qué dependen (constitución, paso 3). Por ejemplo, la 3 depende de la 1 (las
  marcas con `q`) y del cambio de F5; la 5 depende de la tarea de código común de F1.
- **Pruebas que ya existen y cambian:** `views/basic/catalog/slot.test.tsx`, `frame.test.tsx` y las
  de `price-lists` que abren `/catalog` esperando Listas. Que § 8 las nombre.

### M13. El «atrás» del celular saca la ficha de la computadora

**Dónde:** § 1. Con el espejo, el «atrás» del celular lleva la computadora a `/catalog`, que muestra
«Elegí un producto». Cumple R6.1 (el elegido se espeja), pero en el mostrador puede molestar: que el
diseño lo diga, y Carlos decide si está bien.

## Por punto de la revisión

1. **Escenarios sin cubrir:**
   - E21: falla después de «atrás» en el celular (F3); el espejo de las páginas, F4; el historial, F11.
   - E22: falta `useLastSeen` (F12) y «Reintentar» con el teclado (M7).
   - E29: bien, salvo los 200 ms sin meta (F6) y las marcas sin `useLatest` (M1).
   - E30: F4 y F5.
   - E31: F5, F4 y F7.
   - E32: cubierto con `quickMargins` y `salePrice`; con un dado de baja sin costo, los márgenes
     rápidos no tienen precio, y `lines.ts` tiene que decir qué muestran.
   - E33: F10.
   - E34 y E35: F1 y M7.
   - E36: cubierto, con un solo valor `catalog.show`.
   - E02 y E23: cubiertos (`manual` en «Deshacer»).
   - E04: F7 y F8.
   - E09: no dice que se valida antes de mandar con `marginRange` del contrato ni dónde se dice el
     texto; conviene escribirlo.
   - E17: cubierto por el servidor.
2. **Performance:** F5, F6, F11, M3, M4 y M6. Las consultas y los bytes de cada pedido están en la
   tabla de abajo.
3. **Simpleza:** F13 (una sola pantalla para los atajos); `products/` y `product/` como subcarpetas
   están bien. Sobra: «/» y Esc como atajos (F1). Falta: `settings.ts` (M2).
4. **Repetición:** M1 (`stepsLines`, guardar con «Deshacer», la espera, `useLatest`).
5. **Seguridad:** F12 y M12. Lo que entra de afuera (lo buscado, la marca, el `id` de la dirección)
   ya lo valida el servidor (contrato y `productId`); la dirección que llega del otro dispositivo pasa
   por `allowed` y la expresión de `mirror/route.ts`. No encontré nada más.
6. **Fronteras:** F13. No encontré ciclos: `catalog` usaría `price-lists/index.ts`, y `price-lists`
   no necesita nada de `catalog` en la aplicación.
7. **Sin conexión, hora y escala:** sin conexión, F12 y M11. Hora: la fecha de «Dado de baja desde…»
   es la de la lista (la pone el servidor), sin reloj del dispositivo; bien. Escala: el límite por
   persona lo comparten los dos dispositivos (F11, M6). La búsqueda guardada por sesión ya tiene su
   tope en a1. Con 100 personas no veo nada nuevo que no escale.
8. **Mejoras:** M1 a M13.

## Consultas y bytes de cada pedido (según el código de a1)

La sesión sale de la memoria (`sign-in/sessions/store.ts`, `memory.byKey`) y los límites, del
limitador en memoria: no suman consultas en el caso normal. Los bytes son de un renglón armado a mano
(descripción de unos 65 letras, con código de barras y con «Ver costos»): **321 bytes**, 288 sin
«Ver costos». No los medí con datos reales. Caddy comprime las respuestas de la API (`encode zstd
gzip`).

| Pedido | Consultas | Además | Bytes (sin comprimir → comprimido) |
|---|---|---|---|
| `GET /api/catalog/products` (activos, con o sin `q`, primera página o siguiente) | **1** (`byIds`, por clave) | La búsqueda en el índice en memoria (a1: de 2 a 15 ms con 100.000); la página siguiente usa la guardada si no pasó el minuto (F5) | Unos 16 KB con 50 renglones; comprimido, entre 3 y 5 KB (mi prueba dio 2,5 KB con renglones parecidos) |
| `GET /api/catalog/products?show=discontinued` | **1** (por clave de orden, con una expresión regular por palabra, M4) | Recorre el índice entero para contar `total` y `noPrice` (F9) | Igual que arriba |
| `GET /api/catalog/products/:id` | **1** sin «Ver costos»; **2** con (`costSourceOf`); con § 2, **+1** si está dado de baja, para cualquiera: hasta **3** (F10 propone que sean 2 como mucho) | `quickMargins` y `stepCents`, de la memoria | Unos 400 bytes sin «Ver costos»; con la cuenta del costo y sus descuentos, entre 700 bytes y 1,5 KB |
| `GET /api/catalog/brands?q=` | **0** | Después de cualquier cambio en el índice, recorre los 100.000 para armar la lista (M3) | Hasta 20 marcas: unos 300 a 500 bytes |
| `POST /api/catalog/products/:id/margin`, `/unit`, `/vat` (también «Deshacer») | **4**, más abrir y confirmar | 1 más después, desde la cola del índice | Unos 330 bytes (un `ProductRow`, F7) |
| Espejo por el servidor, con `update` como hoy (F4) | — | — | La lista acumulada entera en cada página y en cada cambio, hasta 64 KB; más que eso no llega |

El diseño dice «una página de 50 pesa unos 15 KB»: es el tamaño sin comprimir. Comprimida es menos,
salvo por el espejo de F4.
