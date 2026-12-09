# Revisión de seguridad del diseño · 07 · Catálogo (`catalog`), parte a2: las pantallas

## Paso 4: el diseño

Revisión independiente, como atacante, del [diseño de a2](catalog-app.md) contra las
[reglas de 07](../../chapters/07-catalog/rules.md) (sobre todo R4.1, R4.2, R6.1 y R6.2), las
[pantallas](../../chapters/07-catalog/screens.md), la arquitectura, ADR-017 (el espejo) y ADR-019 (la
vista separada), el [diseño de a1](catalog.md) y sus revisiones de seguridad
([del diseño](catalog-security-review.md) y [del código](catalog-code-security-review.md)). No hay
revisión del diseño de a2 todavía.

Como todavía no hay código de a2, leí lo que el diseño usa y ya existe, para saber qué hace de verdad:
`app/platform/mirror/` (`registry.ts`, `query.ts`, `use-mirrored.ts`, `route.ts`),
`app/platform/router.ts`, `app/modules/price-lists/pages.ts` y `api.ts` (las direcciones de Listas),
`app/modules/sign-in/permissions-watch.ts` y `session.ts` (qué pasa al cambiar los permisos y al
salir), `app/modules/frame/notices/crash/crash.ts` y `shell/app.ts` («Algo salió mal»),
`server/platform/http.ts` (cabeceras y controles de cada pedido), `deploy/Caddyfile`, y del servidor de
a1 `routes/products.ts`, `rules/views.ts`, `settings.ts`, `shared/search/index.ts` (las marcas) y
`shared/contracts/catalog.ts`.

- **Frena:** se puede entrar, ver o cambiar lo ajeno, o filtrar lo que una regla reserva.
- **Mejora:** conviene hacerla; no frena.

## Resumen

**No encontré nada que frene.** Lo central está bien planteado: lo que no se ve no viene del servidor
(a1, `views.ts`), los cambios los controla el servidor con su permiso, el `before` y el límite por
persona, la API sale con `Cache-Control: no-store` y CSP sin terceros, los pedidos de otros sitios no
llevan la cookie (`SameSite=Strict`) ni la cabecera del dispositivo, y el espejo valida con esquema todo
lo que llega del otro y solo une dispositivos de la misma persona (Zócalo 03 · R1.1).

Lo más importante que falta escribir, en orden:

1. **Qué pasa con los costos que ya están en la pantalla cuando se pierde «Ver costos»** (lo abierto, lo
   cambiado que se queda en la lista, lo gris sin conexión y la foto del espejo): la revisión de a1 lo
   dejó para a2 (su punto 15) y el diseño no lo dice. Hoy la aplicación seguiría mostrando el margen y
   el costo hasta el próximo pedido de esa pantalla (punto 1).
2. **Con qué modo se espeja lo que trae el servidor** (`forward` o `refetch`): el diseño no lo dice y
   decide quién pide, qué viaja y cuántos pedidos cuenta el límite por persona (punto 2).
3. **Los límites por persona contra el uso normal:** cada ↓ pide una ficha, el celular pide lo mismo
   que la computadora y las sugerencias de marcas comparten el límite con la ficha; manteniendo ↓
   apretada unos segundos, la persona se queda un minuto sin ficha ni sugerencias en los dos
   dispositivos (punto 3).
4. **La captura de «Algo salió mal» se lleva los costos** de la ficha y los guarda en el dispositivo
   hasta que se toca «Salir» (punto 6). Es transversal (08 ya lo tiene) y lo decide Carlos.

| # | Punto | Gravedad |
|---|---|---|
| 1 | Los costos que ya se ven no se descartan al perder «Ver costos» | Mejora (importante) |
| 2 | El modo del espejo de la lista y de la ficha no está dicho | Mejora |
| 3 | ↑ ↓, el celular y las marcas gastan el límite por persona: la persona se bloquea sola | Mejora (disponibilidad) |
| 4 | Las páginas: sin tope en el dispositivo, y pasado 64 KB el espejo las descarta | Mejora (disponibilidad) |
| 5 | Lo que entra: el identificador de la dirección y los valores espejados, sin su forma escrita | Mejora (menor) |
| 6 | La captura y los pasos de «Algo salió mal» llevan el costo, el margen y el proveedor | Mejora (decide Carlos) |
| 7 | `discontinuedSince`: solo la fecha, y lo que deja deducir | Mejora (menor) |
| 8 | Las marcas con `q`: cómo se calculan, y las de los dados de baja | Mejora (menor) |
| 9 | Lo cambiado y «Deshacer» tienen que irse con la persona | Mejora (menor) |
| 10 | Faltan en § 7 las pruebas que intentan cada ataque | Mejora |

## Los puntos

### 1. Los costos que ya se ven no se descartan al perder «Ver costos» — Mejora (importante)

**Dónde:** § 3, «Lo que ve cada uno» («el modelo arma lo que se muestra con lo que trae el servidor») y
§ 6 («la aplicación no lo esconde, porque no lo tiene»); § 1, «Lo cambiado se queda en su lugar»;
R6.2 (lo último que se vio, en gris). Lo pedía la revisión de seguridad del diseño de a1, punto 15, «para
a2». Del código que existe: `permissions-watch.ts` pone al día a la persona cuando la huella de los
permisos cambia, pero no vuelve a pedir lo que ya está en la pantalla; `query.ts` guarda la respuesta
en un valor con nombre (`q:<clave>`) hasta el próximo pedido.

**El ataque** (no hace falta mala intención; alcanza con no cerrar la pantalla):

1. Un encargado con «Ver costos» tiene abierta en la computadora la lista con «Sin precio» y la ficha
   de un producto: se ven el margen de cada renglón, el costo, el proveedor y «Así se calcula».
2. El dueño le saca «Ver costos» desde Personas (Zócalo 02 · R7.8).
3. El próximo pedido de la computadora trae la huella nueva y la aplicación pide `/api/start`: el menú
   cambia y el modelo deja de ofrecer los cambios (`editable`). Pero la lista, la ficha y los productos
   cambiados que el modelo guarda «hasta la próxima búsqueda» siguen con el margen y el costo, porque
   están en lo que ya trajo el servidor. Mientras no busque ni elija otro producto, los sigue viendo.
4. Sin conexión es peor: lo gris queda en pantalla con los costos, y al volver la conexión el primer
   pedido que la aplicación haga sola no es de esta pantalla (R6.2 pide «Reintentar»).
5. Con el celular vinculado, la foto que manda la computadora al reconectarse (`snapshot`, con
   `withQueries`) lleva esos valores con costos al celular, cuya sesión ya sabe que no los ve.

**Qué consigue:** seguir viendo lo que R4.1 reserva después de perder el permiso, por un rato sin
límite. No es acceso nuevo (lo vio hasta recién), pero R4.1 no admite excepción y el editor de roles le
promete al dueño que quitar el permiso quita la vista.

**Qué propongo:**

- Que el modelo muestre el margen, el costo, el proveedor, la lista, «Así se calcula» y los márgenes
  rápidos solo si la persona **tiene ahora** «Ver costos» (`person` de la sesión, que ya es un valor
  que se escucha), además de que el dato venga. Es defensa en profundidad: lo que el servidor no manda
  igual no se ve, y lo viejo deja de verse en cuanto llegan los permisos nuevos, también en lo gris y en
  lo que llegó por el espejo.
- Al cambiar los permisos, invalidar lo pedido del catálogo (`invalidate` de cada `useMirroredQuery`) y
  olvidar lo cambiado guardado.
- Escribir en § 3 que nada del catálogo se guarda en el dispositivo: lo último que se vio vive solo en
  la memoria de la pestaña (el registro del espejo, que se suelta al desmontar la pantalla), nunca en
  `localStorage` ni en IndexedDB. Hoy es así por cómo funciona el espejo, pero el diseño no lo dice, y
  15 · b (buscar sin conexión) va a querer guardarlo: que esa revisión lo vuelva a mirar.

**Costo:** unas líneas en `product/lines.ts` y `products/lines.ts` y dos pruebas del modelo (perder el
permiso con la ficha abierta; recibir por el espejo un producto con costo sin tener el permiso).

### 2. El modo del espejo de la lista y de la ficha no está dicho — Mejora

**Dónde:** § 1 («La lista se pide con `useMirroredQuery`») y § 5. ADR-017 § 3 pide que cada pantalla
elija `forward` o `refetch`; el comentario de `query.ts` dice que `refetch` es para lo que «depende del
dispositivo o del permiso», y el diseño de 05 eligió `refetch` para lo que tiene permiso.

**Por qué importa para seguridad:**

- Con `forward`, por el directo, el celular **no pide**: muestra lo que pidió la computadora con su
  sesión. Como la persona es la misma (Zócalo 03 · R1.1, R6.6) no le llega nada que no pueda ver, salvo en el
  rato en que los dos tienen permisos distintos (punto 1). Con el punto 1 hecho, queda cubierto.
- Con `refetch`, cada uno pide lo suyo con su sesión, que es lo más estricto, pero **cada búsqueda y
  cada ficha cuentan dos veces** contra los límites por persona de a1 (`catalog-search:user:<id>` y
  `catalog-reads:user:<id>`, 120 por minuto cada uno): ver el punto 3. Y por el servidor todo es
  `refetch` igual.

**Qué propongo:** decirlo en § 1 para la lista, la ficha y las marcas, con el porqué. Mi recomendación:
`forward` para la lista y la ficha (gasta menos datos en el celular y la mitad del límite por el
directo), con el control del punto 1 en el modelo de cada dispositivo; las marcas, sin espejar (son
sugerencias de lo que se escribe en ese dispositivo). **Costo:** una línea en el diseño.

### 3. ↑ ↓, el celular y las marcas gastan el límite por persona: la persona se bloquea sola — Mejora (disponibilidad)

**Dónde:** § 1 («El producto elegido va en la dirección»), las pantallas («↑ ↓ cambian de producto… y la
ficha muestra el elegido»), § 3 (`brands.ts`, «con la misma espera»); en a1, `settings.ts` (`reads`:
120 por minuto por persona, compartido por `GET /api/catalog/products/:id` y `GET /api/catalog/brands`;
`search`: 120 por minuto por persona).

**El ataque** (sin atacante: es uso normal con el teclado):

1. En la computadora, con «Sin precio», la persona mantiene apretada ↓ para bajar por la lista. La
   repetición del teclado da unas 30 pulsaciones por segundo.
2. Cada ↓ cambia la dirección a `/catalog/products/<id>` y la ficha se pide. Con el celular vinculado
   en `refetch` (o por el servidor, que siempre es `refetch`), el celular también la pide.
3. En 2 a 4 segundos se gastan los 120 pedidos del minuto. El resto del minuto, en los **dos**
   dispositivos, la ficha y las sugerencias de marcas contestan `429`, y el diseño no dice qué se
   muestra (§ 3 solo trata los errores de los cambios).
4. Lo mismo con lo buscado: el celular recibe `catalog.q` letra por letra (el espejo lo manda
   enseguida, § 1). Si la espera de 200 ms está solo en el que escribe, el otro pide con cada letra.

Además, cada ↓ deja una entrada en el historial de los dos (la dirección espejada «entra al
historial», `route.ts`): «atrás» en el celular recorre producto por producto en vez de volver a la
lista, que es lo que pide la pantalla.

**Qué consigue:** que la persona se quede sin catálogo un minuto, cuando más lo usa. No afecta a otros
(el límite es por persona), y cada vez queda una línea en Quién hizo qué por el límite.

**Qué propongo:**

- Con ↑ ↓, mostrar enseguida lo que ya trae el renglón (descripción, marca, precio, y el margen con
  «Ver costos») y pedir la ficha recién cuando el elegido se queda quieto 200 ms, con la misma espera
  que buscar. Y cambiar la dirección con `replace`, no con un paso nuevo del historial; solo elegir con
  Enter o con el dedo agrega el paso.
- La espera de 200 ms, en el pedido de **cada** dispositivo (sobre el valor espejado), no en lo que se
  espeja.
- El `429` en el modelo: un texto («Esperá un momento») y sin reintentar solo; que el diseño lo diga
  junto a los otros errores.
- Revisar con estos números si 120 por minuto alcanza con dos dispositivos que piden; si no, subirlo o
  separar el de las marcas.

**Costo:** unas líneas en `use-products.ts`, `brands.ts` y `pages.ts`, y una prueba de E31 con ↓
apretada que cuenta los pedidos.

### 4. Las páginas: sin tope en el dispositivo, y pasado 64 KB el espejo las descarta — Mejora (disponibilidad)

**Dónde:** § 1 y § 4 («cuando la vista avisa que se llegó cerca del final… al ver el último renglón»);
`registry.ts` (`maxValueBytes = 64 * 1024`: un valor más grande no viaja y se anota `too-large`); § 5
(«una página de 50 pesa unos 15 KB»).

**Lo que pasa:**

1. Si la lista entra entera en la pantalla (una computadora alta, o pocas filas por página en un
   celular apaisado), el último renglón está siempre a la vista. Cada página nueva vuelve a dar el
   aviso y el modelo pide la siguiente: «una sola a la vez», pero una detrás de otra, sin que nadie se
   mueva. Con «Sin precio» al empezar (todo el catálogo sin margen, 100.000 productos) son 2.000
   páginas: el pedido se corta recién con el `429`, y mientras tanto la memoria de la pestaña crece.
2. Con la lista entera en un solo valor espejado, a la cuarta o quinta página pasa de 64 KB: deja de
   viajar sin que nadie lo vea, y el otro dispositivo se queda con lo que tenía (E21 deja de cumplirse
   en silencio).

**Qué propongo:** que el aviso de la vista cuente solo cuando el último renglón **entra** a la vista
después de que se dibujó la página anterior (no mientras sigue a la vista), con un tope de lo que se
tiene en el dispositivo (por ejemplo, 1.000 renglones: pasado eso, «Buscá para achicar la lista»); y
espejar por páginas (o espejar lo buscado y cuántas páginas, y que cada uno pida las suyas), no un solo
valor que crece. **Costo:** unas líneas en `use-products.ts` y una prueba que pide páginas con el último
renglón siempre a la vista.

### 5. Lo que entra: el identificador de la dirección y los valores espejados — Mejora (menor)

**Dónde:** § 1 (`/catalog/products/:id`), § 3 (`pages.ts`, `schemas.ts`), § 6.

- **El identificador de la dirección** lo escribe cualquiera (un enlace pegado, la barra de
  direcciones). El diseño no dice cómo se lee. `price-lists/pages.ts` ya tiene la forma buena:
  `^/catalog/suppliers/([0-9a-f-]{36})$`. Si `pages.ts` del catálogo tomara «lo que sigue a
  `/products/`» y lo pegara en `api.ts`, una dirección como `/catalog/products/x%2F..%2F..%2Fusers`
  haría que la aplicación pidiera otra ruta de la API con un `GET` de la persona. No pude armar un daño
  con eso (los `GET` no cambian nada, la respuesta no pasa el esquema y el servidor de a1 valida el
  UUID), pero es barato cerrarlo. Propongo: la misma expresión, con UUID, en `pages.ts`, y un
  identificador que no la cumple es «Elegí un producto» (o «Ese producto no existe»), sin pedido. La
  dirección que llega del otro dispositivo ya pasa por `route.ts` (sin `.` ni `%`) y por `isMenuPath`.
- **Los valores espejados** (`catalog.q`, `catalog.brand`, `catalog.show`, el elegido y lo que trae el
  servidor) se validan con su esquema al llegar del otro (`registry.ts`); el diseño no dice qué esquema.
  Propongo que `schemas.ts` use los del contrato: `q` y `brand` hasta 80 letras (`searchLimits`),
  `show` de su lista, el elegido como UUID, y la respuesta con `ProductsPage` y `Product` estrictos. Si
  no, un valor más largo que el contrato llegado del otro hace que este pida y reciba `400` en cada
  cambio, y lo muestra como «No se pudo».
- **Lo que escribe la persona:** la caja de búsqueda y la de la marca con el mismo tope (80 letras, 8
  palabras) antes de mandar, así pegar un texto largo no termina en un `400`.
- **El HTML:** lo buscado y la marca se muestran como texto («Sin resultados para…») y el control de
  `pnpm lint` impide armar HTML con texto: no encontré inyección.

**Costo:** unas líneas y una prueba con un identificador inválido en la dirección y otra con un valor
espejado fuera de forma.

### 6. La captura y los pasos de «Algo salió mal» llevan el costo, el margen y el proveedor — Mejora (decide Carlos)

**Dónde:** `app/modules/frame/notices/crash/crash.ts` (la captura tapa solo lo marcado `data-private`;
los pasos guardan el texto de cada botón tocado), `shell/app.ts:98` (el aviso guardado se borra solo al
tocar «Salir»), `platform/view/private.ts` (el contrato habla de datos personales). § 4 del diseño no
dice qué partes de la ficha se marcan.

**El ataque:**

1. Un encargado con «Ver costos» está en la ficha de un producto en la computadora del mostrador; algo
   falla y toca «Avisar y seguir».
2. El aviso queda en `localStorage` (`crash-report`), con una captura de la pantalla: el costo, el
   margen, el proveedor y «Así se calcula». Entre los últimos pasos, si tocó un margen rápido, el texto
   del botón: «45 % · $ 4.360», que con el IVA y el paso deja sacar el costo aunque se tape la captura.
3. Su sesión vence o se la cierran desde otro dispositivo (no tocó «Salir»): el aviso sigue ahí.
4. Un cajero entra en esa computadora, abre las herramientas del navegador y lee `crash-report`. O,
   cuando exista Mejoras y errores, lo ve quien revise los errores, que no tiene por qué tener «Ver
   costos».

**Qué consigue:** el costo de ese producto (y de lo que esté en la lista con el margen a la vista).
Pide acceso a la computadora y las herramientas del navegador, o un módulo que no existe todavía; por
eso no lo pongo como frena. Las pantallas de 08 ya tienen lo mismo con los costos de cada proveedor.

**Qué propongo:** que Carlos decida si 00 · R9.4 («sin datos de clientes ni la sesión») abarca también lo
reservado por un permiso. Si sí: que el contrato de la vista tenga una marca para lo reservado (o que
`privateProps` valga para eso), que la ficha y la columna del margen la usen, y que el texto de los
botones de los márgenes rápidos que va a los pasos sea solo el margen (`aria-label`), sin el precio; y
que el aviso guardado se borre también cuando la sesión termina por cualquier motivo, no solo con
«Salir». **Costo:** unas líneas en las vistas de 07 y 08 y en `shell/app.ts`, y una prueba que mira que
la captura tapa el costo.

### 7. `discontinuedSince`: solo la fecha, y lo que deja deducir — Mejora (menor)

**Dónde:** § 2 (`Product.discontinuedSince`, «lo ve cualquiera»; sale de `price-lists` por
`items.discontinued_list_id`).

- **Que viaje solo la fecha.** El diseño dice «la fecha de la lista», pero la sacan las listas, que sin
  «Ver costos» no se ven (08 · R1.2). Si la función devolviera la lista (su identificador o su
  proveedor) y `productOf` la pusiera fuera del bloque de `seesCosts`, cualquiera vería de qué proveedor
  es el producto, que R4.1 reserva. Propongo que la conexión con `price-lists` devuelva solo la fecha
  (`YYYY-MM-DD`), que `views.ts` la ponga como `discontinuedSince: string | null` y una prueba sin «Ver
  costos» que mira que la respuesta no trae ningún identificador de lista ni de proveedor.
- **Lo que se deduce:** todos los productos que una misma lista dejó de traer tienen la misma fecha, y
  una lista es de un solo proveedor. Sin «Ver costos», con el filtro «Dados de baja», se pueden juntar
  los productos que son del mismo proveedor (sin su nombre). Las pantallas aprobadas muestran la fecha a
  todos, así que lo dejo como dato para Carlos; si le importa, la fecha podría verse solo con «Ver
  costos» y sin él solo «Dado de baja».

**Costo:** la prueba; lo segundo, una línea si Carlos lo pide.

### 8. Las marcas con `q`: cómo se calculan, y las de los dados de baja — Mejora (menor)

**Dónde:** § 2 (`GET /api/catalog/brands?q=`, «0 consultas»); a1: `shared/search/index.ts:122`
(`brands()` se guarda armada y se olvida con cada `replace`) y `routes/products.ts` (el límite `reads`).

- **El costo de cada pedido:** con la lista de marcas ya armada, filtrar por el comienzo de su
  `searchKey` y cortar en 20 es recorrer unas cientos o miles de marcas: no preocupa. Que el diseño diga
  que se filtra sobre lo guardado (no sobre los productos), y que `brandsQuery` es estricto (parámetro
  desconocido, `400`) con `q` medido como en a1 (punto 12 de la revisión del diseño de a1: el largo antes
  y después de normalizar). La primera marca después de cada lista vuelve a armar la lista (unos 40 ms
  con 200.000, medido en a1): está bien así.
- **Las marcas de los dados de baja:** salen del índice, y los dados de baja no están en el índice. Con
  «Dados de baja» elegido, una marca que solo tienen productos dados de baja no se sugiere (E27: «se
  elige la marca Bremen»). No es de seguridad; lo dejo para la revisión del diseño.
- **Lo que muestra:** las marcas las ve cualquiera con sesión (ya se ven en cada renglón): no filtran
  nada nuevo.

**Costo:** dos líneas en el diseño.

### 9. Lo cambiado y «Deshacer» tienen que irse con la persona — Mejora (menor)

**Dónde:** § 1 («el modelo guarda cada producto cambiado… hasta la próxima búsqueda») y § 3
(`use-product.ts`, «Deshacer» durante 5 s). En el código de hoy, salir (`signOut`) no recarga la
página: lo que viva fuera de los valores con nombre de una pantalla montada sobrevive a la persona.

**Lo que puede pasar:** si lo cambiado o el aviso con «Deshacer» (que tiene el valor de antes y el
nuevo del margen) vivieran en el alcance del módulo (que se baja una sola vez y queda en memoria) en
vez de en el modelo de la pantalla, la persona que entra después en esa computadora vería al abrir
Catálogo los productos del anterior con su margen, o un «Deshacer» que, tocado, manda el cambio con
**su** sesión. No lo pude comprobar porque no hay código; el diseño no dice dónde vive.

**Qué propongo:** decir en § 3 que los dos viven en el modelo de la pantalla (o en valores con nombre),
que se van al desmontarla y que el espejo pone en su valor inicial con otra persona (`reset`). **Costo:**
una línea en el diseño y una prueba: salir y entrar otra persona no deja nada.

### 10. Faltan en § 7 las pruebas que intentan cada ataque — Mejora

**Dónde:** § 7. La tabla prueba lo que se ve con cada permiso (E17), pero no lo que intenta saltarlo.

Propongo sumar, en las pruebas del modelo y de la pantalla con el servidor de mentira:

- un producto que llega **con** costo a alguien sin «Ver costos» (por el espejo o por una respuesta
  vieja): no se muestra (punto 1);
- perder «Ver costos» con la ficha abierta y con la lista en gris: el costo y el margen desaparecen
  (punto 1);
- un `403` al cambiar el margen y al tocar «Deshacer» después de perder el permiso: el valor de antes
  vuelve y se dice qué permiso falta (R4.2, que § 3 nombra pero § 7 no prueba);
- `/catalog/products/<algo que no es UUID>`: no sale ningún pedido (punto 5);
- un valor espejado fuera de forma (`q` de 81 letras, `show` desconocido): se descarta (punto 5);
- ↓ apretada: cuántas fichas se piden (punto 3); el último renglón siempre a la vista: cuántas páginas
  (punto 4);
- en el servidor: `discontinuedSince` sin «Ver costos», sin identificadores de lista ni proveedor
  (punto 7), y `brands` con `q` de 81 letras y con un parámetro desconocido: `400` (punto 8).

**Costo:** unas pruebas, del tamaño de las de E17.

## Lo que la revisión de a1 dejó abierto y toca a las pantallas

- **Quién hizo qué mostraba costos** (punto 1 del código de a1): Carlos eligió que «Ver quién hizo qué»
  incluya «Ver costos»; lo vi en `permissions.ts` (`audit-log.view` incluye `price-lists.costs`).
  Cerrado.
- **Las búsquedas guardadas, el límite por persona y el de la ficha y las marcas** (puntos 3 y 6): en
  `routes/products.ts` hay una sola búsqueda guardada por sesión con un tope total, y los límites son
  por persona. Lo que buscar mientras se escribe agrega es que cada pausa reemplaza la guardada de esa
  sesión: no crece. Lo que queda es el punto 3 de esta revisión (el límite contra el uso normal).
- **Lo que queda en el dispositivo** (punto 15 del diseño de a1): es el punto 1 de esta revisión.
- **Las pruebas con caracteres raros en `q`, `brand` y `after`** (punto 8 del código de a1): no las
  busqué en el código; si siguen faltando, las del punto 10 las completan.
- Lo demás de a1 (el tope de 200.000, rearmar el índice, la cola de la puesta al día) es del servidor y
  no cambia con a2; no lo volví a comprobar.

## Lo que miré y no encontré nada

- **Entrar sin permiso:** a2 no suma formas de entrar; todas las rutas nuevas piden sesión (como las de
  a1) y los cambios, su permiso en el servidor.
- **Ver o cambiar lo de otro con un identificador:** el catálogo es uno para todo el local; no hay datos
  de una persona. Los enlaces al proveedor y a la lista se arman con identificadores que vienen del
  servidor y llevan a pantallas que piden «Ver costos» en el servidor.
- **`quickMargins`:** son ajustes de Administración, sin costo; salen solo con «Ver costos», que es
  quien los necesita para ver el precio que darían. Bien.
- **Pedidos desde otros sitios:** los `GET` nuevos no llevan la cookie desde otro sitio (`SameSite=Strict`)
  y sin la cabecera del dispositivo el servidor los rechaza; los cambios son `POST` con `Origin` y JSON.
- **La página dentro de otra, la política de contenido, terceros:** Caddy pone `frame-ancestors 'none'`,
  `X-Frame-Options DENY` y una CSP sin orígenes de afuera; a2 no baja nada de terceros.
- **Lo guardado por el navegador:** la API sale con `Cache-Control: no-store`; el service worker no
  guarda la API. Lo buscado viaja en la dirección del pedido, pero el servidor anota en la auditoría
  solo el camino (`c.req.path`), no los parámetros, y Caddy no tiene registro de accesos configurado.
- **La dirección y el historial:** guardan solo el identificador del producto, que no es secreto (el
  catálogo lo ve cualquiera con sesión). Lo buscado y los filtros no van en la dirección.
- **Sin conexión:** nada se cambia sin conexión y los cambios no van a la cola de 15 (el diseño no la
  usa): no hay hora ni persona que falsear.
- **Datos personales:** el catálogo no tiene; lo que se manda al otro dispositivo es de la misma persona
  y va por el Wi-Fi cifrado o por el servidor propio; nada sale a terceros.
- **Auditoría:** a2 no suma cambios; los rechazos (`403`, límites) los anota el servidor de a1. Mirar el
  catálogo no queda registrado, como decidió a1: alguien con «Ver costos» puede recorrer todo el
  catálogo con sus costos a unos 6.000 productos por minuto, frenado solo por el límite, que sí queda.
- **Despliegue y secretos:** a2 no toca Caddy, el compose ni el `.env`.
- **Dependencias:** el diseño no suma bibliotecas.
