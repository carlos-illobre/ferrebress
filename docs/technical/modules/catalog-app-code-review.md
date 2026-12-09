# Revisión del código · 07 · Catálogo (`catalog`), parte a2: las pantallas

Paso 7 de la constitución. Revisé los commits `cb34467`, `6e06452` y `5b6519b` (`git diff 92ece95..HEAD`)
contra, en orden de autoridad, [07 · reglas](../../chapters/07-catalog/rules.md) (E21, E22, E29 a E38 y lo
que se ve en la ficha de E02, E04, E09, E17 y E23), [07 · pantallas](../../chapters/07-catalog/screens.md),
[Zócalo 00 · R2.2 y 00 · R9.4](../../chapters/00-app/rules.md), el diseño [catalog-app.md](catalog-app.md) y sus
revisiones ([diseño](catalog-app-design-review.md) y [seguridad](catalog-app-security-review.md)). No hay
maqueta elegida: el paso 2 está en pausa y `screens.md` dice qué muestra cada pantalla, no cómo se ve.

**Lo que corrí:**

- Las pruebas del módulo y lo que tocó (`src/app/modules/catalog`, `src/app/views/basic/catalog`,
  `src/server/modules/catalog`, `src/shared/search`, `src/app/modules/price-lists`, `packages/keyboard`,
  `settled.test.tsx`): 47 archivos, 284 pruebas, todas pasan.
- `pnpm test` entero: 344 archivos (1 salteado), 1.991 pruebas que pasan y 1 salteada, cobertura al 100 %.
  `pnpm types`, `lint` (16 avisos, ninguno en lo de este módulo), `imports`, `repeated` (0 clones),
  `headers` y `sizes`, sin errores. No corrí `pnpm screens` ni `pnpm perf`.
- Una consulta en PGlite con la fecha de una lista (punto 1).
- Una medida aparte del índice (`src/shared/search/index.ts`) con 200.000 productos inventados
  (descripciones cortas): `positionAfter` con un producto que ya no está en lo encontrado y que va cerca
  del final, **600 ms**; `brands()` la primera vez después de cambiar una marca, **71 a 79 ms**; las
  siguientes, menos de 0,1 ms.
- Miré las tres capturas de referencia (`tests/screens/references/catalog-*.png`).

**Lo que no pude comprobar:** nada en un navegador de verdad fuera de las capturas: lo que hace ↓ al abrir
Catálogo (punto 3), lo que tapa la captura de «Algo salió mal» (punto 4) y el espejo entre dos
dispositivos (punto 2) salen de leer el código. Tampoco qué zona horaria tiene la sesión de la base en el
servidor de verdad (punto 1): lo comprobé con PGlite en UTC, que es lo que trae la imagen de Postgres si
no se cambia.

**Gravedad:** **Frena** el cierre del módulo, o es una **Mejora**.

---

## Frena

### 1. «Dado de baja desde la lista del…» dice un día antes — Frena

- **Dónde:** `src/server/modules/price-lists/data/items.ts:90-91`:
  `to_char(coalesce(l.list_date, l.decided_at) at time zone ${businessTimeZone()}, 'YYYY-MM-DD')`.
- **Qué dicen los documentos:** E33, «Dado de baja desde la lista del 14/8»; pantalla 2, «la fecha de la
  lista o, si no tiene, la de cuando se aplicó».
- **Qué hace el código:** `list_date` es `date` y `decided_at` es `timestamptz`, así que `coalesce`
  convierte la fecha de la lista a `timestamptz` **a la medianoche de la zona de la sesión de la base**, y
  después la pasa a la hora del negocio. Con la sesión en UTC, el 14/8 a las 0 h UTC son las 21 h del 13/8
  en Buenos Aires: la ficha dice «desde la lista del 13/08». Probado en PGlite: con `timezone='UTC'` da
  `2025-08-13`; con `America/Argentina/Buenos_Aires`, `2025-08-14`. Solo con `decided_at` (una lista sin
  fecha) da bien.
- **Por qué las pruebas no lo ven:** `product.test.ts:24-29` (catalog-E33) mira solo que `since` tenga la
  forma `AAAA-MM-DD`, y la lista de la prueba no tiene fecha (sale de `decided_at`).
- **Qué propongo:** `coalesce(l.list_date::text, to_char(l.decided_at at time zone …, 'YYYY-MM-DD'))`, y
  que la prueba de E33 aplique una lista con fecha y compare el día exacto.

### 2. Lo que llega del espejo agrega un paso al historial: «atrás» recorre los productos de a uno — Frena

- **Dónde:** `src/app/platform/mirror/route.ts:28` (`navigate(next.path + next.search, { force: true })`,
  sin `replace`), que es por donde llega el producto elegido en el otro dispositivo.
- **Qué dice el diseño:** § 1, «**Cambiar de producto con ↑ ↓ o desde el espejo** la reemplaza
  (`replace`): "atrás" no recorre los productos de a uno».
- **Qué hace el código:** la computadora cambia de producto con `replace` (`pages.ts:32-36`), pero el
  celular que la sigue recibe cada dirección con `pushState`. Recorrer 20 productos con ↓ en la computadora
  deja 20 pasos en el historial del celular, y su «atrás» los recorre de a uno antes de volver a la lista.
  (El botón «‹ Productos» sí cierra, porque esos pasos no llevan `fromList`.)
- **Por qué las pruebas no lo ven:** la de E21 (`mirror.test.tsx:21`) espeja lo buscado y el filtro, no el
  producto elegido ni cerrarlo, que el diseño (§ 9) pone en esa prueba.
- **Qué propongo:** que una dirección que llega del espejo y solo cambia el producto dentro de
  `/catalog/products/` reemplace (por ejemplo, que `bindRoute` reciba de cada módulo si un cambio de
  dirección reemplaza), y completar la prueba de E21 con el elegido, cerrarlo y el historial del que sigue.

### 3. Al abrir Catálogo el cursor no está en la búsqueda, así que ↓ no elige el primero — Frena

- **Dónde:** `src/app/views/basic/catalog/Products.tsx:146-158`: la búsqueda lleva `data-slash` y
  `data-clear`, pero no `data-autofocus`.
- **Qué dicen los documentos:** E35, «cuando se abre Catálogo, entonces se ve Productos, la ficha dice
  "Elegí un producto" **y ↓ elige el primero**»; Zócalo 00 · R2.2, «Al abrir una pantalla, el cursor está en su
  caja de texto principal».
- **Qué hace el código:** al abrir, el cursor no está en ninguna caja; ↓ va a la navegación general, que
  mueve la marca al siguiente `data-mark` (la pestaña o un renglón) sin elegir nada: la pantalla no escucha
  la marca (`useMarked`). Solo después de «/» ↓ elige el primero. Lo saqué de leer `navigation.ts`, no lo
  vi en un navegador.
- **Por qué las pruebas no lo ven:** la de E35 (`product-keys.test.tsx:69-77`) aprieta «/» antes de ↓.
- **Qué propongo:** `data-autofocus` en la búsqueda de la computadora (como `RoleList` o `Summary` de
  Usuarios), y que la prueba de E35 apriete ↓ sin «/».

### 4. La captura de «Algo salió mal» puede mostrar el margen — Frena

- **Dónde:** el aviso de guardado (`product/changes.ts:68`, `texts.saved.margin`: «Margen: 150 %»), lo que
  se dice en la ficha (`texts.changed`: «Lo cambió otra persona recién: ahora dice 80 %», que la vista
  dibuja en `Product.tsx:180-184` sin marcar) y los márgenes rápidos con el elegido resaltado
  (`Margin.tsx:217-226`: la etiqueta «100 %» con `aria-pressed`, sin marcar; solo el precio va marcado).
- **Qué dicen los documentos:** 00 · R9.4, la captura va «con tapados los importes que piden "Ver costos"
  (costos, **márgenes**, y los precios que dejan sacarlos…)»; diseño § 5, «la vista marca esos lugares
  (`data-private`)».
- **Qué hace el código:** marca el margen de la ficha, el de cada renglón, el costo, «Así se calcula» y el
  precio de cada margen rápido; no marca el aviso al pie (5 s después de cada cambio), el texto del choque
  ni cuál de los márgenes rápidos es el del producto. No pude comprobar en un navegador qué tapa la
  captura; lo digo por lo que se marca.
- **Y falta la prueba:** el diseño (§ 9, «Seguridad») pide «la captura sin importes»; no hay ninguna
  prueba del catálogo que mire `data-private`.
- **Qué propongo:** que los avisos y lo dicho puedan ir marcados (`notify` con `private`, o que el modelo
  diga qué textos son de costos), marcar el grupo de márgenes rápidos entero y una prueba que, con la
  ficha abierta y un aviso de margen a la vista, busque cada importe y margen dentro de algo marcado.

### 5. La fecha de la lista de la que sale el costo no se ve — Frena

- **Dónde:** `src/app/modules/catalog/product/lines.ts:61-68` (`costLines` da solo `listId`) y
  `Product.tsx:78-89` («Ver la lista», sin fecha).
- **Qué dice la pantalla 2:** con «Ver costos», «la lista de la que sale el costo, **con su fecha** y un
  acceso a esa lista en Listas».
- **Qué hace el código:** la fecha solo aparece dentro de «Así se calcula» (`stepsLines` agrega
  «Lista del…»), y «Así se calcula» solo existe si el producto tiene margen (`howLines`, línea 35). Un
  producto sin precio (el caso de E31) no muestra ni la fecha ni la cuenta del costo; en el celular, con la
  cuenta plegada, tampoco se ve sin abrirla. Se nota en `catalog-desktop.png`: «Ver la lista» solo.
- **Qué propongo:** `costLines` con la fecha (`basis.listDate`) al lado del acceso; y, de paso, que
  «Así se calcula» muestre la cuenta del costo aunque no haya margen (R2.6 dice «el costo con su propia
  cuenta» como primer paso).

### 6. Seguir desde el último después de olvidar la búsqueda frena el servidor medio segundo — Frena

- **Dónde:** `src/shared/search/index.ts:154-161` (`positionAfter`), llamado en cada página siguiente
  (`routes/products.ts:116`).
- **Qué dice el diseño:** § 2, «`after` lleva la posición y el `id` del último renglón […] 0 consultas:
  sobre el resultado en memoria»; R3.3, contestar en menos de 100 ms.
- **Qué hace el código:** si el último ya no está en lo encontrado, recorre `ids` con `findIndex` y, para
  cada uno, arma su clave con `keyOf` (que pasa la descripción por `searchKey`). Medido con 200.000
  productos y el último cerca del final: **600 ms** con el hilo de Node ocupado. Es el caso de E31 con un
  catálogo recién cargado (todos «Sin precio»), y cualquiera con sesión lo puede provocar a propósito con
  `after=0:<id de uno con precio>&show=noPrice`, hasta 120 veces por minuto.
- **Además, con algo escrito no sirve:** lo encontrado va en el orden de R3.2 (código exacto primero, por
  grupos), no por clave de orden, así que «el primero que va después de él en orden» da una posición
  cualquiera.
- **Qué propongo:** con nada escrito, búsqueda binaria sobre `ids` (que sí están por clave) con las
  claves ya armadas del índice, no recalculadas; con algo escrito, la posición que trae `after`. Y una
  prueba en `pnpm perf` con 200.000.

---

## Mejora

### 7. Escenarios con una prueba que no comprueba lo que dice — Mejora

- **E21** (`mirror.test.tsx:21`): solo lo buscado y el filtro; ni el producto elegido, ni cerrarlo, ni
  «atrás» en el celular (diseño § 9). Ver el punto 2.
- **E22** (`products.test.tsx:116-122`): mira el texto de sin conexión; no mira el gris (`catalog-stale`),
  «Reintentar», que no se pueda cambiar el margen (eso está en `product.test.tsx:167`, sin el nombre) ni
  «al abrir Catálogo ya sin conexión» (diseño § 9).
- **E31** (`products-pages.test.tsx:77-90`): el cambiado se queda en su lugar, pero sin el filtro «Sin
  precio» ni «↓ lleva al siguiente».
- **E32:** la prueba con su nombre (`lines.test.ts:33`) es la del producto **sin** costo; la de los precios
  (`product.test.tsx:38-48`) cuenta que haya 5, no qué dicen ni que salgan con el paso de ahora.
- **E33:** en la aplicación no hay prueba de «solo "Dado de baja"» sin «Ver costos» desde la pantalla, ni
  de que se le pueda cambiar el margen (está en `lines.test.ts`, sin pantalla).
- **E34:** «Esc vacía la búsqueda» no tiene prueba en el catálogo (sí la navegación en general).
- **E09:** prueba 0; no 10.001 ni 12,5.
- **R2.7** (`product.test.tsx:62`): el precio en el momento se comprueba con `not.toBe('$ 4.000')`; con
  200 % debería decir «$ 6.000» antes de que conteste el servidor.
- **E02, E04 y E23** (lo que se ve en la ficha, diseño § 9): están probados (`product.test.tsx:95-137`,
  `products-phone.test.tsx:81-105`) pero con otros nombres (R1.4, R1.5); ninguna prueba de la aplicación
  los nombra. E04 tampoco mira que el valor nuevo quede puesto en la ficha.
- **`changes.test.ts:21`** se llama «catalog-E38» y prueba `catalogTexts.discontinuedCount(1)` dentro de
  «lo que no se guardó».

### 8. Pruebas que miran por dentro — Mejora

- `product/lines.test.ts` prueba `sheetLines`, y `product/changes.test.ts` prueba `refusedOf`: funciones
  de adentro que `model.ts` no ofrece.
- `products-kit.tsx:106-121` busca por clases de la vista (`.catalog-row`, `.catalog-row-name`,
  `.product-price b`, `.product-quick-price`, `.catalog-list`): cambiar el CSS rompe las pruebas del
  modelo.
- Varias pruebas tocan el modelo en vez de la pantalla (`act(() => model().product.setUnit('un.'))`,
  `model().chooseBrand('Fischer')` en `products.test.tsx:249` y `products-phone.test.tsx:92-96`).
- `src/server/modules/catalog/product.test.ts:53-55` borra filas de `price_lists.items` con SQL para armar
  el caso, en vez de llegar a él por la API.

### 9. La caja de la marca: ↓ elige la primera sugerencia en vez de recorrerlas — Mejora

- **Dónde:** `Brand.tsx:336-349` (las opciones van siempre con `aria-selected={false}`) y
  `packages/keyboard/src/navigation/boxes.ts:103-117` (sin ninguna elegida, ↓ toca la primera).
- **Qué dice:** el comentario de `Brand.tsx:1-2`, «en una lista que se recorre con ↑ ↓ sin salir de la
  caja»; el diseño § 5, «la caja de la marca con sus sugerencias (combobox)».
- **Qué hace:** ↓ toca la primera, que la elige y cierra la lista. Para elegir otra hay que escribir más o
  llegar con Tab. El comentario no es cierto.
- **Qué propongo:** que la lista de marcas lleve una opción resaltada (del modelo) que ↑ ↓ mueven, y Enter
  elige; o corregir el comentario y decirlo en el diseño.

### 10. Dos márgenes seguidos antes de que conteste el primero — Mejora

- **Dónde:** `product/use-product.ts:138-145`.
- **Qué hace:** el segundo cambio manda como `before` el margen del primero, que todavía no se guardó
  (sale de lo que se muestra en el momento). Si el servidor atiende el segundo antes, contesta
  `product-changed` y la ficha dice «Lo cambió otra persona recién», que no es cierto; y el primero, al
  terminar, borra el precio en el momento del segundo (`setPending(undefined)`). Con Alt + 1 a 5 es fácil
  apretar dos.
- **Qué propongo:** no mandar otro cambio del mismo dato mientras uno está en camino (o encolarlo).

### 11. Lo que llega del espejo de la primera página no se valida — Mejora

- **Dónde:** `src/app/modules/catalog/schemas.ts:14-19`.
- **Qué dice el diseño:** § 8, «lo que llega del otro dispositivo, con los esquemas del espejo, que usan
  los mismos topes».
- **Qué hace:** la página solo pide que `products` sea un arreglo. Un renglón con `sale: "x"` hace fallar
  `BigInt` al dibujar (`products/lines.ts:24`) y la pantalla cae en «Algo salió mal». Lo manda el otro
  dispositivo de la misma persona, así que el riesgo es chico; lo dejo para la revisión de seguridad.

### 12. Perder «Ver costos» no descarta lo que había — Mejora

- **Dónde:** `use-products.ts:61-83` y `product/use-product.ts:57-77`.
- **Qué dice el diseño:** § 3, «se descarta lo que había (la lista, lo cambiado, la ficha y lo último que
  se vio) y se pide de nuevo».
- **Qué hace:** se deja de mostrar enseguida y se pide de nuevo, pero la primera página
  (`useMirroredQuery` no la borra al cambiar la búsqueda) y la ficha (con proveedor, base y márgenes
  rápidos) siguen en memoria hasta que llega la nueva. `lines.quick` se sigue armando con los precios; no
  se ve porque la vista esconde el margen sin costos. Lo cambiado y lo último que se vio sí se descartan
  (cambia la clave y la persona).
- **Qué propongo:** o vaciarlas al cambiar el permiso, o escribir en el diseño que se dejan de mostrar y
  se reemplazan.

### 13. Sin conexión, los márgenes desaparecen y la unidad y el IVA se apagan — Mejora

- **Dónde:** `Margin.tsx:298-299` (`canMargin` esconde los rápidos y «Otro margen») y `Product.tsx:129`
  (`disabled={!product.canData}`).
- **Qué dicen:** R6.2, «se ve en gris lo último que se vio […] y no se puede cambiar nada»; la pantalla 2,
  «sin el permiso, el dato se ve y no se puede tocar».
- **Qué hace:** sin conexión los márgenes rápidos y la caja desaparecen, y la unidad y el IVA quedan a la
  vista apagados. Dos criterios para lo mismo. El modelo podría distinguir «no tiene el permiso» (no se
  ve) de «sin conexión» (se ve apagado).

### 14. «Deshacer» dura menos de 5 s si se cambia otro dato — Mejora

- **Dónde:** `platform/view/notify.ts` (un aviso a la vez para toda la aplicación), que usa `saveChoice`.
- **Qué dicen:** R1.4, «con "Deshacer" durante 5 segundos»; el diseño § 3, «hay uno solo **por dato**, el
  último».
- **Qué hace:** cambiar el IVA saca el «Deshacer» de la unidad aunque no pasaron 5 s. El comentario de
  `save-choice.ts:3-4` lo dice bien («un cambio nuevo saca el "Deshacer" del anterior»); el diseño no.
  Decidir cuál vale y escribirlo.

### 15. Rendimiento que el diseño promete y nada mide — Mejora

- **Las marcas** (§ 7: «menos de 5 ms con 200.000 productos, medido en `pnpm perf`»): no hay prueba en
  `catalog.perf.ts`. Medido aparte, la primera vez después de que cambia una marca (cualquier lista con una
  marca nueva) tarda 71 a 79 ms, porque `brandsOf` vuelve a pasar todas las marcas por `searchKey`; las
  siguientes, menos de 0,1 ms.
- **Los datos del celular** (una página de unos 16 KB, la ficha de menos de 2 KB, las marcas de menos de
  1 KB): ninguna prueba los mide; no lo pude comprobar.
- La prueba que cuenta las consultas sí existe y pasa (`queries.test.ts`: la lista 1, con «Dados de baja»
  2; las marcas 0, o 1 con «Dados de baja»; la ficha 1, o 2 con «Ver costos»).

### 16. Comentarios de cabecera que quedaron atrás — Mejora

- `src/app/platform/view/private.ts:1-3`: «todo lo que muestra un nombre, un correo o un dato personal»;
  ahora también marca importes de costos y márgenes (00 · R9.4). Lo mismo el de
  `frame/notices/crash/crash.ts:37` («Lo privado (un nombre, un correo)»).
- `src/app/views/basic/catalog/Brand.tsx:1-2`: ver el punto 9.
- `src/server/modules/catalog/data/pages.ts:1-3`: no dice que también cuenta los dados de baja y busca sus
  marcas (`discontinuedCount`, `discontinuedBrands`).
- `src/app/modules/catalog/pages.ts:3` y `src/app/modules/price-lists/index.ts:3` pasan los 100 caracteres
  del resto de los comentarios; `src/app/platform/view/page.ts:2-4` quedó cortado a mitad de renglón; y
  `src/app/modules/manual/useManual.ts:5` ganó un renglón en blanco entre el comentario y los `import`.
- **Carpetas:** `src/app/views/basic/catalog/` tiene dos conceptos que el modelo ya separa en `products/`
  y `product/`: `Products.tsx`, `Products.css` y `Brand.tsx` por un lado; `Product.tsx`, `Product.css` y
  `Margin.tsx` por el otro. `products-phone.test.tsx` tiene un `describe` «los bordes de la ficha» que es
  de `product/`.

### 17. Reglas inventadas — Mejora

- **«Sacar el margen»** (`Margin.tsx:277-286`): ni R2.1, ni R2.7, ni la pantalla 2 dicen que se pueda
  dejar un producto sin margen desde la ficha; solo el diseño (§ 5, «otro a mano y sacarlo»). El servidor
  lo acepta desde a1. Preguntarle a Carlos y, si queda, escribirlo en la pantalla 2.
- **«Dado de baja: una lista lo dejó de traer»** (`texts.ts:60`, `product/lines.ts:29`): un texto para la
  baja por una lista sin fecha, que el servidor nunca manda (la fecha sale de la lista o de cuando se
  aplicó, que una lista aplicada siempre tiene). O se saca, o se dice cuándo pasa.
- **El tope de 6 letras de «Otro margen»** (`use-product.ts:97`): no dice de dónde sale ni está en
  `settings.ts` (constitución, XII: «los tiempos y los topes, con nombre y en un solo lugar»).

### 18. Simpleza y nombres — Mejora

- `texts.back` («Productos») es el nombre del botón de volver y además el `aria-label` de la lista y de su
  sección (`Products.tsx:84` y `166`): el nombre no dice lo que es.
- `useAsked` (`use-products.ts:61-68`) arma la clave con `JSON.stringify` y la vuelve a leer con
  `JSON.parse`; `useSettled` sobre el objeto y una clave aparte se lee mejor.
- `use-products.ts:134-150`: `...{ … }` para agrupar campos de un objeto literal no agrega nada.
- El atajo `retry` (`shortcuts/products.ts:16`) devuelve lo que devuelve `invalidate` (`undefined`), no
  `true`; y no reintenta la ficha que no llegó, que tiene su propio «Reintentar».

### 19. Documentación que quedó atrás — Mejora

- **El diseño, § 2:** «`Product.discontinued` pasa a decir desde cuándo: `{ since?, cause }`». El contrato
  agrega un campo aparte, `gone`, y `discontinued` sigue siendo `boolean`.
- **El diseño, § 3:** la tabla de archivos no nombra `products/use-pages.ts` (las páginas, lo cambiado) ni
  `product/changes.ts` (los tres cambios y qué se dice si no se guardan).
- **El diseño, § 1:** el espejo reemplaza la dirección (punto 2), y § 3, un «Deshacer» por dato (punto 14).
- **El diseño, § 7:** la meta de las marcas «medida en `pnpm perf`» (punto 15).
- **`docs/` no dice** cómo se arma `after` («posición:identificador», solo en el contrato) ni que con algo
  escrito la posición que se recupera no es por orden (punto 6).
- Los cambios al diseño aprobado de `5b6519b` (`stepsLines` no pasa a `src/shared/pricing/`,
  Administración no usa `saveChoice`) los hizo quien programó: no encontré que Carlos los haya visto.

---

## Por punto del encargo

1. **Escenarios:** puntos 1, 2, 3, 5 y 7.
2. **Comentarios de cabecera y carpetas:** punto 16.
3. **Pruebas que miran por dentro:** punto 8.
4. **El diseño:** puntos 2, 6, 12, 14, 15 y 19. Las consultas por pedido, bien (punto 15).
5. **Seguridad:** puntos 4, 6, 11 y 12. Lo demás de § 8 está hecho (abajo).
6. **Reglas inventadas:** punto 17.
7. **Simpleza y repetición:** punto 18; `pnpm repeated`, 0 clones.
8. **Documentación que quedó atrás:** punto 19.
9. **Pantallas:** no hay maqueta elegida (paso 2 en pausa). Contra `screens.md` y las capturas: puntos 5 y
   13. Lo demás se ve como dice (abajo).
10. **La vista sin lógica:** su sección, abajo.
11. **Lo que se podría extraer:** su sección, al final.

## Lo que miré y está bien

- **Escenarios:** E29 (un solo pedido después de la última letra), E30 (de a una hasta el tope, después
  «Ver más», sin pedir dos a la vez, reintenta la que falló), E36 y E38 (con la marca, el singular), E37
  (Mayús + 2 no, Alt + 2 sí), E09 (validado antes de mandar), E17 (ni margen ni proveedor sin «Ver
  costos»), y los textos de cada respuesta de un cambio (`409`, `403`, `404`, `429`, otro). En el
  servidor, E31 (sigue desde el último aunque la búsqueda se olvidó), E32 (márgenes rápidos solo con
  «Cambiar márgenes»), E33 (por lista o por proveedor, solo con «Ver costos», salvo el día del punto 1) y
  E38.
- **El diseño:** las pestañas y sus direcciones (`/catalog`, `/catalog/suppliers`, el producto validado
  como UUID antes de pedir nada); la lista siempre montada y escondida en lo angosto; la ficha en dos
  tiempos (↓ apretada pide una sola); el precio en el momento con `salePrice` y de vuelta si no se guarda;
  lo cambiado en su lugar hasta la próxima búsqueda; las marcas con búsqueda binaria y armadas de nuevo
  solo si cambió alguna; «Así se calcula» abierto en lo ancho y plegado en lo angosto, sin espejo;
  `price-lists` ofrece por su `index.ts` solo lo que el catálogo usa.
- **Seguridad (§ 8):** el servidor no manda margen, costo, proveedor, cuenta ni baja sin «Ver costos», ni
  márgenes rápidos sin «Cambiar márgenes» (`views.ts`, también en el cambio y el choque); lo buscado y la
  marca con el tope de 80 antes de mandar y validados por el servidor (`brandsQuery` estricto, `%` y `_`
  escapados en el `like`); `after` validado (posición de hasta 7 cifras y UUID); lo espejado de lo buscado
  y los filtros con los topes del contrato; nada del catálogo en el dispositivo; el aviso de «Algo salió
  mal» se borra al cerrarse la sesión (`shell/app.ts:121-125`, con su prueba en `App.test.tsx`).
- **Pantallas:** en la computadora, la lista con la ficha al lado; en el celular, la lista o la ficha, sin
  desplazarse al costado; la descripción larga se parte (`overflow-wrap: anywhere`); los números de arriba;
  «sin precio» y «sin costo» con su color; el IVA «puesto a mano».

## La vista sin lógica

Lo que el módulo agregó o cambió en `src/app/views/`:

- `catalog/Slot.tsx:226`: `(['products', 'lists'] as const).map(...)`: la lista de pestañas y su orden
  la define la vista. El modelo debería dar `tabs: { id, name, open }[]` (hoy da `tabNames` y `tabOf`).
  En el mismo archivo, el texto de sin conexión (`Slot.tsx:192`) y el `aria-label="Catálogo"` están
  escritos en la vista y no en `catalogTexts`.
- `catalog/Margin.tsx:277`: `product.shown?.margin !== null` decide si se ofrece «Sacar el margen»,
  leyendo el dato crudo. El modelo debería dar `product.canRemoveMargin`.
- `catalog/Margin.tsx:232`: ``keys[`quick${index + 1}`]`` arma el nombre del atajo con la posición. El
  modelo podría dar cada margen rápido con su atajo (`option.shortcut`).
- `catalog/Product.tsx:163`: `[lines.brand, `${texts.code} ${lines.code}`, lines.barcode].filter(Boolean)
  .join(' · ')` arma el renglón de la marca y los códigos. Lo debería dar `lines.identity` (y el otro
  dispositivo lo diría igual).
- `catalog/Products.tsx:102`: `` row.brand && ` · ${row.brand}` `` arma «código · marca». Lo mismo:
  `row.more`.
- `catalog/Product.tsx:154` y `175`: `{ ...texts, loadFailed: texts.productFailed }` elige qué texto va
  en el error de la ficha. El modelo podría dar `product.failedText`.
- `catalog/Brand.tsx:325`: `view.brandText !== ''` decide si se ve la ×. `view.canClearBrand`.
- `catalog/Products.tsx:95`: `index === view.rows.length - 1` decide cuál es el último renglón; el diseño
  (§ 5) lo da por bueno como lo único que decide la vista.
- `catalog/Products.tsx`, `Product.tsx`, `Margin.tsx` y `Brand.tsx` importan solo de
  `modules/catalog/model.ts` y de `platform/view/`; nada de `@ferrebress/shared` salvo tipos.
- `price-lists/supplier/Items.tsx`, `SupplierScreen.tsx`, `ui/parts/parts.css` y `ui/search/Search.tsx`:
  solo la clase `lists-link` y pasar `aria-controls`.

## Lo que se podría extraer a una librería

- **↑ ↓ en un buscador con su lista, y «/» desde una caja de números** (`comboboxArrow` y `numbersOnly` en
  `packages/keyboard/src/navigation/boxes.ts`): ya está en el paquete del teclado y no sabe nada del
  negocio; sirve a cualquier aplicación con buscadores. Lo ata solo el comentario («como la de un
  margen»). Grupo: **marco** (el teclado). Cambio chico: que la excepción de «/» sea una marca propia
  (`data-slash-through`) en vez de depender de `inputMode="numeric"`, que una caja de números podría no
  querer.
- **Esperar a que un valor se asiente** (`src/app/platform/settled.ts`): genérico, sin nada de
  Ferrebress; ya lo usan el manual y el catálogo. **Base de la aplicación**. Nada que cambiar.
- **Avisar que se ve el último renglón** (`useSeen`, `src/app/platform/view/page.ts`): genérico.
  **Base de la aplicación** (la parte de la vista). Cambio chico: sacarlo a su archivo; `page.ts` junta
  cinco cosas distintas que solo comparten tocar `document`.
- **Guardar al elegir con «Deshacer»** (`src/app/platform/view/save-choice.ts`): genérico (el valor
  visto y el nuevo, el aviso, el camino al revés). Lo atan el ícono `'check'` escrito adentro y que usa
  el `notify` de la aplicación. **Base de la aplicación**. Cambio chico: recibir cómo avisar.
- **Borrar lo guardado de «Algo salió mal» al cerrarse la sesión** (`src/app/shell/app.ts:121-125`):
  es una línea que conecta dos piezas de la aplicación; no hay nada que extraer.
- **Las marcas por prefijo con búsqueda binaria, y seguir una lista desde un elemento que ya no está**
  (`brandsStarting` y `positionAfter` en `src/shared/search/index.ts`): servirían a cualquier índice en
  memoria. Lo atan el campo fijo `brand` y `searchKey`. Grupo nuevo, **búsqueda**, junto con el resto del
  índice. Cambio chico: `facets` genéricos, como dijo la revisión de a1, y arreglar antes el punto 6.
- **Una página que sigue desde «posición:identificador» aunque el servidor olvidó la búsqueda**
  (`positionOf` y `foundPage` en `src/server/modules/catalog/routes/products.ts`): sirve a cualquier lista
  paginada sobre un resultado en memoria. Lo atan `ProductsQuery`, `catalogSettings` y la respuesta del
  catálogo en la misma función. **Base del servidor**. Cambio chico: separar codificar y leer el cursor en
  su archivo.
- **El botón que se ve como un enlace** (`.lists-link` en `src/app/views/basic/ui/parts/parts.css`):
  pieza visual común. Lo ata el nombre, que viene de las listas de precios. **Piezas visuales**. Cambio
  chico: llamarlo `.link`.
- **Las capturas de la lista y la ficha** (`tests/screens/catalog.spec.ts`): son del negocio; lo
  reutilizable (cómo se entra con una sesión de mentira) ya está en `tests/screens/person.ts`.

Hoy no conviene extraer nada: cada pieza nueva tiene uno o dos usuarios, `positionAfter` tiene que
cambiar (punto 6) y el índice va a cambiar con 15b; lo único listo para irse sin tocarlo es lo del
teclado, que ya vive en su paquete.
