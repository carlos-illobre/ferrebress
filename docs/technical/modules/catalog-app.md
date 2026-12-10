# Diseño técnico · 07 · Catálogo (`catalog`), parte a2: las pantallas

Lo que piden las [pantallas](../../chapters/07-catalog/screens.md) y los escenarios E21, E22 y E29 a
E38 de las [reglas](../../chapters/07-catalog/rules.md), sobre el servidor de a1
([diseño de a1](catalog.md)). Sigue la separación de ADR-019: la lógica en
`src/app/modules/catalog/`, lo que se ve en `src/app/views/basic/catalog/`, y las vistas no deciden
nada. Corregido con la [revisión del diseño](catalog-app-design-review.md) y la
[de seguridad](catalog-app-security-review.md).

## 1. La idea técnica

- **Catálogo tiene dos partes, Productos y Listas,** en pestañas (`tablist`), cada una con su
  dirección: `/catalog` es Productos (lo que abre Catálogo) y `/catalog/suppliers` es Listas (08 ·
  pantalla 1). Las de un proveedor y de ver qué cambia siguen donde están (`/catalog/suppliers/:id`,
  `/catalog/lists/:id`) y no llevan las pestañas. `catalog/pages.ts` reconoce `/catalog` y
  `/catalog/products/:id`, y le deja el resto a `price-lists`.
- **El producto elegido va en la dirección:** `/catalog/products/:id`, con el identificador validado
  como UUID antes de pedir nada. El espejo la lleva al otro dispositivo (R6.1, E21), también al
  cerrarla: «atrás» en el celular deja a la computadora en «Elegí un producto».
  - Elegir un producto **desde la lista en el celular** agrega una entrada al historial (`push`), así
    «atrás» vuelve a la lista. **Cambiar de producto con ↑ ↓ o desde el espejo** la reemplaza
    (`replace`): «atrás» no recorre los productos de a uno.
- **Una sola pantalla para la lista y la ficha:** un solo componente para `/catalog` y
  `/catalog/products/:id` que deja la lista **siempre montada**; en lo angosto (el criterio de ancho de
  siempre, `useNarrow`), la oculta por CSS mientras se ve la ficha. Así lo buscado, las páginas y el
  lugar quedan al volver. Se anuncia como una sola pantalla para los atajos (`catalog-products`), con
  un modelo que junta la lista y la ficha.
- **Lo buscado y los filtros son valores con nombre espejados** (`useMirrored`): `catalog.q`,
  `catalog.brand` y `catalog.show`, con los topes del contrato (80 letras, 8 palabras; `show`, uno de
  dos). Se espejan enseguida; el pedido sale 150 ms después de la última letra (la misma espera que la
  búsqueda del manual, con `useSettled` de la plataforma), y una respuesta vieja no pisa a una nueva
  (`useLatest`).
- **Las páginas:**
  - la primera, con `useMirroredQuery` en modo `forward` (la misma para los dos dispositivos: son de
    la misma persona y tienen los mismos permisos);
  - las siguientes, en estado local de cada dispositivo, cada una con la búsqueda que la pidió (se
    descarta si ya no es la de ahora), sin repetir productos (por `id`). No viajan por el espejo: así
    el espejo no se pasa de su tope de 64 KB, y el otro dispositivo las pide si llega al final;
  - la página siguiente sale sola al ver el último renglón, de a una, hasta 500 renglones; después, un
    botón «Ver más» (cada 500). Así una lista que se ve entera no pide páginas sin fin. Lo que se
    observa es una marca fija después del último renglón, que no se vuelve a armar en cada dibujo.
    Una página que no llegó no se vuelve a pedir sola: dice «No se pudieron traer más productos.»
    con «Reintentar». Sin conexión, no se pide.
- **Lo cambiado se queda en su lugar** (E31): un mapa local `id → renglón` con cada producto cambiado
  desde la ficha (o que la ficha trajo más nuevo), que se aplica al mostrar la lista, hasta la próxima
  búsqueda o filtro. No viaja entero por el espejo: el otro dispositivo ve el cambio en su ficha.
- **El precio nuevo, enseguida** (R2.7, menos de 100 ms): al elegir un margen, el precio y «Así se
  calcula» se calculan en el momento con `salePrice`, el costo y el paso que ya tiene la ficha; la
  respuesta del servidor los confirma, y si el cambio no se guarda vuelven a como estaban.
- **La ficha, en dos tiempos:** apenas se elige un producto, muestra lo que ya trae su renglón
  (descripción, marca, códigos, precio, unidad, IVA, margen); el resto (el proveedor, la lista, «Así se
  calcula», los márgenes rápidos, la baja) se pide cuando el elegido se queda quieto 150 ms. Con ↓
  apretada no se piden fichas una tras otra.
- **Las cuentas de la pantalla salen del código común:** el precio con `priceText`, la cuenta del costo
  con `stepsLines` (la misma de ver qué cambia, que `price-lists` ofrece por su `index.ts`) y la del
  precio con `salePrice`; los márgenes rápidos con su precio, con `salePrice` y el
  paso de ahora (E32).

## 2. Lo que cambia en el servidor

| Qué | Para qué | Consultas |
|---|---|---|
| `Product.gone` dice por qué y desde cuándo está dado de baja: `{ since?: string; cause: 'list' \| 'supplier' }`, solo con «Ver costos»; `discontinued` sigue diciendo si lo está. Sin «Ver costos», el renglón dice `discontinued: true` y la ficha, solo «Dado de baja» (E33) | «Dado de baja desde la lista del…», o «su proveedor se dio de baja» | 0 más: sale de la misma lectura que `costSourceOf` |
| `costSourceOf` pasa a leer el artículo del producto haya venido o no en la última lista: el proveedor, la cuenta y, si se dio de baja, por qué y desde qué lista (su fecha o, si no tiene, la de cuando se aplicó) | Una lectura para todo lo de «Ver costos» | La ficha queda en 1, o 2 con «Ver costos» |
| `Product.quickMargins` y `Product.stepCents`, con «Cambiar márgenes» | Los botones del margen con su precio (E32) | 0: de la memoria de Administración |
| La respuesta de un cambio y del `409` suman `stepCents` | Que los márgenes rápidos salgan con el paso de ahora | 0 |
| `GET /api/catalog/brands?q=&show=` | Las marcas que empiezan con lo escrito, como `searchKey`, como mucho 20, en orden. Las de los activos salen de un arreglo ordenado del índice, con búsqueda binaria, que se arma de nuevo solo si cambió alguna marca; con `show=discontinued`, de la base, por `brand_key` de los dados de baja | 0; 1 con «Dados de baja» |
| `GET /api/catalog/products?show=discontinued` suma `discontinuedTotal` | «12 dados de baja» arriba (E38), con la marca si hay | 1 más |
| `after` lleva la posición **y el `id` del último renglón** (`posición:identificador`). Con algo escrito, la lista no va en orden alfabético: si el servidor olvidó la búsqueda, sigue desde el mismo producto si está cerca de donde estaba, y si no, desde la misma posición | Si el servidor ya olvidó la búsqueda (pasó el minuto), sigue desde ese producto en la nueva, y si ya no está, desde su clave de orden: con «Sin precio», ponerle margen a varios no hace saltear productos | 0: sobre el resultado en memoria |

El contrato (`src/shared/contracts/catalog.ts`) suma los campos, `brandsQuery` (`q`, hasta 80 letras;
`show`) y la forma nueva de `after`.

## 3. La aplicación, `src/app/modules/catalog/`

| Archivo | Qué hace |
|---|---|
| `api.ts`, `schemas.ts` | Las llamadas y la forma de lo que se espeja. La lista se pide con una sola función (lo buscado, los filtros, `after` → la página): en 15b se cambia por el índice local sin tocar el modelo |
| `settings.ts` | La espera de 150 ms, los 500 renglones antes de «Ver más», los 5 s de «Deshacer», las 6 letras de «Otro margen» |
| `pages.ts` | Qué parte de Catálogo está abierta y qué producto, desde la dirección; abrir cada una; las pestañas, en su orden, con sus nombres y la abierta |
| `products/use-products.ts` | El modelo de la pantalla: lo buscado, los filtros, las páginas, lo cambiado, el elegido, y la ficha (de `product/`) |
| `products/use-sheet.ts` | La ficha del elegido y lo cambiado que se comparte entre los dos dispositivos: `catalog.changed`, el último renglón que devolvió el servidor por un cambio de la ficha (el margen, la unidad, el IVA, el código, la foto). El otro lo pone al día en su lista y, si lo tiene abierto, en su ficha, solo si es más nuevo que el que ve (su `version`): el espejo repite el último al reconectarse |
| `products/use-pages.ts` | Las páginas: la primera espejada, las siguientes de cada dispositivo, la que no llegó con «Reintentar» y lo cambiado desde la ficha |
| `products/lines.ts` | Lo que dice cada renglón y arriba, sin tecnología |
| `products/brands.ts` | Las sugerencias de marcas mientras se escribe, con la misma espera, sin espejo (son del que escribe) |
| `product/use-product.ts` | La ficha: el producto en dos tiempos, el margen en el momento y qué se puede tocar |
| `product/changes.ts` | Los tres cambios (margen, unidad e IVA) y lo que se dice si no se guardan |
| `product/lines.ts` | Lo que muestra la ficha: el precio o por qué no tiene, los márgenes rápidos con su precio, «Así se calcula», la unidad y el IVA con sus opciones, la baja |
| `shortcuts/` | Los atajos de `catalog-products` |
| `texts.ts` | Los textos: el corto a la vista y el largo en su ayuda «?», iguales en la computadora y en el celular (Zócalo 00 · R3.2) |
| `model.ts` | Lo que usan las vistas (ADR-019) |

- **Arriba:** «30 productos · 4 sin precio» son los de todo el catálogo, o de la marca elegida, aunque
  haya algo escrito; con «Dados de baja», «12 dados de baja» (E38). Lo cambiado desde la ficha no los
  descuenta hasta la próxima búsqueda. **Vacía:** «catálogo vacío» es sin productos y sin marca
  elegida; lo demás es «sin resultados», con «Sacar los filtros».
- **Un cambio** manda el valor que se vio y el nuevo, con la pieza común de guardar al elegir (§ 6,
  tarea 2). Con lo que contesta:
  - `200`: la ficha junta el renglón que llega con lo que ya tenía y vuelve a calcular la cuenta; el
    aviso con «Deshacer» durante 5 s manda otro cambio con `before` igual al nuevo; el del IVA, con
    `manual` como estaba (R1.4). El aviso es uno solo para toda la aplicación: un cambio nuevo, del
    mismo dato o de otro, saca el «Deshacer» anterior, aunque no hayan pasado los 5 s. Un margen en
    camino apaga los demás hasta que contesta: si no, el segundo mandaría como `before` el primero,
    que todavía no se guardó, y el servidor diría «Lo cambió otra persona recién»;
  - `409 product-changed`: el producto de ahora y «Lo cambió otra persona recién: ahora dice <valor>»
    (R1.5, E04);
  - `409 list-applying`: «Se está aplicando una lista de este proveedor: probá en un momento»;
  - `403`: qué permiso falta (R4.2); `404`: «Este producto ya no está» y la ficha se cierra (en la
    computadora, «Elegí un producto»; en el celular, la lista); `429`: «Muchos pedidos seguidos: esperá un momento»; otro error: «No se pudo guardar.
    Probá de nuevo.».
- **Si la ficha entera no llega,** lo dice con «Reintentar», también cuando ya se ve lo del renglón:
  así no parece que el producto no tiene proveedor ni cuenta.
- **Lo que ve cada uno:** el servidor no manda lo que no se ve (R4.1). El modelo, además, muestra el
  margen, el costo, el proveedor y «Así se calcula» solo si la persona tiene «Ver costos» **ahora**:
  si se lo quitan con la pantalla abierta, desaparecen en el momento, se descarta lo cambiado, la
  ficha (que guarda con qué «Ver costos» se pidió) y lo último que se vio, y se pide de nuevo. La
  primera página queda en memoria hasta que llega la nueva, sin mostrar lo de costos. Sin «Cambiar
  márgenes», los márgenes rápidos y «Otro margen» no están; sin «Cambiar los datos de un producto»,
  el dato se ve y no se toca; sin conexión, todo se ve apagado y nada se toca.
- **Lo último que se vio** vive en la memoria de la pestaña (`useLastSeen`, por persona), para que al
  abrir Catálogo sin conexión se vea en gris con su hora (E22). **Nada del catálogo se guarda en el
  dispositivo** (ni `localStorage` ni IndexedDB).
- **«Así se calcula» plegado o abierto** es del dispositivo, por el mismo criterio de ancho: abierto en
  lo ancho y plegado en lo angosto; no se espeja.
- **Lo que cambia en `price-lists`:** `pageOf` reconoce `/catalog/suppliers` para Listas, y
  `openSuppliers` navega ahí (en `review.ts`, `actions.ts` y `supplier.ts`); `openSupplier` y
  `openReview` salen por su `index.ts`, que es lo único que `catalog` puede importar de otro módulo,
  igual que `stepsLines`.

## 4. El teclado

- **↑ ↓ con el cursor en la búsqueda:** una regla nueva de la navegación (código común,
  `packages/keyboard`, tarea 1): una caja con `aria-controls` hacia una lista `listbox` (un
  «combobox»). ↑ ↓ mueven la opción elegida (`aria-selected`) sin sacar el cursor de la caja, y la
  opción avisa que se eligió, como un clic: así el modelo se entera del elegido. Sirve para cualquier
  buscador con lista. Sin ninguno elegido, ↓ elige el primero (E35).
- **«/» y Esc:** con las marcas de siempre de la navegación (`data-slash` en la búsqueda, `data-clear`
  para vaciarla). La caja del margen solo acepta números, así que «/» también se toma desde ella (E34).
- **Los atajos de `catalog-products`:** Alt + 1 a 5 (el margen rápido de esa tecla; con Alt, que no se
  escribe, E37), Alt + M (la caja del margen; Enter guarda y Esc, un botón `data-close`, vuelve a la
  búsqueda), Alt + U y Alt + I (las opciones de la unidad y del IVA), Alt + R («Reintentar» sin
  conexión) y F1 («Así se calcula»). F1 se queda con la tecla en esta pantalla aunque no haya nada que
  plegar, así no abre la ayuda del navegador.

## 5. Las vistas, `src/app/views/basic/catalog/`

| Archivo | Qué muestra |
|---|---|
| `Slot.tsx` | Las pestañas Productos · Listas y la parte abierta; cada una se baja recién al abrirla |
| `Products.tsx` | La búsqueda (combobox), los filtros, los números de arriba, la lista y, al lado o en lugar de la lista, la ficha |
| `Product.tsx` | La ficha, en partes: los datos, el precio, el proveedor y la lista, «Así se calcula», la unidad y el IVA |
| `Margin.tsx` | El margen: los rápidos con su precio, otro a mano y sacarlo |
| `Brand.tsx` | La caja de la marca con sus sugerencias (combobox) |

- Las piezas de siempre: el aviso de sin conexión, los botones y las opciones (`views/basic/ui/`).
- Lo único que decide la vista es cuándo se ve el último renglón (`useSeen`), y se lo avisa al modelo.
- La captura de «Algo salió mal» tapa los importes que piden «Ver costos» (00 · R9.4): la vista marca
  esos lugares (`data-private`), como marca hoy los datos personales.

## 6. Conexiones y lo que cambia en otros lugares

- **Solo `request`.** La lista se pide al buscar o al filtrar; la ficha, al quedarse quieto en un
  producto; las marcas, al escribir en su caja. Nada llega sin pedirlo y no hay pedidos automáticos
  nuevos (constitución, III). Sin conexión, nada se pide.
- **«Algo salió mal» (00 · R9.4):** la captura y los pasos tapan los importes marcados, y el aviso
  guardado se borra también cuando vence la sesión, no solo con «Salir». Vale para toda la aplicación,
  también las pantallas de 08.
- **La pieza común de guardar al elegir** (`platform/view/save-choice.ts`): manda el valor que se vio y
  el nuevo, ofrece «Deshacer» y deja que quien la usa diga por qué no se guardó. La usan Listas
  (`supplier/fields.ts`) y el catálogo. Administración sigue con lo suyo (`saving.ts`): sus ajustes se
  validan antes de mandar, el redondeo pide confirmar y no lleva «Deshacer».

## 7. Metas de performance

**Valen las metas de [la revisión de performance](../performance-review.md), «Las metas de cada pantalla», tabla «Catálogo»:** donde este diseño dice otra cosa, vale esa. Los documentos y las planillas se arman en el proceso de los documentos (`platform/workers/`), y lo largo de fondo corre en tandas de 20 ms (`platform/yielding.ts`).

| Qué | Meta |
|---|---|
| La lista después de la última letra | 150 ms de espera más el pedido: menos de 300 ms en el local |
| La ficha | Lo del renglón, enseguida; el resto, 150 ms quieto más el pedido |
| El precio nuevo al elegir un margen | Menos de 100 ms, sin esperar al servidor (R2.7) |
| Consultas | La lista, 1 (con «Dados de baja», 2); la ficha, 1, o 2 con «Ver costos»; las marcas, 0, o 1 con «Dados de baja»; un cambio, 4 más abrir y confirmar, y 1 de la cola del índice |
| Datos del celular | Una página de 50, unos 16 KB (de 3 a 5 KB comprimida); la ficha, menos de 2 KB; las marcas, menos de 1 KB. Por el espejo, solo lo buscado, los filtros y la dirección |
| Las marcas en el servidor | Menos de 5 ms; la primera después de que cambia una marca vuelve a armar la lista ordenada, en menos de 200 ms. Medido en `pnpm perf`, con una marca distinta cada cinco productos |

## 8. Seguridad

- **Lo que no se ve no viene del servidor** (a1, `views.ts`), y la aplicación lo deja de mostrar en el
  momento en que se pierde «Ver costos» (§ 3).
- **Lo que entra:** el identificador de la dirección, validado como UUID; lo buscado y la marca, con los
  topes del contrato antes de mandar y validados por el servidor; lo que llega del otro dispositivo,
  con los esquemas del espejo, que usan los mismos topes.
- **Abuso:** la ficha se pide quieto 150 ms; las páginas, de a una y hasta 500 renglones sin tocar
  nada; las marcas, con la misma espera. Los límites de a1 (buscar 120 y leer 120 por minuto por
  persona) no se alcanzan usando la pantalla.
- **En el dispositivo:** nada del catálogo; el aviso de «Algo salió mal», sin lo que pide «Ver
  costos» (los importes, el margen y el proveedor van marcados, también lo que la ficha dice de ellos
  y lo escrito en «Otro margen»), y borrado al terminar la sesión, también si venció con la
  aplicación cerrada.
- **La sesión que se cierra** con la pantalla abierta deja la entrada encima (Zócalo 01 · R3.4): lo que pide
  «Ver costos» deja de mostrarse en ese momento (`useMay`, de `sign-in`), en el catálogo y en las
  listas.
- **La página siguiente** sigue desde el último que se vio buscándolo cerca de donde estaba (dos
  páginas antes y después) y, sin nada escrito, con una búsqueda binaria por su clave: un `after`
  armado a mano nunca hace recorrer lo encontrado entero.
- **Secretos:** ninguno. **Auditoría:** nada nuevo; los cambios ya se anotan en a1.

## 9. Escenarios y pruebas

| Escenario | Dónde se prueba |
|---|---|
| E21 | El espejo: lo buscado, los filtros, el producto elegido y cerrarlo, en el otro dispositivo; «atrás» en el celular deja la lista donde estaba |
| E22 | Sin conexión: en gris, con su hora, con «Reintentar», sin poder cambiar el margen; también al abrir Catálogo ya sin conexión |
| E29 | Escribir letra por letra: un solo pedido después de la espera |
| E30 | Llegar al final: la página siguiente, una vez; a los 500, «Ver más» |
| E31 | «Sin precio», márgenes a varios con el reloj adelantado más de un minuto: no se saltea ninguno |
| E32 | Los márgenes rápidos con su precio |
| E33 | La baja, con y sin «Ver costos», por una lista y por su proveedor |
| E34, E35 | «/», Esc, «Elegí un producto» y ↓ |
| E36, E38 | «Dados de baja» saca «Sin precio», deja la marca y dice cuántos hay |
| E37 | La comilla no cambia el margen; Alt + 2, sí |
| E02, E04, E09, E17, E23 | Lo que se ve de cada uno en la ficha |
| Seguridad | Quitar «Ver costos» con la pantalla abierta; un identificador que no es UUID en la dirección; lo buscado y la marca con signos raros y largos; lo que llega por el espejo pasado de los topes; ↓ apretada no pide una ficha por tecla; la captura sin importes |

- **Las pruebas** son del modelo y de la pantalla con el servidor de mentira, en
  `src/app/modules/catalog/` (con su conductor, `views/basic/catalog/products-kit.tsx`), las de las
  pestañas en `views/basic/catalog/slot.test.tsx`, y las capturas en `tests/screens/` (la lista con la
  ficha en la computadora, y la lista y la ficha en el celular).
- **Sin pruebas de punta a punta nuevas:** cada escenario se prueba con el servidor de mentira, y el
  servidor ya tiene las suyas (a1). Si hiciera falta alguna, se le dice a Carlos antes.

## 10. Tareas

1. **Código común:** la regla del combobox en la navegación (§ 4), `useSettled` y la pieza de guardar al
   elegir (§ 6), con Listas pasada a ella. Independiente.
2. **«Algo salió mal»:** tapar los importes marcados y borrar el aviso al vencer la sesión (00 · R9.4).
   Independiente.
3. **El servidor** (§ 2): la baja y la cuenta en una lectura, los márgenes rápidos y el paso, las marcas
   con `q` y `show`, `discontinuedTotal` y `after` con el `id`, con sus pruebas y la meta de las marcas
   en `pnpm perf`. Independiente.
4. **Las pestañas y las direcciones:** `pages.ts` de los dos módulos y lo que cambia en `price-lists`.
   Depende de 1.
5. **La lista:** `use-products.ts`, `lines.ts` y `brands.ts` (E29, E30, E31, E36, E38). Depende de 1, 3
   y 4.
6. **La ficha:** `use-product.ts` y `lines.ts` (E02, E04, E09, E17, E23, E32, E33). Depende de 1, 3 y 4.
7. **El teclado, el espejo y sin conexión** (E21, E22, E34, E35, E37) y las pruebas de seguridad.
   Depende de 5 y 6.
8. **Las vistas y las capturas.** Depende de 5 y 6.
9. **Los documentos:** el resumen de 07, la arquitectura (la pieza de guardar y el combobox) y el plan.

## 11. Lo que cambia con la 1.5 y la etapa c

- **Las vistas pasan a `src/app/views/v15/catalog/`** ([ADR-026](../adr/ADR-026-view-v15.md)), con las
  piezas del kit (`ui/`): la búsqueda arriba (`search-top/`), cada renglón con el precio
  (`amount/`), el stock y las marcas («Combo», «Servicio», «Dado de baja», «En oferta hasta»), la ficha
  en partes (`group-head/`, `disclosure/`) y «Otras cosas» (`dots/`). La de `views/basic/catalog/` se
  borra con el paso de lo hecho a la 1.5. Los modelos de § 3 no cambian de forma: la vista solo dibuja.
- **«Así se calcula», plegado en el celular** (07 · E160): el modelo de la ficha da `calcOpen` y
  `toggleCalc()`; el precio final y el stock quedan a la vista. En la computadora va desplegado.
- **La ficha es un lugar con nombre,** `catalog.product-sheet` (arquitectura): el modelo da sus tarjetas
  (`slots.cards('catalog.product-sheet', productId)`) y la vista las pone en el orden del registro.
- **Lo que suma la etapa c a los modelos,** en [catalog-c.md](catalog-c.md), § 8: Duplicados, Unir,
  Separar, Historia y Buscar con una foto, y en la ficha `canHistory`, `canMerge` e `isMergeable`; los
  combos (`useBundleEditor`) y la tarjeta de proveedores, en [price-lists-c.md](price-lists-c.md), § 8.
- **Las pestañas de Catálogo** salen del menú (`MenuPart`), cada una con su `need` (07 · E162).
- **Tareas:** pasar Productos y la ficha a la 1.5, con sus pruebas de captura (E160); después, lo de la
  etapa c (catalog-c, tarea 10).
